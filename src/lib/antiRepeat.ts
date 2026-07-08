import type { HistoryBlock } from "@/types";

const fillerWords = new Set([
  "a",
  "o",
  "os",
  "as",
  "de",
  "da",
  "do",
  "das",
  "dos",
  "e",
  "em",
  "um",
  "uma",
  "para",
  "por",
  "com",
  "que",
  "na",
  "no",
  "ao",
  "se",
  "pra",
  "pro",
  "essa",
  "esse",
  "isso",
  "aqui"
]);

export function normalizeText(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getWords(text: string, keepFiller = false) {
  return normalizeText(text)
    .split(" ")
    .filter((word) => word.length > 1 && (keepFiller || !fillerWords.has(word)));
}

function ngrams(text: string, size: number) {
  const terms = getWords(text, true);
  const grams = new Set<string>();

  for (let index = 0; index <= terms.length - size; index += 1) {
    grams.add(terms.slice(index, index + size).join(" "));
  }

  return grams;
}

function overlapScore(a: Set<string>, b: Set<string>) {
  if (!a.size || !b.size) return 0;
  let hits = 0;
  a.forEach((item) => {
    if (b.has(item)) hits += 1;
  });
  return hits / Math.min(a.size, b.size);
}

function startKey(text: string) {
  return getWords(text, true).slice(0, 8).join(" ");
}

function endKey(text: string) {
  return getWords(text, true).slice(-8).join(" ");
}

function hasExactRepeatedSentence(text: string) {
  const sentences = text
    .split(/[.!?]+/)
    .map((sentence) => normalizeText(sentence))
    .filter((sentence) => sentence.length > 28);

  return new Set(sentences).size !== sentences.length;
}

function hasUsedFourWordSequence(candidate: string, history: HistoryBlock[]) {
  const candidateFour = ngrams(candidate, 4);
  const oldFour = new Set<string>();

  history.forEach((block) => {
    ngrams(block.text, 4).forEach((gram) => oldFour.add(gram));
  });

  let found = false;
  candidateFour.forEach((gram) => {
    if (oldFour.has(gram)) found = true;
  });

  return found;
}

function similarity(candidate: string, old: string) {
  const candidateWords = new Set(getWords(candidate));
  const oldWords = new Set(getWords(old));
  const wordScore = overlapScore(candidateWords, oldWords);
  const triScore = overlapScore(ngrams(candidate, 3), ngrams(old, 3));
  const fourScore = overlapScore(ngrams(candidate, 4), ngrams(old, 4));

  return wordScore * 0.45 + triScore * 0.3 + fourScore * 0.25;
}

export function validateAntiRepeat(candidate: HistoryBlock, history: HistoryBlock[]) {
  const reasons: string[] = [];
  const recentFive = history.slice(0, 5);
  const recentThree = history.slice(0, 3);

  if (history.some((old) => normalizeText(old.text) === normalizeText(candidate.text))) {
    reasons.push("texto idêntico ao histórico");
  }

  if (history.some((old) => similarity(candidate.text, old.text) > 0.58)) {
    reasons.push("similaridade alta com texto anterior");
  }

  if (recentFive.some((old) => startKey(old.text) === startKey(candidate.text))) {
    reasons.push("começo igual a um dos últimos 5 textos");
  }

  if (recentFive.some((old) => endKey(old.text) === endKey(candidate.text))) {
    reasons.push("final igual a um dos últimos 5 textos");
  }

  if (recentThree.some((old) => normalizeText(old.ctaUsed) === normalizeText(candidate.ctaUsed))) {
    reasons.push("CTA repetido nos últimos 3 textos");
  }

  if (recentFive.some((old) => normalizeText(old.hookUsed) === normalizeText(candidate.hookUsed))) {
    reasons.push("gancho repetido nos últimos 5 textos");
  }

  if (recentFive.some((old) => old.structureId === candidate.structureId)) {
    reasons.push("estrutura repetida nos últimos 5 textos");
  }

  if (hasExactRepeatedSentence(candidate.text)) {
    reasons.push("frase exata repetida na própria fala");
  }

  if (hasUsedFourWordSequence(candidate.text, history)) {
    reasons.push("sequência de 4 palavras já usada antes");
  }

  return reasons;
}
