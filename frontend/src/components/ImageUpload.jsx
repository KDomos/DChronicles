import React, { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import api, { fileUrl, formatApiError } from "@/lib/api";
import { toast } from "sonner";

export default function ImageUpload({ value, onChange, label = "Upload image", testid = "image-upload" }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post("/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange(data.path); // storage_path stored in DB
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative w-full max-w-md">
          <img
            src={fileUrl(value)}
            alt="preview"
            className="w-full h-56 object-cover border border-zinc-700"
            data-testid={`${testid}-preview`}
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            data-testid={`${testid}-remove`}
            className="absolute top-2 right-2 bg-black/80 text-white p-1.5 hover:bg-[hsl(var(--gossip-accent))]"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          data-testid={`${testid}-btn`}
          className="w-full max-w-md h-40 border-2 border-dashed border-zinc-700 hover:border-white flex flex-col items-center justify-center gap-2 text-zinc-400 hover:text-white transition-colors"
        >
          {busy ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
          <span className="text-xs uppercase tracking-widest">{busy ? "Uploading…" : label}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
        data-testid={`${testid}-input`}
      />
    </div>
  );
}
