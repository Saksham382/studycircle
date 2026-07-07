"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Camera, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useImageUpload } from "@/components/useImageUpload";

export default function ProfilePage() {
  const { user, setUser, refresh } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [submitting, setSubmitting] = useState(false);
  const { upload, uploading } = useImageUpload("studycircle/avatars");

  if (!user) return null;

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await upload(file);
    if (!result) return;
    const res = await fetch("/api/users/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatar: result.url, avatarPublicId: result.publicId }),
    });
    const data = await res.json();
    if (res.ok) {
      setUser(data.user);
      toast.success("Avatar updated");
    } else toast.error(data.error);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUser(data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-6 pt-8">
      <h1 className="text-2xl font-bold">Your profile</h1>
      <p className="mt-1 text-sm text-white/50">Update how classmates see you</p>

      <div className="card mt-6 p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-brand-500/25 text-3xl font-semibold">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                user.name?.[0]?.toUpperCase()
              )}
            </div>
            <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-brand-500 text-white shadow-glow hover:bg-brand-600">
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </label>
          </div>
          <p className="text-xs text-white/40">{user.email}</p>
          <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] uppercase tracking-wide text-white/40">
            {user.role}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">Name</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">Bio</label>
            <textarea
              className="input-field min-h-[80px] resize-none"
              maxLength={200}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Say something about yourself..."
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
