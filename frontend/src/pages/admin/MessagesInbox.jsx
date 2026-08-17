import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function MessagesInbox() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(null);

  const load = () => api.get("/contact-messages").then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!window.confirm("Delete message?")) return;
    await api.delete(`/contact-messages/${id}`);
    toast.success("Deleted");
    if (open?.id === id) setOpen(null);
    load();
  };

  const openMsg = async (m) => {
    setOpen(m);
    if (!m.read) {
      await api.patch(`/contact-messages/${m.id}`);
      load();
    }
  };

  return (
    <div data-testid="admin-messages">
      <div className="mb-8">
        <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500">Inbox</div>
        <h1 className="font-blog italic text-5xl mt-1">Messages</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="space-y-2 md:col-span-1">
          {items.length === 0 && <div className="text-zinc-500 text-sm border border-dashed p-6 text-center" style={{ borderColor: "hsl(var(--admin-border))" }}>No messages yet.</div>}
          {items.map((m) => (
            <button
              key={m.id}
              onClick={() => openMsg(m)}
              data-testid={`msg-${m.id}`}
              className={`w-full text-left border p-3 hover:bg-white/5 ${open?.id === m.id ? "border-white" : ""}`}
              style={{ borderColor: open?.id === m.id ? "white" : "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}
            >
              <div className="flex items-center justify-between">
                <div className="font-gossip font-bold text-white flex items-center gap-2">
                  {!m.read && <span className="w-2 h-2 bg-[hsl(var(--gossip-accent))] rounded-full" />}
                  {m.name}
                </div>
                <span className="text-[10px] text-zinc-500">{new Date(m.created_at).toLocaleDateString()}</span>
              </div>
              <div className="text-xs text-zinc-400 mt-1 line-clamp-1">{m.subject || m.message}</div>
            </button>
          ))}
        </div>

        <div className="md:col-span-2">
          {open ? (
            <div className="border p-6" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }} data-testid="msg-detail">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="font-blog italic text-3xl text-white">{open.subject || "(no subject)"}</div>
                  <div className="text-xs text-zinc-500 mt-1">
                    From <span className="text-white">{open.name}</span> &lt;{open.email}&gt; · {new Date(open.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  <a href={`mailto:${open.email}?subject=Re: ${encodeURIComponent(open.subject || "")}`} className="inline-flex items-center gap-2 border border-zinc-700 px-3 py-2 text-xs uppercase tracking-widest hover:bg-white hover:text-black">
                    <Mail size={13} /> Reply
                  </a>
                  <button onClick={() => del(open.id)} className="p-2 border border-zinc-700 text-zinc-400 hover:text-[hsl(var(--gossip-accent))]"><Trash2 size={13} /></button>
                </div>
              </div>
              <p className="font-ui text-sm text-zinc-200 whitespace-pre-wrap">{open.message}</p>
            </div>
          ) : (
            <div className="border p-12 text-center text-zinc-500 text-sm" style={{ borderColor: "hsl(var(--admin-border))" }}>
              Select a message to view.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
