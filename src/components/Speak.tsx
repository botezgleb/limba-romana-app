"use client";

import { useSyncExternalStore, type MouseEvent, type ReactNode } from "react";

// Озвучка через встроенный в браузер синтез речи (Web Speech API): бесплатно и без сервера.
// Румынский голос есть в macOS / iOS (Ioana), Android и Windows с языковым пакетом;
// если его нет, браузер читает голосом по умолчанию — об этом предупреждает подсказка кнопки.

type VoiceState = "unsupported" | "loading" | "ro" | "fallback";

const listeners = new Set<() => void>();
let speakingText: string | null = null;
let lastSpoken = { text: "", at: 0 };

function emit() {
  listeners.forEach((l) => l());
}

function roVoice(): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices();
  const ro = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("ro"));
  // локальные голоса звучат лучше и работают без сети
  return ro.find((v) => v.localService) ?? ro[0];
}

function voiceState(): VoiceState {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return "unsupported";
  const voices = speechSynthesis.getVoices();
  if (!voices.length) return "loading";
  return roVoice() ? "ro" : "fallback";
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const synth = typeof window !== "undefined" && "speechSynthesis" in window ? speechSynthesis : null;
  synth?.addEventListener("voiceschanged", cb);
  return () => {
    listeners.delete(cb);
    synth?.removeEventListener("voiceschanged", cb);
  };
}

/** Убирает из текста то, что синтезатор прочитал бы вслух: стрелки, косые черты, пояснения в скобках. */
export function speakable(text: string): string {
  return text
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s*[/→]\s*/g, ", ")
    .replace(/[`*_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Озвучить румынский текст. Повтор той же фразы сразу после неё — медленнее. */
export function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  const clean = speakable(text);
  if (!clean) return;
  const now = Date.now();
  const slow = lastSpoken.text === clean && now - lastSpoken.at < 6000;
  lastSpoken = { text: clean, at: now };

  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = "ro-RO";
  const voice = roVoice();
  if (voice) u.voice = voice;
  u.rate = slow ? 0.6 : 0.92;
  u.onstart = () => {
    speakingText = clean;
    emit();
  };
  u.onend = u.onerror = () => {
    if (speakingText === clean) speakingText = null;
    lastSpoken.at = Date.now();
    emit();
  };
  speechSynthesis.speak(u);
}

export function useVoiceState(): VoiceState {
  return useSyncExternalStore(subscribe, voiceState, () => "unsupported");
}

function useSpeaking(text: string): boolean {
  const clean = speakable(text);
  return useSyncExternalStore(
    subscribe,
    () => speakingText === clean,
    () => false,
  );
}

function SpeakerIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[1em] w-[1em]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" stroke="none" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" className={active ? "animate-pulse" : ""} />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" className={active ? "animate-pulse [animation-delay:150ms]" : "opacity-50"} />
    </svg>
  );
}

const TITLE: Record<VoiceState, string> = {
  unsupported: "",
  loading: "Послушать",
  ro: "Послушать · ещё раз — медленнее",
  fallback: "Послушать · румынский голос в системе не найден, произношение может быть неточным",
};

/** Кнопка-динамик. Не забирает фокус, чтобы Enter в упражнении продолжал работать. */
export function SpeakButton({ text, className = "", label }: { text: string; className?: string; label?: ReactNode }) {
  const state = useVoiceState();
  const active = useSpeaking(text);
  if (state === "unsupported") return null;
  return (
    <button
      type="button"
      title={TITLE[state]}
      aria-label={`Послушать: ${text}`}
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        speak(text);
      }}
      className={`inline-grid shrink-0 place-items-center rounded-full align-middle transition ${
        active ? "bg-accent text-paper" : "text-muted hover:bg-accent-soft hover:text-accent"
      } ${label ? "gap-1.5 px-2.5 py-1 [grid-auto-flow:column]" : "h-[1.75em] w-[1.75em]"} ${className}`}
    >
      <SpeakerIcon active={active} />
      {label}
    </button>
  );
}

/** Слово, которое озвучивается по нажатию (в таблицах форм). */
export function Spoken({ text, children }: { text: string; children?: ReactNode }) {
  const state = useVoiceState();
  if (state === "unsupported") return <>{children ?? text}</>;
  return (
    <span
      role="button"
      tabIndex={-1}
      title="Нажмите, чтобы послушать"
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.stopPropagation();
        speak(text);
      }}
      className="cursor-pointer rounded-[2px] decoration-accent/50 underline-offset-2 transition hover:text-accent hover:underline"
    >
      {children ?? text}
    </span>
  );
}
