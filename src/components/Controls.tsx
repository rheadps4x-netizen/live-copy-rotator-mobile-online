type ControlsProps = {
  hasBlock: boolean;
  isRunning: boolean;
  onGenerate: () => void;
  onCopy: () => void;
  onStart: () => void;
  onStop: () => void;
  onClear: () => void;
  onExport: () => void;
  onReset: () => void;
};

export function Controls({
  hasBlock,
  isRunning,
  onGenerate,
  onCopy,
  onStart,
  onStop,
  onClear,
  onExport,
  onReset
}: ControlsProps) {
  return (
    <div className="grid gap-3 rounded-lg border border-slate-800 bg-slate-900/95 p-4">
      <button
        className="rounded-lg bg-cyan-300 px-4 py-3 font-black text-slate-950 transition hover:bg-cyan-200"
        onClick={onGenerate}
      >
        Gerar próxima fala
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 font-bold text-slate-100 transition hover:border-cyan-300 disabled:cursor-not-allowed disabled:opacity-45"
          onClick={onCopy}
          disabled={!hasBlock}
        >
          Copiar texto
        </button>
        <button
          className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 font-bold text-slate-100 transition hover:border-cyan-300"
          onClick={isRunning ? onStop : onStart}
        >
          {isRunning ? "Parar modo automático" : "Iniciar modo automático"}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <button
          className="rounded-lg border border-amber-300/50 bg-amber-300/10 px-4 py-3 font-bold text-amber-100 transition hover:bg-amber-300/20"
          onClick={onExport}
        >
          Exportar .txt
        </button>
        <button
          className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 font-bold text-slate-100 transition hover:border-cyan-300"
          onClick={onReset}
        >
          Resetar padrão
        </button>
        <button
          className="rounded-lg border border-red-400/50 bg-red-500/10 px-4 py-3 font-bold text-red-100 transition hover:bg-red-500/20"
          onClick={onClear}
        >
          Limpar histórico de falas
        </button>
      </div>
    </div>
  );
}
