import { NextRequest, NextResponse } from "next/server";
import { clearSharedHistory, readSharedHistory, updateSharedHistory } from "@/lib/sharedHistoryStore";
import type { HistoryBlock } from "@/types";

function normalizeText(text: string) {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

export async function GET() {
  const history = await readSharedHistory();
  return NextResponse.json({ history });
}

export async function DELETE() {
  const history = await clearSharedHistory();
  return NextResponse.json({ history });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { history?: HistoryBlock[] };
  const incomingHistory = Array.isArray(body.history) ? body.history : [];

  const history = await updateSharedHistory((currentHistory) => {
    const usedTexts = new Set(currentHistory.map((item) => normalizeText(item.text)));
    const uniqueIncoming = incomingHistory.filter((item) => {
      const key = normalizeText(item.text);
      if (!key || usedTexts.has(key)) return false;
      usedTexts.add(key);
      return true;
    });

    return [...currentHistory, ...uniqueIncoming].slice(0, 120);
  });

  return NextResponse.json({ history });
}
