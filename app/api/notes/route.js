import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Note from "@/models/Note";
import { requireUser } from "@/lib/auth";

export async function GET(req) {
  try {
    await requireUser();
    await connectDB();
    const { searchParams } = new URL(req.url);
    const subject = searchParams.get("subject");
    const search = searchParams.get("search");

    const query = {};
    if (subject && subject !== "all") query.subject = subject;
    if (search) query.title = { $regex: search, $options: "i" };

    const notes = await Note.find(query)
      .sort({ createdAt: -1 })
      .populate("author", "name avatar")
      .lean();

    return NextResponse.json({ notes });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(req) {
  try {
    const user = await requireUser();
    await connectDB();
    const { title, subject, description, imageUrl, imagePublicId } = await req.json();

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const note = await Note.create({
      title,
      subject: subject || "General",
      description: description || "",
      imageUrl: imageUrl || "",
      imagePublicId: imagePublicId || "",
      author: user._id,
    });

    return NextResponse.json({ note });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
