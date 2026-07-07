"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Search, MessagesSquare } from "lucide-react";
import { Loader, EmptyState } from "@/components/Loader";

export default function DMListPage() {
  const [conversations, setConversations] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dm/conversations")
      .then((r) => r.json())
      .then((d) => setConversations(d.conversations || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      fetch(`/api/users?search=${encodeURIComponent(search)}`)
        .then((r) => r.json())
        .then((d) => setUsers(d.users || []));
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="mx-auto max-w-2xl px-6 pt-8">
      <h1 className="text-2xl font-bold">Direct Messages</h1>
      <p className="mt-1 text-sm text-white/50">Private conversations with classmates</p>

      <div className="relative mt-5">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          className="input-field pl-9"
          placeholder="Search people to message..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {search && (
        <div className="mt-2 space-y-1">
          {users.map((u) => (
            <Link
              key={u._id}
              href={`/dm/${u._id}`}
              className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/5"
            >
              <Avatar user={u} />
              <span className="text-sm">{u.name}</span>
            </Link>
          ))}
          {users.length === 0 && (
            <p className="px-3 py-2 text-sm text-white/30">No users found</p>
          )}
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading conversations..." />
        ) : conversations.length === 0 ? (
          <EmptyState
            icon={MessagesSquare}
            title="No conversations yet"
            desc="Search for a classmate above to start a private chat."
          />
        ) : (
          <div className="space-y-1">
            {conversations.map((c) => (
              <Link
                key={c.user._id}
                href={`/dm/${c.user._id}`}
                className="card flex items-center gap-3 p-3 transition hover:border-brand-500/40"
              >
                <Avatar user={c.user} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{c.user.name}</span>
                    <span className="text-[11px] text-white/35">
                      {formatDistanceToNow(new Date(c.lastAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="truncate text-sm text-white/45">{c.lastMessage}</p>
                </div>
                {c.unread && <span className="h-2.5 w-2.5 rounded-full bg-brand-400" />}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Avatar({ user }) {
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-500/25 text-sm font-semibold">
      {user.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
      ) : (
        user.name?.[0]?.toUpperCase()
      )}
    </div>
  );
}
