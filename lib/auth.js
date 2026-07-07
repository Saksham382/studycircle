import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
export const AUTH_COOKIE = "sc_token";

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// Reads the JWT cookie (server components / route handlers), returns decoded payload
export function getTokenPayload() {
  const store = cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

// Returns the full user document (no password) for the currently logged in user, or null
export async function getCurrentUser() {
  const payload = getTokenPayload();
  if (!payload?.id) return null;
  await connectDB();
  const user = await User.findById(payload.id).select("-password").lean();
  return user;
}

// Use inside route handlers to enforce auth. Throws a Response if unauthenticated.
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    const err = new Error("Unauthorized");
    err.status = 401;
    throw err;
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") {
    const err = new Error("Forbidden");
    err.status = 403;
    throw err;
  }
  return user;
}
