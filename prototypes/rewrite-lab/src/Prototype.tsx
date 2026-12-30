import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { addDays, format } from "date-fns";
import { ru } from "date-fns/locale";

type Direction = "paper" | "graphite";
type ScreenState = "normal" | "loading" | "empty" | "error" | "forbidden" | "long";
type ViewMode = "day" | "week" | "month";
type LessonStatus = "scheduled" | "completed" | "cancelled";
type Attendance = "present" | "absent" | "late" | "excused";
type IconName =
  | "home"
  | "calendar"
  | "users"
  | "book"
  | "chart"
  | "settings"
  | "plus"
  | "chevronLeft"
  | "chevronRight"
  | "close"
  | "check"
  | "alert"
  | "info"
  | "lock";

interface Lesson {
  id: string;
  day: number;
  start: string;
  duration: number;
  title: string;
  participants: string[];
  kind: "individual" | "group";
  price: number;
  paid: boolean;
  status: LessonStatus;
  note?: string;
  attendance?: Record<string, Attendance>;
}

const BASE_MONDAY = new Date(2026, 11, 28);
const SLOT_HEIGHT = 52;
const OPEN_HOUR = 9;
const CLOSE_HOUR = 19;
const DAY_NAMES = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];
const DAY_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const VIEW_LABELS: Record<ViewMode, string> = { day: "День", week: "Неделя", month: "Месяц" };
const STATE_LABELS: Record<ScreenState, string> = {
  normal: "Обычное",
  loading: "Загрузка",
  empty: "Пусто",
  error: "Ошибка загрузки",
  forbidden: "Нет доступа",
  long: "Длинные значения",
};

const STUDENTS: Record<string, string> = {
  u1: "Миша Орлов",
  u2: "Алиса Ким",
  u3: "Данил Волков",
  u4: "Софья Лебедева",
  long: "Александра Константиновна Морозова-Волкова",
};

const BASE_LESSONS: Lesson[] = [
  { id: "l1", day: 0, start: "10:00", duration: 60, title: "Задачи с параметром", participants: ["u1"], kind: "individual", price: 2000, paid: true, status: "scheduled", note: "Подготовка к ОГЭ · разбор №18" },
  { id: "l2", day: 0, start: "12:30", duration: 60, title: "Английский: устная часть", participants: ["u2"], kind: "individual", price: 1800, paid: true, status: "scheduled", note: "Speaking Part 2" },
  { id: "l3", day: 0, start: "16:00", duration: 90, title: "Алгоритмы и структуры данных", participants: ["u3"], kind: "individual", price: 2700, paid: false, status: "scheduled", note: "Подготовка к ЕГЭ · задача 27" },
  { id: "l4", day: 1, start: "09:00", duration: 60, title: "Дроби и проценты", participants: ["u4"], kind: "individual", price: 1500, paid: true, status: "scheduled" },
  { id: "l5", day: 1, start: "11:00", duration: 90, title: "Разбор пробного варианта", participants: ["u1", "u4"], kind: "group", price: 3600, paid: false, status: "scheduled", note: "Мини-группа по математике" },
  { id: "l6", day: 1, start: "17:00", duration: 60, title: "Разговорная практика", participants: ["u2"], kind: "individual", price: 1500, paid: true, status: "scheduled" },
  { id: "l7", day: 2, start: "10:00", duration: 60, title: "Геометрия: планиметрия", participants: ["u1"], kind: "individual", price: 2000, paid: true, status: "scheduled" },
  { id: "l8", day: 2, start: "15:00", duration: 60, title: "Письмо: структура эссе", participants: ["u2"], kind: "individual", price: 1800, paid: true, status: "scheduled" },
  { id: "l9", day: 2, start: "18:00", duration: 60, title: "Динамическое программирование", participants: ["u3"], kind: "individual", price: 2700, paid: true, status: "scheduled" },
  { id: "l10", day: 3, start: "11:00", duration: 60, title: "Текстовые задачи", participants: ["u4"], kind: "individual", price: 1500, paid: true, status: "scheduled" },
  { id: "l11", day: 3, start: "16:00", duration: 90, title: "Практикум по графам", participants: ["u3"], kind: "individual", price: 2700, paid: false, status: "scheduled" },
  { id: "l12", day: 4, start: "11:00", duration: 90, title: "Пробный экзамен: разбор", participants: ["u1"], kind: "individual", price: 3000, paid: false, status: "scheduled" },
];

const LONG_TITLE = "Математика: подготовка к ОГЭ, разбор задач с параметром, геометрией и текстовыми задачами повышенной сложности";
const LONG_NOTE = "Особое внимание — оформлению развёрнутой части и проверке вычислений. Перенести занятие при необходимости.";

const WEEK_LABELS: Record<number, string> = {
  [-2]: "14–20 декабря",
  [-1]: "21–27 декабря",
  0: "28 декабря — 3 января",
  1: "4–10 января",
  2: "11–17 января",
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const base = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "home":
      return <svg {...base}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></svg>;
    case "calendar":
      return <svg {...base}><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
    case "users":
      return <svg {...base}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><path d="M16 5.2a3 3 0 0 1 0 5.6M17.5 14.7c2.1.6 3.5 2.5 3.5 5.3" /></svg>;
    case "book":
      return <svg {...base}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v16M8 8h8M8 12h6" /></svg>;
    case "chart":
      return <svg {...base}><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6M20 16v-8" /></svg>;
    case "settings":
      return <svg {...base}><path d="M4 7h10M18 7h2M4 12h2M10 12h10M4 17h6M14 17h6" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="12" cy="17" r="2" /></svg>;
    case "plus":
      return <svg {...base}><path d="M12 5v14M5 12h14" /></svg>;
    case "chevronLeft":
      return <svg {...base}><path d="m14.5 6-6 6 6 6" /></svg>;
    case "chevronRight":
      return <svg {...base}><path d="m9.5 6 6 6-6 6" /></svg>;
    case "close":
      return <svg {...base}><path d="m6 6 12 12M18 6 6 18" /></svg>;
    case "check":
      return <svg {...base}><path d="m5 12.5 4.5 4.5L19 7" /></svg>;
    case "alert":
      return <svg {...base}><path d="M12 3 2.8 19.5h18.4z" /><path d="M12 9v5M12 17.2v.3" /></svg>;
    case "info":
      return <svg {...base}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.7v.3" /></svg>;
    case "lock":
      return <svg {...base}><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.5" /></svg>;
  }
}

function money(value: number): string {
  return value.toLocaleString("ru-RU").replace(/\u00A0/g, " ");
}

function parseStart(start: string): { minutes: number; label: string } {
  const [h, m] = start.split(":").map(Number);
  return { minutes: h * 60 + m, label: start };
}

function endLabel(lesson: Lesson): string {
  const { minutes } = parseStart(lesson.start);
  const total = minutes + lesson.duration;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function dateOfDay(day: number): Date {
  return addDays(BASE_MONDAY, day);
}

function dateLabel(day: number): string {
  return format(dateOfDay(day), "d MMM", { locale: ru }).replace(".", "");
}

function statusChip(lesson: Lesson): { label: string; tone: string; dot: string } {
  if (lesson.status === "cancelled") return { label: "Отменён", tone: "chip--danger", dot: "status-dot--danger" };
  if (lesson.status === "completed") return { label: "Проведён", tone: "chip--info", dot: "status-dot--info" };
  if (lesson.paid) return { label: "Оплачен", tone: "chip--ok", dot: "status-dot--ok" };
  return { label: "Ожидает оплаты", tone: "chip--warn", dot: "status-dot--warn" };
}

function weekLabel(offset: number): string {
  return WEEK_LABELS[offset] ?? WEEK_LABELS[0];
}

/* ---------- Toolbar ---------- */
interface ToolbarProps {
  viewMode: ViewMode;
  onViewMode: (view: ViewMode) => void;
  weekOffset: number;
  onWeek: (delta: number) => void;
  onToday: () => void;
  filter: string;
  onFilter: (value: string) => void;
  filterOptions: { id: string; name: string }[];
  onNewLesson: () => void;
}

function Toolbar({ viewMode, onViewMode, weekOffset, onWeek, onToday, filter, onFilter, filterOptions, onNewLesson }: ToolbarProps) {
  const dateText = viewMode === "month" ? "Декабрь 2026" : weekLabel(weekOffset);
  return (
    <div className="toolbar">
      <div className="segmented" role="group" aria-label="Вид календаря">
        {(["day", "week", "month"] as ViewMode[]).map((view) => (
          <button key={view} type="button" className="seg-btn" aria-pressed={viewMode === view} onClick={() => onViewMode(view)}>
            {VIEW_LABELS[view]}
          </button>
        ))}
      </div>
      {viewMode !== "month" && (
        <div className="date-nav">
          <button type="button" className="btn btn--ghost btn--sm btn--icon" aria-label="Предыдущая неделя" onClick={() => onWeek(-1)} disabled={weekOffset <= -2}>
            <Icon name="chevronLeft" size={16} />
          </button>
          <span className="date-label" aria-live="polite">{dateText}</span>
          <button type="button" className="btn btn--ghost btn--sm btn--icon" aria-label="Следующая неделя" onClick={() => onWeek(1)} disabled={weekOffset >= 2}>
            <Icon name="chevronRight" size={16} />
          </button>
        </div>
      )}
      {viewMode !== "month" && (
        <button type="button" className="btn btn--ghost btn--sm" onClick={onToday}>Сегодня</button>
      )}
      <span className="toolbar-spacer" />
      <label className="filter-label">
        <span>Ученик</span>
        <select className="select-compact" value={filter} onChange={(event) => onFilter(event.target.value)} aria-label="Фильтр по ученику">
          <option value="all">Все ученики</option>
          {filterOptions.map((student) => (
            <option key={student.id} value={student.id}>{student.name}</option>
          ))}
        </select>
      </label>
      <button type="button" className="btn btn--secondary btn--sm" onClick={onNewLesson}>
        <Icon name="plus" size={15} />
        Урок
      </button>
    </div>
  );
}

/* ---------- Week / day board ---------- */
interface BoardProps {
  days: number[];
  lessons: Lesson[];
  selectedDay: number;
  selectedLessonId: string | null;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectDay?: (day: number) => void;
}

function WeekBoard({ days, lessons, selectedLessonId, onSelectLesson, onSelectDay }: BoardProps) {
  const hours = Array.from({ length: CLOSE_HOUR - OPEN_HOUR }, (_, index) => OPEN_HOUR + index);
  const columns = `50px repeat(${days.length}, minmax(0, 1fr))`;
  return (
    <div className="week-board">
      <div className="week-head" style={{ gridTemplateColumns: columns }}>
        <div className="week-head-corner" aria-hidden="true" />
        {days.map((day) => (
          <div key={day} className={`day-head${day === 0 ? " day-head--today" : ""}`}>
            <span className="day-weekday">{DAY_SHORT[day]}</span>
            <span className="day-number">{format(dateOfDay(day), "d")}</span>
            {onSelectDay && (
              <button type="button" className="sr-only" onClick={() => onSelectDay(day)}>Открыть {DAY_NAMES[day]}</button>
            )}
          </div>
        ))}
      </div>
      <div className="week-body" style={{ gridTemplateColumns: columns }}>
        <div className="time-gutter" aria-hidden="true">
          {hours.map((hour) => (
            <span key={hour} className="time-label" style={{ top: (hour - OPEN_HOUR) * SLOT_HEIGHT }}>{String(hour).padStart(2, "0")}:00</span>
          ))}
        </div>
        {days.map((day) => (
          <div key={day} className="day-column" aria-label={`${DAY_NAMES[day]}, ${dateLabel(day)}`}>
            {lessons.filter((lesson) => lesson.day === day).map((lesson) => {
              const start = parseStart(lesson.start);
              const top = ((start.minutes - OPEN_HOUR * 60) / 60) * SLOT_HEIGHT + 2;
              const height = Math.max(36, (lesson.duration / 60) * SLOT_HEIGHT - 4);
              const compact = lesson.duration < 75;
              const tiny = lesson.duration <= 45;
              const tone = statusChip(lesson);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  className={`event${lesson.kind === "group" ? " event--group" : ""}${compact ? " event--compact" : ""}${tiny ? " event--tiny" : ""}${lesson.status === "cancelled" ? " event--cancelled" : ""}${lesson.paid ? " event--paid" : ""}${selectedLessonId === lesson.id ? " is-selected" : ""}`}
                  style={{ top, height }}
                  aria-pressed={selectedLessonId === lesson.id}
                  aria-label={`${DAY_NAMES[day]}, ${lesson.start}–${endLabel(lesson)}, ${lesson.participants.map((id) => STUDENTS[id] ?? id).join(", ")}, ${lesson.title}. ${tone.label}`}
                  title={`${lesson.start}–${endLabel(lesson)} · ${lesson.title}`}
                  onClick={() => onSelectLesson(lesson)}
                >
                  <span className="event-time">{lesson.start}–{endLabel(lesson)}</span>
                  <span className="event-title">{lesson.title}</span>
                  <span className="event-meta">{lesson.participants.map((id) => STUDENTS[id] ?? id).join(", ")}{lesson.kind === "group" ? " · группа" : ""}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Month view ---------- */
function MonthView({ lessons, onOpenLesson }: { lessons: Lesson[]; onOpenLesson: (lesson: Lesson) => void }) {
  const cells = Array.from({ length: 42 }, (_, index) => addDays(new Date(2026, 10, 30), index));
  const lessonsByDay = new Map<number, Lesson[]>();
  for (const lesson of lessons) {
    const list = lessonsByDay.get(lesson.day) ?? [];
    list.push(lesson);
    lessonsByDay.set(lesson.day, list);
  }
  return (
    <div className="month-view">
      <div className="month-head" aria-hidden="true">
        {DAY_SHORT.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="month-grid" role="group" aria-label="Декабрь 2026">
        {cells.map((date) => {
          const inMonth = date.getMonth() === 11;
          const dayIndex = Math.round((date.getTime() - BASE_MONDAY.getTime()) / 86400000);
          const list = inMonth && dayIndex >= 0 && dayIndex <= 4 ? lessonsByDay.get(dayIndex) ?? [] : [];
          const isToday = inMonth && date.getDate() === 28;
          return (
            <div key={date.toISOString()} className={`month-cell${!inMonth ? " month-cell--outside" : ""}${isToday ? " month-cell--today" : ""}${list.length ? " month-cell--has" : ""}`} aria-label={`${format(date, "d MMMM", { locale: ru })}${list.length ? `, занятий: ${list.length}` : ""}`}>
              <span className="month-date">{date.getDate()}</span>
              {list.length > 0 && (
                <button type="button" className="month-lessons" onClick={() => onOpenLesson(list[0])} aria-label={`Открыть занятия ${format(date, "d MMMM", { locale: ru })}`}>
                  {list.slice(0, 2).map((lesson) => <span key={lesson.id} className="month-lesson">{lesson.start} · {lesson.title}</span>)}
                  {list.length > 2 && <span className="month-more">ещё {list.length - 2}</span>}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Lesson detail ---------- */
function LessonDetail({ lesson, onOutcome }: { lesson: Lesson; onOutcome: (lesson: Lesson) => void }) {
  const tone = statusChip(lesson);
  const names = lesson.participants.map((id) => STUDENTS[id] ?? id);
  return (
    <div className="detail-card">
      <div className="detail-kicker">
        <span className={`chip ${tone.tone}`}><span className={`status-dot ${tone.dot}`} />{tone.label}</span>
        <span className="chip chip--accent">{lesson.kind === "group" ? "Группа" : "Индивидуально"}</span>
      </div>
      <h3 className="detail-title">{lesson.title}</h3>
      <dl className="detail-meta">
        <div className="detail-meta-row">
          <dt>Время</dt>
          <dd>{dateLabel(lesson.day)}, {lesson.start}–{endLabel(lesson)} · {lesson.duration} мин</dd>
        </div>
        <div className="detail-meta-row">
          <dt>{names.length > 1 ? "Ученики" : "Ученик"}</dt>
          <dd className="participant-line">
            {names.map((name) => <span key={name}>{name}</span>)}
            {lesson.attendance && Object.keys(lesson.attendance).length > 0 && (
              <span className="chip chip--info">Посещение отмечено</span>
            )}
          </dd>
        </div>
        <div className="detail-meta-row">
          <dt>Стоимость</dt>
          <dd>{money(lesson.price)} ₽{lesson.kind === "group" ? " · за группу" : ""}</dd>
        </div>
        {lesson.note && (
          <div className="detail-meta-row">
            <dt>Заметка</dt>
            <dd>{lesson.note}</dd>
          </div>
        )}
      </dl>
      <div className="detail-actions">
        <button type="button" className="btn btn--primary btn--sm" onClick={() => onOutcome(lesson)}>
          <Icon name="check" size={15} />
          {lesson.status === "scheduled" ? "Итоги урока" : "Изменить итоги"}
        </button>
      </div>
      <p className="detail-hint">Прототип: изменения сохраняются до перезагрузки страницы и не трогают данные приложения.</p>
    </div>
  );
}

/* ---------- State panels ---------- */
function StatePanel({ tone = "accent", icon, title, text, actions, code }: { tone?: "accent" | "danger" | "muted"; icon: IconName; title: string; text: string; actions?: ReactNode; code?: string }) {
  return (
    <div className="state-panel" role={tone === "danger" ? "alert" : undefined}>
      <div className={`state-icon${tone === "danger" ? " state-icon--danger" : tone === "muted" ? " state-icon--muted" : ""}`}><Icon name={icon} size={22} /></div>
      <h2>{title}</h2>
      <p>{text}</p>
      {actions && <div className="state-actions">{actions}</div>}
      {code && <span className="error-code">{code}</span>}
    </div>
  );
}

function LoadingState() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Загружаем расписание…</span>
      <div className="skeleton-summary">
        {[0, 1, 2, 3].map((item) => <div key={item} className="skeleton-stat"><span className="skeleton" /><span className="skeleton" /></div>)}
      </div>
      <div className="skeleton-toolbar"><span className="skeleton" /><span className="skeleton" /></div>
      <div className="skeleton-layout">
        <div className="skeleton skeleton-grid" />
        <div className="skeleton-side"><span className="skeleton" /><span className="skeleton" /><span className="skeleton" /></div>
      </div>
    </div>
  );
}

/* ---------- Dialog & forms ---------- */
function Modal({ titleId, onClose, children }: { titleId: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
    >
      <div className="modal-inner">{children}</div>
    </dialog>
  );
}

function OutcomeDialog({ lesson, onClose, onSave }: { lesson: Lesson; onClose: () => void; onSave: (lesson: Lesson) => void }) {
  const [status, setStatus] = useState<LessonStatus>(lesson.status === "cancelled" ? "cancelled" : "completed");
  const [attendance, setAttendance] = useState<Record<string, Attendance>>(() => {
    const initial: Record<string, Attendance> = {};
    for (const id of lesson.participants) initial[id] = lesson.attendance?.[id] ?? "present";
    return initial;
  });
  const [paid, setPaid] = useState(lesson.paid);
  const [price, setPrice] = useState(String(lesson.price));
  const [errors, setErrors] = useState<{ price?: string }>({});
  const names = lesson.participants.map((id) => STUDENTS[id] ?? id);

  function submit(event: FormEvent) {
    event.preventDefault();
    const numericPrice = Number(price.replace(",", "."));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setErrors({ price: "Укажите стоимость больше 0 ₽" });
      return;
    }
    onSave({ ...lesson, status, paid, price: Math.round(numericPrice), attendance: status === "completed" ? attendance : {} });
  }

  return (
    <Modal titleId="outcome-title" onClose={onClose}>
      <div className="modal-head">
        <div>
          <p className="eyebrow">Итоги занятия</p>
          <h2 id="outcome-title">Итоги урока</h2>
          <p className="modal-sub">{lesson.title} · {dateLabel(lesson.day)}, {lesson.start}–{endLabel(lesson)}</p>
        </div>
        <button type="button" className="btn btn--ghost btn--icon modal-close" onClick={onClose} aria-label="Закрыть окно итогов"><Icon name="close" size={18} /></button>
      </div>
      <form className="modal-body" onSubmit={submit} noValidate>
        <div className="field">
          <span className="field-label" id="lesson-status-label">Статус урока</span>
          <div className="radio-pills" role="group" aria-labelledby="lesson-status-label">
            <label className="radio-pill"><input type="radio" name="status" value="completed" checked={status === "completed"} onChange={() => setStatus("completed")} /><span>Проведён</span></label>
            <label className="radio-pill"><input type="radio" name="status" value="cancelled" checked={status === "cancelled"} onChange={() => setStatus("cancelled")} /><span>Отменён</span></label>
          </div>
          <p className="field-hint">Награда начисляется только за проведённый урок и присутствие ученика.</p>
        </div>

        {status === "completed" ? (
          <div className="field">
            <span className="field-label">Посещение</span>
            <div className="attendance-list">
              {lesson.participants.map((id) => (
                <div className="attendance-row" key={id}>
                  <span className="attendance-name">{STUDENTS[id] ?? id}</span>
                  <select className="select" aria-label={`Посещение: ${STUDENTS[id] ?? id}`} value={attendance[id]} onChange={(event) => setAttendance({ ...attendance, [id]: event.target.value as Attendance })}>
                    <option value="present">Присутствовал</option>
                    <option value="absent">Отсутствовал</option>
                    <option value="late">Опоздал</option>
                    <option value="excused">Уважительная причина</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="cancelled-note">Для отменённого урока посещение не отмечается.</p>
        )}

        <div className="form-row">
          <div className="field">
            <label htmlFor="outcome-price">Стоимость, ₽</label>
            <input id="outcome-price" className="input" type="number" inputMode="decimal" min="0" step="50" value={price} onChange={(event) => { setPrice(event.target.value); setErrors({}); }} aria-invalid={Boolean(errors.price)} aria-describedby={errors.price ? "outcome-price-error" : undefined} />
            {errors.price && <p id="outcome-price-error" className="field-error" role="alert">{errors.price}</p>}
          </div>
          <div className="field">
            <span className="field-label">Оплата</span>
            <div className="check-row">
              <input id="outcome-paid" type="checkbox" checked={paid} onChange={(event) => setPaid(event.target.checked)} />
              <label htmlFor="outcome-paid">Ученик оплатил<small>{paid ? "Сумма будет учитываться как оплаченная" : "Урок остаётся в долге"}</small></label>
            </div>
          </div>
        </div>

        <div className="modal-foot">
          <button type="button" className="btn btn--secondary" onClick={onClose}>Отмена</button>
          <button type="submit" className="btn btn--primary">Сохранить итоги</button>
        </div>
      </form>
    </Modal>
  );
}

function NewLessonDialog({ onClose, onSave }: { onClose: () => void; onSave: (lesson: Lesson) => void }) {
  const [title, setTitle] = useState("");
  const [participant, setParticipant] = useState("u1");
  const [day, setDay] = useState(0);
  const [time, setTime] = useState("14:00");
  const [duration, setDuration] = useState(60);
  const [price, setPrice] = useState("2000");
  const [errors, setErrors] = useState<{ title?: string; price?: string; time?: string }>({});

  function submit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: { title?: string; price?: string; time?: string } = {};
    if (!title.trim()) nextErrors.title = "Введите название урока";
    const numericPrice = Number(price.replace(",", "."));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) nextErrors.price = "Укажите стоимость больше 0 ₽";
    const start = parseStart(time).minutes;
    if (start < OPEN_HOUR * 60 || start + duration > CLOSE_HOUR * 60) nextErrors.time = "Урок должен укладываться в сетку с 09:00 до 19:00";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSave({
      id: `new-${Date.now()}`,
      day,
      start: time,
      duration,
      title: title.trim(),
      participants: [participant],
      kind: "individual",
      price: Math.round(numericPrice),
      paid: false,
      status: "scheduled",
    });
  }

  return (
    <Modal titleId="new-lesson-title" onClose={onClose}>
      <div className="modal-head">
        <div>
          <p className="eyebrow">Расписание</p>
          <h2 id="new-lesson-title">Новый урок</h2>
          <p className="modal-sub">Быстрое создание разового занятия. Остальные параметры можно добавить в карточке урока.</p>
        </div>
        <button type="button" className="btn btn--ghost btn--icon modal-close" onClick={onClose} aria-label="Закрыть окно нового урока"><Icon name="close" size={18} /></button>
      </div>
      <form className="modal-body" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="new-title">Название урока</label>
          <input id="new-title" className="input" placeholder="Например, Подготовка к контрольной" value={title} onChange={(event) => { setTitle(event.target.value); setErrors((prev) => ({ ...prev, title: undefined })); }} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "new-title-error" : undefined} />
          {errors.title && <p id="new-title-error" className="field-error" role="alert">{errors.title}</p>}
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="new-student">Ученик</label>
            <select id="new-student" className="select" value={participant} onChange={(event) => setParticipant(event.target.value)}>
              {Object.entries(STUDENTS).filter(([id]) => id !== "long").map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="new-day">День недели</label>
            <select id="new-day" className="select" value={day} onChange={(event) => setDay(Number(event.target.value))}>
              {[0, 1, 2, 3, 4].map((index) => <option key={index} value={index}>{DAY_NAMES[index]}, {dateLabel(index)}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="new-time">Время начала</label>
            <select id="new-time" className="select" value={time} onChange={(event) => { setTime(event.target.value); setErrors((prev) => ({ ...prev, time: undefined })); }} aria-invalid={Boolean(errors.time)}>
              {Array.from({ length: 20 }, (_, index) => {
                const minutes = OPEN_HOUR * 60 + index * 30;
                const value = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
                return <option key={value} value={value}>{value}</option>;
              })}
            </select>
          </div>
          <div className="field">
            <label htmlFor="new-duration">Длительность</label>
            <select id="new-duration" className="select" value={duration} onChange={(event) => { setDuration(Number(event.target.value)); setErrors((prev) => ({ ...prev, time: undefined })); }}>
              <option value={45}>45 минут</option>
              <option value={60}>60 минут</option>
              <option value={90}>90 минут</option>
            </select>
          </div>
        </div>
        {errors.time && <p className="field-error" role="alert">{errors.time}</p>}
        <div className="field">
          <label htmlFor="new-price">Стоимость, ₽</label>
          <input id="new-price" className="input" type="number" inputMode="decimal" min="0" step="50" value={price} onChange={(event) => { setPrice(event.target.value); setErrors((prev) => ({ ...prev, price: undefined })); }} aria-invalid={Boolean(errors.price)} aria-describedby={errors.price ? "new-price-error" : undefined} />
          {errors.price && <p id="new-price-error" className="field-error" role="alert">{errors.price}</p>}
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn--secondary" onClick={onClose}>Отмена</button>
          <button type="submit" className="btn btn--primary">Добавить урок</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Main prototype ---------- */
function initialDirection(): Direction {
  return new URLSearchParams(window.location.search).get("direction") === "graphite" ? "graphite" : "paper";
}

function initialScreenState(): ScreenState {
  const value = new URLSearchParams(window.location.search).get("state");
  return value && value in STATE_LABELS ? (value as ScreenState) : "normal";
}

export function Prototype() {
  const [direction, setDirection] = useState<Direction>(initialDirection);
  const [screenState, setScreenState] = useState<ScreenState>(initialScreenState);
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [weekOffset, setWeekOffset] = useState(0);
  const [filter, setFilter] = useState("all");
  const [lessons, setLessons] = useState<Lesson[]>(BASE_LESSONS);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>("l1");
  const [selectedDay, setSelectedDay] = useState(0);
  const [outcomeLessonId, setOutcomeLessonId] = useState<string | null>(null);
  const [newLessonOpen, setNewLessonOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isSpecialState = screenState === "loading" || screenState === "error" || screenState === "forbidden";
  const effectiveLessons = useMemo(() => {
    if (screenState === "empty" || isSpecialState) return [];
    if (screenState === "long") {
      return lessons.map((lesson) => lesson.id === "l1" ? { ...lesson, title: LONG_TITLE, note: LONG_NOTE, participants: ["long"] } : lesson);
    }
    return lessons;
  }, [lessons, screenState, isSpecialState]);

  const filtered = useMemo(() => {
    if (weekOffset !== 0) return [];
    return effectiveLessons.filter((lesson) => filter === "all" || lesson.participants.includes(filter));
  }, [effectiveLessons, filter, weekOffset]);

  const filterOptions = useMemo(() => {
    const ids = new Set<string>();
    for (const lesson of effectiveLessons) for (const id of lesson.participants) ids.add(id);
    return Array.from(ids).map((id) => ({ id, name: STUDENTS[id] ?? id }));
  }, [effectiveLessons]);

  const filteredKey = filtered.map((lesson) => lesson.id).join(",");
  useEffect(() => {
    if (filtered.length === 0) {
      if (selectedLessonId !== null) setSelectedLessonId(null);
      return;
    }
    if (!selectedLessonId || !filtered.some((lesson) => lesson.id === selectedLessonId)) {
      const first = filtered[0];
      setSelectedLessonId(first.id);
      setSelectedDay(first.day);
    }
  }, [filteredKey, selectedLessonId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const selectedLesson = filtered.find((lesson) => lesson.id === selectedLessonId) ?? null;
  const dayLessons = filtered.filter((lesson) => lesson.day === selectedDay);
  const outcomeLesson = lessons.find((lesson) => lesson.id === outcomeLessonId) ?? null;
  const hours = filtered.reduce((sum, lesson) => sum + lesson.duration, 0) / 60;
  const paidTotal = filtered.filter((lesson) => lesson.paid && lesson.status !== "cancelled").reduce((sum, lesson) => sum + lesson.price, 0);
  const unpaidLessons = filtered.filter((lesson) => !lesson.paid && lesson.status !== "cancelled");
  const unpaidTotal = unpaidLessons.reduce((sum, lesson) => sum + lesson.price, 0);
  const summaryText = `${filtered.length} ${filtered.length === 1 ? "урок" : filtered.length > 1 && filtered.length < 5 ? "урока" : "уроков"}`;

  function chooseDay(day: number) {
    setSelectedDay(day);
    const first = filtered.find((lesson) => lesson.day === day) ?? null;
    setSelectedLessonId(first?.id ?? null);
  }

  function chooseLesson(lesson: Lesson) {
    setSelectedLessonId(lesson.id);
    setSelectedDay(lesson.day);
  }

  function changeWeek(delta: number) {
    const next = Math.min(2, Math.max(-2, weekOffset + delta));
    setWeekOffset(next);
    setFilter("all");
    setSelectedLessonId(null);
    setSelectedDay(0);
  }

  function changeView(view: ViewMode) {
    setViewMode(view);
    if (view === "month") setWeekOffset(0);
    if (view === "day" && selectedLesson) setSelectedDay(selectedLesson.day);
  }

  function goToday() {
    setScreenState("normal");
    setWeekOffset(0);
    setFilter("all");
    setViewMode("week");
    setSelectedLessonId("l1");
    setSelectedDay(0);
  }

  function changeFilter(value: string) {
    setFilter(value);
    setSelectedLessonId(null);
  }

  function changeScreenState(value: ScreenState) {
    setScreenState(value);
    setOutcomeLessonId(null);
    setNewLessonOpen(false);
    setToast(null);
  }

  function handleOutcomeSave(updated: Lesson) {
    setLessons((prev) => prev.map((lesson) => lesson.id === updated.id ? { ...lesson, status: updated.status, paid: updated.paid, price: updated.price, attendance: updated.attendance } : lesson));
    setOutcomeLessonId(null);
    setToast("Итоги урока сохранены");
  }

  function handleNewLesson(lesson: Lesson) {
    setLessons((prev) => [...prev, lesson]);
    setWeekOffset(0);
    setFilter("all");
    setViewMode("week");
    setSelectedDay(lesson.day);
    setSelectedLessonId(lesson.id);
    setScreenState("normal");
    setNewLessonOpen(false);
    setToast("Урок добавлен в расписание");
  }

  const dateTitle = viewMode === "month" ? "Декабрь 2026" : weekLabel(weekOffset);
  const filterIsNarrow = filter !== "all";
  const weekHasNoLessons = weekOffset !== 0;
  const emptyTitle = filterIsNarrow ? "Ничего не найдено" : weekHasNoLessons ? "На этой неделе уроков нет" : "Расписание пока пустое";
  const emptyText = filterIsNarrow
    ? "По выбранному ученику занятий на этой неделе нет. Сбросьте фильтр или создайте новый урок."
    : weekHasNoLessons
      ? "На выбранной неделе занятий нет. Вернитесь к текущей неделе или добавьте урок."
      : "Добавьте первый урок — он сразу появится в сетке расписания.";
  const emptyPrimary = filterIsNarrow
    ? <button type="button" className="btn btn--primary" onClick={() => changeFilter("all")}>Сбросить фильтр</button>
    : weekHasNoLessons
      ? <button type="button" className="btn btn--primary" onClick={() => changeWeek(-weekOffset)}>К текущей неделе</button>
      : <button type="button" className="btn btn--primary" onClick={() => setNewLessonOpen(true)}><Icon name="plus" size={15} />Новый урок</button>;
  const emptySecondary = filterIsNarrow || weekHasNoLessons
    ? <button type="button" className="btn btn--secondary" onClick={() => setNewLessonOpen(true)}><Icon name="plus" size={15} />Новый урок</button>
    : null;

  const toolbarProps: ToolbarProps = {
    viewMode,
    onViewMode: changeView,
    weekOffset,
    onWeek: changeWeek,
    onToday: goToday,
    filter,
    onFilter: changeFilter,
    filterOptions,
    onNewLesson: () => setNewLessonOpen(true),
  };

  function renderEmpty() {
    return <StatePanel icon={filterIsNarrow ? "users" : weekHasNoLessons ? "calendar" : "calendar"} title={emptyTitle} text={emptyText} actions={<>{emptyPrimary}{emptySecondary}</>} />;
  }

  function renderDayEmpty() {
    const isWeekend = selectedDay > 4;
    return (
      <StatePanel
        tone="muted"
        icon="calendar"
        title={isWeekend ? "Выходной свободен" : "В этот день уроков нет"}
        text={isWeekend ? "В будние дни расписание появится здесь. Можно добавить занятие и в выходной." : "Выберите другой день или добавьте урок на этот день."}
        actions={<><button type="button" className="btn btn--primary" onClick={() => setNewLessonOpen(true)}><Icon name="plus" size={15} />Новый урок</button><button type="button" className="btn btn--secondary" onClick={() => chooseDay(0)}>К понедельнику</button></>}
      />
    );
  }

  function renderMainContent() {
    const showMonth = viewMode === "month";

    if (showMonth) {
      return (
        <>
          <div className="calendar-layout">
            <div className="card calendar-card">
              <Toolbar {...toolbarProps} />
              <MonthView lessons={filtered} onOpenLesson={(lesson) => { chooseLesson(lesson); setViewMode("day"); }} />
              <div className="week-note"><span>Декабрь 2026 · выберите занятие, чтобы открыть день</span><span className="legend"><span className="legend-item"><span className="legend-swatch" />индивидуально</span><span className="legend-item"><span className="legend-swatch legend-swatch--group" />группа</span></span></div>
            </div>
            <aside className="card inspector" aria-label="Повестка дня">
              {selectedLesson ? (
                <>
                  <div className="inspector-head"><div><p className="eyebrow">Выбранный урок</p><h2>{dateLabel(selectedLesson.day)}</h2></div><span className="count-pill">{dayLessons.length}</span></div>
                  <LessonDetail lesson={selectedLesson} onOutcome={(lesson) => setOutcomeLessonId(lesson.id)} />
                </>
              ) : (
                <StatePanel tone="muted" icon="calendar" title="Нет выбранного урока" text="Выберите занятие в месяце, чтобы увидеть детали." />
              )}
            </aside>
          </div>
          <div className="mobile-agenda card">
            <Toolbar {...toolbarProps} />
            <MonthView lessons={filtered} onOpenLesson={(lesson) => { chooseLesson(lesson); setViewMode("day"); }} />
            <div className="week-note"><span>Декабрь 2026 · выберите занятие, чтобы открыть день</span></div>
          </div>
        </>
      );
    }

    if (filtered.length === 0) {
      return (
        <div className="card calendar-card">
          <Toolbar {...toolbarProps} />
          <div className="desktop-only-content">{renderEmpty()}</div>
          <div className="mobile-only-content mobile-empty">{renderEmpty()}</div>
        </div>
      );
    }

    const desktopDays = viewMode === "week" ? [0, 1, 2, 3, 4] : [selectedDay];
    const dayEmpty = viewMode === "day" && dayLessons.length === 0;

    return (
      <>
        <div className="calendar-layout">
          <section className="card calendar-card" aria-label="Сетка расписания">
            <Toolbar {...toolbarProps} />
            {dayEmpty ? renderDayEmpty() : (
              <>
                <WeekBoard days={desktopDays} lessons={filtered} selectedDay={selectedDay} selectedLessonId={selectedLessonId} onSelectLesson={chooseLesson} />
                <div className="week-note">
                  <span>{viewMode === "week" ? "Показаны будни, Пн–Пт" : `${DAY_NAMES[selectedDay]}, ${dateLabel(selectedDay)}`} · 09:00–19:00</span>
                  <span className="legend"><span className="legend-item"><span className="legend-swatch" />индивидуально</span><span className="legend-item"><span className="legend-swatch legend-swatch--group" />группа</span></span>
                </div>
              </>
            )}
          </section>
          <aside className="card inspector" aria-label="Повестка дня">
            <div className="inspector-head">
              <div><p className="eyebrow">Повестка дня</p><h2>{DAY_NAMES[selectedDay]}, {dateLabel(selectedDay)}</h2></div>
              <span className="count-pill">{dayLessons.length}</span>
            </div>
            <ul className="agenda-list">
              {dayLessons.map((lesson) => {
                const tone = statusChip(lesson);
                const names = lesson.participants.map((id) => STUDENTS[id] ?? id).join(", ");
                return (
                  <li key={lesson.id}>
                    <button type="button" className={`agenda-row${lesson.id === selectedLessonId ? " is-selected" : ""}`} aria-pressed={lesson.id === selectedLessonId} onClick={() => chooseLesson(lesson)}>
                      <span className="agenda-time">{lesson.start}</span>
                      <span className="agenda-main"><span className="agenda-title">{lesson.title}</span><span className="agenda-meta">{names}</span></span>
                      <span className={`status-dot ${tone.dot}`} aria-label={tone.label} title={tone.label} />
                    </button>
                  </li>
                );
              })}
            </ul>
            {selectedLesson ? <LessonDetail lesson={selectedLesson} onOutcome={(lesson) => setOutcomeLessonId(lesson.id)} /> : (
              <div className="inspector-empty"><strong>Урок не выбран</strong><span>Выберите занятие в повестке или в сетке.</span></div>
            )}
          </aside>
        </div>
        <div className="mobile-agenda card">
          <Toolbar {...toolbarProps} />
          {viewMode === "day" && dayLessons.length === 0 ? renderDayEmpty() : (
            <>
              <div className="day-strip" role="tablist" aria-label="Дни недели">
                {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                  const count = filtered.filter((lesson) => lesson.day === day).length;
                  return (
                    <button key={day} type="button" role="tab" aria-selected={selectedDay === day} className={`day-tab${count ? " day-tab--has" : ""}`} onClick={() => chooseDay(day)}>
                      <span className="day-tab-weekday">{DAY_SHORT[day]}</span>
                      <span className="day-tab-date">{format(dateOfDay(day), "d MMM", { locale: ru }).replace(".", "")}</span>
                      <span className="day-tab-count" aria-hidden="true" />
                      <span className="sr-only">Занятий: {count}</span>
                    </button>
                  );
                })}
              </div>
              {dayLessons.length === 0 ? (
                <StatePanel tone="muted" icon="calendar" title="В этот день уроков нет" text="Выберите другой день недели или добавьте новый урок." actions={<button type="button" className="btn btn--primary" onClick={() => setNewLessonOpen(true)}><Icon name="plus" size={15} />Новый урок</button>} />
              ) : (
                <ul className="agenda-list-mobile">
                  {dayLessons.map((lesson) => {
                    const tone = statusChip(lesson);
                    const selected = lesson.id === selectedLessonId;
                    return (
                      <li key={lesson.id} className={`mobile-lesson${selected ? " is-selected" : ""}`}>
                        <button type="button" className="mobile-lesson-main" aria-expanded={selected} onClick={() => chooseLesson(lesson)}>
                          <span className="mobile-lesson-time">{lesson.start}<br />{endLabel(lesson)}</span>
                          <span className="mobile-lesson-body">
                            <span className="mobile-lesson-title">{lesson.title}</span>
                            <span className="mobile-lesson-who">{lesson.participants.map((id) => STUDENTS[id] ?? id).join(", ")}</span>
                            <span className="mobile-lesson-tags"><span className={`chip ${tone.tone}`}><span className={`status-dot ${tone.dot}`} />{tone.label}</span><span className="chip">{lesson.kind === "group" ? "Группа" : "Индивидуально"}</span></span>
                          </span>
                          <span className="mobile-lesson-chevron" aria-hidden="true"><Icon name="chevronRight" size={18} /></span>
                        </button>
                        {selected && (
                          <div className="mobile-lesson-detail">
                            <dl className="detail-meta">
                              <div className="detail-meta-row"><dt>Стоимость</dt><dd>{money(lesson.price)} ₽{lesson.kind === "group" ? " · за группу" : ""}</dd></div>
                              {lesson.note && <div className="detail-meta-row"><dt>Заметка</dt><dd>{lesson.note}</dd></div>}
                            </dl>
                            <div className="detail-actions"><button type="button" className="btn btn--primary btn--sm" onClick={() => setOutcomeLessonId(lesson.id)}><Icon name="check" size={15} />{lesson.status === "scheduled" ? "Итоги урока" : "Изменить итоги"}</button></div>
                            <p className="detail-hint">Прототип: изменения сохраняются до перезагрузки страницы.</p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>
      </>
    );
  }

  return (
    <div className="lab">
      <div className="lab-bar" role="region" aria-label="Панель прототипа">
        <div className="lab-brand"><span>Прототип интерфейса</span><span className="lab-tag">Этап 4 · выбор направления</span></div>
        <div className="lab-controls">
          <div className="lab-group">
            <span className="lab-label">Направление</span>
            <div className="lab-seg" role="group" aria-label="Визуальное направление">
              <button type="button" className="lab-seg-btn" aria-pressed={direction === "paper"} onClick={() => setDirection("paper")}>A · Тёплая бумага</button>
              <button type="button" className="lab-seg-btn" aria-pressed={direction === "graphite"} onClick={() => setDirection("graphite")}>B · Графит</button>
            </div>
          </div>
          <div className="lab-group">
            <label className="lab-label" htmlFor="lab-state">Состояние экрана</label>
            <select id="lab-state" className="lab-select" value={screenState} onChange={(event) => changeScreenState(event.target.value as ScreenState)}>
              {Object.entries(STATE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="app-frame" data-direction={direction} data-state={screenState}>
        <div className="app-shell">
          <aside className="sidebar" aria-label="Боковая навигация">
            <a className="brand" href="#" onClick={(event) => { event.preventDefault(); goToday(); }} aria-label="Tutor Flow — на сегодня">
              <span className="brand-mark"><Icon name="book" size={19} /></span>
              <span className="brand-name"><strong>Tutor Flow</strong><span>Кабинет преподавателя</span></span>
            </a>
            <div className="role-card"><p className="eyebrow">Рабочее пространство</p><strong>Преподаватель</strong><span>Демо-режим · не авторизация</span></div>
            <nav className="side-nav" aria-label="Основная навигация">
              <button type="button" className="nav-item" onClick={goToday}><Icon name="home" />Сегодня</button>
              <button type="button" className="nav-item" aria-current="page" onClick={() => changeView("week")}><Icon name="calendar" />Расписание</button>
              <button type="button" className="nav-item" onClick={() => setToast("Раздел «Ученики» — в следующем срезе после выбора направления")}><Icon name="users" />Ученики</button>
              <button type="button" className="nav-item" onClick={() => setToast("Раздел «Обучение» — в следующем срезе после выбора направления")}><Icon name="book" />Обучение</button>
              <button type="button" className="nav-item" onClick={() => setToast("Раздел «Доходы» — в следующем срезе после выбора направления")}><Icon name="chart" />Доходы</button>
            </nav>
            <div className="side-spacer" />
            <div className="side-foot">
              <button type="button" className="nav-item" onClick={() => setToast("Настройки откроются после выбора направления")}><Icon name="settings" />Настройки</button>
              <div className="demo-note"><Icon name="info" size={14} /><span>Один экран выбран для сравнения стиля. Данные синтетические, продакшен-код не затронут.</span></div>
            </div>
          </aside>

          <div className="workspace">
            <header className="mobile-topbar">
              <a className="brand" href="#" onClick={(event) => { event.preventDefault(); goToday(); }} aria-label="Tutor Flow — на сегодня">
                <span className="brand-mark"><Icon name="book" size={17} /></span>
                <span className="brand-name"><strong>Tutor Flow</strong></span>
              </a>
              <div className="mobile-top-actions">
                <span className="mobile-role-chip"><span className="status-dot status-dot--info" />Демо · преподаватель</span>
                <button type="button" className="btn btn--ghost btn--icon" aria-label="Настройки" onClick={() => setToast("Настройки откроются после выбора направления")}><Icon name="settings" size={18} /></button>
              </div>
            </header>

            <main className="main">
              <div className="page-head">
                <div>
                  <p className="eyebrow">Календарь</p>
                  <h1>Расписание</h1>
                  <p className="page-subtitle">{dateTitle}<span className="subtitle-dot" />{screenState === "loading" ? "Загружаем данные…" : summaryText}{viewMode !== "month" && weekOffset === 0 ? "" : ""}</p>
                </div>
                <div className="page-actions">
                  <button type="button" className="btn btn--secondary" onClick={() => setToast("Работа с учениками начнётся в следующем срезе — после выбора направления")}>
                    <Icon name="users" size={16} />Ученики
                  </button>
                  <button type="button" className="btn btn--primary" onClick={() => setNewLessonOpen(true)}>
                    <Icon name="plus" size={16} />Новый урок
                  </button>
                </div>
              </div>

              {screenState === "loading" ? (
                <LoadingState />
              ) : screenState === "error" ? (
                <div className="card"><StatePanel tone="danger" icon="alert" title="Не удалось загрузить расписание" text="Данные не потеряны. Проверьте соединение и попробуйте ещё раз — мы не показываем пустой календарь как успешный." code="Код ошибки: SCHEDULE_LOAD_FAILED" actions={<><button type="button" className="btn btn--primary" onClick={() => changeScreenState("normal")}>Повторить</button><button type="button" className="btn btn--secondary" onClick={goToday}>На главную</button></>} /></div>
              ) : screenState === "forbidden" ? (
                <div className="card"><StatePanel tone="muted" icon="lock" title="Расписание недоступно для этой роли" text="Преподаватель видит своё расписание, ученик — только свои занятия. Это ограничение доступа, а не пустой календарь." actions={<><button type="button" className="btn btn--primary" onClick={() => changeScreenState("normal")}>Вернуться в демо-преподавателя</button><button type="button" className="btn btn--secondary" onClick={() => setToast("Переход к своим урокам появится в ученическом контуре")}>К своим урокам</button></>} /></div>
              ) : (
                <>
                  <div className="summary-strip" aria-label="Сводка за неделю">
                    <div className="stat"><span className="stat-label">Уроков на неделе</span><span className="stat-value">{filtered.length}<span className="stat-unit">занятий</span></span><span className="stat-note">{weekOffset !== 0 ? "выбрана другая неделя" : filterIsNarrow ? "с учётом фильтра" : "будни, 09:00–19:00"}</span></div>
                    <div className="stat"><span className="stat-label">Нагрузка</span><span className="stat-value">{hours.toLocaleString("ru-RU", { maximumFractionDigits: 1 })}<span className="stat-unit">ч</span></span><span className="stat-note">по длительности уроков</span></div>
                    <div className="stat"><span className="stat-label">Оплачено за неделю</span><span className="stat-value">{money(paidTotal)}<span className="stat-unit">₽</span></span><span className="stat-note">рубли, не монеты ученика</span></div>
                    <div className={`stat${unpaidTotal > 0 ? " stat--attention" : ""}`}><span className="stat-label">Ожидает оплаты</span><span className="stat-value">{money(unpaidTotal)}<span className="stat-unit">₽</span></span><span className="stat-note">{unpaidLessons.length ? `${unpaidLessons.length} ${unpaidLessons.length === 1 ? "урок" : unpaidLessons.length < 5 ? "урока" : "уроков"} без оплаты` : "всё оплачено"}</span></div>
                  </div>
                  {renderMainContent()}
                </>
              )}
            </main>
          </div>

          <nav className="mobile-tabs" aria-label="Мобильная навигация">
            <button type="button" className="tab-item" onClick={goToday}><Icon name="home" size={19} />Сегодня</button>
            <button type="button" className="tab-item" aria-current="page" onClick={() => changeView("week")}><Icon name="calendar" size={19} />Расписание</button>
            <button type="button" className="tab-item" onClick={() => setToast("Раздел «Ученики» — в следующем срезе")}><Icon name="users" size={19} />Ученики</button>
            <button type="button" className="tab-item" onClick={() => setToast("Раздел «Обучение» — в следующем срезе")}><Icon name="book" size={19} />Обучение</button>
            <button type="button" className="tab-item" onClick={() => setToast("Раздел «Доходы» — в следующем срезе")}><Icon name="chart" size={19} />Доходы</button>
          </nav>

          {toast && (
            <div className="toast" role="status" aria-live="polite">
              <span className="toast-icon"><Icon name="check" size={15} /></span>
              <span>{toast}</span>
              <button type="button" className="toast-close" aria-label="Закрыть уведомление" onClick={() => setToast(null)}><Icon name="close" size={15} /></button>
            </div>
          )}

          {outcomeLesson && <OutcomeDialog key={outcomeLesson.id} lesson={outcomeLesson} onClose={() => setOutcomeLessonId(null)} onSave={handleOutcomeSave} />}
          {newLessonOpen && <NewLessonDialog onClose={() => setNewLessonOpen(false)} onSave={handleNewLesson} />}
        </div>
      </div>
    </div>
  );
}
