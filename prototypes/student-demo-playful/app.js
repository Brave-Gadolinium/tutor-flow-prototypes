const locationData = [
  { title: 'Дом переменных', kicker: 'ЛОКАЦИЯ 01', description: 'Научись давать данным имена и собери свой первый набор инструментов.', reward: '+100 XP', status: 'done' },
  { title: 'Лаборатория типов', kicker: 'ЛОКАЦИЯ 02', description: 'Различай текст, числа и логические значения в лаборатории мастера Кода.', reward: '+120 XP', status: 'done' },
  { title: 'Мастерская циклов', kicker: 'ЛОКАЦИЯ 03', description: 'Помоги мастеру Коду настроить механизм повторений и зажги фонари на острове.', reward: '+180 XP', status: 'current' },
  { title: 'Сад функций', kicker: 'ЛОКАЦИЯ 04', description: 'Собери собственные команды и вырасти новый сад автоматических действий.', reward: '+220 XP', status: 'available' },
  { title: 'Башня коллекций', kicker: 'ЛОКАЦИЯ 05', description: 'Сложи данные в списки и словари, чтобы открыть верхний этаж башни.', reward: '+260 XP', status: 'locked' },
  { title: 'Маяк знаний', kicker: 'ФИНАЛ ГЛАВЫ', description: 'Финальное испытание главы. Победи Стража синтаксиса и открой новый остров.', reward: '+500 XP', status: 'boss' }
];

const courseData = {
  python: { name: 'Остров изобретателей', chapter: 'Глава 02 · Python', crumb: 'ОСТРОВ ИЗОБРЕТАТЕЛЕЙ' },
  javascript: { name: 'Цифровой мегаполис', chapter: 'Глава 01 · JavaScript', crumb: 'ЦИФРОВОЙ МЕГАПОЛИС' },
  scratch: { name: 'Остров приключений', chapter: 'Глава 03 · Scratch', crumb: 'ОСТРОВ ПРИКЛЮЧЕНИЙ' }
};

const state = { course: 'python', xp: 1820, coins: 420, progress: 42, selectedLocation: 2, quizAnswered: false };
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function updateStats() {
  $('#xpValue').textContent = state.xp.toLocaleString('ru-RU');
  $('#coinValue').textContent = state.coins.toLocaleString('ru-RU');
  $('#statCoins').textContent = state.coins.toLocaleString('ru-RU');
  $('#chapterPercent').textContent = `${state.progress}%`;
  $('#chapterProgress').style.width = `${state.progress}%`;
}

function switchView(viewName) {
  $$('.view').forEach((view) => view.classList.toggle('is-visible', view.id === `${viewName}View`));
  $$('.game-nav__item').forEach((item) => item.classList.toggle('is-active', item.dataset.view === viewName));
  if (viewName !== 'world') $('#breadcrumbTitle').textContent = viewName === 'tasks' ? 'ЗАДАНИЯ' : viewName === 'collection' ? 'КОЛЛЕКЦИЯ' : 'МАГАЗИН';
  else $('#breadcrumbTitle').textContent = courseData[state.course].crumb;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openLocation(index) {
  const location = locationData[index];
  state.selectedLocation = index;
  if (location.status === 'locked') {
    showToast('Эта локация откроется на уровне 9. Ещё один шаг!');
    return;
  }
  const popover = $('#locationPopover');
  const button = $(`[data-location="${index}"]`);
  const rect = button.getBoundingClientRect();
  $('#popoverKicker').textContent = location.kicker;
  $('#popoverTitle').textContent = location.title;
  $('#popoverDescription').textContent = location.description;
  $('#popoverReward').textContent = location.reward;
  popover.style.left = `${Math.min(window.innerWidth - 300, Math.max(12, rect.left + rect.width / 2 - 141))}px`;
  popover.style.top = `${Math.min(window.innerHeight - 270, Math.max(90, rect.bottom + 13))}px`;
  popover.classList.add('is-open');
  popover.setAttribute('aria-hidden', 'false');
}

function closePopover() {
  $('#locationPopover').classList.remove('is-open');
  $('#locationPopover').setAttribute('aria-hidden', 'true');
}

function resetLesson() {
  $('#lessonBody').hidden = false;
  $('#quizBody').hidden = true;
  $('#rewardBody').hidden = true;
  $('#lessonProgressBar').style.width = '25%';
  state.quizAnswered = false;
  $$('.quiz-answers button').forEach((answer) => answer.classList.remove('is-right', 'is-wrong'));
  $('#quizFeedback').textContent = '';
  const nextButton = $('[data-action="finish-quiz"]');
  nextButton.disabled = true;
  nextButton.innerHTML = 'Ответить <b>→</b>';
}

function openLesson() {
  closePopover();
  resetLesson();
  $('#lessonOverlay').classList.add('is-open');
  $('#lessonOverlay').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeLesson() {
  $('#lessonOverlay').classList.remove('is-open');
  $('#lessonOverlay').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function showQuiz() {
  $('#lessonBody').hidden = true;
  $('#quizBody').hidden = false;
  $('#lessonProgressBar').style.width = '66%';
}

function answerQuiz(answer) {
  $$('.quiz-answers button').forEach((button) => button.classList.remove('is-right', 'is-wrong'));
  const right = answer.dataset.answer === 'right';
  answer.classList.add(right ? 'is-right' : 'is-wrong');
  $('#quizFeedback').textContent = right ? 'Правильно! range(1, 4) заканчивается на 3.' : 'Почти! Верхняя граница диапазона не входит в него.';
  $('#quizFeedback').style.color = right ? 'var(--green)' : '#d66c76';
  if (right) {
    state.quizAnswered = true;
    const button = $('[data-action="finish-quiz"]');
    button.disabled = false;
    button.textContent = 'Забрать награду';
    button.insertAdjacentHTML('beforeend', '<b>→</b>');
  }
}

function showReward() {
  if (!state.quizAnswered) return;
  $('#quizBody').hidden = true;
  $('#rewardBody').hidden = false;
  $('#lessonProgressBar').style.width = '100%';
  state.xp += 180;
  state.coins += 40;
  state.progress = 49;
  updateStats();
  $('#heroCharacter').classList.add('is-happy');
  showToast('Испытание пройдено - остров стал светлее!');
}

function buyItem(button) {
  const prices = { hat: 120, glasses: 180, pet: 240 };
  const price = prices[button.dataset.buy];
  if (button.dataset.owned === 'true') { showToast('Этот предмет уже в твоей коллекции.'); return; }
  if (state.coins < price) { showToast('Нужно немного больше монет.'); return; }
  state.coins -= price;
  button.dataset.owned = 'true';
  button.innerHTML = '✓ Куплено';
  updateStats();
  showToast('Новая находка отправилась в коллекцию!');
}

function toggleCoursePicker() {
  $('#coursePicker').classList.toggle('is-open');
  $('#coursePicker').setAttribute('aria-hidden', String(!$('#coursePicker').classList.contains('is-open')));
}

function selectCourse(course) {
  state.course = course;
  const data = courseData[course];
  $('#worldSwitcherName').textContent = data.name;
  $('#breadcrumbTitle').textContent = data.crumb;
  $('.world-switcher span').textContent = data.chapter;
  $('#coursePicker').classList.remove('is-open');
  showToast(`Мир изменён: ${data.name}`);
}

$$('[data-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
$$('[data-view-jump]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.viewJump)));
$$('[data-location]').forEach((button) => button.addEventListener('click', () => openLocation(Number(button.dataset.location))));
$$('[data-course]').forEach((button) => button.addEventListener('click', () => selectCourse(button.dataset.course)));
$$('[data-action="course-picker"]').forEach((button) => button.addEventListener('click', toggleCoursePicker));
$$('[data-action="close-popover"]').forEach((button) => button.addEventListener('click', closePopover));
$$('[data-action="open-lesson"], [data-action="continue"]').forEach((button) => button.addEventListener('click', openLesson));
$$('[data-action="close-lesson"]').forEach((button) => button.addEventListener('click', closeLesson));
$$('[data-action="to-quiz"]').forEach((button) => button.addEventListener('click', showQuiz));
$$('[data-answer]').forEach((button) => button.addEventListener('click', () => answerQuiz(button)));
$$('[data-action="finish-quiz"]').forEach((button) => button.addEventListener('click', showReward));
$$('[data-buy]').forEach((button) => button.addEventListener('click', () => buyItem(button)));
$$('[data-action="profile"]').forEach((button) => button.addEventListener('click', () => { $('#profileOverlay').classList.add('is-open'); $('#profileOverlay').setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }));
$$('[data-action="close-profile"]').forEach((button) => button.addEventListener('click', () => { $('#profileOverlay').classList.remove('is-open'); $('#profileOverlay').setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }));
$$('[data-action="notifications"]').forEach((button) => button.addEventListener('click', () => showToast('У тебя 2 новых открытия на острове.')));
$$('[data-action="daily-quest"], [data-action="task-toast"]').forEach((button) => button.addEventListener('click', () => { switchView('tasks'); showToast('Задания ждут тебя на доске приключений.'); }));
$$('[data-action="pet"]').forEach((button) => button.addEventListener('click', () => { showToast('Пиксель мурчит и дарит +5 к настроению!'); document.querySelector('.companion-art')?.classList.add('is-happy'); }));
$$('[data-action="chapter-next"]').forEach((button) => button.addEventListener('click', () => showToast('Следующая глава откроется после победы над боссом.')));
$$('[data-action="copy-code"]').forEach((button) => button.addEventListener('click', async () => { try { await navigator.clipboard.writeText('for lantern in range(1, 6):\n    light_up(lantern)'); } catch { /* clipboard может быть недоступен в локальном режиме */ } button.textContent = '✓ Скопировано'; showToast('Код скопирован'); setTimeout(() => { button.textContent = '▣ Скопировать'; }, 1800); }));
$$('[data-action="zoom-map"]').forEach((button) => button.addEventListener('click', () => { $('#mapStage').classList.toggle('map-stage--zoomed'); showToast('Масштаб острова изменён'); }));
$$('[data-action="center-map"]').forEach((button) => button.addEventListener('click', () => { $('#mapStage').classList.remove('map-stage--zoomed'); $('#mapStage').scrollIntoView({ behavior: 'smooth', block: 'center' }); showToast('Нашёл тебя на карте'); }));

let dragState = null;
$('#mapStage').addEventListener('pointerdown', (event) => { if (event.target.closest('button')) return; dragState = { x: event.clientX, y: event.clientY }; $('#mapStage').setPointerCapture(event.pointerId); });
$('#mapStage').addEventListener('pointermove', (event) => { if (!dragState) return; const scene = $('#islandScene'); const dx = (event.clientX - dragState.x) / 5; const dy = (event.clientY - dragState.y) / 5; scene.style.marginLeft = `${Math.max(-25, Math.min(25, dx))}px`; scene.style.marginTop = `${Math.max(-20, Math.min(20, dy))}px`; });
$('#mapStage').addEventListener('pointerup', () => { dragState = null; });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { closePopover(); closeLesson(); $('#profileOverlay').classList.remove('is-open'); $('#profileOverlay').setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; } });
