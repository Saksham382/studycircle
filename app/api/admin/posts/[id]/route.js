import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import Post from "@/models/Post";
import Comment from "@/models/Comment";
import { deleteFromCloudinary } from "@/lib/cloudinary";

export async function DELETE(_req, { params }) {
  try {
    await requireAdmin();
    await connectDB();
    const post = await Post.findById(params.id);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    if (post.imagePublicId) await deleteFromCloudinary(post.imagePublicId);
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
