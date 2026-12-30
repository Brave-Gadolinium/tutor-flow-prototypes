import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "artifacts");
await mkdir(out, { recursive: true });
const base = "http://127.0.0.1:5180";
const browser = await chromium.launch({ headless: true });
const results = [];
const failures = [];
function check(name, condition, detail = "") {
  results.push({ name, ok: Boolean(condition), detail });
  if (!condition) failures.push(`${name}${detail ? `: ${detail}` : ""}`);
  console.log(`${condition ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}
async function settle(page) {
  await page.waitForTimeout(170);
}

/* Screenshots and layout checks for both directions */
for (const direction of ["paper", "graphite"]) {
  for (const [label, width, height] of [["desktop", 1440, 900], ["tablet", 768, 1024], ["mobile", 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    await page.goto(`${base}/?direction=${direction}`, { waitUntil: "networkidle" });
    await settle(page);
    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const over = [...document.querySelectorAll("body *")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > window.innerWidth + 1;
      }).slice(0, 5).map((el) => `${el.tagName}.${el.className}`);
      return {
        scrollWidth: doc.scrollWidth,
        innerWidth: window.innerWidth,
        scrollHeight: doc.scrollHeight,
        innerHeight: window.innerHeight,
        over,
        visibleNav: getComputedStyle(document.querySelector(".sidebar")).display !== "none",
        visibleMobileAgenda: getComputedStyle(document.querySelector(".mobile-agenda")).display !== "none",
        eventCount: document.querySelectorAll(".event").length,
        title: document.querySelector(".detail-title")?.textContent,
      };
    });
    await page.screenshot({ path: path.join(out, `${label}-${direction}.png`), fullPage: false });
    check(`${direction}/${label}: нет горизонтального переполнения`, metrics.scrollWidth <= metrics.innerWidth, `scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}${metrics.over.length ? `, over=${metrics.over.join(" | ")}` : ""}`);
    check(`${direction}/${label}: нет ошибок консоли`, errors.length === 0, errors.join(" | "));
    if (label === "desktop") {
      check(`${direction}/desktop: видна боковая навигация и инспектор`, metrics.visibleNav && !metrics.visibleMobileAgenda && metrics.eventCount === 12, `events=${metrics.eventCount}`);
    } else {
      check(`${direction}/${label}: мобильная повестка активна, сайдбар скрыт`, metrics.visibleMobileAgenda && !metrics.visibleNav, `events=${metrics.eventCount}`);
    }
    await page.close();
  }
}

/* Interaction flow at desktop */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  await page.goto(base, { waitUntil: "networkidle" });
  await settle(page);
  check("desktop: стартовый выбранный урок", (await page.locator(".detail-title").first().textContent()) === "Задачи с параметром");

  // Select another event
  await page.locator(".event", { hasText: "Дроби и проценты" }).click();
  await settle(page);
  check("desktop: клик по событию обновляет инспектор", (await page.locator(".detail-title").textContent())?.includes("Дроби и проценты"));
  check("desktop: инспектор переключился на вторник", (await page.locator(".inspector-head h2").textContent())?.includes("Вторник"));

  // Outcome validation + save
  await page.locator(".inspector .detail-actions button").click();
  await page.locator("dialog[open]").waitFor();
  check("outcome: диалог открылся", await page.locator("dialog[open] #outcome-title").isVisible());
  await page.locator("#outcome-price").fill("0");
  await page.locator("dialog[open] button[type=submit]").click();
  check("outcome: ошибка цены 0 показана", (await page.locator("#outcome-price-error").textContent())?.includes("больше 0"));
  check("outcome: диалог остался открыт после ошибки", await page.locator("dialog[open]").isVisible());
  await page.locator("#outcome-price").fill("2300");
  await page.locator("dialog[open] .radio-pill", { hasText: "Проведён" }).click();
  await page.locator("dialog[open] button[type=submit]").click();
  await page.waitForTimeout(250);
  check("outcome: диалог закрыт после сохранения", (await page.locator("dialog[open]").count()) === 0);
  check("outcome: тост подтверждает сохранение", (await page.locator(".toast").textContent())?.includes("Итоги урока сохранены"));
  check("outcome: статус стал «Проведён»", (await page.locator(".inspector .detail-card .chip").first().textContent())?.includes("Проведён"));
  check("outcome: цена обновилась", (await page.locator(".inspector .detail-meta").textContent())?.includes("2 300 ₽"));
  await page.screenshot({ path: path.join(out, "desktop-outcome-saved.png") });

  // New lesson validation + save
  await page.locator(".page-actions .btn--primary").click();
  await page.locator("dialog[open]").waitFor();
  check("new: диалог открылся", await page.locator("dialog[open] #new-lesson-title").isVisible());
  await page.locator("dialog[open] button[type=submit]").click();
  check("new: пустое название — ошибка", (await page.locator("#new-title-error").textContent())?.includes("Введите название"));
  await page.locator("#new-title").fill("Подготовка к контрольной");
  await page.locator("#new-student").selectOption("u2");
  await page.locator("#new-day").selectOption("4");
  await page.locator("#new-time").selectOption("14:00");
  await page.locator("#new-duration").selectOption("60");
  await page.locator("#new-price").fill("2100");
  await page.locator("dialog[open] button[type=submit]").click();
  await page.waitForTimeout(250);
  check("new: диалог закрыт после сохранения", (await page.locator("dialog[open]").count()) === 0);
  check("new: тост подтверждает добавление", (await page.locator(".toast").textContent())?.includes("Урок добавлен в расписание"));
  check("new: новый урок выбран в инспекторе", (await page.locator(".detail-title").textContent())?.includes("Подготовка к контрольной"));
  check("new: событий стало 13", (await page.locator(".event").count()) === 13);
  const newEvent = page.locator(".event", { hasText: "Подготовка к контрольной" });
  check("new: событие на пятнице 14:00", (await newEvent.getAttribute("aria-label"))?.includes("Пятница, 14:00–15:00"));
  await page.screenshot({ path: path.join(out, "desktop-new-lesson.png") });

  // Filter
  await page.locator(".calendar-layout .select-compact").selectOption("u2");
  await settle(page);
  check("filter: осталось 4 урока ученицы (три исходных и новый)", (await page.locator(".event").count()) === 4);
  await page.locator(".calendar-layout .select-compact").selectOption("all");
  await settle(page);

  // Week navigation + empty state
  await page.getByRole("button", { name: "Следующая неделя" }).click();
  await settle(page);
  check("week: пустая неделя показывает пояснение", (await page.locator(".app-frame .state-panel:visible h2").textContent())?.includes("На этой неделе уроков нет"));
  await page.locator(".app-frame .state-panel:visible .btn--primary").click();
  await settle(page);
  check("week: возврат к текущей неделе", (await page.locator(".event").count()) === 13);

  // Views
  await page.getByRole("button", { name: "Месяц", exact: true }).click();
  await settle(page);
  check("month: 42 ячейки", (await page.locator(".calendar-card .month-cell").count()) === 42);
  await page.screenshot({ path: path.join(out, "desktop-month.png") });
  await page.getByRole("button", { name: "День", exact: true }).click();
  await settle(page);
  check("day: один столбец в сетке", (await page.locator(".calendar-card .day-column").count()) === 1);
  await page.getByRole("button", { name: "Неделя", exact: true }).click();
  await settle(page);

  // Lab states
  for (const [value, expected] of [["loading", "Загружаем расписание"], ["empty", "Расписание пока пустое"], ["error", "Не удалось загрузить расписание"], ["forbidden", "Расписание недоступно для этой роли"], ["long", "Математика: подготовка к ОГЭ"]]) {
    await page.locator("#lab-state").selectOption(value);
    await settle(page);
    const text = await page.locator(".app-frame").innerText();
    check(`state ${value}: ожидаемый текст`, text.includes(expected), expected);
    if (value === "error") {
      check("error: показан alert", (await page.locator(".app-frame [role=alert]").count()) > 0);
      await page.screenshot({ path: path.join(out, "desktop-state-error.png") });
      await page.locator(".app-frame .state-panel .btn--primary").click();
      await settle(page);
      check("error: «Повторить» возвращает расписание", (await page.locator(".event").count()) > 0);
    } else if (value === "forbidden") {
      await page.screenshot({ path: path.join(out, "desktop-state-forbidden.png") });
      await page.locator(".app-frame .state-panel .btn--primary").click();
      await settle(page);
    } else if (value === "empty") {
      await page.screenshot({ path: path.join(out, "desktop-state-empty.png") });
    } else if (value === "loading") {
      check("loading: есть aria-busy и skeleton", (await page.locator("[aria-busy=true]").count()) > 0);
      await page.screenshot({ path: path.join(out, "desktop-state-loading.png") });
    } else if (value === "long") {
      check("long: длинное значение не ломает инспектор", (await page.locator(".detail-title").textContent())?.includes("Математика: подготовка"));
      await page.screenshot({ path: path.join(out, "desktop-state-long.png") });
    }
  }
  await page.locator("#lab-state").selectOption("normal");
  await settle(page);
  check("desktop: нет ошибок консоли за интерактивный прогон", errors.length === 0, errors.join(" | "));
  await page.close();
}

/* Mobile interaction */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  await page.goto(`${base}/?direction=paper`, { waitUntil: "networkidle" });
  await settle(page);
  check("mobile: нижняя навигация видна", await page.locator(".mobile-tabs").isVisible());
  check("mobile: есть 7 вкладок дней", (await page.locator(".day-tab").count()) === 7);
  await page.locator(".day-tab", { hasText: "Вт" }).click();
  await settle(page);
  check("mobile: во вторник 3 урока", (await page.locator(".mobile-lesson").count()) === 3);
  check("mobile: раскрыт первый урок выбранного дня", (await page.locator(".mobile-lesson.is-selected").count()) === 1);
  await page.locator(".mobile-lesson", { hasText: "Разговорная практика" }).locator(".mobile-lesson-main").click();
  await settle(page);
  check("mobile: клик раскрывает урок", (await page.locator(".mobile-lesson.is-selected").textContent())?.includes("Разговорная практика"));
  await page.locator(".mobile-lesson.is-selected .btn--primary").click();
  await page.locator("dialog[open]").waitFor();
  await page.screenshot({ path: path.join(out, "mobile-outcome-dialog.png") });
  await page.locator("dialog[open] .modal-close").click();
  await settle(page);
  await page.locator(".mobile-tabs .tab-item", { hasText: "Расписание" }).click();
  await settle(page);
  const toolbarButtons = page.locator(".mobile-agenda .seg-btn");
  await toolbarButtons.filter({ hasText: "Месяц" }).click();
  await settle(page);
  check("mobile: месяц показывает 42 ячейки", (await page.locator(".mobile-agenda .month-cell").count()) === 42);
  const overflowMonth = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("mobile: месяц без горизонтального переполнения", overflowMonth <= 0, `overflow=${overflowMonth}`);
  check("mobile: ошибок консоли нет", errors.length === 0, errors.join(" | "));
  await page.close();
}

await browser.close();
console.log(`\nSUMMARY: ${results.filter((r) => r.ok).length}/${results.length} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `- ${f}`).join("\n"));
  process.exitCode = 1;
}
