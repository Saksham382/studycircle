"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import {
  MessageSquareText,
  Plus,
  X,
  ArrowBigUp,
  MessageCircle,
  Loader2,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { Loader, EmptyState } from "@/components/Loader";
import { useImageUpload } from "@/components/useImageUpload";
import { useAuth } from "@/components/AuthProvider";

const TAGS = ["Question", "Discussion", "Help", "Resource", "Announcement"];

export default function PostsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/posts");
      const data = await res.json();
      setPosts(data.posts || []);
    } catch {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpvote = async (id) => {
    const res = await fetch(`/api/posts/${id}`, { method: "PATCH" });
    if (!res.ok) return;
    const data = await res.json();
    setPosts((prev) =>
      prev.map((p) => (p._id === id ? { ...p, upvotes: new Array(data.upvotes).fill(1) } : p))
    );
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this post?")) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p._id !== id));
      toast.success("Post deleted");
    } else toast.error("Failed to delete");
  };

  return (
    <div className="mx-auto max-w-3xl px-6 pt-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Public Posts</h1>
          <p className="mt-1 text-sm text-white/50">Ask questions, share ideas, help each other</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={16} /> New post
        </button>
      </div>

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading posts..." />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={MessageSquareText}
            title="No posts yet"
            desc="Ask the first question or start a discussion."
          />
        ) : (
          <div className="space-y-3">
            {posts.map((post) => {
              const upvoted = post.upvotes?.some?.((u) => u === user?.id) || false;
              const canDelete = user?.id === post.author?._id || user?.role === "admin";
              return (
                <div key={post._id} className="card animate-slide-up flex gap-4 p-5">
                  <div className="flex flex-col items-center gap-1 pt-1">
                    <button
                      onClick={() => handleUpvote(post._id)}
                      className={`rounded-lg p-1.5 transition ${
                        upvoted
                          ? "bg-brand-500/20 text-brand-300"
                          : "text-white/30 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <ArrowBigUp size={20} />
                    </button>
                    <span className="text-sm font-semibold">{post.upvotes?.length || 0}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-white/60">
                        {post.tag}
                      </span>
                      {canDelete && (
                        <button
                          onClick={() => handleDelete(post._id)}
                          className="text-white/25 hover:text-red-400"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    <Link href={`/posts/${post._id}`}>
                      <h3 className="mt-1.5 font-semibold leading-snug hover:text-brand-300">
                        {post.title}
                      </h3>
                    </Link>
                    <p className="mt-1 line-clamp-2 text-sm text-white/50">{post.body}</p>
                    {post.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.imageUrl}
                        alt=""
                        className="mt-2 max-h-56 rounded-lg object-cover"
                      />
                    )}
                    <div className="mt-3 flex items-center gap-4 text-xs text-white/35">
                      <span>{post.author?.name}</span>
                      <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                      <Link href={`/posts/${post._id}`} className="flex items-center gap-1 hover:text-white/60">
                        <MessageCircle size={13} /> {post.commentCount || 0}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <NewPostModal
          onClose={() => setShowModal(false)}
          onCreated={(post) => {
            setPosts((prev) => [post, ...prev]);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}

function NewPostModal({ onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("Question");
  const [submitting, setSubmitting] = useState(false);
  const { upload, uploading, preview } = useImageUpload("studycircle/posts");
  const [image, setImage] = useState(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await upload(file);
    if (result) setImage(result);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return toast.error("Title and body are required");
    setSubmitting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          tag,
          imageUrl: image?.url || "",
          imagePublicId: image?.publicId || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post");
      toast.success("Posted!");
      onCreated(data.post);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="card animate-slide-up max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-b-none p-6 sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Create a post</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {TAGS.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setTag(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  tag === t ? "bg-brand-500 text-white" : "bg-white/5 text-white/50 hover:bg-white/10"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">Title</label>
            <input
              className="input-field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's your question or topic?"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">Details</label>
            <textarea
              className="input-field min-h-[100px] resize-none"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Add more context..."
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">
              Image (optional)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 py-6 text-white/40 hover:border-brand-500/50 hover:text-white/60">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="preview" className="h-28 rounded-lg object-cover" />
              ) : (
                <>
                  <ImagePlus size={22} />
                  <span className="text-xs">Attach an image</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
            {uploading && <p className="mt-1 text-xs text-brand-300">Uploading image...</p>}
          </div>
          <button type="submit" disabled={submitting || uploading} className="btn-primary w-full">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : "Post"}
          </button>
        </form>
      </div>
    </div>
  );
}
