import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import User from "@/models/User";

export async function PATCH(req, { params }) {
  try {
    const admin = await requireAdmin();
    await connectDB();
    const { action } = await req.json();

    const target = await User.findById(params.id);
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (action === "toggleBan") {
      target.banned = !target.banned;
    } else if (action === "toggleAdmin") {
      if (target._id.toString() === admin._id.toString()) {
        return NextResponse.json({ error: "You cannot change your own role" }, { status: 400 });
      }
      target.role = target.role === "admin" ? "user" : "admin";
    } else {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    await target.save();
    return NextResponse.json({
      user: { id: target._id, role: target.role, banned: target.banned },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const admin = await requireAdmin();
    await connectDB();
    if (params.id === admin._id.toString()) {
      return NextResponse.json({ error: "You cannot delete your own account" }, { status: 400 });
    }
    await User.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
