const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const state = { xp: 12480, coins: 860, completed: false };

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function setModal(open) {
  const modal = $('#missionModal');
  modal.classList.toggle('is-open', open);
  modal.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
}

function setLesson(open) {
  const lesson = $('#lessonMode');
  lesson.classList.toggle('is-open', open);
  lesson.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
}

function setVictory(open) {
  const victory = $('#victoryScreen');
  victory.classList.toggle('is-open', open);
  victory.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
}

function updateStats() {
  $('#xpValue').textContent = state.xp.toLocaleString('ru-RU');
  $('#coinValue').textContent = state.coins.toLocaleString('ru-RU');
}

function openMission(node = 'current') {
  if (node === 'locked') {
    showToast('Сектор заблокирован. Заверши текущую миссию, чтобы открыть путь.');
    return;
  }
  if (node === 'boss') {
    showToast('Босс просыпается после очистки всех узлов главы.');
    return;
  }
  $('#missionTitle').innerHTML = node === 'done' ? 'DATA<br /><em>STREAM</em>' : 'LOOP<br /><em>RUNNER</em>';
  setModal(true);
}

$$('[data-nav]').forEach((button) => button.addEventListener('click', () => {
  $$('.nav-item').forEach((item) => item.classList.remove('is-active'));
  button.classList.add('is-active');
  const labels = { command: 'Command center', campaign: 'Campaign map', missions: 'Mission log', codex: 'Codex' };
  if (button.dataset.nav !== 'command') showToast(labels[button.dataset.nav] + ' - раздел демо готовит новые данные.');
}));

$$('[data-node]').forEach((node) => node.addEventListener('click', () => openMission(node.dataset.node)));
$$('[data-action="continue"], [data-action="campaign"]').forEach((button) => button.addEventListener('click', () => openMission()));
$$('[data-action="close-modal"]').forEach((button) => button.addEventListener('click', () => setModal(false)));
$$('[data-action="launch"]').forEach((button) => button.addEventListener('click', () => { setModal(false); setLesson(true); }));
$$('[data-action="close-lesson"]').forEach((button) => button.addEventListener('click', () => setLesson(false)));
$$('[data-action="complete"]').forEach((button) => button.addEventListener('click', () => { setLesson(false); state.completed = true; state.xp += 240; state.coins += 80; updateStats(); setVictory(true); }));
$$('[data-action="close-victory"]').forEach((button) => button.addEventListener('click', () => setVictory(false)));

$$('[data-answer]').forEach((answer) => answer.addEventListener('click', () => {
  $$('.answers button').forEach((button) => button.classList.remove('is-right', 'is-wrong'));
  const correct = answer.dataset.answer === 'right';
  answer.classList.add(correct ? 'is-right' : 'is-wrong');
  $('#answerFeedback').textContent = correct ? 'Верно. range(3) отправляет три импульса: 0, 1 и 2.' : 'Сигнал сбился. Проверь число повторений в range(3).';
  $('#answerFeedback').style.color = correct ? 'var(--lime)' : '#ff79aa';
}));

$$('[data-action="copy-code"]').forEach((button) => button.addEventListener('click', async () => {
  const code = 'for signal in range(3):\n    transmit(signal)';
  try { await navigator.clipboard.writeText(code); } catch { /* clipboard может быть недоступен при открытии file:// */ }
  button.textContent = 'Copied';
  showToast('Код скопирован в буфер обмена');
  setTimeout(() => { button.textContent = 'Copy code'; }, 1800);
}));

$$('[data-action="profile"]').forEach((button) => button.addEventListener('click', () => showToast('Профиль рейнджера: 7 дней серии, 24 миссии, 6 значков.')));
$$('[data-action="settings"]').forEach((button) => button.addEventListener('click', () => showToast('Настройки интерфейса доступны в полной версии Tutor.')));
$$('[data-action="notifications"]').forEach((button) => button.addEventListener('click', () => showToast('Новое сообщение от Анны: «Увидимся в секторе 03».')));
$$('[data-action="trailer"]').forEach((button) => button.addEventListener('click', () => showToast('Briefing: Neon Wilds - зона практики циклов.')));
$$('[data-action="session"]').forEach((button) => button.addEventListener('click', () => showToast('Сессия с Анной: сегодня в 16:00.')));
$$('[data-action="objective"]').forEach((button) => button.addEventListener('click', () => showToast(button.classList.contains('is-done') ? 'Цель уже выполнена.' : 'Цель добавлена в активный маршрут.')));
$$('[data-action="zoom"]').forEach((button) => button.addEventListener('click', () => { $('.map-world').classList.toggle('is-zoomed'); showToast('Масштаб тактической карты изменён.'); }));

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if ($('#missionModal').classList.contains('is-open')) setModal(false);
  if ($('#lessonMode').classList.contains('is-open')) setLesson(false);
  if ($('#victoryScreen').classList.contains('is-open')) setVictory(false);
});
