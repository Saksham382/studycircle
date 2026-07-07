import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import { requireUser } from "@/lib/auth";

export async function GET() {
  try {
    await requireUser();
    await connectDB();
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate("author", "name avatar")
      .lean();
    const serialized = posts.map((p) => ({
      ...p,
      upvotes: (p.upvotes || []).map((u) => u.toString()),
    }));
    return NextResponse.json({ posts: serialized });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(req) {
  try {
    const user = await requireUser();
    await connectDB();
    const { title, body, tag, imageUrl, imagePublicId } = await req.json();

    if (!title || !body) {
      return NextResponse.json({ error: "Title and body are required" }, { status: 400 });
    }

    const post = await Post.create({
      title,
      body,
      tag: tag || "Question",
      imageUrl: imageUrl || "",
      imagePublicId: imagePublicId || "",
      author: user._id,
    });

    const populated = await post.populate("author", "name avatar");
    return NextResponse.json({ post: populated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
