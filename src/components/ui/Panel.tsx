import type { ReactNode } from "react";

/** Уголки-скобки по краям панели, как у приборной рамки. */
export function Corners({ className = "border-line-strong" }: { className?: string }) {
  const base = `pointer-events-none absolute h-2.5 w-2.5 ${className}`;
  return (
    <>
      <span className={`${base} -left-px -top-px border-l border-t`} />
      <span className={`${base} -right-px -top-px border-r border-t`} />
      <span className={`${base} -bottom-px -left-px border-b border-l`} />
      <span className={`${base} -bottom-px -right-px border-b border-r`} />
    </>
  );
}

type Props = {
  title?: ReactNode;
  /** Номер панели справа: «01». */
  index?: ReactNode;
  /** Что-то справа в шапке вместо/рядом с номером. */
  right?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
};

export function Panel({ title, index, right, icon, children, className = "", bodyClassName = "p-5 sm:p-6" }: Props) {
  return (
    <section className={`relative rounded-[3px] border border-line bg-surface/90 shadow-[0_1px_0_var(--panel-edge)_inset,0_20px_40px_-28px_rgb(17_19_23/0.25)] backdrop-blur-sm ${className}`}>
      <Corners />
      {(title || index || right) && (
        <header className="flex items-center gap-2.5 border-b border-line px-5 py-3 sm:px-6">
          {icon && <span className="text-accent">{icon}</span>}
          <span className="mono-label text-ink">{title}</span>
          <span className="ml-auto flex items-center gap-3">
            {right}
            {index !== undefined && <span className="mono-label text-muted">{index}</span>}
          </span>
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
