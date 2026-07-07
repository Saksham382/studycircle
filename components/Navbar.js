"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import {
  GraduationCap,
  StickyNote,
  MessageSquareText,
  MessagesSquare,
  Sparkles,
  ShieldCheck,
  LogOut,
} from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "Home", icon: GraduationCap },
  { href: "/notes", label: "Notes", icon: StickyNote },
  { href: "/posts", label: "Posts", icon: MessageSquareText },
  { href: "/chat", label: "Chat", icon: MessagesSquare },
  { href: "/dm", label: "DMs", icon: MessagesSquare },
  { href: "/ai", label: "AI Buddy", icon: Sparkles },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 hidden border-b border-white/5 bg-ink-900/80 backdrop-blur-lg md:block">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 shadow-glow">
            <GraduationCap size={20} className="text-white" />
          </div>
          <span className="text-lg font-semibold text-gradient">StudyCircle</span>
        </Link>

        <nav className="flex items-center gap-1">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-brand-500/15 text-brand-300"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            );
          })}
          {user.role === "admin" && (
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                pathname.startsWith("/admin")
                  ? "bg-brand-500/15 text-brand-300"
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              }`}
            >
              <ShieldCheck size={16} />
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/profile" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5">
            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand-500/30 text-sm font-semibold">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                user.name?.[0]?.toUpperCase()
              )}
            </div>
            <span className="text-sm text-white/80">{user.name}</span>
          </Link>
          <button
            onClick={logout}
            className="rounded-lg p-2 text-white/50 transition hover:bg-white/5 hover:text-red-400"
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
