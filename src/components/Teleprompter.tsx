type TeleprompterProps = {
  text: string;
  notice: string;
  blockCount: number;
  autoMessage: string;
  blocked: boolean;
};

export function Teleprompter({
  text,
  notice,
  blockCount,
  autoMessage,
  blocked
}: TeleprompterProps) {
  return (
    <section className="rounded-lg border border-slate-800 bg-slate-950/90 p-4 shadow-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-white">Teleprompter</h2>
          <p className="mt-1 text-sm text-slate-400">{autoMessage || notice}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3">
          <p className="text-xs font-bold uppercase text-slate-400">Textos gerados</p>
          <p className="text-2xl font-black text-cyan-300">{blockCount}</p>
        </div>
      </div>

      {blocked ? (
        <div className="mt-4 rounded-lg border border-amber-300/60 bg-amber-300/10 px-4 py-3 text-sm font-bold text-amber-100">
          Anti-repetição bloqueou uma geração parecida e tentou criar outra variação.
        </div>
      ) : null}

      <div className="mt-4 min-h-[520px] rounded-lg border border-slate-800 bg-black/40 p-5">
        <p className="whitespace-pre-wrap text-2xl font-semibold leading-relaxed text-slate-50 sm:text-3xl">
          {text || "Clique em Gerar próxima fala para criar um texto pronto para ler na live."}
        </p>
      </div>
    </section>
  );
}
