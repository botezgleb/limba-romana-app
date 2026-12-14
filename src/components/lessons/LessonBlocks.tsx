import { SpeakButton } from "../Speak";
import type { Block } from "@/lib/lessons";
import { RichText } from "./RichText";

export function headingId(i: number) {
  return `s${i}`;
}

export function LessonBlocks({ blocks }: { blocks: Block[] }) {
  let section = 0;
  return (
    <div className="space-y-5 text-[17px] leading-relaxed text-ink-soft">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h":
            section++;
            return (
              <h2 key={i} id={headingId(i)} className="flex scroll-mt-24 items-baseline gap-3 pt-6 text-2xl font-semibold tracking-tight text-ink">
                <span className="mono-label text-accent">{String(section).padStart(2, "0")}</span>
                {b.text}
              </h2>
            );
          case "p":
            return (
              <p key={i}>
                <RichText text={b.text} />
              </p>
            );
          case "list":
            return (
              <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-muted">
                {b.items.map((it, j) => (
                  <li key={j}>
                    <RichText text={it} />
                  </li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-[3px] border border-line bg-surface text-[15px]">
                <table className="w-full text-sm">
                  {b.head.some(Boolean) && (
                    <thead className="border-b border-line bg-paper text-left">
                      <tr>
                        {b.head.map((c, j) => (
                          <th key={j} className="mono-label px-4 py-2.5 font-normal text-muted">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j} className="border-t border-line first:border-t-0">
                        {row.map((c, k) => (
                          <td key={k} className="px-4 py-2.5 align-top text-ink">
                            <RichText text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "examples":
            return (
              <div key={i} className="divide-y divide-line rounded-[3px] border border-line bg-surface">
                {b.items.map(([ro, ru], j) => (
                  <div key={j} className="flex flex-col gap-0.5 px-4 py-2.5 text-[15px] sm:flex-row sm:gap-4">
                    <span lang="ro" className="flex items-start gap-1.5 font-medium text-ink sm:w-1/2">
                      <span>{ro}</span>
                      <SpeakButton text={ro} className="-my-0.5 text-[15px]" />
                    </span>
                    <span className="text-ink-soft">{ru}</span>
                  </div>
                ))}
              </div>
            );
          case "tip":
            return (
              <div key={i} className="border-l-2 border-accent bg-accent-soft/70 py-3 pl-5 pr-4 text-[15px] text-ink">
                <div className="mono-label mb-1 text-[10px] text-accent">Совет</div>
                <RichText text={b.text} />
              </div>
            );
          case "warn":
            return (
              <div key={i} className="border-l-2 border-bad bg-bad-soft/70 py-3 pl-5 pr-4 text-[15px] text-ink">
                <div className="mono-label mb-1 text-[10px] text-bad">Внимание</div>
                <RichText text={b.text} />
              </div>
            );
        }
      })}
    </div>
  );
}
