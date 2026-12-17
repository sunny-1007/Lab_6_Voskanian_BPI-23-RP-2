'use strict';

/**
 * Безопасная доска комментариев.
 * Пользовательский ввод выводится ТОЛЬКО через textContent / createTextNode.
 * innerHTML с пользовательскими данными не используется.
 */

// === Конфигурация валидации ===
const LIMITS = {
  nameMin: 2,
  nameMax: 30,
  commentMin: 1,
  commentMax: 200,
};

// === DOM-элементы ===
const form = document.getElementById('comment-form');
const nameInput = document.getElementById('name');
const commentInput = document.getElementById('comment');
const formMessage = document.getElementById('form-message');
const commentsList = document.getElementById('comments-list');
const commentsCount = document.getElementById('comments-count');
const emptyState = document.getElementById('empty-state');

// === Состояние ===
let nextId = 1; // порядковый номер комментария

// === Вспомогательные функции ===

/**
 * Показывает сообщение рядом с формой.
 * @param {string} text
 * @param {'error'|'success'} type
 */
function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = 'message ' + type;
}

/** Очищает сообщение и подсветку ошибок. */
function clearMessage() {
  formMessage.textContent = '';
  formMessage.className = 'message';
  nameInput.classList.remove('invalid');
  commentInput.classList.remove('invalid');
}

/**
 * Валидирует входные данные.
 * @param {string} rawName
 * @param {string} rawComment
 * @returns {{valid: boolean, error?: string, name?: string, comment?: string}}
 */
function validateInput(rawName, rawComment) {
  const name = rawName.trim();
  const comment = rawComment.trim();

  if (name.length === 0) {
    return { valid: false, error: 'Введите имя.' };
  }
  if (name.length < LIMITS.nameMin || name.length > LIMITS.nameMax) {
    return {
      valid: false,
      error: `Имя должно содержать от ${LIMITS.nameMin} до ${LIMITS.nameMax} символов (сейчас ${name.length}).`,
    };
  }

  if (comment.length === 0) {
    return { valid: false, error: 'Введите комментарий.' };
  }
  if (comment.length < LIMITS.commentMin || comment.length > LIMITS.commentMax) {
    return {
      valid: false,
      error: `Комментарий должен содержать от ${LIMITS.commentMin} до ${LIMITS.commentMax} символов (сейчас ${comment.length}).`,
    };
  }

  return { valid: true, name, comment };
}

/** Форматирует текущее время как ЧЧ:ММ:СС. */
function formatTime(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/** Обновляет счётчик и пустое состояние. */
function updateCounter() {
  const count = commentsList.children.length;
  commentsCount.textContent = String(count);
  emptyState.classList.toggle('hidden', count > 0);
}

// === Создание DOM-элемента комментария (без innerHTML) ===

/**
 * Создаёт <li> с комментарием.
 * @param {{id: number, name: string, text: string, time: string}} item
 * @returns {HTMLLIElement}
 */
function createCommentElement(item) {
  const li = document.createElement('li');
  li.className = 'comment-item recent';
  li.dataset.id = String(item.id);

  // Мета-строка: автор + номер/время + кнопка удаления
  const meta = document.createElement('div');
  meta.className = 'comment-meta';

  const author = document.createElement('span');
  author.className = 'comment-author';
  author.textContent = item.name; // безопасно

  const info = document.createElement('span');
  info.className = 'comment-info';
  info.textContent = `#${item.id} · ${item.time}`;

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Удалить';
  deleteBtn.setAttribute('aria-label', `Удалить комментарий #${item.id}`);
  deleteBtn.addEventListener('click', () => removeComment(li, item.id));

  meta.appendChild(author);
  meta.appendChild(info);
  meta.appendChild(deleteBtn);

  // Текст комментария
  const text = document.createElement('p');
  text.className = 'comment-text';
  text.textContent = item.text; // безопасно

  li.appendChild(meta);
  li.appendChild(text);

  // Убираем анимацию подсветки через секунду
  setTimeout(() => li.classList.remove('recent'), 900);

  return li;
}

/** Удаляет комментарий по DOM-элементу. */
function removeComment(li, id) {
  li.remove();
  updateCounter();
  console.log(`[remove] Удалён комментарий #${id}. Осталось: ${commentsList.children.length}`);
}

// === Обработчик отправки формы ===

form.addEventListener('submit', (event) => {
  // 1. Отменяем перезагрузку страницы
  event.preventDefault();

  // 2. Валидация
  clearMessage();
  const result = validateInput(nameInput.value, commentInput.value);

  if (!result.valid) {
    // Подсвечиваем проблемное поле
    if (result.error.includes('Имя')) {
      nameInput.classList.add('invalid');
      nameInput.focus();
    } else {
      commentInput.classList.add('invalid');
      commentInput.focus();
    }
    showMessage(result.error, 'error');
    console.warn('[validate] Ошибка ввода:', result.error);
    return;
  }

  // 3. Создаём запись
  const item = {
    id: nextId++,
    name: result.name,
    text: result.comment,
    time: formatTime(new Date()),
  };

  // Точка останова для отладки в DevTools (Sources):
  // поставьте breakpoint на строке ниже и нажмите «Добавить».
  // eslint-disable-next-line no-debugger
  debugger;

  console.log('[add] Новый комментарий:', item);

  // 4. Безопасно добавляем DOM-элемент
  const li = createCommentElement(item);
  commentsList.prepend(li); // новые сверху

  // 5. Обновляем счётчик
  updateCounter();

  // 6. Очищаем поля и показываем успех
  form.reset();
  nameInput.focus();
  showMessage('Комментарий добавлен.', 'success');
});

// === Инициализация ===
updateCounter();
console.log('[init] Доска комментариев готова. Валидация:', LIMITS);