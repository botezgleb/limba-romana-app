import { MODES } from "@/lib/modes";

export function PageHeader({ href }: { href: string }) {
  const mode = MODES.find((m) => m.href === href)!;
  return (
    <div className="mb-6">
      <div className="text-sm font-medium text-stone-500">{mode.ro}</div>
      <h1 className="text-3xl font-bold tracking-tight text-stone-900">{mode.title}</h1>
      <p className="mt-1 text-stone-600">{mode.desc}</p>
    </div>
  );
}
