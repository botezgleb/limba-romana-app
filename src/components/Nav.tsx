"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { MODES } from "@/lib/modes";
import { ReviewBadge } from "./ReviewStat";
import { ThemeToggle } from "./ThemeToggle";

function subscribeMinute(cb: () => void) {
  const id = setInterval(cb, 15_000);
  return () => clearInterval(id);
}

const timeFmt = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" });

/** Время в Бухаресте/Кишинёве — маленькая живая деталь в шапке. */
function RoClock() {
  const time = useSyncExternalStore(
    subscribeMinute,
    () => timeFmt.format(Math.floor(Date.now() / 60_000) * 60_000),
    () => "--:--",
  );
  return (
    <span className="mono-label hidden items-center gap-2 text-muted lg:flex">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal" />
      RO {time}
    </span>
  );
}

export function Nav() {
  const path = usePathname();
  const current = MODES.find((m) => path === m.href || path.startsWith(m.href + "/"));

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="mono-label flex shrink-0 items-center gap-2.5 text-ink">
          <span className="relative h-3 w-3 rotate-45 bg-accent">
            <span className="absolute inset-[3px] bg-paper" />
          </span>
          Română
          {current && (
            <span className="hidden items-center gap-2.5 text-accent 2xl:flex">
              <span className="text-line-strong">/</span>
              {current.ro}
            </span>
          )}
        </Link>

        <nav className="-mx-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 sm:justify-center [scrollbar-width:none]">
          {MODES.map((m) => {
            const active = current?.href === m.href;
            return (
              <Link
                key={m.href}
                href={m.href}
                className={`mono-label shrink-0 rounded-[3px] border px-2.5 py-1.5 transition ${
                  active ? "border-accent/40 bg-accent-soft text-accent" : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {m.title}
                {m.href === "/review" && <ReviewBadge />}
              </Link>
            );
          })}
        </nav>

        <RoClock />
        <ThemeToggle />
      </div>
    </header>
  );
}
