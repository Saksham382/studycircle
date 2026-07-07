"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import toast from "react-hot-toast";
import {
  Sparkles,
  Send,
  Loader2,
  BookOpenCheck,
  Lightbulb,
  ListChecks,
  MessageCircle,
  Trash2,
} from "lucide-react";

const MODES = [
  { id: "chat", label: "Chat", icon: MessageCircle, placeholder: "Ask me anything about your studies..." },
  { id: "summarize", label: "Summarize", icon: BookOpenCheck, placeholder: "Paste text or name a topic to summarize..." },
  { id: "explain", label: "Explain", icon: Lightbulb, placeholder: "What concept should I explain simply?" },
  { id: "quiz", label: "Quiz me", icon: ListChecks, placeholder: "What topic do you want a quiz on?" },
];

export default function AIPage() {
  const [mode, setMode] = useState("chat");
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]); // { role, content, mode }
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading]);

  const currentMode = MODES.find((m) => m.id === mode);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text, mode };
    const newHistory = [...history, userMsg];
    setHistory(newHistory);
    setInput("");
    setLoading(true);

    try {
      // Only send recent context of the same mode's conversation to keep it relevant
      const apiMessages = newHistory
        .filter((m) => m.mode === mode)
        .slice(-12)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, messages: apiMessages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI request failed");

      setHistory((prev) => [...prev, { role: "assistant", content: data.reply, mode }]);
    } catch (err) {
      toast.error(err.message);
      setHistory((prev) => prev.slice(0, -1)); // remove the user msg if it failed hard? keep it actually
    } finally {
      setLoading(false);
    }
  };

  const visibleHistory = history.filter((m) => m.mode === mode);

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] max-w-3xl flex-col px-4 pt-4 md:h-[calc(100vh-72px)] md:px-6">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <Sparkles size={20} className="text-brand-400" /> AI Study Buddy
          </h1>
          <p className="text-xs text-white/40">Powered by OpenRouter</p>
        </div>
        {visibleHistory.length > 0 && (
          <button
            onClick={() => setHistory((prev) => prev.filter((m) => m.mode !== mode))}
            className="flex items-center gap-1 text-xs text-white/35 hover:text-red-400"
          >
            <Trash2 size={13} /> Clear
          </button>
        )}
      </div>

      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {MODES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === id ? "bg-brand-500 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
            }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      <div className="card flex-1 space-y-4 overflow-y-auto p-4">
        {visibleHistory.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-white/35">
            <currentMode.icon size={28} />
            <p className="max-w-xs text-sm">{currentMode.placeholder}</p>
          </div>
        )}
        {visibleHistory.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-br-sm bg-brand-500 text-white"
                  : "rounded-bl-sm bg-white/8 text-white/90"
              }`}
            >
              {m.role === "user" ? (
                <div className="whitespace-pre-wrap">{m.content}</div>
              ) : (
                <div className="prose prose-invert max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-headings:my-2">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white/8 px-4 py-2.5 text-sm text-white/60">
              <Loader2 size={14} className="animate-spin" /> Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="my-3 flex gap-2">
        <input
          className="input-field"
          placeholder={currentMode.placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" disabled={loading} className="btn-primary px-4">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </form>
    </div>
  );
}
