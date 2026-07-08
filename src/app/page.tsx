"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Controls } from "@/components/Controls";
import { CopyForm } from "@/components/CopyForm";
import { HistoryPanel } from "@/components/HistoryPanel";
import { NarrationPanel } from "@/components/NarrationPanel";
import { Teleprompter } from "@/components/Teleprompter";
import { defaultCopyInput } from "@/lib/defaultData";
import { loadStoredState, saveStoredState } from "@/lib/storage";
import type { CopyInput, GenerationResult, HistoryBlock } from "@/types";

type GenerateApiResponse = {
  result: GenerationResult;
  history: HistoryBlock[];
};

export default function Home() {
  const [form, setForm] = useState<CopyInput>(defaultCopyInput);
  const [history, setHistory] = useState<HistoryBlock[]>([]);
  const [currentBlock, setCurrentBlock] = useState("");
  const [intervalSeconds, setIntervalSeconds] = useState(40);
  const [isRunning, setIsRunning] = useState(false);
  const [nextIn, setNextIn] = useState(0);
  const [notice, setNotice] = useState("Pronto para gerar a primeira fala.");
  const [autoMessage, setAutoMessage] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  const formRef = useRef(form);
  const historyRef = useRef(history);
  const allowHistoryResetRef = useRef(false);
  const isGeneratingRef = useRef(false);

  useEffect(() => {
    const stored = loadStoredState();
    let localHistory: HistoryBlock[] = [];

    if (stored) {
      const nextForm = { ...defaultCopyInput, ...stored.form };
      const storedHistory = stored.history ?? [];
      localHistory = storedHistory;
      setForm(nextForm);
      setHistory(storedHistory);
      setCurrentBlock(stored.currentBlock ?? "");
      setIntervalSeconds(stored.intervalSeconds === 20 ? 40 : stored.intervalSeconds ?? 40);
      formRef.current = nextForm;
      historyRef.current = storedHistory;
    }

    const historyRequest = localHistory.length
      ? fetch("/api/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ history: localHistory })
        })
      : fetch("/api/history", { cache: "no-store" });

    historyRequest
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { history?: HistoryBlock[] } | null) => {
        if (!data?.history) return;
        const sharedHistory = data.history;
        historyRef.current = sharedHistory;
        setHistory(sharedHistory);
        setCurrentBlock((current) => current || sharedHistory[0]?.text || "");
      })
      .catch(() => {
        setNotice("Histórico local carregado. Não consegui conectar ao histórico compartilhado.");
      });

    setHasHydrated(true);
  }, []);

  useEffect(() => {
    formRef.current = form;
  }, [form]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    if (!hasHydrated) return;
    saveStoredState(
      { form, history, currentBlock, intervalSeconds },
      { allowHistoryReset: allowHistoryResetRef.current }
    );
    allowHistoryResetRef.current = false;
  }, [currentBlock, form, hasHydrated, history, intervalSeconds]);

  const updateForm = <K extends keyof CopyInput>(key: K, value: CopyInput[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const generateNext = useCallback(async (fromAuto = false) => {
    if (isGeneratingRef.current) return;
    isGeneratingRef.current = true;

    if (fromAuto) {
      setAutoMessage("Gerando próxima fala...");
    }

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: formRef.current })
      });

      if (!response.ok) {
        throw new Error("Falha ao gerar fala.");
      }

      const { result, history: nextHistory } = (await response.json()) as GenerateApiResponse;
      const reasons = result.blockedReasons.slice(0, 3).join(", ");

      historyRef.current = nextHistory;
      setHistory(nextHistory);
      setCurrentBlock(result.block.text);
      setBlocked(result.blockedCount > 0);

      if (result.blockedCount > 0) {
        if (fromAuto) {
          setAutoMessage("Texto bloqueado por repetição, gerando outra fala...");
        }
        setNotice(
          result.acceptedWithWarnings
            ? `Anti-repetição bloqueou ${result.blockedCount} tentativa(s) e aceitou a melhor variação. Motivos: ${reasons}.`
            : `Anti-repetição bloqueou ${result.blockedCount} tentativa(s) parecida(s). Motivos: ${reasons}.`
        );
      } else {
        setNotice("Fala nova gerada sem bloqueios no histórico compartilhado.");
      }
    } catch {
      setNotice("Não consegui gerar pelo histórico compartilhado. Confira se o servidor local está aberto.");
    } finally {
      isGeneratingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!isRunning) {
      setNextIn(0);
      setAutoMessage("");
      return;
    }

    setNextIn(intervalSeconds);
    setAutoMessage(`Modo automático ligado. Próxima fala em ${intervalSeconds} segundos.`);

    const tick = window.setInterval(() => {
      setNextIn((previous) => {
        if (previous <= 1) {
          void generateNext(true);
          return intervalSeconds;
        }

        const nextValue = previous - 1;
        setAutoMessage(`Modo automático ligado. Próxima fala em ${nextValue} segundos.`);
        return nextValue;
      });
    }, 1000);

    return () => window.clearInterval(tick);
  }, [generateNext, intervalSeconds, isRunning]);

  const copyBlock = async () => {
    if (!currentBlock) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(currentBlock);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = currentBlock;
        textarea.setAttribute("readonly", "true");
        textarea.style.position = "fixed";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setNotice("Texto copiado para a área de transferência.");
    } catch {
      setNotice("Não consegui copiar automaticamente. Selecione o texto e copie manualmente.");
    }
  };

  const clearHistory = async () => {
    allowHistoryResetRef.current = true;
    historyRef.current = [];
    setHistory([]);
    setCurrentBlock("");
    setIsRunning(false);
    setBlocked(false);
    setNotice("Histórico de falas limpo. Os campos do produto foram mantidos.");

    try {
      await fetch("/api/history", { method: "DELETE" });
    } catch {
      setNotice("Histórico local limpo, mas não consegui limpar o histórico compartilhado.");
    }
  };

  const resetDefaultProduct = () => {
    setForm(defaultCopyInput);
    formRef.current = defaultCopyInput;
    setNotice("Produto padrão restaurado para teste.");
  };

  const exportHistory = () => {
    if (!history.length) {
      setNotice("Não há histórico de falas para exportar.");
      return;
    }

    const content = history
      .slice()
      .reverse()
      .map((item) => item.text)
      .join("\n\n---\n\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "live-copy-rotator-historico.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice("Histórico de falas exportado em .txt.");
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1800px] gap-5">
        <header className="rounded-lg border border-slate-800 bg-slate-950/85 p-5 shadow-soft">
          <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
            Gerador local para lives de vendas
          </p>
          <h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">
            Live Copy Rotator - Ganchos Alt
          </h1>
        </header>

        <section className="grid gap-5 xl:grid-cols-[390px_minmax(0,1fr)_360px]">
          <div className="grid content-start gap-5">
            <CopyForm
              form={form}
              intervalSeconds={intervalSeconds}
              onChange={updateForm}
              onIntervalChange={setIntervalSeconds}
            />
            <Controls
              hasBlock={Boolean(currentBlock)}
              isRunning={isRunning}
              onGenerate={() => void generateNext(false)}
              onCopy={copyBlock}
              onStart={() => setIsRunning(true)}
              onStop={() => setIsRunning(false)}
              onClear={() => void clearHistory()}
              onExport={exportHistory}
              onReset={resetDefaultProduct}
            />
          </div>

          <div className="grid content-start gap-5">
            <Teleprompter
              text={currentBlock}
              notice={notice}
              blockCount={history.length}
              autoMessage={autoMessage || (isRunning ? `Modo automático ligado. Próxima fala em ${nextIn} segundos.` : "")}
              blocked={blocked}
            />
            <NarrationPanel text={currentBlock} />
          </div>

          <HistoryPanel history={history} onSelect={setCurrentBlock} />
        </section>
      </div>
    </main>
  );
}
