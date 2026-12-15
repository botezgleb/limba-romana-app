import { MODES } from "@/lib/modes";
import { FlowRibbon } from "./ui/FlowRibbon";

export function PageHeader({ href }: { href: string }) {
  const index = MODES.findIndex((m) => m.href === href);
  const mode = MODES[index];
  return (
    <div className="relative mb-8 animate-rise sm:mb-10">
      <FlowRibbon
        density={0.3}
        speed={0.8}
        className="pointer-events-none absolute -right-6 -top-16 xl:-right-10 hidden h-64 w-105 opacity-80 [mask-image:radial-gradient(closest-side,black,transparent)] md:block"
      />
      <div className="relative max-w-2xl">
        <div className="mono-label flex items-center gap-3 text-muted">
          <span className="text-accent">{String(index + 1).padStart(2, "0")}</span>
          <span className="h-px w-8 bg-line-strong" />
          {mode.ro}
        </div>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl">{mode.title}</h1>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">{mode.desc}</p>
      </div>
    </div>
  );
}
