import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import DirectMessage from "@/models/DirectMessage";
import { requireUser } from "@/lib/auth";

export async function GET(req, { params }) {
  try {
    const user = await requireUser();
    await connectDB();
    const { searchParams } = new URL(req.url);
    const since = searchParams.get("since");

    const baseQuery = {
      $or: [
        { sender: user._id, recipient: params.userId },
        { sender: params.userId, recipient: user._id },
      ],
    };
    if (since) baseQuery.createdAt = { $gt: new Date(since) };

    const messages = await DirectMessage.find(baseQuery)
      .sort({ createdAt: 1 })
      .limit(since ? 200 : 100)
      .lean();

    // mark incoming as read
    await DirectMessage.updateMany(
      { sender: params.userId, recipient: user._id, read: false },
      { $set: { read: true } }
    );

    const serialized = messages.map((m) => ({
      ...m,
      sender: m.sender.toString(),
      recipient: m.recipient.toString(),
    }));

    return NextResponse.json({ messages: serialized, currentUserId: user._id.toString() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const user = await requireUser();
    await connectDB();
    const { body } = await req.json();
    if (!body?.trim()) {
      return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
    }
    if (params.userId === user._id.toString()) {
      return NextResponse.json({ error: "You cannot message yourself" }, { status: 400 });
    }

    const message = await DirectMessage.create({
      sender: user._id,
      recipient: params.userId,
      body: body.trim(),
    });

    return NextResponse.json({ message });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
