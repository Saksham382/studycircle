import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ChatMessage from "@/models/ChatMessage";
import { requireUser } from "@/lib/auth";

export async function GET(req) {
  try {
    await requireUser();
    await connectDB();
    const { searchParams } = new URL(req.url);
    const since = searchParams.get("since");

    const query = since ? { createdAt: { $gt: new Date(since) } } : {};
    const limit = since ? 200 : 50;

    const messages = await ChatMessage.find(query)
      .sort({ createdAt: since ? 1 : -1 })
      .limit(limit)
      .populate("author", "name avatar")
      .lean();

    const ordered = since ? messages : messages.reverse();
    return NextResponse.json({ messages: ordered });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(req) {
  try {
    const user = await requireUser();
    await connectDB();
    const { body } = await req.json();
    if (!body?.trim()) {
      return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
    }

    const message = await ChatMessage.create({ author: user._id, body: body.trim() });
    const populated = await message.populate("author", "name avatar");

    return NextResponse.json({ message: populated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
