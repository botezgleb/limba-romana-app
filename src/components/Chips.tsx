"use client";

import { pill } from "./ui/styles";

type Option<T extends string> = { id: T; label: string; title?: string };

/** Набор переключателей с множественным выбором (минимум один включён). */
export function Chips<T extends string>({
  options,
  selected,
  onChange,
}: {
  options: Option<T>[];
  selected: T[];
  onChange: (next: T[]) => void;
}) {
  function toggle(id: T) {
    if (selected.includes(id)) {
      if (selected.length > 1) onChange(selected.filter((s) => s !== id));
    } else onChange([...selected, id]);
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.id} type="button" title={o.title} onClick={() => toggle(o.id)} className={pill(selected.includes(o.id))}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Подпись группы настроек. */
export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <div className="mono-label mb-2.5 text-muted">{children}</div>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-3 text-sm text-ink-soft">
      <span className={`relative h-5 w-9 rounded-full transition-colors ${checked ? "bg-accent" : "bg-line-strong"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[18px]" : "translate-x-0.5"}`} />
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only" />
      </span>
      {label}
    </label>
  );
}
