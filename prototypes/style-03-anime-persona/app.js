const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const state = { xp: 2480, coins: 360, selectedAnswer: null, quizDone: false };
const viewTitles = { hub: 'Хаб ученика', course: 'Карта курса', missions: 'Миссии', collection: 'Коллекция', profile: 'Профиль' };

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

function switchView(view) {
  if (!viewTitles[view]) return;
  $$('.screen').forEach((screen) => screen.classList.toggle('is-visible', screen.id === view));
  $$('.nav-item').forEach((item) => item.classList.toggle('is-active', item.dataset.view === view));
  $('#breadcrumb').textContent = viewTitles[view];
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openScene() {
  $('#missionOverlay').classList.add('is-open');
  $('#missionOverlay').setAttribute('aria-hidden', 'false');
  $('#lessonScene').hidden = false;
  $('#quizScene').hidden = true;
  $('#rewardScene').hidden = true;
  $('#sceneProgress').style.width = '25%';
  state.selectedAnswer = null;
  state.quizDone = false;
  $$('.answers button').forEach((button) => button.classList.remove('is-right', 'is-wrong'));
  $('#quizFeedback').textContent = '';
  $('[data-action="show-reward"]').disabled = true;
}

function closeScene() {
  $('#missionOverlay').classList.remove('is-open');
  $('#missionOverlay').setAttribute('aria-hidden', 'true');
  $('#topXp').textContent = state.xp.toLocaleString('ru-RU');
  $('#topCoins').textContent = state.coins.toLocaleString('ru-RU');
}

function showQuiz() {
  $('#lessonScene').hidden = true;
  $('#quizScene').hidden = false;
  $('#sceneProgress').style.width = '66%';
}

function answerQuiz(button) {
  const correct = button.dataset.answer === '5';
  $$('.answers button').forEach((item) => item.classList.remove('is-right', 'is-wrong'));
  button.classList.add(correct ? 'is-right' : 'is-wrong');
  $('#quizFeedback').textContent = correct ? 'Верно! Верхняя граница range не входит в цикл.' : 'Почти. Считаем 1, 2, 3, 4, 5 - всего пять искр.';
  if (correct) {
    state.quizDone = true;
    $('[data-action="show-reward"]').disabled = false;
  }
}

function showReward() {
  if (!state.quizDone) return;
  state.xp += 180;
  state.coins += 60;
  $('#quizScene').hidden = true;
  $('#rewardScene').hidden = false;
  $('#sceneProgress').style.width = '100%';
}

function companionMessage() {
  showToast('Киро: «Ты уже ближе, чем думаешь. Следующая искра - в Академии!»');
  $$('.companion-card__art, .hero-companion').forEach((item) => item.classList.add('companion-happy'));
}

$$('.nav-item, [data-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
$$('[data-action="start-mission"]').forEach((button) => button.addEventListener('click', openScene));
$$('[data-action="close-scene"]').forEach((button) => button.addEventListener('click', closeScene));
$$('[data-action="show-quiz"]').forEach((button) => button.addEventListener('click', showQuiz));
$$('[data-action="show-reward"]').forEach((button) => button.addEventListener('click', showReward));
$$('[data-action="companion"]').forEach((button) => button.addEventListener('click', companionMessage));
$$('.answers button').forEach((button) => button.addEventListener('click', () => answerQuiz(button)));
$$('.district').forEach((district) => district.addEventListener('click', () => {
  const name = district.dataset.district;
  if (name === 'Академия искр') openScene();
  else showToast(`${name}: этот район откроется после следующей миссии.`);
}));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('#missionOverlay').classList.contains('is-open')) closeScene();
});
