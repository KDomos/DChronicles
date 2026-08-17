import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { fileUrl } from "@/lib/api";
import { Plus, Edit3, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function PostsList({ kind }) {
  const [posts, setPosts] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setBusy(true);
    api.get("/posts/admin/list", { params: { kind } }).then((r) => setPosts(r.data)).finally(() => setBusy(false));
  };
  useEffect(() => { load(); }, [kind]);

  const del = async (id) => {
    if (!window.confirm("Delete this post permanently?")) return;
    try {
      await api.delete(`/posts/${id}`);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Failed");
    }
  };

  const label = kind === "gossip" ? "Gossip / News" : "Blog";
  const newPath = `/admin/${kind}/new`;

  return (
    <div data-testid={`admin-${kind}-list`}>
      <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
        <div>
          <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500">Content</div>
          <h1 className="font-blog italic text-5xl mt-1">{label} posts</h1>
        </div>
        <Link
          to={newPath}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-widest ${
            kind === "gossip" ? "bg-[hsl(var(--gossip-accent))] text-white" : "bg-white text-black"
          }`}
          data-testid={`new-${kind}-btn`}
        >
          <Plus size={14} /> New {kind} post
        </Link>
      </div>

      <div className="border" style={{ borderColor: "hsl(var(--admin-border))" }}>
        <div className="grid grid-cols-12 px-4 py-3 border-b text-[10px] uppercase tracking-widest text-zinc-500" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
          <div className="col-span-6">Title</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2">Publish date</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>
        {busy && <div className="p-8 text-center text-sm text-zinc-500">Loading…</div>}
        {!busy && posts.length === 0 && (
          <div className="p-8 text-center text-sm text-zinc-500">No posts yet. <Link to={newPath} className="underline">Create the first one</Link>.</div>
        )}
        {posts.map((p) => (
          <div key={p.id} className="grid grid-cols-12 items-center px-4 py-3 border-b hover:bg-white/5" style={{ borderColor: "hsl(var(--admin-border))" }} data-testid={`post-row-${p.id}`}>
            <div className="col-span-6 flex items-center gap-3">
              {p.cover_image && <img src={fileUrl(p.cover_image)} alt="" className="w-12 h-12 object-cover border border-zinc-700" />}
              <div>
                <div className="font-ui text-sm text-white line-clamp-1">{p.title}</div>
                <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">{p.category || "—"}</div>
              </div>
            </div>
            <div className="col-span-2">
              <span className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-widest border ${
                p.status === "published" ? "border-green-500 text-green-400" :
                p.status === "scheduled" ? "border-yellow-500 text-yellow-400" :
                "border-zinc-600 text-zinc-400"
              }`}>
                {p.status}
              </span>
            </div>
            <div className="col-span-2 font-ui text-xs text-zinc-400">
              {p.publish_at ? new Date(p.publish_at).toLocaleDateString() : "—"}
            </div>
            <div className="col-span-2 flex items-center justify-end gap-2">
              <a
                href={`/${kind}/${p.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 border border-zinc-700 hover:border-white text-zinc-400 hover:text-white"
                data-testid={`view-${p.id}`}
                title="View"
              >
                <ExternalLink size={13} />
              </a>
              <Link
                to={`/admin/${kind}/${p.id}/edit`}
                className="p-1.5 border border-zinc-700 hover:border-white text-zinc-400 hover:text-white"
                data-testid={`edit-${p.id}`}
                title="Edit"
              >
                <Edit3 size={13} />
              </Link>
              <button
                onClick={() => del(p.id)}
                className="p-1.5 border border-zinc-700 hover:border-[hsl(var(--gossip-accent))] hover:text-[hsl(var(--gossip-accent))] text-zinc-400"
                data-testid={`delete-${p.id}`}
                title="Delete"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
