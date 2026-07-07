import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/Note";
import { requireUser } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";

export async function GET(_req, { params }) {
  try {
    await requireUser();
    await connectDB();
    const note = await Note.findById(params.id).populate("author", "name avatar").lean();
    if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 });
    return NextResponse.json({ note });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const user = await requireUser();
    await connectDB();
    const note = await Note.findById(params.id);
    if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 });

    if (note.author.toString() !== user._id.toString() && user.role !== "admin") {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    if (note.imagePublicId) await deleteFromCloudinary(note.imagePublicId);
    await note.deleteOne();

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
