import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import User from "@/models/User";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const users = await User.find().sort({ createdAt: -1 }).select("-password").lean();
    return NextResponse.json({ users });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
