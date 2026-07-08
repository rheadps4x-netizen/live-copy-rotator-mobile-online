import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { HistoryBlock } from "@/types";

const dataDirectory = path.join(process.cwd(), ".data");
const historyFile = path.join(dataDirectory, "live-copy-rotator-history.json");
let writeQueue = Promise.resolve();
let memoryHistory: HistoryBlock[] = [];

async function readHistoryUnsafe(): Promise<HistoryBlock[]> {
  try {
    const raw = await readFile(historyFile, "utf8");
    const parsed = JSON.parse(raw) as { history?: HistoryBlock[] };
    const history = Array.isArray(parsed.history) ? parsed.history : [];
    memoryHistory = history;
    return history;
  } catch {
    return memoryHistory;
  }
}

async function writeHistoryUnsafe(history: HistoryBlock[]) {
  memoryHistory = history;
  try {
    await mkdir(dataDirectory, { recursive: true });
    await writeFile(historyFile, JSON.stringify({ history }, null, 2), "utf8");
  } catch {
    // Hosted serverless environments may not allow persistent local writes.
  }
}

export async function readSharedHistory() {
  return readHistoryUnsafe();
}

export async function updateSharedHistory(
  updater: (history: HistoryBlock[]) => HistoryBlock[] | Promise<HistoryBlock[]>
) {
  const operation = writeQueue.then(async () => {
    const currentHistory = await readHistoryUnsafe();
    const nextHistory = await updater(currentHistory);
    await writeHistoryUnsafe(nextHistory);
    return nextHistory;
  });

  writeQueue = operation.then(
    () => undefined,
    () => undefined
  );

  return operation;
}

export async function clearSharedHistory() {
  return updateSharedHistory(() => []);
}
