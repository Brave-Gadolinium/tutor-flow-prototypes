# Neon Frontier - AAA Game UI demo

Автономный статический демовариант интерфейса Tutor в эстетике крупной sci-fi игры. Backend, авторизация и сохранение состояния не подключены.

## Запуск

Открой index.html напрямую в браузере или запусти локальный сервер:

    python -m http.server 4188

Затем открой http://127.0.0.1:4188/.

## Что проверить

- command center с крупным SVG-персонажем, кинематографичным фоном и частицами;
- клики по узлам Campaign map - preview миссии, locked-node и boss-state;
- Launch mission - отдельный focus mode с теорией, кодом и ответами;
- Complete checkpoint - масштабный экран победы с начислением XP и монет;
- sidebar, objectives, briefing, copy code, Escape и адаптивную верстку.

Все данные живут в памяти страницы и сбрасываются после перезагрузки.
