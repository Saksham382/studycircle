"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Loader } from "@/components/Loader";
import { useAuth } from "@/components/AuthProvider";
import toast from "react-hot-toast";

export default function NoteDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/notes/${id}`)
      .then((r) => r.json())
      .then((d) => setNote(d.note))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("Delete this note?")) return;
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Note deleted");
      router.push("/notes");
    } else {
      toast.error("Failed to delete");
    }
  };

  if (loading) return <Loader label="Loading note..." />;
  if (!note)
    return <p className="mt-16 text-center text-white/40">Note not found.</p>;

  const canDelete = user?.id === note.author?._id || user?.role === "admin";

  return (
    <div className="mx-auto max-w-3xl px-6 pt-8">
      <button
        onClick={() => router.push("/notes")}
        className="mb-4 flex items-center gap-1.5 text-sm text-white/50 hover:text-white"
      >
        <ArrowLeft size={16} /> Back to notes
      </button>

      <div className="card overflow-hidden">
        {note.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={note.imageUrl} alt={note.title} className="max-h-[420px] w-full object-cover" />
        )}
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="rounded-md bg-brand-500/15 px-2 py-0.5 text-[11px] font-medium text-brand-300">
                {note.subject}
              </span>
              <h1 className="mt-2 text-xl font-bold">{note.title}</h1>
            </div>
            {canDelete && (
              <button onClick={handleDelete} className="text-white/30 hover:text-red-400">
                <Trash2 size={18} />
              </button>
            )}
          </div>
          {note.description && (
            <p className="mt-3 whitespace-pre-wrap text-white/70">{note.description}</p>
          )}
          <div className="mt-4 flex items-center justify-between text-xs text-white/35">
            <span>By {note.author?.name}</span>
            <span>{format(new Date(note.createdAt), "MMM d, yyyy 'at' h:mm a")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
