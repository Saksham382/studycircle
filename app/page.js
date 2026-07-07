"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  StickyNote,
  Sparkles,
  MessagesSquare,
  MessageSquareText,
  ArrowRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: StickyNote,
    title: "Share notes instantly",
    desc: "Upload photos or typed notes for any subject and let the whole class find them in seconds.",
  },
  {
    icon: Sparkles,
    title: "AI study buddy",
    desc: "Summarize a chapter, get a concept explained simply, or generate a quiz to test yourself — powered by OpenRouter.",
  },
  {
    icon: MessageSquareText,
    title: "Ask & answer publicly",
    desc: "Stuck on a problem? Post it publicly, get answers and upvote the best ones.",
  },
  {
    icon: MessagesSquare,
    title: "Chat & DMs",
    desc: "A live class-wide chat room plus private one-on-one messages with classmates.",
  },
];

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  return (
    <div className="mx-auto max-w-6xl px-6 pt-16 md:pt-24">
      <section className="animate-fade-in text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 shadow-glow">
          <GraduationCap size={32} className="text-white" />
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          Study together, <span className="text-gradient">smarter</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-white/60">
          One place for your class to share notes, ask questions, chat, and get help
          from an AI study buddy that explains, summarizes, and quizzes you.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register" className="btn-primary">
            Get started free <ArrowRight size={16} />
          </Link>
          <Link href="/login" className="btn-secondary">
            I already have an account
          </Link>
        </div>
      </section>

      <section className="mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, desc }, i) => (
          <div
            key={title}
            className="card animate-slide-up p-6"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
              <Icon size={22} />
            </div>
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm text-white/55">{desc}</p>
          </div>
        ))}
      </section>

      <footer className="mt-24 pb-12 text-center text-xs text-white/30">
        Built with Next.js · MongoDB · Cloudinary · OpenRouter
      </footer>
    </div>
  );
}
