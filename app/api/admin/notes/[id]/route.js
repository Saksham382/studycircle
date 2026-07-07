import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import Note from "@/models/Note";
import { deleteFromCloudinary } from "@/lib/cloudinary";

export async function DELETE(_req, { params }) {
  try {
    await requireAdmin();
    await connectDB();
    const note = await Note.findById(params.id);
    if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 });
    if (note.imagePublicId) await deleteFromCloudinary(note.imagePublicId);
    await note.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
