"use client";

import { useState } from "react";
import toast from "react-hot-toast";

export function useImageUpload(folder = "studycircle/misc") {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  const upload = async (file) => {
    if (!file) return null;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      return { url: data.url, publicId: data.publicId };
    } catch (err) {
      toast.error(err.message);
      return null;
    } finally {
      setUploading(false);
    }
  };

  const reset = () => setPreview(null);

  return { upload, uploading, preview, reset, setPreview };
}
