const toast = document.querySelector('.toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

document.querySelectorAll('[data-action="continue"]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-action="continue"]').forEach((item) => {
      item.classList.add('is-started');
      if (item.classList.contains('button')) item.firstChild.textContent = 'Урок открыт';
    });
    showToast('Урок 4 открыт - хорошего темпа');
  });
});

document.querySelectorAll('[data-mission]').forEach((mission) => {
  mission.addEventListener('click', () => {
    mission.classList.toggle('is-complete');
    const completed = document.querySelectorAll('[data-mission].is-complete').length;
    document.querySelector('[data-mission-count]').textContent = completed;
    showToast(completed === 3 ? 'Все миссии дня выполнены - +60 XP' : 'Миссия обновлена');
  });
});

const scheduleData = {
  mon: { primary: ['09:30', 'Speaking club', 'с Анной · 45 минут'], secondary: ['18:00', 'Vocabulary sprint', 'самостоятельно · 15 минут'] },
  wed: { primary: ['10:00', 'Grammar lab', 'с Марией · 30 минут'], secondary: ['19:30', 'Reading break', 'самостоятельно · 20 минут'] },
  fri: { primary: ['08:45', 'Weekly review', 'система · 25 минут'], secondary: ['17:00', 'Speaking club', 'с Анной · 45 минут'] },
};

document.querySelectorAll('[data-day]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('[data-day]').forEach((item) => item.classList.remove('is-selected'));
    tab.classList.add('is-selected');
    const data = scheduleData[tab.dataset.day];
    const primary = document.querySelector('[data-schedule-event]');
    const secondary = document.querySelector('[data-schedule-secondary]');
    [primary, secondary].forEach((event, index) => {
      const values = index === 0 ? data.primary : data.secondary;
      event.querySelector('.event-time').textContent = values[0];
      event.querySelector('strong').textContent = values[1];
      event.querySelector('small').textContent = values[2];
    });
    showToast(`Расписание на ${tab.textContent.replace(/\s+/g, ' ').trim()} обновлено`);
  });
});

document.querySelectorAll('[data-node]').forEach((node) => {
  node.addEventListener('click', () => {
    document.querySelectorAll('[data-node]').forEach((item) => item.classList.remove('is-selected'));
    node.classList.add('is-selected');
    const copy = node.dataset.node === '3' ? 'Ты в текущем модуле - ещё немного практики' : `Точка ${node.dataset.node} на карте обучения`;
    showToast(copy);
  });
});

document.querySelectorAll('[data-badge]').forEach((badge) => {
  badge.addEventListener('click', () => showToast(badge.dataset.badge === 'next' ? 'Следующее достижение уже близко' : 'Достижение открыто в твоём профиле'));
});

document.querySelectorAll('[data-action]').forEach((button) => {
  if (['continue', 'notify', 'profile', 'map-view', 'achievements', 'calendar'].includes(button.dataset.action) && !button.matches('[data-action="continue"]')) {
    button.addEventListener('click', () => {
      const messages = {
        notify: 'Новых уведомлений: 2',
        profile: 'Профиль готов к новым целям',
        'map-view': 'Карта раскрыта - выбери любую точку',
        achievements: 'Все достижения появятся здесь',
        calendar: 'Календарь синхронизирован',
      };
      showToast(messages[button.dataset.action]);
    });
  }
});

document.querySelectorAll('.nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach((item) => item.classList.remove('is-active'));
    link.classList.add('is-active');
  });
});
