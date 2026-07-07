"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { format } from "date-fns";
import {
  Users,
  StickyNote,
  MessageSquareText,
  MessagesSquare,
  Send,
  ShieldCheck,
  ShieldOff,
  Ban,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Loader } from "@/components/Loader";

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user && user.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [authLoading, user, router]);

  const load = async () => {
    setLoading(true);
    const [statsRes, usersRes] = await Promise.all([
      fetch("/api/admin/stats"),
      fetch("/api/admin/users"),
    ]);
    if (statsRes.ok) setStats((await statsRes.json()).stats);
    if (usersRes.ok) setUsers((await usersRes.json()).users);
    setLoading(false);
  };

  useEffect(() => {
    if (user?.role === "admin") load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAction = async (id, action) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.error);
    setUsers((prev) =>
      prev.map((u) => (u._id === id ? { ...u, role: data.user.role, banned: data.user.banned } : u))
    );
    toast.success("Updated");
  };

  const handleDelete = async (id) => {
    if (!confirm("Permanently delete this user?")) return;
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success("User deleted");
    } else {
      const data = await res.json();
      toast.error(data.error);
    }
  };

  if (authLoading || (user && user.role !== "admin")) return <Loader label="Checking access..." />;

  const STAT_CARDS = stats && [
    { label: "Users", value: stats.users, icon: Users },
    { label: "Notes", value: stats.notes, icon: StickyNote },
    { label: "Posts", value: stats.posts, icon: MessageSquareText },
    { label: "Chat messages", value: stats.chatMessages, icon: MessagesSquare },
    { label: "DMs sent", value: stats.dms, icon: Send },
  ];

  return (
    <div className="mx-auto max-w-5xl px-6 pt-8">
      <h1 className="flex items-center gap-2 text-2xl font-bold">
        <ShieldCheck size={22} className="text-brand-400" /> Admin
      </h1>
      <p className="mt-1 text-sm text-white/50">Manage users and see app-wide stats</p>

      {loading ? (
        <Loader label="Loading admin data..." />
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {STAT_CARDS?.map(({ label, value, icon: Icon }) => (
              <div key={label} className="card p-4 text-center">
                <Icon size={18} className="mx-auto mb-2 text-brand-300" />
                <div className="text-xl font-bold">{value}</div>
                <div className="text-[11px] text-white/40">{label}</div>
              </div>
            ))}
          </div>

          <h2 className="mb-3 mt-8 font-semibold">All users ({users.length})</h2>
          <div className="card divide-y divide-white/5">
            {users.map((u) => (
              <div key={u._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-500/25 text-sm font-semibold">
                    {u.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={u.avatar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      u.name?.[0]?.toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      {u.name}
                      {u.role === "admin" && (
                        <span className="rounded bg-brand-500/20 px-1.5 py-0.5 text-[10px] text-brand-300">
                          admin
                        </span>
                      )}
                      {u.banned && (
                        <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] text-red-300">
                          banned
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-white/40">
                      {u.email} · joined {format(new Date(u.createdAt), "MMM d, yyyy")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleAction(u._id, "toggleAdmin")}
                    className="flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-white/60 hover:bg-white/10"
                    title="Toggle admin"
                  >
                    {u.role === "admin" ? <ShieldOff size={13} /> : <ShieldCheck size={13} />}
                  </button>
                  <button
                    onClick={() => handleAction(u._id, "toggleBan")}
                    className="flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-white/60 hover:bg-white/10"
                    title="Toggle ban"
                  >
                    <Ban size={13} />
                  </button>
                  <button
                    onClick={() => handleDelete(u._id)}
                    className="flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs text-red-400/70 hover:bg-red-500/10 hover:text-red-400"
                    title="Delete user"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
