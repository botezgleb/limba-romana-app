"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODES } from "@/lib/modes";

export function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center gap-1 overflow-x-auto px-4 py-3">
        <Link href="/" className="mr-3 flex shrink-0 items-center gap-2 font-bold text-stone-900">
          <span className="flex h-4 w-6 overflow-hidden rounded-sm">
            <span className="flex-1 bg-[#002B7F]" />
            <span className="flex-1 bg-[#FCD116]" />
            <span className="flex-1 bg-[#CE1126]" />
          </span>
          Română
        </Link>
        {MODES.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm transition-colors ${
              path === m.href || path.startsWith(m.href + "/") ? "bg-blue-800 text-white" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            }`}
          >
            {m.title}
          </Link>
        ))}
      </div>
    </header>
  );
}
