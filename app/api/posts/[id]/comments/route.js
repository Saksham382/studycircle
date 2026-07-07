import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Comment from "@/models/Comment";
import Post from "@/models/Post";
import { requireUser } from "@/lib/auth";

export async function GET(_req, { params }) {
  try {
    await requireUser();
    await connectDB();
    const comments = await Comment.find({ post: params.id })
      .sort({ createdAt: 1 })
      .populate("author", "name avatar")
      .lean();
    return NextResponse.json({ comments });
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
      return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
    }

    const comment = await Comment.create({
      post: params.id,
      author: user._id,
      body: body.trim(),
    });
    await Post.findByIdAndUpdate(params.id, { $inc: { commentCount: 1 } });

    const populated = await comment.populate("author", "name avatar");
    return NextResponse.json({ comment: populated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
