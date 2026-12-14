"use client";

import type { ReactNode } from "react";
import { useIsClient } from "./hooks";

/** Рендерит детей только на клиенте: упражнения случайны и читают localStorage. */
export function ClientOnly({ children }: { children: ReactNode }) {
  const isClient = useIsClient();
  if (!isClient) return <div className="h-64 animate-pulse rounded-2xl bg-stone-100" />;
  return <>{children}</>;
}
