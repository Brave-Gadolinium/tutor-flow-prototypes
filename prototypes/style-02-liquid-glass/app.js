const nodes = [
  { title: 'Переменные', status: 'done', xp: 80, lead: 'Дай данным имя и собери свой первый набор инструментов.' },
  { title: 'Типы данных', status: 'done', xp: 100, lead: 'Научись различать текст, числа и логические значения.' },
  { title: 'Условия', status: 'done', xp: 120, lead: 'Добавь программе способность принимать решения.' },
  { title: 'Циклы', status: 'current', xp: 150, lead: 'Циклы помогают повторить действие столько раз, сколько нужно. Это один из главных супер-скиллов программиста.' },
  { title: 'Функции', status: 'available', xp: 180, lead: 'Упакуй повторяющиеся действия в собственные команды.' },
  { title: 'Коллекции', status: 'locked', xp: 200, lead: 'Собери данные в удобные списки и словари.' },
  { title: 'Мини-проект', status: 'locked', xp: 260, lead: 'Собери маленький проект из всех изученных инструментов.' },
  { title: 'Первый проект', status: 'locked', xp: 400, lead: 'Финальный маршрут главы. Покажи, что ты умеешь думать как программист.' }
];

const courses = {
  python: { eyebrow: 'PYTHON', title: 'Циклы: повторяем без рутины' },
  javascript: { eyebrow: 'JAVASCRIPT', title: 'События: оживляем интерфейс' },
  design: { eyebrow: 'UX-ОСНОВА', title: 'Ритм: видим структуру' }
};

const state = { course: 'python', xp: 1240, completed: 3, currentNode: 3 };
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function updateProgress() {
  const percent = Math.round((state.completed / nodes.length) * 100);
  $('#progressPercent').textContent = `${percent}%`;
  $('#xpValue').textContent = state.xp.toLocaleString('ru-RU');
  $('#levelValue').textContent = `${Math.min(1000, 650 + (state.completed - 3) * 120)} / 1 000 XP`;
  $('#levelBar').style.width = `${Math.min(100, 65 + (state.completed - 3) * 12)}%`;
  $('.liquid-progress').setAttribute('aria-label', `Пройдено ${percent} процентов`);
  $('.liquid-progress span').textContent = percent;
}

function openLesson(index = state.currentNode) {
  const node = nodes[index];
  if (!node || node.status === 'locked') {
    showToast('Этот узел откроется после предыдущего шага.');
    return;
  }
  $('#lessonHeaderTitle').textContent = node.title.toUpperCase();
  $('#lessonTitle').textContent = index === 3 ? courses[state.course].title : `${node.title}: новый супер-скилл`;
  $('#lessonLead').textContent = node.lead;
  $('#lessonXp').textContent = `+${node.xp} XP`;
  $('#lessonOverlay').dataset.node = index;
  $('#lessonOverlay').classList.add('is-open');
  $('#lessonOverlay').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeLesson() {
  $('#lessonOverlay').classList.remove('is-open');
  $('#lessonOverlay').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function completeLesson() {
  const index = Number($('#lessonOverlay').dataset.node || state.currentNode);
  if (index !== state.currentNode || nodes[index].status === 'done') {
    closeLesson();
    showToast('Урок повторён - знания закреплены.');
    return;
  }
  nodes[index].status = 'done';
  state.completed += 1;
  state.currentNode = Math.min(index + 1, nodes.length - 1);
  if (nodes[state.currentNode].status === 'locked') nodes[state.currentNode].status = 'current';
  state.xp += nodes[index].xp;
  const currentButton = $(`[data-node="${index}"]`);
  currentButton?.classList.remove('node--current');
  currentButton?.classList.add('node--done');
  const nextButton = $(`[data-node="${state.currentNode}"]`);
  nextButton?.classList.remove('node--locked');
  nextButton?.classList.add('node--current');
  updateProgress();
  closeLesson();
  showToast(`Узел пройден! +${nodes[index].xp} XP`);
}

$$('[data-course]').forEach((tab) => tab.addEventListener('click', () => {
  const course = tab.dataset.course;
  state.course = course;
  $$('.course-tab').forEach((item) => item.classList.toggle('is-selected', item === tab));
  if (course === 'design') {
    showToast('UX-основа скоро появится в маршруте.');
    return;
  }
  showToast(`Курс переключён: ${courses[course].eyebrow}`);
}));

$$('[data-node]').forEach((node) => node.addEventListener('click', () => openLesson(Number(node.dataset.node))));
$$('[data-action="continue"]').forEach((button) => button.addEventListener('click', () => openLesson(state.currentNode)));
$$('[data-action="close-lesson"]').forEach((button) => button.addEventListener('click', closeLesson));
$$('[data-action="complete-lesson"]').forEach((button) => button.addEventListener('click', completeLesson));
$$('[data-action="zoom"]').forEach((button) => button.addEventListener('click', () => { $('#mapCanvas').classList.toggle('map-canvas--zoomed'); showToast('Глубина карты изменена'); }));

$$('[data-answer]').forEach((answer) => answer.addEventListener('click', () => {
  $$('.answers button').forEach((button) => button.classList.remove('is-right', 'is-wrong'));
  const isRight = answer.dataset.answer === 'right';
  answer.classList.add(isRight ? 'is-right' : 'is-wrong');
  $('#answerFeedback').textContent = isRight ? 'Верно! range(3) начинается с нуля.' : 'Почти. Вспомни, с какого числа начинается range.';
  $('#answerFeedback').style.color = isRight ? 'var(--green)' : 'var(--pink)';
}));

$$('[data-task]').forEach((task) => task.addEventListener('click', () => {
  if (!task.classList.contains('is-done')) task.classList.add('is-done');
  showToast(task.dataset.task === 'active' ? 'Задание добавлено в текущий фокус.' : 'Задание отмечено.');
}));

$$('[data-view]').forEach((button) => button.addEventListener('click', () => {
  $$('.nav-item[data-view]').forEach((item) => item.classList.remove('is-active'));
  button.classList.add('is-active');
  if (button.dataset.view !== 'map') showToast('Этот раздел обозначен в демо и будет наполнен позже.');
}));

$$('[data-action="copy-code"]').forEach((button) => button.addEventListener('click', async () => {
  const code = 'for number in range(1, 6):\n    print(number)';
  try { await navigator.clipboard.writeText(code); } catch { /* clipboard может быть недоступен при открытии file:// */ }
  button.textContent = '✓ Скопировано';
  showToast('Код скопирован в буфер обмена');
  setTimeout(() => { button.textContent = '▣ Скопировать'; }, 1800);
}));

$$('[data-action="help"]').forEach((button) => button.addEventListener('click', () => showToast('Нажми на светящийся узел карты, чтобы открыть урок.')));
$$('[data-action="profile"]').forEach((button) => button.addEventListener('click', () => showToast('Профиль ученика - локальный демо-экран.')));
$$('[data-action="settings"]').forEach((button) => button.addEventListener('click', () => showToast('Настройки интерфейса появятся в следующей версии.')));
$$('[data-action="session"]').forEach((button) => button.addEventListener('click', () => showToast('Сессия с Анной: сегодня в 16:00.')));
$$('[data-action="all-tasks"]').forEach((button) => button.addEventListener('click', () => showToast('Показаны все задания на сегодня.')));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('#lessonOverlay').classList.contains('is-open')) closeLesson();
});
