import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { formatApiError } from "@/lib/api";
import ImageUpload from "@/components/ImageUpload";
import { toast } from "sonner";
import { Save, Trash2 } from "lucide-react";

const STATUSES = ["draft", "published", "scheduled"];

export default function PostEditor({ kind }) {
  const { id } = useParams();
  const nav = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    body: "",
    category: "",
    tags: "",
    cover_image: null,
    status: "draft",
    publish_at: "",
    kind,
  });
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    api.get("/posts/admin/list", { params: { kind } })
      .then((r) => {
        const p = r.data.find((x) => x.id === id);
        if (p) {
          setForm({
            title: p.title,
            excerpt: p.excerpt || "",
            body: p.body || "",
            category: p.category || "",
            tags: (p.tags || []).join(", "),
            cover_image: p.cover_image || null,
            status: p.status || "draft",
            publish_at: p.publish_at ? new Date(p.publish_at).toISOString().slice(0, 16) : "",
            kind: p.kind,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [id, kind, isEdit]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      toast.error("Title and body required");
      return;
    }
    setBusy(true);
    const payload = {
      ...form,
      tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
      publish_at: form.publish_at ? new Date(form.publish_at).toISOString() : null,
    };
    try {
      if (isEdit) {
        await api.put(`/posts/${id}`, payload);
      } else {
        await api.post("/posts", payload);
      }
      toast.success("Saved");
      nav(`/admin/${kind}`);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const del = async () => {
    if (!isEdit) return;
    if (!window.confirm("Delete this post permanently?")) return;
    try {
      await api.delete(`/posts/${id}`);
      toast.success("Deleted");
      nav(`/admin/${kind}`);
    } catch {
      toast.error("Delete failed");
    }
  };

  if (loading) return <div className="text-zinc-500 text-sm">Loading…</div>;

  return (
    <div data-testid={`admin-${kind}-editor`}>
      <div className="mb-8">
        <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500">
          {kind === "gossip" ? "Gossip / News" : "Blog"}
        </div>
        <h1 className="font-blog italic text-5xl mt-1">{isEdit ? "Edit post" : "New post"}</h1>
      </div>

      <form onSubmit={save} className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-5">
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">Title</label>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className="w-full bg-transparent border-b border-zinc-700 py-2 mt-1 focus:outline-none focus:border-white font-blog text-3xl"
              data-testid="editor-title"
              required
            />
          </div>
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">Excerpt / Standfirst</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              className="w-full bg-transparent border border-zinc-700 rounded-none p-3 mt-1 focus:outline-none focus:border-white min-h-[70px]"
              data-testid="editor-excerpt"
            />
          </div>
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">Body</label>
            <textarea
              value={form.body}
              onChange={(e) => set("body", e.target.value)}
              className="w-full bg-transparent border border-zinc-700 rounded-none p-3 mt-1 focus:outline-none focus:border-white min-h-[400px] font-ui"
              data-testid="editor-body"
              required
            />
            <div className="text-[10px] text-zinc-500 mt-1">Separate paragraphs with a blank line. Line breaks are preserved.</div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="border p-4" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
            <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Publish</div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Status</label>
            <select
              value={form.status}
              onChange={(e) => set("status", e.target.value)}
              className="w-full bg-transparent border border-zinc-700 p-2 mt-1 focus:outline-none focus:border-white text-white"
              data-testid="editor-status"
            >
              {STATUSES.map((s) => <option key={s} value={s} className="bg-zinc-900">{s}</option>)}
            </select>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500 mt-4 block">Publish at</label>
            <input
              type="datetime-local"
              value={form.publish_at}
              onChange={(e) => set("publish_at", e.target.value)}
              className="w-full bg-transparent border border-zinc-700 p-2 mt-1 focus:outline-none focus:border-white text-white"
              data-testid="editor-publish-at"
            />
            <button
              type="submit"
              disabled={busy}
              data-testid="editor-save"
              className="w-full mt-4 inline-flex items-center justify-center gap-2 bg-white text-black py-3 text-xs uppercase tracking-widest hover:bg-[hsl(var(--gossip-accent))] hover:text-white transition-colors disabled:opacity-50"
            >
              <Save size={14} /> {busy ? "Saving…" : "Save post"}
            </button>
            {isEdit && (
              <button
                type="button"
                onClick={del}
                data-testid="editor-delete"
                className="w-full mt-2 inline-flex items-center justify-center gap-2 border border-zinc-700 text-zinc-400 py-2.5 text-xs uppercase tracking-widest hover:border-[hsl(var(--gossip-accent))] hover:text-[hsl(var(--gossip-accent))]"
              >
                <Trash2 size={13} /> Delete
              </button>
            )}
          </div>

          <div className="border p-4" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
            <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Cover image</div>
            <ImageUpload value={form.cover_image} onChange={(v) => set("cover_image", v)} label="Upload cover" testid="editor-cover" />
          </div>

          <div className="border p-4" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
            <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Taxonomy</div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Category</label>
            <input
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className="w-full bg-transparent border-b border-zinc-700 py-2 mt-1 focus:outline-none focus:border-white"
              data-testid="editor-category"
              placeholder={kind === "gossip" ? "e.g. Politics, Events" : "e.g. Essay, Diary"}
            />
            <label className="text-[10px] uppercase tracking-widest text-zinc-500 mt-4 block">Tags (comma separated)</label>
            <input
              value={form.tags}
              onChange={(e) => set("tags", e.target.value)}
              className="w-full bg-transparent border-b border-zinc-700 py-2 mt-1 focus:outline-none focus:border-white"
              data-testid="editor-tags"
              placeholder="downtown, market, election"
            />
          </div>
        </aside>
      </form>
    </div>
  );
}
