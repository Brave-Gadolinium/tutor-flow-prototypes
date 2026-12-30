# rewrite-lab — стенд выбора визуального направления

Локальный эксперимент этапа 4. Не импортируется основным приложением, не входит в `npm run build`/`npm test` и не меняет продуктовый стек. Каталог `design/` исключён правилом в `.gitignore:12`, поэтому файлы стенда не видны в обычном `git status`; это неотслеживаемый локальный артефакт, а не часть коммита.

## Запуск

Из корня репозитория `D:\Tutor`:

```bash
# сборка стенда (Vite root задан в конфиге)
npx tsc -p design/rewrite-lab/tsconfig.json --noEmit
npx vite build --config design/rewrite-lab/vite.config.ts

# предпросмотр собранного стенда на http://127.0.0.1:5180/
node node_modules/vite/bin/vite.js preview --config design/rewrite-lab/vite.config.ts --host 127.0.0.1 --port 5180 --strictPort
```

Вместо `preview` для разработки можно запустить `npx vite --config design/rewrite-lab/vite.config.ts --host 127.0.0.1 --port 5180 --strictPort`, но тогда Vite держит исходники и может мешать их правке на Windows.

Параметры URL: `?direction=paper` (A «Тёплая бумага») или `?direction=graphite` (B «Графит»); `&state=normal|loading|empty|error|forbidden|long`. Направление и состояние также переключаются в верхней панели стенда. Кнопка «Сбросить данные стенда» не требуется: все данные синтетические и живут в памяти, перезагрузка возвращает исходные 12 уроков.

## Проверки

```bash
# Playwright: 3 ширины × 2 направления, скриншоты, интерактивные сценарии и состояния
node design/rewrite-lab/verify.mjs

# axe-core: WCAG 2 A/AA + best-practice для 4 комбинаций и мобильного диалога
node design/rewrite-lab/a11y.mjs
```

Ожидается вывод `SUMMARY: 58/58 passed, 0 failed` и `Total violating nodes: 0`. Для запуска проверок нужен уже поднятый preview на `http://127.0.0.1:5180`. Используются уже установленные в корне `@playwright/test` и `@axe-core/playwright`; зависимости не добавлялись.

Скриншоты пишутся в `artifacts/` (viewport без fullPage для mobile, чтобы fixed-навигация не попадала в середину изображения): `desktop-paper.png`, `desktop-graphite.png`, `tablet-paper.png`, `tablet-graphite.png`, `mobile-paper.png`, `mobile-graphite.png`, состояния `desktop-state-*.png`, результат и диалоги `desktop-outcome-saved.png`, `desktop-new-lesson.png`, `mobile-outcome-dialog.png`, `desktop-month.png`.

## Границы

- Только преподавательский экран «Расписание»: календарь, просмотр и изменение итогов урока, создание разового индивидуального урока, визуальные состояния. Полный перечень — в [SCREENS.md](../../docs/rewrite/SCREENS.md).
- Данные синтетические, в памяти; IndexedDB, backup, API, авторизация, уведомления и файлы не подключены. «Запрет роли», сбой загрузки и пустота — статические состояния для проверки визуала.
- Направления сравниваются в [DESIGN_DIRECTIONS.md](../../docs/rewrite/DESIGN_DIRECTIONS.md); выбор пользователя ещё не зафиксирован.
