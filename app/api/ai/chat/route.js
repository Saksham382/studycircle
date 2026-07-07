import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { askOpenRouter } from "@/lib/openrouter";

export async function POST(req) {
  try {
    await requireUser();
    const { mode, messages } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "messages array is required" }, { status: 400 });
    }

    const reply = await askOpenRouter({ mode, messages });
    return NextResponse.json({ reply });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "AI request failed" },
      { status: err.status || 500 }
    );
  }
}
