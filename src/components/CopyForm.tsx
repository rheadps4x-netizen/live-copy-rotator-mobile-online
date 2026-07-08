import type { BlockSize, CopyInput, Tone } from "@/types";

const toneOptions: Array<{ value: Tone; label: string }> = [
  { value: "natural", label: "Natural" },
  { value: "seller", label: "Mais vendedor" },
  { value: "emotional", label: "Mais emocional" },
  { value: "urgent", label: "Mais urgente" }
];

const sizeOptions: Array<{ value: BlockSize; label: string }> = [
  { value: "micro", label: "10 segundos" },
  { value: "mini", label: "20 segundos" },
  { value: "short", label: "Curto" },
  { value: "medium", label: "Médio" },
  { value: "long", label: "Longo" },
  { value: "giant", label: "Gigante" }
];

function Field({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-slate-200">
      <span>{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/20";

type CopyFormProps = {
  form: CopyInput;
  intervalSeconds: number;
  onChange: <K extends keyof CopyInput>(key: K, value: CopyInput[K]) => void;
  onIntervalChange: (value: number) => void;
};

export function CopyForm({ form, intervalSeconds, onChange, onIntervalChange }: CopyFormProps) {
  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900/90 p-4 shadow-soft">
      <div className="grid gap-4">
        <Field label="Roteiro validado">
          <textarea
            className={`${inputClass} min-h-40 resize-y`}
            value={form.script}
            onChange={(event) => onChange("script", event.target.value)}
          />
        </Field>

        <Field label="Nome do produto">
          <input
            className={inputClass}
            value={form.productName}
            onChange={(event) => onChange("productName", event.target.value)}
          />
        </Field>

        <Field label="Público-alvo">
          <textarea
            className={`${inputClass} min-h-28 resize-y`}
            value={form.audience}
            onChange={(event) => onChange("audience", event.target.value)}
          />
        </Field>

        <Field label="Benefícios principais">
          <textarea
            className={`${inputClass} min-h-28 resize-y`}
            value={form.benefits}
            onChange={(event) => onChange("benefits", event.target.value)}
          />
        </Field>

        <Field label="CTA principal">
          <input
            className={inputClass}
            value={form.cta}
            onChange={(event) => onChange("cta", event.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <Field label="Tom da live">
            <select
              className={inputClass}
              value={form.tone}
              onChange={(event) => onChange("tone", event.target.value as Tone)}
            >
              {toneOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Tamanho da fala">
            <select
              className={inputClass}
              value={form.size}
              onChange={(event) => onChange("size", event.target.value as BlockSize)}
            >
              {sizeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Intervalo automático em segundos">
          <input
            className={inputClass}
            type="number"
            min={5}
            value={intervalSeconds}
            onChange={(event) => onIntervalChange(Math.max(5, Number(event.target.value) || 5))}
          />
        </Field>
      </div>
    </section>
  );
}
