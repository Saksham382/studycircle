"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import {
  StickyNote,
  Plus,
  X,
  Trash2,
  Loader2,
  ImagePlus,
  Search,
} from "lucide-react";
import { Loader, EmptyState } from "@/components/Loader";
import { useImageUpload } from "@/components/useImageUpload";
import { useAuth } from "@/components/AuthProvider";

const SUBJECTS = ["All", "Math", "Physics", "Chemistry", "Biology", "CS", "History", "English", "General"];

export default function NotesPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");
  const [showModal, setShowModal] = useState(false);

  const loadNotes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (subject !== "All") params.set("subject", subject);
      if (search) params.set("search", search);
      const res = await fetch(`/api/notes?${params.toString()}`);
      const data = await res.json();
      setNotes(data.notes || []);
    } catch {
      toast.error("Failed to load notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadNotes, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject, search]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this note?")) return;
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n._id !== id));
      toast.success("Note deleted");
    } else {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Notes</h1>
          <p className="mt-1 text-sm text-white/50">Shared study notes from the class</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={16} /> Upload note
        </button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            className="input-field pl-9"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              onClick={() => setSubject(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                subject === s
                  ? "bg-brand-500 text-white"
                  : "bg-white/5 text-white/50 hover:bg-white/10"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading notes..." />
        ) : notes.length === 0 ? (
          <EmptyState
            icon={StickyNote}
            title="No notes yet"
            desc="Be the first to share a note with the class."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <div key={note._id} className="card animate-slide-up overflow-hidden">
                {note.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={note.imageUrl} alt={note.title} className="h-40 w-full object-cover" />
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-brand-500/15 px-2 py-0.5 text-[11px] font-medium text-brand-300">
                      {note.subject}
                    </span>
                    {(user?.id === note.author?._id || user?.role === "admin") && (
                      <button
                        onClick={() => handleDelete(note._id)}
                        className="text-white/30 hover:text-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                  <h3 className="mt-2 font-semibold leading-snug">{note.title}</h3>
                  {note.description && (
                    <p className="mt-1 line-clamp-3 text-sm text-white/50">{note.description}</p>
                  )}
                  <div className="mt-3 flex items-center justify-between text-xs text-white/35">
                    <span>{note.author?.name}</span>
                    <span>{format(new Date(note.createdAt), "MMM d, yyyy")}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <UploadNoteModal
          onClose={() => setShowModal(false)}
          onCreated={(note) => {
            setNotes((prev) => [note, ...prev]);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}

function UploadNoteModal({ onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("General");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { upload, uploading, preview } = useImageUpload("studycircle/notes");
  const [image, setImage] = useState(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await upload(file);
    if (result) setImage(result);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Title is required");
    setSubmitting(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subject,
          description,
          imageUrl: image?.url || "",
          imagePublicId: image?.publicId || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create note");
      toast.success("Note uploaded!");
      onCreated(data.note);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="card animate-slide-up max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-b-none p-6 sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Upload a note</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">Title</label>
            <input
              className="input-field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Thermodynamics - Chapter 3 summary"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">Subject</label>
            <select
              className="input-field"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            >
              {["General", "Math", "Physics", "Chemistry", "Biology", "CS", "History", "English"].map(
                (s) => (
                  <option key={s} value={s} className="bg-ink-800">
                    {s}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/60">
              Description (optional)
            </label>
            <textarea
              className="input-field min-h-[80px] resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Anything worth mentioning about these notes..."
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
                  <span className="text-xs">Tap to upload a photo of your notes</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
            {uploading && <p className="mt-1 text-xs text-brand-300">Uploading image...</p>}
          </div>

          <button type="submit" disabled={submitting || uploading} className="btn-primary w-full">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : "Post note"}
          </button>
        </form>
      </div>
    </div>
  );
}
