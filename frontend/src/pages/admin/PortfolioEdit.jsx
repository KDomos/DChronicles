import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import ImageUpload from "@/components/ImageUpload";
import { Save, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function PortfolioEdit() {
  const [p, setP] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/portfolio").then((r) => setP({ ...r.data, skills: r.data.skills || [], projects: r.data.projects || [], links: r.data.links || [] }));
  }, []);

  if (!p) return <div className="text-zinc-500 text-sm">Loading…</div>;

  const set = (k, v) => setP({ ...p, [k]: v });

  const save = async () => {
    setBusy(true);
    try {
      await api.put("/portfolio", p);
      toast.success("Portfolio saved");
    } catch (e) {
      toast.error("Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="admin-portfolio">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
        <div>
          <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500">Author</div>
          <h1 className="font-blog italic text-5xl mt-1">Portfolio</h1>
        </div>
        <button onClick={save} disabled={busy} data-testid="portfolio-save" className="inline-flex items-center gap-2 bg-white text-black px-4 py-2.5 text-xs uppercase tracking-widest disabled:opacity-50">
          <Save size={14} /> {busy ? "Saving…" : "Save"}
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="space-y-5 md:col-span-2">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Name</label>
            <input value={p.name} onChange={(e) => set("name", e.target.value)} className="w-full bg-transparent border-b border-zinc-700 py-2 font-blog text-3xl focus:outline-none focus:border-white" data-testid="portfolio-name" />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Tagline</label>
            <input value={p.tagline} onChange={(e) => set("tagline", e.target.value)} className="w-full bg-transparent border-b border-zinc-700 py-2 focus:outline-none focus:border-white" data-testid="portfolio-tagline" />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Bio (long form)</label>
            <textarea value={p.bio} onChange={(e) => set("bio", e.target.value)} className="w-full bg-transparent border border-zinc-700 p-3 min-h-[200px] focus:outline-none focus:border-white" data-testid="portfolio-bio" />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">Skills (comma separated)</label>
            <input
              value={(p.skills || []).join(", ")}
              onChange={(e) => set("skills", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
              className="w-full bg-transparent border-b border-zinc-700 py-2 focus:outline-none focus:border-white"
              data-testid="portfolio-skills"
            />
          </div>

          {/* Projects */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500">Projects</label>
              <button onClick={() => set("projects", [...p.projects, { title: "", description: "", url: "", image: null }])} className="text-xs uppercase tracking-widest border border-zinc-700 px-3 py-1 hover:bg-white hover:text-black" data-testid="add-project">
                <Plus size={12} className="inline" /> Add
              </button>
            </div>
            <div className="space-y-4">
              {p.projects.map((prj, i) => (
                <div key={i} className="border border-zinc-800 p-4 space-y-3" data-testid={`project-${i}`}>
                  <div className="flex items-center justify-between">
                    <div className="text-[10px] uppercase tracking-widest text-zinc-500">Project {i + 1}</div>
                    <button onClick={() => set("projects", p.projects.filter((_, x) => x !== i))} className="text-zinc-400 hover:text-[hsl(var(--gossip-accent))]" data-testid={`remove-project-${i}`}><Trash2 size={13} /></button>
                  </div>
                  <input placeholder="Title" value={prj.title} onChange={(e) => set("projects", p.projects.map((x, y) => y === i ? { ...x, title: e.target.value } : x))} className="w-full bg-transparent border-b border-zinc-700 py-2 font-blog text-xl focus:outline-none focus:border-white" />
                  <textarea placeholder="Description" value={prj.description} onChange={(e) => set("projects", p.projects.map((x, y) => y === i ? { ...x, description: e.target.value } : x))} className="w-full bg-transparent border border-zinc-700 p-3 focus:outline-none focus:border-white" />
                  <input placeholder="URL" value={prj.url} onChange={(e) => set("projects", p.projects.map((x, y) => y === i ? { ...x, url: e.target.value } : x))} className="w-full bg-transparent border-b border-zinc-700 py-2 focus:outline-none focus:border-white" />
                  <ImageUpload value={prj.image} onChange={(v) => set("projects", p.projects.map((x, y) => y === i ? { ...x, image: v } : x))} label="Project image" testid={`project-image-${i}`} />
                </div>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500">Links</label>
              <button onClick={() => set("links", [...p.links, { label: "", url: "" }])} className="text-xs uppercase tracking-widest border border-zinc-700 px-3 py-1 hover:bg-white hover:text-black" data-testid="add-link">
                <Plus size={12} className="inline" /> Add
              </button>
            </div>
            <div className="space-y-2">
              {p.links.map((l, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center" data-testid={`link-${i}`}>
                  <input placeholder="Label" value={l.label} onChange={(e) => set("links", p.links.map((x, y) => y === i ? { ...x, label: e.target.value } : x))} className="col-span-4 bg-transparent border-b border-zinc-700 py-2 focus:outline-none focus:border-white" />
                  <input placeholder="URL" value={l.url} onChange={(e) => set("links", p.links.map((x, y) => y === i ? { ...x, url: e.target.value } : x))} className="col-span-7 bg-transparent border-b border-zinc-700 py-2 focus:outline-none focus:border-white" />
                  <button onClick={() => set("links", p.links.filter((_, x) => x !== i))} className="col-span-1 text-zinc-400 hover:text-[hsl(var(--gossip-accent))]" data-testid={`remove-link-${i}`}><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="border p-4" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Profile image</div>
            <ImageUpload value={p.profile_image} onChange={(v) => set("profile_image", v)} label="Upload portrait" testid="portfolio-photo" />
          </div>
        </aside>
      </div>
    </div>
  );
}
