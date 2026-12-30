const nodes = [
  { title: 'Поля переменных', status: 'Локация пройдена', description: 'Ты уже умеешь давать значениям понятные имена.', reward: '+100 XP' },
  { title: 'Река типов', status: 'Локация пройдена', description: 'Текст, числа и логические значения собраны в коллекцию.', reward: '+120 XP' },
  { title: 'Башня циклов', status: 'Текущий квест', description: 'Помоги Мастеру Коду запустить повторяющийся механизм.', reward: '+180 XP' },
  { title: 'Сад функций', status: 'Доступно', description: 'Следующая зона откроется после башни циклов.', reward: '+220 XP' },
  { title: 'Замок структур', status: 'Закрыто', description: 'Нужен уровень 09. Ещё немного опыта!', reward: 'уровень 09' }
];

const state = { xp: 1820, coins: 320, hearts: 4, testSolved: false };
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function formatNumber(value) { return value.toLocaleString('ru-RU'); }

function updateResources() {
  $('#xp').textContent = formatNumber(state.xp);
  $('#coins').textContent = formatNumber(state.coins);
  $('#hearts').textContent = state.hearts;
}

function openTest() {
  $('#testModal').classList.add('is-open');
  $('#testModal').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeTest() {
  $('#testModal').classList.remove('is-open');
  $('#testModal').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function answerTest(button) {
  $$('.answers button').forEach((item) => item.classList.remove('is-selected', 'is-right', 'is-wrong'));
  const right = button.dataset.answer === 'right';
  button.classList.add(right ? 'is-right' : 'is-wrong');
  $('#testFeedback').textContent = right ? 'Верно! Цикл повторится ровно три раза.' : 'Почти! Нужна команда for с range(3).';
  $('#testFeedback').style.color = right ? 'var(--green)' : 'var(--red)';
  const claimButton = $('[data-action="claim"]');
  if (right) {
    state.testSolved = true;
    claimButton.disabled = false;
    claimButton.innerHTML = 'Забрать награду <b>▶</b>';
  } else {
    claimButton.disabled = true;
  }
}

function claimReward() {
  if (!state.testSolved) return;
  state.xp += 180;
  state.coins += 80;
  state.testSolved = false;
  updateResources();
  closeTest();
  showToast('Башня циклов активирована! +180 XP и +80 монет');
  $('.node--current').classList.remove('node--current');
  $('.node--available').classList.add('node--current');
  $('.node--current .node-ring').textContent = '✦';
}

function selectNode(button) {
  const index = Number(button.dataset.node);
  const node = nodes[index];
  if (index === 4) {
    showToast(`${node.title}: ${node.description}`);
    return;
  }
  showToast(`${node.status} - ${node.title}: ${node.reward}`);
}

function resetDemo() {
  state.xp = 1820;
  state.coins = 320;
  state.hearts = 4;
  state.testSolved = false;
  updateResources();
  closeTest();
  showToast('Демо сброшено до начального состояния');
}

$$('[data-node]').forEach((button) => button.addEventListener('click', () => selectNode(button)));
$$('[data-action="open-test"], [data-action="continue"]').forEach((button) => button.addEventListener('click', openTest));
$$('[data-action="close-test"]').forEach((button) => button.addEventListener('click', closeTest));
$$('[data-answer]').forEach((button) => button.addEventListener('click', () => answerTest(button)));
$$('[data-action="claim"]').forEach((button) => button.addEventListener('click', claimReward));
$$('[data-action="talk"]').forEach((button) => button.addEventListener('click', () => showToast('Мастер Код: «Нажми на жёлтую точку и проверь свои силы!»')));
$$('[data-action="inventory"]').forEach((button) => button.addEventListener('click', () => showToast('В рюкзаке 4 предмета и ещё один слот для находки.')));
$$('[data-action="shop"]').forEach((button) => button.addEventListener('click', () => showToast('Магазин откроется после следующей локации.')));
$$('[data-action="profile"]').forEach((button) => button.addEventListener('click', () => showToast('Лёша · уровень 08 · серия 6 дней')));
$$('[data-action="zoom"]').forEach((button) => button.addEventListener('click', () => { $('#worldMap').classList.toggle('is-zoomed'); showToast('Масштаб карты изменён'); }));
$$('[data-action="reset"]').forEach((button) => button.addEventListener('click', resetDemo));
$$('[data-scroll]').forEach((button) => button.addEventListener('click', () => { $$('.nav-item').forEach((item) => item.classList.remove('is-active')); button.classList.add('is-active'); document.getElementById(button.dataset.scroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));

$('#testModal').addEventListener('click', (event) => { if (event.target === $('#testModal')) closeTest(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeTest(); });
