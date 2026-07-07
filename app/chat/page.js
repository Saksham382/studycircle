"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { format } from "date-fns";
import { Send, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Loader } from "@/components/Loader";

const POLL_MS = 3000;

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const lastTimestamp = useRef(null);
  const scrollRef = useRef(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchInitial = useCallback(async () => {
    const res = await fetch("/api/chat");
    const data = await res.json();
    setMessages(data.messages || []);
    if (data.messages?.length) {
      lastTimestamp.current = data.messages[data.messages.length - 1].createdAt;
    }
    setLoading(false);
    setTimeout(scrollToBottom, 50);
  }, []);

  const poll = useCallback(async () => {
    if (!lastTimestamp.current) return;
    const res = await fetch(`/api/chat?since=${encodeURIComponent(lastTimestamp.current)}`);
    const data = await res.json();
    if (data.messages?.length) {
      setMessages((prev) => [...prev, ...data.messages]);
      lastTimestamp.current = data.messages[data.messages.length - 1].createdAt;
      setTimeout(scrollToBottom, 50);
    }
  }, []);

  useEffect(() => {
    fetchInitial();
    const interval = setInterval(poll, POLL_MS);
    return () => clearInterval(interval);
  }, [fetchInitial, poll]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    const body = text;
    setText("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, data.message]);
        lastTimestamp.current = data.message.createdAt;
        setTimeout(scrollToBottom, 50);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] max-w-3xl flex-col px-4 pt-4 md:h-[calc(100vh-72px)] md:px-6">
      <div className="mb-3">
        <h1 className="text-xl font-bold">Class Chat</h1>
        <p className="text-xs text-white/40">Live group chat — visible to everyone</p>
      </div>

      <div ref={scrollRef} className="card flex-1 space-y-3 overflow-y-auto p-4">
        {loading ? (
          <Loader label="Loading chat..." />
        ) : messages.length === 0 ? (
          <p className="py-16 text-center text-sm text-white/30">
            No messages yet. Say hello 👋
          </p>
        ) : (
          messages.map((m) => {
            const mine = m.author?._id === user?.id;
            return (
              <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] ${mine ? "items-end" : "items-start"} flex flex-col gap-1`}>
                  {!mine && (
                    <span className="ml-1 text-[11px] font-medium text-white/40">{m.author?.name}</span>
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2 text-sm ${
                      mine
                        ? "rounded-br-sm bg-brand-500 text-white"
                        : "rounded-bl-sm bg-white/8 text-white/90"
                    }`}
                  >
                    {m.body}
                  </div>
                  <span className="mx-1 text-[10px] text-white/25">
                    {format(new Date(m.createdAt), "h:mm a")}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="my-3 flex gap-2">
        <input
          className="input-field"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={sending} className="btn-primary px-4">
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </form>
    </div>
  );
}
