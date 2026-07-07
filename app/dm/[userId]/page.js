"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import { Loader } from "@/components/Loader";

const POLL_MS = 3000;

export default function DMThreadPage() {
  const { userId } = useParams();
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [partner, setPartner] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const lastTimestamp = useRef(null);

  const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: "smooth" });

  const fetchInitial = useCallback(async () => {
    const [msgRes, usersRes] = await Promise.all([
      fetch(`/api/dm/${userId}`),
      fetch(`/api/users`),
    ]);
    const msgData = await msgRes.json();
    const usersData = await usersRes.json();
    setMessages(msgData.messages || []);
    setCurrentUserId(msgData.currentUserId);
    const found = usersData.users?.find((u) => u._id === userId);
    setPartner(found || null);
    if (msgData.messages?.length) {
      lastTimestamp.current = msgData.messages[msgData.messages.length - 1].createdAt;
    }
    setLoading(false);
    setTimeout(scrollToBottom, 50);
  }, [userId]);

  const poll = useCallback(async () => {
    if (!lastTimestamp.current) return;
    const res = await fetch(`/api/dm/${userId}?since=${encodeURIComponent(lastTimestamp.current)}`);
    const data = await res.json();
    if (data.messages?.length) {
      setMessages((prev) => [...prev, ...data.messages]);
      lastTimestamp.current = data.messages[data.messages.length - 1].createdAt;
      setTimeout(scrollToBottom, 50);
    }
  }, [userId]);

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
      const res = await fetch(`/api/dm/${userId}`, {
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
      <div className="mb-3 flex items-center gap-2">
        <button onClick={() => router.push("/dm")} className="text-white/50 hover:text-white">
          <ArrowLeft size={18} />
        </button>
        <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-brand-500/25 text-sm font-semibold">
          {partner?.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={partner.avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            partner?.name?.[0]?.toUpperCase() || "?"
          )}
        </div>
        <h1 className="font-semibold">{partner?.name || "Conversation"}</h1>
      </div>

      <div className="card flex-1 space-y-3 overflow-y-auto p-4">
        {loading ? (
          <Loader label="Loading messages..." />
        ) : messages.length === 0 ? (
          <p className="py-16 text-center text-sm text-white/30">
            No messages yet. Say hi 👋
          </p>
        ) : (
          messages.map((m) => {
            const mine = m.sender === currentUserId;
            return (
              <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className="flex max-w-[75%] flex-col gap-1">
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
