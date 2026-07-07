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
} from "lucide-react";

const LINKS = [
  { href: "/dashboard", label: "Home", icon: GraduationCap },
  { href: "/notes", label: "Notes", icon: StickyNote },
  { href: "/posts", label: "Posts", icon: MessageSquareText },
  { href: "/chat", label: "Chat", icon: MessagesSquare },
  { href: "/ai", label: "AI", icon: Sparkles },
];

export default function MobileNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/5 bg-ink-900/95 backdrop-blur-lg md:hidden">
      <div className="flex items-center justify-around px-1 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${
                active ? "text-brand-300" : "text-white/50"
              }`}
            >
              <Icon size={20} className={active ? "text-brand-400" : ""} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
