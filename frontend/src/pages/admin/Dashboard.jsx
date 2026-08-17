import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import { FileText, Newspaper, MessageSquare, Image as ImgIcon, Inbox, TrendingUp, PenSquare, PlusCircle } from "lucide-react";

const CARDS = [
  { key: "blog_posts", label: "Blog posts", icon: FileText, to: "/admin/blog" },
  { key: "gossip_posts", label: "Gossip posts", icon: Newspaper, to: "/admin/gossip" },
  { key: "published", label: "Published", icon: TrendingUp },
  { key: "drafts", label: "Drafts", icon: PenSquare },
  { key: "comments", label: "Comments", icon: MessageSquare, to: "/admin/comments" },
  { key: "gallery_images", label: "Photos", icon: ImgIcon, to: "/admin/gallery" },
  { key: "albums", label: "Albums", icon: ImgIcon, to: "/admin/gallery" },
  { key: "unread_messages", label: "Unread messages", icon: Inbox, to: "/admin/messages" },
];

export default function Dashboard() {
  const [stats, setStats] = useState({});

  useEffect(() => {
    api.get("/admin/stats").then((r) => setStats(r.data));
  }, []);

  return (
    <div data-testid="admin-dashboard">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
        <div>
          <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500">Overview</div>
          <h1 className="font-blog italic text-5xl mt-1">Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/blog/new" className="inline-flex items-center gap-2 border border-white text-white px-4 py-2 text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors" data-testid="quick-new-blog">
            <PlusCircle size={14} /> New blog post
          </Link>
          <Link to="/admin/gossip/new" className="inline-flex items-center gap-2 bg-[hsl(var(--gossip-accent))] text-white px-4 py-2 text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors" data-testid="quick-new-gossip">
            <PlusCircle size={14} /> New gossip
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {CARDS.map((c) => {
          const Icon = c.icon;
          const val = stats[c.key] ?? 0;
          const inner = (
            <div className="p-5 border h-full" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
              <div className="flex items-center justify-between">
                <Icon size={16} className="text-zinc-500" />
                <span className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">{c.label}</span>
              </div>
              <div className="font-blog text-5xl mt-4">{val}</div>
            </div>
          );
          return c.to ? (
            <Link key={c.key} to={c.to} data-testid={`stat-${c.key}`} className="block hover:brightness-125 transition-all">{inner}</Link>
          ) : (
            <div key={c.key} data-testid={`stat-${c.key}`}>{inner}</div>
          );
        })}
      </div>

      <div className="mt-12 grid md:grid-cols-2 gap-6">
        <div className="border p-6" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
          <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500 mb-4">Quick actions</div>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/admin/gallery" className="border border-zinc-700 py-3 px-4 text-xs uppercase tracking-widest hover:bg-white hover:text-black">New album</Link>
            <Link to="/admin/portfolio" className="border border-zinc-700 py-3 px-4 text-xs uppercase tracking-widest hover:bg-white hover:text-black">Edit portfolio</Link>
            <Link to="/admin/comments" className="border border-zinc-700 py-3 px-4 text-xs uppercase tracking-widest hover:bg-white hover:text-black">Moderate comments</Link>
            <Link to="/admin/settings" className="border border-zinc-700 py-3 px-4 text-xs uppercase tracking-widest hover:bg-white hover:text-black">Site settings</Link>
          </div>
        </div>
        <div className="border p-6" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
          <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500 mb-4">Notes</div>
          <ul className="space-y-2 font-ui text-sm text-zinc-300">
            <li>· Cover images can be uploaded directly in the post editor.</li>
            <li>· Comments post immediately — moderate from the comments page.</li>
            <li>· Update ad slot HTML in Site Settings to monetise pages.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
