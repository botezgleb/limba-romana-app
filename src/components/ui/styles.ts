// Общие классы кнопок и полей — одно место для всего интерфейса.

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white shadow-[0_10px_24px_-12px_rgb(17_19_23/0.6)] transition hover:-translate-y-px hover:bg-accent hover:shadow-[0_12px_28px_-12px_rgb(47_69_255/0.7)] active:translate-y-0 disabled:opacity-50";

export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink-soft transition hover:border-ink-soft hover:text-ink";

export const btnLink = "mono-label text-muted transition hover:text-accent";

export const pill = (active: boolean) =>
  `mono-label rounded-full border px-3 py-1.5 transition ${
    active
      ? "border-ink bg-ink text-white shadow-[0_6px_16px_-10px_rgb(17_19_23/0.8)]"
      : "border-line bg-surface text-ink-soft hover:border-ink-soft hover:text-ink"
  }`;
