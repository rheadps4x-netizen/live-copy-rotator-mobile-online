export type Tone = "natural" | "seller" | "emotional" | "urgent";

export type BlockSize = "micro" | "mini" | "short" | "medium" | "long" | "giant";

export type CopyInput = {
  script: string;
  productName: string;
  audience: string;
  benefits: string;
  cta: string;
  tone: Tone;
  size: BlockSize;
};

export type HistoryBlock = {
  id: string;
  text: string;
  ctaUsed: string;
  hookUsed: string;
  structureId: string;
  createdAt: string;
};

export type GenerationResult = {
  block: HistoryBlock;
  blockedCount: number;
  blockedReasons: string[];
  acceptedWithWarnings: boolean;
};

export type StoredState = {
  form: CopyInput;
  history: HistoryBlock[];
  currentBlock: string;
  intervalSeconds: number;
};

export type AutoStatus = {
  running: boolean;
  nextIn: number;
  message: string;
};
