import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { fileUrl } from "@/lib/api";
import AdSlot from "@/components/AdSlot";

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export default function GossipList() {
  const [posts, setPosts] = useState([]);
  const [settings, setSettings] = useState({});
  const [category, setCategory] = useState("");

  useEffect(() => {
    api.get("/posts", { params: { kind: "gossip", limit: 100 } }).then((r) => setPosts(r.data));
    api.get("/settings").then((r) => setSettings(r.data)).catch(() => {});
  }, []);

  const categories = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
  const filtered = category ? posts.filter((p) => p.category === category) : posts;

  return (
    <div data-testid="gossip-list-page" className="min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-10">
        <div className="border-b-2 border-black pb-4 mb-8">
          <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--gossip-accent))]">
            District Wire
          </div>
          <h1 className="font-gossip font-black text-6xl md:text-8xl mt-2 leading-[0.9]">
            LOCAL GOSSIP<br />&amp; DAILY NEWS
          </h1>
          <p className="font-ui text-sm text-muted-foreground mt-4 max-w-xl">
            The block-by-block bulletin of what's happening on our streets. Updated daily.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setCategory("")}
            data-testid="gossip-filter-all"
            className={`px-3 py-1.5 border-2 font-gossip text-xs uppercase tracking-widest ${
              !category ? "bg-black text-white border-black" : "border-black text-black hover:bg-black hover:text-white"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              data-testid={`gossip-filter-${c}`}
              className={`px-3 py-1.5 border-2 font-gossip text-xs uppercase tracking-widest ${
                category === c ? "bg-[hsl(var(--gossip-accent))] text-white border-[hsl(var(--gossip-accent))]" : "border-black text-black hover:bg-black hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <AdSlot content={settings.ad_header} label="Wire Sponsor" height="h-16" testid="ad-gossip-top" />

        <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-0 border-2 border-black">
          {filtered.length === 0 && (
            <div className="col-span-full p-12 text-center font-ui text-sm text-muted-foreground">
              No dispatches yet.
            </div>
          )}
          {filtered.map((p, i) => (
            <Link
              key={p.id}
              to={`/gossip/${p.slug}`}
              className="group border-r-2 border-b-2 border-black p-5 hover:bg-black hover:text-white transition-colors bg-white"
              data-testid={`gossip-card-${i}`}
            >
              {p.cover_image && (
                <div className="aspect-[4/3] overflow-hidden mb-4 bg-zinc-100 border border-black">
                  <img src={fileUrl(p.cover_image)} alt={p.title} className="gossip-img w-full h-full object-cover" />
                </div>
              )}
              {p.category && (
                <span className="font-gossip text-[10px] tracking-widest uppercase text-[hsl(var(--gossip-accent))] group-hover:text-white">
                  {p.category}
                </span>
              )}
              <h3 className="font-gossip font-black text-2xl leading-tight mt-2">{p.title}</h3>
              {p.excerpt && (
                <p className="font-ui text-sm text-muted-foreground group-hover:text-white/80 mt-3 line-clamp-3">
                  {p.excerpt}
                </p>
              )}
              <div className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground group-hover:text-white/70 mt-4">
                {formatDate(p.publish_at)} · {p.views || 0} reads
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
