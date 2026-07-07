import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import Comment from "@/models/Comment";
import { requireUser } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";

export async function GET(_req, { params }) {
  try {
    await requireUser();
    await connectDB();
    const post = await Post.findById(params.id).populate("author", "name avatar").lean();
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    post.upvotes = (post.upvotes || []).map((u) => u.toString());
    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

// PATCH toggles an upvote for the current user
export async function PATCH(_req, { params }) {
  try {
    const user = await requireUser();
    await connectDB();
    const post = await Post.findById(params.id);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    const idx = post.upvotes.findIndex((u) => u.toString() === user._id.toString());
    if (idx >= 0) post.upvotes.splice(idx, 1);
    else post.upvotes.push(user._id);

    await post.save();
    return NextResponse.json({ upvotes: post.upvotes.length, upvoted: idx < 0 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const user = await requireUser();
    await connectDB();
    const post = await Post.findById(params.id);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    if (post.author.toString() !== user._id.toString() && user.role !== "admin") {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    if (post.imagePublicId) await deleteFromCloudinary(post.imagePublicId);
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
