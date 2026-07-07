"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { ArrowLeft, ArrowBigUp, Send, Loader2 } from "lucide-react";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/components/AuthProvider";

export default function PostDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const [postRes, commentsRes] = await Promise.all([
      fetch(`/api/posts/${id}`),
      fetch(`/api/posts/${id}/comments`),
    ]);
    const postData = await postRes.json();
    const commentsData = await commentsRes.json();
    setPost(postData.post);
    setComments(commentsData.comments || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUpvote = async () => {
    const res = await fetch(`/api/posts/${id}`, { method: "PATCH" });
    if (!res.ok) return;
    const data = await res.json();
    setPost((p) => ({ ...p, upvotes: new Array(data.upvotes).fill(1) }));
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: commentText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setComments((prev) => [...prev, data.comment]);
      setCommentText("");
    } catch (err) {
      toast.error(err.message || "Failed to comment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading post..." />;
  if (!post) return <p className="mt-16 text-center text-white/40">Post not found.</p>;

  return (
    <div className="mx-auto max-w-3xl px-6 pt-8">
      <button
        onClick={() => router.push("/posts")}
        className="mb-4 flex items-center gap-1.5 text-sm text-white/50 hover:text-white"
      >
        <ArrowLeft size={16} /> Back to posts
      </button>

      <div className="card flex gap-4 p-6">
        <div className="flex flex-col items-center gap-1 pt-1">
          <button
            onClick={handleUpvote}
            className="rounded-lg p-1.5 text-white/30 transition hover:bg-white/5 hover:text-brand-300"
          >
            <ArrowBigUp size={22} />
          </button>
          <span className="text-sm font-semibold">{post.upvotes?.length || 0}</span>
        </div>
        <div className="min-w-0 flex-1">
          <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-white/60">
            {post.tag}
          </span>
          <h1 className="mt-2 text-xl font-bold">{post.title}</h1>
          <p className="mt-2 whitespace-pre-wrap text-white/70">{post.body}</p>
          {post.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.imageUrl} alt="" className="mt-3 max-h-96 rounded-xl object-cover" />
          )}
          <div className="mt-4 flex items-center gap-3 text-xs text-white/35">
            <span>{post.author?.name}</span>
            <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-white/70">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </h2>
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c._id} className="card p-4">
              <div className="flex items-center justify-between text-xs text-white/40">
                <span className="font-medium text-white/70">{c.author?.name}</span>
                <span>{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</span>
              </div>
              <p className="mt-1.5 text-sm text-white/80">{c.body}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleComment} className="mt-4 flex gap-2">
          <input
            className="input-field"
            placeholder="Add a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button type="submit" disabled={submitting} className="btn-primary px-4">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </form>
      </div>
    </div>
  );
}
