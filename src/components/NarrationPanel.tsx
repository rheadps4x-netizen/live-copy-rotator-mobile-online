"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type NarrationPanelProps = {
  text: string;
};

type WakeLockSentinelLike = {
  release: () => Promise<void>;
  addEventListener: (type: "release", listener: () => void) => void;
};

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: {
    request: (type: "screen") => Promise<WakeLockSentinelLike>;
  };
};

const numberInputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-3 text-slate-100 outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/20";

const pcDanielVoiceUri = "__pc_daniel__";

function findDefaultVoice(voices: SpeechSynthesisVoice[]) {
  const danielVoice = voices.find((voice) => /daniel/i.test(`${voice.name} ${voice.voiceURI}`));
  if (danielVoice) return danielVoice.voiceURI;

  const portugueseVoice = voices.find((voice) => /^pt[-_]/i.test(voice.lang));
  if (portugueseVoice) return portugueseVoice.voiceURI;

  return voices[0]?.voiceURI ?? "";
}

export function NarrationPanel({ text }: NarrationPanelProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [keepReading, setKeepReading] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const keepReadingRef = useRef(false);
  const replayTimerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const skipNextAutoSpeakRef = useRef(false);
  const utteranceIdRef = useRef(0);

  const clearReplayTimer = () => {
    if (replayTimerRef.current === null) return;
    window.clearTimeout(replayTimerRef.current);
    replayTimerRef.current = null;
  };

  const clearAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }

    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  };

  const getPcDanielEndpoint = () => {
    const host = window.location.hostname || "127.0.0.1";
    return `http://${host}:8080/tts`;
  };

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsSupported(false);
      return;
    }

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      setSelectedVoiceUri((current) => current || findDefaultVoice(availableVoices));
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);

    return () => {
      clearReplayTimer();
      clearAudio();
      keepReadingRef.current = false;
      window.speechSynthesis.cancel();
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const selectedVoice = useMemo(
    () => voices.find((voice) => voice.voiceURI === selectedVoiceUri),
    [selectedVoiceUri, voices]
  );

  const speakWithPcDaniel = async (utteranceId: number) => {
    const response = await fetch(getPcDanielEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, rate })
    });

    if (!response.ok) {
      throw new Error("Falha ao gerar áudio no PC.");
    }

    const audioBlob = await response.blob();
    if (utteranceIdRef.current !== utteranceId) return;

    clearAudio();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    audio.volume = volume;
    audioUrlRef.current = audioUrl;
    audioRef.current = audio;

    audio.onended = () => {
      if (utteranceIdRef.current !== utteranceId) return;
      setIsSpeaking(false);
      clearAudio();
      if (!keepReadingRef.current) return;
      replayTimerRef.current = window.setTimeout(speakCurrentText, 250);
    };

    audio.onerror = () => {
      if (utteranceIdRef.current !== utteranceId) return;
      setIsSpeaking(false);
      clearAudio();
      if (!keepReadingRef.current) return;
      replayTimerRef.current = window.setTimeout(speakCurrentText, 1000);
    };

    setIsSpeaking(true);
    await audio.play();
  };

  const speakCurrentText = () => {
    if (!isSupported || !text.trim()) return;

    clearReplayTimer();
    clearAudio();
    const utteranceId = utteranceIdRef.current + 1;
    utteranceIdRef.current = utteranceId;
    window.speechSynthesis.cancel();

    if (selectedVoiceUri === pcDanielVoiceUri) {
      speakWithPcDaniel(utteranceId).catch(() => {
        if (utteranceIdRef.current !== utteranceId) return;
        setIsSpeaking(false);
        if (!keepReadingRef.current) return;
        replayTimerRef.current = window.setTimeout(speakCurrentText, 1000);
      });
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selectedVoice ?? null;
    utterance.lang = selectedVoice?.lang ?? "pt-BR";
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    utterance.onend = () => {
      if (utteranceIdRef.current !== utteranceId) return;
      setIsSpeaking(false);
      if (!keepReadingRef.current) return;
      replayTimerRef.current = window.setTimeout(speakCurrentText, 250);
    };
    utterance.onerror = () => {
      if (utteranceIdRef.current !== utteranceId) return;
      setIsSpeaking(false);
      if (!keepReadingRef.current) return;
      replayTimerRef.current = window.setTimeout(speakCurrentText, 1000);
    };

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (!isSupported || !keepReading || !text.trim()) return;
    if (skipNextAutoSpeakRef.current) {
      skipNextAutoSpeakRef.current = false;
      return;
    }
    speakCurrentText();
  }, [isSupported, keepReading, pitch, rate, selectedVoice, text, volume]);

  useEffect(() => {
    if (!isSupported || !keepReading) return;

    const keepAlive = window.setInterval(() => {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    }, 1000);

    return () => window.clearInterval(keepAlive);
  }, [isSupported, keepReading]);

  useEffect(() => {
    if (typeof navigator === "undefined" || typeof document === "undefined") return;

    const nav = navigator as NavigatorWithWakeLock;
    let disposed = false;

    const releaseWakeLock = async () => {
      const wakeLock = wakeLockRef.current;
      wakeLockRef.current = null;
      setWakeLockActive(false);
      if (!wakeLock) return;
      try {
        await wakeLock.release();
      } catch {}
    };

    const requestWakeLock = async () => {
      if (!keepReading || document.visibilityState !== "visible" || !nav.wakeLock) return;
      try {
        const wakeLock = await nav.wakeLock.request("screen");
        if (disposed) {
          await wakeLock.release();
          return;
        }
        wakeLockRef.current = wakeLock;
        setWakeLockActive(true);
        wakeLock.addEventListener("release", () => {
          if (wakeLockRef.current === wakeLock) {
            wakeLockRef.current = null;
            setWakeLockActive(false);
          }
        });
      } catch {
        setWakeLockActive(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && keepReading) {
        requestWakeLock();
      }
    };

    if (keepReading) {
      requestWakeLock();
      document.addEventListener("visibilitychange", handleVisibilityChange);
    } else {
      releaseWakeLock();
    }

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      releaseWakeLock();
    };
  }, [keepReading]);

  const readCurrentText = () => {
    if (!isSupported || !text.trim()) return;
    keepReadingRef.current = true;
    skipNextAutoSpeakRef.current = true;
    setKeepReading(true);
    speakCurrentText();
  };

  const stopReading = () => {
    if (!isSupported) return;
    clearReplayTimer();
    keepReadingRef.current = false;
    setKeepReading(false);
    utteranceIdRef.current += 1;
    clearAudio();
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900/90 p-4 shadow-soft">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-white">Narração</h2>
          <p className="mt-1 text-sm text-slate-400">
            {isSupported
              ? keepReading
                ? isSpeaking
                  ? "Lendo em modo contínuo até você parar."
                  : "Leitura contínua ativa, aguardando texto."
                : "Leitura manual pelo navegador, sem serviço externo."
              : "Narração não disponível neste navegador."}
          </p>
          {wakeLockActive ? (
            <p className="mt-1 text-xs font-semibold text-cyan-200">Tela acordada ativa no celular.</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-lg bg-cyan-300 px-4 py-3 font-black text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-45"
            onClick={readCurrentText}
            disabled={!isSupported || !text.trim()}
          >
            Ler texto atual
          </button>
          <button
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 font-bold text-slate-100 transition hover:border-cyan-300 disabled:cursor-not-allowed disabled:opacity-45"
            onClick={stopReading}
            disabled={!isSupported}
          >
            Parar leitura
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_120px_120px_120px]">
        <label className="grid gap-2 text-sm font-semibold text-slate-200">
          <span>Voz</span>
          <select
            className={numberInputClass}
            value={selectedVoiceUri}
            onChange={(event) => setSelectedVoiceUri(event.target.value)}
            disabled={!isSupported}
          >
            <option value={pcDanielVoiceUri}>Microsoft Daniel via PC (Windows)</option>
            {voices.length === 0 ? (
              <option value="">Voz padrão do navegador</option>
            ) : (
              voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} ({voice.lang})
                </option>
              ))
            )}
          </select>
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-200">
          <span>Velocidade</span>
          <input
            className={numberInputClass}
            type="number"
            min={0.5}
            max={2}
            step={0.1}
            value={rate}
            onChange={(event) => setRate(Number(event.target.value) || 1)}
          />
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-200">
          <span>Tom/pitch</span>
          <input
            className={numberInputClass}
            type="number"
            min={0}
            max={2}
            step={0.1}
            value={pitch}
            onChange={(event) => setPitch(Number(event.target.value) || 1)}
          />
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-200">
          <span>Volume</span>
          <input
            className={numberInputClass}
            type="number"
            min={0}
            max={1}
            step={0.1}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
          />
        </label>
      </div>
    </section>
  );
}
