import type { HistoryBlock } from "@/types";

type HistoryPanelProps = {
  history: HistoryBlock[];
  onSelect: (text: string) => void;
};

export function HistoryPanel({ history, onSelect }: HistoryPanelProps) {
  return (
    <aside className="rounded-lg border border-slate-800 bg-slate-900/90 p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-black text-white">Histórico de falas</h2>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-sm font-bold text-slate-300">
          {history.length}
        </span>
      </div>

      <div className="mt-4 grid max-h-[820px] gap-3 overflow-y-auto pr-1">
        {history.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-700 p-4 text-sm text-slate-400">
            Os textos gerados vão aparecer aqui.
          </p>
        ) : (
          history.map((item) => (
            <button
              key={item.id}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 text-left transition hover:border-cyan-300"
              onClick={() => onSelect(item.text)}
            >
              <p className="line-clamp-6 text-sm leading-relaxed text-slate-200">
                {item.text}
              </p>
            </button>
          ))
        )}
      </div>
    </aside>
  );
}
