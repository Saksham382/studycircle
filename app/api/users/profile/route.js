import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import User from "@/models/User";
import { deleteFromCloudinary } from "@/lib/cloudinary";

export async function PATCH(req) {
  try {
    const user = await requireUser();
    await connectDB();
    const { name, bio, avatar, avatarPublicId } = await req.json();

    const update = {};
    if (name !== undefined) update.name = name;
    if (bio !== undefined) update.bio = bio;
    if (avatar !== undefined) {
      if (user.avatarPublicId) await deleteFromCloudinary(user.avatarPublicId);
      update.avatar = avatar;
      update.avatarPublicId = avatarPublicId || "";
    }

    const updated = await User.findByIdAndUpdate(user._id, update, { new: true })
      .select("-password")
      .lean();

    return NextResponse.json({ user: updated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
