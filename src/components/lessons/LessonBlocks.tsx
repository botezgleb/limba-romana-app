import type { Block } from "@/lib/lessons";
import { RichText } from "./RichText";

export function headingId(i: number) {
  return `s${i}`;
}

export function LessonBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 leading-relaxed text-stone-800">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h":
            return (
              <h2 key={i} id={headingId(i)} className="scroll-mt-20 pt-4 text-xl font-semibold text-stone-900">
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
              <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-stone-400">
                {b.items.map((it, j) => (
                  <li key={j}>
                    <RichText text={it} />
                  </li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                <table className="w-full text-sm">
                  {b.head.some(Boolean) && (
                    <thead className="bg-stone-50 text-left text-stone-600">
                      <tr>
                        {b.head.map((c, j) => (
                          <th key={j} className="px-3 py-2 font-medium">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j} className="border-t border-stone-100 first:border-t-0">
                        {row.map((c, k) => (
                          <td key={k} className="px-3 py-2 align-top">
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
              <div key={i} className="divide-y divide-stone-100 rounded-xl border border-stone-200 bg-white">
                {b.items.map(([ro, ru], j) => (
                  <div key={j} className="flex flex-col gap-0.5 px-4 py-2 sm:flex-row sm:gap-4">
                    <span lang="ro" className="font-medium text-blue-900 sm:w-1/2">
                      {ro}
                    </span>
                    <span className="text-stone-600">{ru}</span>
                  </div>
                ))}
              </div>
            );
          case "tip":
            return (
              <div key={i} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950">
                💡 <RichText text={b.text} />
              </div>
            );
          case "warn":
            return (
              <div key={i} className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-950">
                ⚠️ <RichText text={b.text} />
              </div>
            );
        }
      })}
    </div>
  );
}
