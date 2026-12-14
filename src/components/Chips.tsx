"use client";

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
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            title={o.title}
            onClick={() => toggle(o.id)}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              on ? "border-blue-800 bg-blue-800 text-white" : "border-stone-300 bg-white text-stone-700 hover:border-stone-500"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm text-stone-700">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-blue-800" />
      {label}
    </label>
  );
}
