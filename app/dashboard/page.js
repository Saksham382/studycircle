"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import {
  StickyNote,
  MessageSquareText,
  MessagesSquare,
  Sparkles,
  Send,
  ArrowRight,
} from "lucide-react";

const CARDS = [
  {
    href: "/notes",
    icon: StickyNote,
    title: "Notes",
    desc: "Browse & upload class notes",
    color: "from-violet-500/20 to-violet-500/0",
  },
  {
    href: "/posts",
    icon: MessageSquareText,
    title: "Public Q&A",
    desc: "Ask a question, help others",
    color: "from-cyan-500/20 to-cyan-500/0",
  },
  {
    href: "/chat",
    icon: MessagesSquare,
    title: "Class Chat",
    desc: "Talk with everyone, live",
    color: "from-emerald-500/20 to-emerald-500/0",
  },
  {
    href: "/dm",
    icon: Send,
    title: "Direct Messages",
    desc: "Private 1:1 conversations",
    color: "from-pink-500/20 to-pink-500/0",
  },
  {
    href: "/ai",
    icon: Sparkles,
    title: "AI Study Buddy",
    desc: "Summarize, explain, quiz",
    color: "from-amber-500/20 to-amber-500/0",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-6 pt-10">
      <h1 className="text-2xl font-bold">
        Hey {user?.name?.split(" ")[0] || "there"} 👋
      </h1>
      <p className="mt-1 text-white/50">What do you want to do today?</p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map(({ href, icon: Icon, title, desc, color }) => (
          <Link
            key={href}
            href={href}
            className={`card group relative overflow-hidden p-6 transition hover:-translate-y-0.5 hover:border-brand-500/40`}
          >
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${color}`}
            />
            <div className="relative">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white">
                <Icon size={22} />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-white/55">{desc}</p>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-brand-300 opacity-0 transition group-hover:opacity-100">
                Open <ArrowRight size={14} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
