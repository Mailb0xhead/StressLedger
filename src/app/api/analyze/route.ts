import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY not set" }, { status: 500 });
  }

  const { context, question } = (await req.json()) as { context: string; question: string };
  if (!context || !question) {
    return NextResponse.json({ error: "context and question required" }, { status: 400 });
  }

  const client = new Anthropic({ apiKey });
  const model = process.env.ANTHROPIC_MODEL || "claude-haiku-4-5";

  try {
    const msg = await client.messages.create({
      model,
      max_tokens: 1024,
      messages: [
        { role: "user", content: `${context}\n\n---\nUser question: ${question}` },
      ],
    });

    const reply = msg.content
      .filter((b) => b.type === "text")
      .map((b) => (b as { type: "text"; text: string }).text)
      .join("\n");

    return NextResponse.json({ reply });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "anthropic call failed" }, { status: 500 });
  }
}
