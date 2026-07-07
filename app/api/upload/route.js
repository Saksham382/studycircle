import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function POST(req) {
  try {
    await requireUser();
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = formData.get("folder") || "studycircle/misc";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    const result = await uploadToCloudinary(dataUri, folder);

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Upload failed" },
      { status: err.status || 500 }
    );
  }
}
