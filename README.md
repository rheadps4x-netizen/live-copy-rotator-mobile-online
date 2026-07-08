# Live Copy Rotator

App web local em Next.js, TypeScript e Tailwind CSS para gerar falas para live de vendas sem API externa, sem banco externo e sem serviço pago.

## Como instalar e rodar

```bash
npm install
npm run dev
```

Depois abra:

```text
http://localhost:3000
```

## O que o app faz

- Gera falas de copy para teleprompter usando bancos internos de frases.
- Varia estrutura, gancho, cena, ideia de brincadeira, CTA e ordem dos argumentos.
- Usa anti-repetição para bloquear textos parecidos, começos iguais, finais iguais, CTA recente, gancho recente, estrutura recente e sequências de 4 palavras já usadas.
- Salva formulário, texto atual e histórico de falas no `localStorage` do navegador.
- Exporta o histórico de falas em `.txt`.

## Estrutura de pastas

```text
src/
  app/
    globals.css
    layout.tsx
    page.tsx
  components/
    Controls.tsx
    CopyForm.tsx
    HistoryPanel.tsx
    Teleprompter.tsx
  lib/
    antiRepeat.ts
    defaultData.ts
    generator.ts
    storage.ts
  types/
    index.ts
```

## Onde editar os bancos de frases

Os bancos internos ficam em:

```text
src/lib/generator.ts
```

Procure por listas como `hooks`, `reentries`, `audienceCalls`, `imaginedScenes`, `productPresentations`, `emotionalBenefits`, `practicalBenefits`, `playIdeas`, `objectionBreaks`, `urgencyPhrases`, `ctaPhrases` e `liveTransitions`.

O produto padrão de teste fica em:

```text
src/lib/defaultData.ts
```
