import { NextRequest, NextResponse } from "next/server";
import { generateCopyBlock } from "@/lib/generator";
import { updateSharedHistory } from "@/lib/sharedHistoryStore";
import type { CopyInput, GenerationResult, HistoryBlock } from "@/types";

type GenerateResponse = {
  result: GenerationResult;
  history: HistoryBlock[];
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { form?: CopyInput };

  if (!body.form) {
    return NextResponse.json({ error: "Formulário ausente." }, { status: 400 });
  }

  let result: GenerationResult | undefined;
  const history = await updateSharedHistory((currentHistory) => {
    result = generateCopyBlock(body.form as CopyInput, currentHistory);
    return [result.block, ...currentHistory].slice(0, 120);
  });

  if (!result) {
    return NextResponse.json({ error: "Não foi possível gerar a fala." }, { status: 500 });
  }

  return NextResponse.json({
    result,
    history
  } satisfies GenerateResponse);
}
