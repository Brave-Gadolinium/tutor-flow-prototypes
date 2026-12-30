const state = {
  activeView: 'mapView',
  gold: 860,
  mana: 1240,
  stepComplete: false,
};

const screens = [...document.querySelectorAll('[data-screen]')];
const navLinks = [...document.querySelectorAll('[data-view]')];
const toast = document.querySelector('#toast');
const modal = document.querySelector('#questModal');
const manaValue = document.querySelector('#manaValue');
const goldValue = document.querySelector('#goldValue');

if (!(toast instanceof HTMLElement) || !(modal instanceof HTMLElement) || !(manaValue instanceof HTMLElement) || !(goldValue instanceof HTMLElement)) {
  throw new Error('AERION UI could not find a required element.');
}

/** @type {ReturnType<typeof setTimeout> | undefined} */
let toastTimer;

/** @param {string} message */
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

/** @param {string} viewId */
function setView(viewId) {
  const next = document.querySelector(`#${viewId}`);
  if (!next) return;
  state.activeView = viewId;
  screens.forEach((screen) => screen.classList.toggle('is-visible', screen === next));
  navLinks.forEach((link) => link.classList.toggle('is-active', link.dataset.view === viewId));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openQuestModal() {
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeQuestModal() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

function updateResources() {
  goldValue.textContent = state.gold.toLocaleString('ru-RU');
  manaValue.textContent = state.mana.toLocaleString('ru-RU');
}

function completeStep() {
  if (state.stepComplete) {
    closeQuestModal();
    showToast('Этот шаг уже выполнен - выбери следующий квест.');
    return;
  }
  state.stepComplete = true;
  state.mana += 40;
  updateResources();
  closeQuestModal();
  const activeObjective = document.querySelector('.objective.is-active');
  if (activeObjective instanceof HTMLElement) {
    const objectiveMarker = activeObjective.querySelector('span');
    if (objectiveMarker instanceof HTMLElement) objectiveMarker.textContent = '✓';
    activeObjective.classList.add('is-done');
    activeObjective.classList.remove('is-active');
  }
  showToast('Шаг выполнен! +40 маны и новая руна открыта.');
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const viewTrigger = event.target.closest('[data-view]');
  if (viewTrigger) {
    setView(viewTrigger.dataset.view);
    return;
  }

  const actionTrigger = event.target.closest('[data-action]');
  const locationTrigger = event.target.closest('[data-location]');
  const itemTrigger = event.target.closest('[data-item]');

  if (locationTrigger) {
    const locationNames = { village: 'Каменная заводь уже пройдена.', forest: 'Открываем текущий квест Шепчущего леса.', ruins: 'Руины функций доступны после текущего квеста.', castle: 'Замок Архитектора откроется на 15 уровне.' };
    if (locationTrigger.dataset.location === 'forest') openQuestModal();
    else showToast(locationNames[locationTrigger.dataset.location]);
    return;
  }

  if (itemTrigger) {
    const itemNames = { staff: 'Посох логики экипирован.', orb: 'Сфера внимания: 2 заряда.', scroll: 'Свиток циклов ждёт своего урока.', leaf: 'Лист лесного кода добавлен в коллекцию.', chest: 'Сундук рун можно открыть после следующего шага.', locked: 'Эта реликвия пока скрыта туманом.' };
    showToast(itemNames[itemTrigger.dataset.item]);
    return;
  }

  if (!actionTrigger) return;
  const { action } = actionTrigger.dataset;
  if (action === 'continue-quest') openQuestModal();
  if (action === 'close-modal') closeQuestModal();
  if (action === 'complete-step') completeStep();
  if (action === 'center-map') showToast('Карта перемещена к Лиоре.');
  if (action === 'map-filter') showToast('Фильтр карты: все регионы.');
  if (action === 'quest-filter') showToast('Показаны активные квесты.');
  if (action === 'daily-quest') showToast('Ежедневный квест добавлен в маршрут.');
  if (action === 'notifications') showToast('Новое сообщение от наставника Элина.');
  if (action === 'profile') showToast('Профиль героя будет доступен в полной версии.');
  if (action === 'mentor') showToast('Совет сохранён. Удачи в походе!');
  if (action === 'learn-skill') { state.mana += 25; updateResources(); showToast('Навык «Циклы» усилен. +25 маны.'); }
  if (action === 'reward') showToast('Осколок ясности: +2 к вниманию на следующий квест.');
  if (action === 'zoom-in' || action === 'zoom-out') showToast(action === 'zoom-in' ? 'Карта увеличена.' : 'Карта уменьшена.');
});

modal.addEventListener('click', (event) => {
  if (event.target === modal) closeQuestModal();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeQuestModal();
});

updateResources();
