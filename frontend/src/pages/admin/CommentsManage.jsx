import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";

export default function CommentsManage() {
  const [items, setItems] = useState([]);

  const load = () => api.get("/comments").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!window.confirm("Delete this comment?")) return;
    await api.delete(`/comments/${id}`);
    toast.success("Deleted");
    load();
  };
  const toggle = async (c) => {
    await api.patch(`/comments/${c.id}/approve`, null, { params: { approved: !c.approved } });
    load();
  };

  return (
    <div data-testid="admin-comments">
      <div className="mb-8">
        <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500">Community</div>
        <h1 className="font-blog italic text-5xl mt-1">Comments</h1>
      </div>

      {items.length === 0 && (
        <div className="p-10 border border-dashed text-center text-sm text-zinc-500" style={{ borderColor: "hsl(var(--admin-border))" }}>
          No comments yet.
        </div>
      )}

      <div className="space-y-3">
        {items.map((c) => (
          <div key={c.id} className="border p-4 flex items-start gap-4" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }} data-testid={`comment-row-${c.id}`}>
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-gossip font-bold text-white">{c.author_name}</span>
                <span className="text-[10px] uppercase tracking-widest text-zinc-500">
                  on "{c.post_title}" · {new Date(c.created_at).toLocaleString()}
                </span>
                <span className={`text-[10px] uppercase tracking-widest border px-2 py-0.5 ${
                  c.approved ? "border-green-500 text-green-400" : "border-yellow-500 text-yellow-400"
                }`}>
                  {c.approved ? "Visible" : "Hidden"}
                </span>
              </div>
              <p className="font-ui text-sm text-zinc-300 mt-2">{c.body}</p>
              {c.author_email && <div className="text-[10px] text-zinc-500 mt-2">{c.author_email}</div>}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => toggle(c)}
                className="p-1.5 border border-zinc-700 text-zinc-400 hover:text-white"
                data-testid={`toggle-${c.id}`}
                title={c.approved ? "Hide" : "Approve"}
              >
                {c.approved ? <X size={13} /> : <Check size={13} />}
              </button>
              <button
                onClick={() => del(c.id)}
                className="p-1.5 border border-zinc-700 text-zinc-400 hover:text-[hsl(var(--gossip-accent))]"
                data-testid={`delete-${c.id}`}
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
