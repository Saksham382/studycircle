import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import DirectMessage from "@/models/DirectMessage";
import User from "@/models/User";
import { requireUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireUser();
    await connectDB();

    const messages = await DirectMessage.find({
      $or: [{ sender: user._id }, { recipient: user._id }],
    })
      .sort({ createdAt: -1 })
      .lean();

    const partnerMap = new Map();
    for (const m of messages) {
      const partnerId =
        m.sender.toString() === user._id.toString() ? m.recipient.toString() : m.sender.toString();
      if (!partnerMap.has(partnerId)) {
        partnerMap.set(partnerId, {
          lastMessage: m.body,
          lastAt: m.createdAt,
          unread: m.recipient.toString() === user._id.toString() && !m.read,
        });
      }
    }

    const partnerIds = [...partnerMap.keys()];
    const users = await User.find({ _id: { $in: partnerIds } })
      .select("name avatar")
      .lean();

    const conversations = users
      .map((u) => ({
        user: u,
        ...partnerMap.get(u._id.toString()),
      }))
      .sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt));

    return NextResponse.json({ conversations });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
