import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import User from "@/models/User";
import Note from "@/models/Note";
import Post from "@/models/Post";
import ChatMessage from "@/models/ChatMessage";
import DirectMessage from "@/models/DirectMessage";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const [users, notes, posts, chatMessages, dms] = await Promise.all([
      User.countDocuments(),
      Note.countDocuments(),
      Post.countDocuments(),
      ChatMessage.countDocuments(),
      DirectMessage.countDocuments(),
    ]);

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .select("name email avatar role createdAt")
      .lean();

    return NextResponse.json({
      stats: { users, notes, posts, chatMessages, dms },
      recentUsers,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
