const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const lessons = [
  { title: 'Переменные', locked: false },
  { title: 'Типы данных', locked: false },
  { title: 'Циклы без паники', locked: false },
  { title: 'Функции как LEGO', locked: false },
  { title: 'Собери коллекцию', locked: true }
];
const state = { progress: 68, coins: 245, quizAnswered: false };

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

function switchView(viewName) {
  $$('.view').forEach((view) => view.classList.toggle('is-visible', view.id === viewName + 'View'));
  $$('.nav-link').forEach((link) => link.classList.toggle('is-active', link.dataset.view === viewName));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openModal() {
  $('#lessonModal').classList.add('is-open');
  $('#lessonModal').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  resetLesson();
}

function closeModal() {
  $('#lessonModal').classList.remove('is-open');
  $('#lessonModal').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function resetLesson() {
  $('#lessonStep').hidden = false;
  $('#quizStep').hidden = true;
  $('#rewardStep').hidden = true;
  $('#modalProgress').style.width = '33%';
  $('#finishButton').disabled = true;
  $('#finishButton').innerHTML = 'Ответить <b>→</b>';
  $('#quizFeedback').textContent = '';
  state.quizAnswered = false;
  $$('.quiz-options button').forEach((button) => button.classList.remove('is-right', 'is-wrong'));
}

function openLesson(index = 2) {
  const lesson = lessons[index];
  if (!lesson || lesson.locked) {
    showToast('Этот остров откроется после ещё одного урока.');
    return;
  }
  $('#modalTitle').textContent = lesson.title;
  openModal();
}

function showQuiz() {
  $('#lessonStep').hidden = true;
  $('#quizStep').hidden = false;
  $('#modalProgress').style.width = '66%';
}

function answerQuiz(button) {
  $$('.quiz-options button').forEach((answer) => answer.classList.remove('is-right', 'is-wrong'));
  const correct = button.dataset.answer === 'right';
  button.classList.add(correct ? 'is-right' : 'is-wrong');
  $('#quizFeedback').textContent = correct ? 'Точно! Верхняя граница range не входит в ответ.' : 'Почти. Последнее число перед верхней границей.';
  state.quizAnswered = correct;
  $('#finishButton').disabled = !correct;
  if (correct) $('#finishButton').innerHTML = 'Забрать награду <b>→</b>';
}

function finishLesson() {
  if (!state.quizAnswered) return;
  $('#quizStep').hidden = true;
  $('#rewardStep').hidden = false;
  $('#modalProgress').style.width = '100%';
  state.progress = 75;
  state.coins += 40;
  $('#progressValue').textContent = state.progress;
  $('#progressBar').style.width = state.progress + '%';
  $('.progress-track b').textContent = state.progress + ' / 100 XP';
  $('.next-reward>b').textContent = state.progress + '%';
  $('#coins').textContent = state.coins;
  showToast('+180 XP добавлено в коллекцию!');
}

function openProfile() {
  $('#profileModal').classList.add('is-open');
  $('#profileModal').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeProfile() {
  $('#profileModal').classList.remove('is-open');
  $('#profileModal').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

$$('[data-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
$$('[data-view-jump]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.viewJump)));
$$('[data-lesson]').forEach((button) => button.addEventListener('click', () => openLesson(Number(button.dataset.lesson))));
$$('[data-action="open-lesson"]').forEach((button) => button.addEventListener('click', () => openLesson()));
$$('[data-action="close-modal"]').forEach((button) => button.addEventListener('click', closeModal));
$$('[data-action="show-quiz"]').forEach((button) => button.addEventListener('click', showQuiz));
$$('[data-answer]').forEach((button) => button.addEventListener('click', () => answerQuiz(button)));
$$('[data-action="finish"]').forEach((button) => button.addEventListener('click', finishLesson));
$$('[data-action="profile"]').forEach((button) => button.addEventListener('click', openProfile));
$$('[data-action="close-profile"]').forEach((button) => button.addEventListener('click', closeProfile));
$$('[data-action="map-toast"], [data-action="settings"]').forEach((button) => button.addEventListener('click', () => showToast('Эта демо-функция уже на подходе.')));
$$('[data-action="toast"]').forEach((button) => button.addEventListener('click', () => showToast('Задание отмечено. +40 XP - в копилку!')));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') { closeModal(); closeProfile(); } });

let dragStart = null;
const map = $('.learning-map');
map.addEventListener('pointerdown', (event) => { if (!event.target.closest('button')) dragStart = { x: event.clientX, y: event.clientY }; });
map.addEventListener('pointerup', (event) => {
  if (!dragStart) return;
  const distance = Math.abs(event.clientX - dragStart.x) + Math.abs(event.clientY - dragStart.y);
  if (distance > 35) showToast('Карта говорит: путь найден!');
  dragStart = null;
});
