import clsx from "clsx";
import { Lightbulb } from "lucide-react";
import { SpeakButton } from "@/components/speak-button";
import type { TheoryCard } from "@/lib/content/theory";

/** Renders **bold** parts as highlighted grammar. */
export function Rich({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? <mark key={i} className="rounded-md bg-sun-200 px-0.5 font-black text-ink">{part}</mark> : <span key={i}>{part}</span>,
      )}
    </span>
  );
}

const plain = (t: string) => t.replace(/\*\*/g, "");

/** The inside of one theory card: explanation, table, examples with audio and a tip. */
export function TheoryBody({ c, speech, small }: { c: TheoryCard; speech: string; small?: boolean }) {
  return (
    <>
      <h3 className={clsx("font-black", small ? "text-lg" : "text-2xl")}>{c.title}</h3>
      {c.body && <p className="mt-2 leading-relaxed font-semibold text-ink-soft"><Rich text={c.body} /></p>}
      {c.table && (
        <div className="mt-4 overflow-x-auto rounded-3xl ring-1 ring-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-grape-50 text-xs font-extrabold text-grape-700 uppercase">
              <tr>{c.table.head.map((h, i) => <th key={i} className="px-3 py-2">{h}</th>)}</tr>
            </thead>
            <tbody>
              {c.table.rows.map((r, i) => (
                <tr key={i} className="border-t border-line odd:bg-white even:bg-cream/60">
                  {r.map((cell, j) => <td key={j} className={clsx("px-3 py-2 align-top", j === 0 ? "font-bold" : "font-semibold")}><Rich text={cell} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {c.examples && (
        <ul className="mt-4 space-y-2">
          {c.examples.map((e) => (
            <li key={e} className="flex items-center justify-between gap-2 rounded-2xl bg-cream px-3.5 py-2.5 font-semibold">
              <Rich text={e} />
              <SpeakButton lang={speech} text={plain(e).replace(/\s*\(.*?\)\s*/g, " ").trim()} label="" />
            </li>
          ))}
        </ul>
      )}
      {c.tip && (
        <p className="mt-4 flex gap-2 rounded-3xl bg-sun-50 px-4 py-3 text-sm font-semibold text-ink-soft ring-1 ring-sun-200">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-sun-600" /> <span><Rich text={c.tip} /></span>
        </p>
      )}
    </>
  );
}
