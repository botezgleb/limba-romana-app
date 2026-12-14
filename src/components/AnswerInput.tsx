"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

const LETTERS = ["ă", "â", "î", "ș", "ț"];

type Props = {
  value: string;
  onChange: (v: string) => void;
  onEnter: () => void;
  disabled?: boolean;
  multiline?: boolean;
  placeholder?: string;
  diacritics?: boolean;
  tone?: "neutral" | "good" | "bad";
};

const TONE = {
  neutral: "border-line-strong bg-surface focus:border-accent focus:ring-4 focus:ring-accent/10",
  good: "border-good bg-good-soft text-good",
  bad: "border-bad bg-bad-soft text-bad",
};

export const AnswerInput = forwardRef<{ focus: () => void }, Props>(function AnswerInput(
  { value, onChange, onEnter, disabled, multiline, placeholder, diacritics = true, tone = "neutral" },
  ref,
) {
  const el = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => ({ focus: () => el.current?.focus() }));

  function insert(ch: string) {
    const node = el.current;
    if (!node || disabled) return;
    const start = node.selectionStart ?? value.length;
    const end = node.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + ch + value.slice(end));
    requestAnimationFrame(() => {
      node.focus();
      node.setSelectionRange(start + 1, start + 1);
    });
  }

  const common = {
    ref: el,
    value,
    disabled,
    placeholder,
    autoFocus: true,
    autoComplete: "off",
    autoCorrect: "off",
    autoCapitalize: "off",
    spellCheck: false,
    lang: "ro",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        onEnter();
      }
    },
    className: `w-full rounded-[3px] border px-5 py-4 text-xl tracking-tight text-ink outline-none transition placeholder:text-muted/70 disabled:cursor-default ${TONE[tone]}`,
  };

  return (
    <div className="space-y-3">
      {multiline ? <textarea rows={2} {...common} className={`${common.className} resize-none leading-snug`} /> : <input type="text" {...common} />}
      {diacritics && (
        <div className="flex items-center gap-1.5">
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(l)}
              className="h-9 min-w-9 rounded-[3px] border border-line bg-surface px-2 font-mono text-base text-ink shadow-[0_2px_0_var(--color-line)] transition hover:-translate-y-px hover:border-accent hover:text-accent active:translate-y-px active:shadow-none"
            >
              {l}
            </button>
          ))}
          <span className="mono-label ml-2 hidden text-[10px] text-muted sm:inline">диакритика</span>
        </div>
      )}
    </div>
  );
});
