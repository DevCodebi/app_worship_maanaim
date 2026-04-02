import { useMemo, useState } from "react";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function toISODateLocal(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function isWednesdayOrSunday(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 3;
}

function monthMatrix(year: number, month: number): (Date | null)[][] {
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= lastDay; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return rows;
}

type Props = {
  selected: string[];
  onChange: (dates: string[]) => void;
  minDate?: string;
  /** Datas já marcadas em outros tipos de culto (o mesmo dia pode existir em mais de um culto). */
  otherSelectedDates?: string[];
};

export function ScheduleCalendar({
  selected,
  onChange,
  minDate,
  otherSelectedDates = [],
}: Props) {
  const otherSet = useMemo(
    () => new Set(otherSelectedDates),
    [otherSelectedDates]
  );
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => ({
    y: today.getFullYear(),
    m: today.getMonth(),
  }));

  const min = minDate ? parseISODate(minDate) : null;
  const matrix = useMemo(
    () => monthMatrix(cursor.y, cursor.m),
    [cursor.y, cursor.m]
  );

  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString(
    "pt-BR",
    { month: "long", year: "numeric" }
  );

  const toggle = (iso: string) => {
    if (selected.includes(iso)) {
      onChange(selected.filter((x) => x !== iso));
    } else {
      onChange([...selected, iso].sort());
    }
  };

  const prevMonth = () => {
    setCursor((c) => {
      const nm = c.m - 1;
      if (nm < 0) return { y: c.y - 1, m: 11 };
      return { y: c.y, m: nm };
    });
  };

  const nextMonth = () => {
    setCursor((c) => {
      const nm = c.m + 1;
      if (nm > 11) return { y: c.y + 1, m: 0 };
      return { y: c.y, m: nm };
    });
  };

  const goToday = () => {
    setCursor({ y: today.getFullYear(), m: today.getMonth() });
  };

  const navBtn =
    "rounded-lg border border-cyan-500/25 bg-slate-950/40 px-3 py-1.5 text-sm font-medium text-cyan-100/90 hover:border-cyan-400/45 hover:bg-cyan-500/10";

  return (
    <div className="glass-card-inner p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg capitalize text-cyan-100/95">
          {monthLabel}
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={prevMonth}
            className={navBtn}
            aria-label="Mês anterior"
          >
            ‹
          </button>
          <button type="button" onClick={goToday} className={navBtn}>
            Hoje
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className={navBtn}
            aria-label="Próximo mês"
          >
            ›
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-2">
            {d}
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {matrix.flat().map((cell, idx) => {
          if (!cell) {
            return <div key={`e-${idx}`} className="aspect-square" />;
          }
          const iso = toISODateLocal(cell);
          const allowed = isWednesdayOrSunday(cell);
          const past =
            min &&
            cell <
              new Date(min.getFullYear(), min.getMonth(), min.getDate());
          const disabled = !allowed || past;
          const isSelected = selected.includes(iso);
          const isOtherOnly = !isSelected && otherSet.has(iso);
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => !disabled && toggle(iso)}
              className={[
                "aspect-square rounded-xl text-sm font-semibold transition",
                disabled
                  ? "cursor-not-allowed text-slate-600"
                  : "text-slate-100 hover:bg-cyan-500/15",
                isSelected
                  ? "border border-cyan-400/50 bg-gradient-to-br from-sky-600/90 to-cyan-600/80 text-white shadow-glow"
                  : "",
                isOtherOnly
                  ? "ring-2 ring-cyan-400/55 bg-cyan-400/10"
                  : "",
                allowed && !disabled && !isSelected && !isOtherOnly
                  ? "ring-1 ring-cyan-500/30"
                  : "",
              ].join(" ")}
            >
              {cell.getDate()}
            </button>
          );
        })}
      </div>
      {selected.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-cyan-500/15 pt-4">
          {selected.map((iso) => (
            <span
              key={iso}
              className="inline-flex items-center gap-1 rounded-full border border-cyan-500/25 bg-slate-950/50 px-3 py-1 text-xs font-medium text-cyan-100"
            >
              {parseISODate(iso).toLocaleDateString("pt-BR")}
              <button
                type="button"
                className="ml-1 rounded-full p-0.5 hover:bg-white/10"
                aria-label={`Remover ${iso}`}
                onClick={() => toggle(iso)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
