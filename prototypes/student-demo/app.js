const nodes = [
  { title: 'Переменные', status: 'done', xp: 80, lead: 'Дай данным имя и собери свой первый набор инструментов.' },
  { title: 'Типы данных', status: 'done', xp: 100, lead: 'Научись различать текст, числа и логические значения.' },
  { title: 'Условия', status: 'done', xp: 120, lead: 'Добавь программе способность принимать решения.' },
  { title: 'Циклы', status: 'current', xp: 150, lead: 'Циклы помогают повторить действие столько раз, сколько нужно. Это один из главных супер-скиллов программиста.' },
  { title: 'Функции', status: 'available', xp: 180, lead: 'Упакуй повторяющиеся действия в собственные команды.' },
  { title: 'Коллекции', status: 'locked', xp: 200, lead: 'Собери данные в удобные списки и словари.' },
  { title: 'Мини-проект', status: 'locked', xp: 260, lead: 'Собери маленький проект из всех изученных инструментов.' },
  { title: 'Страж синтаксиса', status: 'locked', xp: 400, lead: 'Финальное испытание главы. Покажи, что ты умеешь думать как программист.' }
];

const courses = {
  python: { eyebrow: 'МИР 01 · PYTHON', title: 'Киберпространство', description: 'Собери первый цифровой артефакт и научись говорить с компьютером на его языке.' },
  javascript: { eyebrow: 'МИР 02 · JAVASCRIPT', title: 'Цифровой мегаполис', description: 'Запусти интерактивный город, где каждая строка кода меняет окружающий мир.' },
  scratch: { eyebrow: 'МИР 03 · SCRATCH', title: 'Остров приключений', description: 'Придумай персонажа, оживи его и отправь в первое большое приключение.' }
};

let state = { course: 'python', xp: 1240, coins: 350, completed: 3, currentNode: 3 };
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
  const opened = state.completed + 1;
  const percent = Math.round((state.completed / nodes.length) * 100);
  $('#progressText').textContent = `${opened} из ${nodes.length} узлов открыто`;
  $('#progressPercent').textContent = `${percent}%`;
  $('#progressBar').style.width = `${Math.max(percent, 7)}%`;
  $('#xpValue').textContent = state.xp.toLocaleString('ru-RU');
  $('#coinValue').textContent = state.coins.toLocaleString('ru-RU');
}

function selectCourse(courseId) {
  if (!courses[courseId]) return;
  state.course = courseId;
  const course = courses[courseId];
  $('#courseEyebrow').textContent = course.eyebrow;
  $('#courseTitle').textContent = course.title;
  $('#courseDescription').textContent = course.description;
  $$('.world-tab').forEach((tab) => tab.classList.toggle('is-selected', tab.dataset.course === courseId));
  showToast(`Мир переключён: ${course.title}`);
}

function openLesson(index = state.currentNode) {
  const node = nodes[index];
  if (!node || node.status === 'locked') {
    showToast('Этот узел откроется после предыдущего испытания.');
    return;
  }
  $('#lessonHeaderTitle').textContent = node.title.toUpperCase();
  $('#lessonTitle').textContent = index === 3 ? 'Циклы: повторяем без рутины' : `${node.title}: новый супер-скилл`;
  $('#lessonLead').textContent = node.lead;
  $('#lessonXp').textContent = `+${node.xp} XP`;
  $('#lessonType').textContent = `${node.status === 'current' ? 'МИКРО-УРОК' : 'ПОВТОРЕНИЕ'} · ${String(index + 1).padStart(2, '0')}`;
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
  state.coins += 25;
  const currentNodeButton = $(`[data-node="${index}"]`);
  currentNodeButton?.classList.remove('node--current');
  currentNodeButton?.classList.add('node--done');
  const nextNodeButton = $(`[data-node="${state.currentNode}"]`);
  nextNodeButton?.classList.remove('node--locked');
  nextNodeButton?.classList.add('node--current');
  updateProgress();
  closeLesson();
  showToast(`Узел пройден! +${nodes[index].xp} XP и +25 монет`);
}

$$('[data-course]').forEach((tab) => tab.addEventListener('click', () => selectCourse(tab.dataset.course)));
$$('[data-node]').forEach((node) => node.addEventListener('click', () => openLesson(Number(node.dataset.node))));
$$('[data-action="continue"]').forEach((button) => button.addEventListener('click', () => openLesson(state.currentNode)));
$$('[data-action="close-lesson"]').forEach((button) => button.addEventListener('click', closeLesson));
$$('[data-action="complete-lesson"]').forEach((button) => button.addEventListener('click', completeLesson));

$$('[data-action="copy-code"]').forEach((button) => button.addEventListener('click', async () => {
  const code = `for number in range(1, 6):\n    print(number)`;
  try { await navigator.clipboard.writeText(code); } catch { /* clipboard может быть недоступен в file:// preview */ }
  button.innerHTML = '<span>✓</span> Скопировано';
  showToast('Код скопирован в буфер обмена');
  setTimeout(() => { button.innerHTML = '<span>▣</span> Скопировать'; }, 1800);
}));

$$('[data-answer]').forEach((answer) => answer.addEventListener('click', () => {
  $$('.answers button').forEach((button) => button.classList.remove('is-right', 'is-wrong'));
  const isRight = answer.dataset.answer === 'right';
  answer.classList.add(isRight ? 'is-right' : 'is-wrong');
  $('#answerFeedback').textContent = isRight ? 'Верно! range(3) начинается с нуля.' : 'Почти. Вспомни, с какого числа начинается range.';
  $('#answerFeedback').style.color = isRight ? 'var(--lime)' : 'var(--pink)';
}));

$$('[data-action="locked-course"]').forEach((button) => button.addEventListener('click', () => showToast('Новые миры появятся после победы над боссом главы.')));
$$('[data-action="profile"]').forEach((button) => button.addEventListener('click', () => showToast('Профиль героя - в следующей версии демо.')));
$$('[data-action="help"]').forEach((button) => button.addEventListener('click', () => showToast('Подсказка: кликай по узлам карты, чтобы открыть урок.')));
$$('[data-action="settings"]').forEach((button) => button.addEventListener('click', () => showToast('Настройки интерфейса скоро будут здесь.')));
$$('[data-action="mission"]').forEach((button) => button.addEventListener('click', () => showToast('Миссия отмечена как активная.')));
$$('[data-action="session"]').forEach((button) => button.addEventListener('click', () => showToast('Сессия с Анной: сегодня в 16:00, ссылка появится перед началом.')));
$$('[data-action="zoom"]').forEach((button) => button.addEventListener('click', () => { $('#mapCanvas').classList.toggle('map-canvas--zoomed'); showToast('Масштаб карты изменён'); }));
$$('[data-nav]').forEach((button) => button.addEventListener('click', () => { $$('.nav-item').forEach((item) => item.classList.remove('is-active')); button.classList.add('is-active'); if (button.dataset.nav !== 'map') showToast('Раздел в прототипе обозначен, но ещё не наполнен.'); }));

document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && $('#lessonOverlay').classList.contains('is-open')) closeLesson(); });
