import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { fileUrl } from "@/lib/api";
import AdSlot from "@/components/AdSlot";

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function BlogList() {
  const [posts, setPosts] = useState([]);
  const [settings, setSettings] = useState({});
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    api.get("/posts", { params: { kind: "blog", limit: 100 } }).then((r) => setPosts(r.data));
    api.get("/settings").then((r) => setSettings(r.data)).catch(() => {});
  }, []);

  const categories = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
  const filtered = posts.filter((p) => {
    const matchQ = !q || p.title.toLowerCase().includes(q.toLowerCase()) || (p.excerpt || "").toLowerCase().includes(q.toLowerCase());
    const matchCat = !category || p.category === category;
    return matchQ && matchCat;
  });

  return (
    <div className="bg-[hsl(var(--blog-surface))] min-h-screen" data-testid="blog-list-page">
      <div className="max-w-[1100px] mx-auto px-6 md:px-10 pt-16 pb-24">
        <div className="mb-14">
          <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--blog-accent))]">
            The Journal
          </div>
          <h1 className="font-blog italic text-6xl md:text-8xl mt-2 leading-[0.95]">Essays &amp; Notes</h1>
          <p className="font-ui text-base text-muted-foreground mt-6 max-w-xl">
            Longform writing, personal reflections, and slower reads from the desk.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 items-center mb-14 border-b border-[hsl(var(--blog-border))] pb-6">
          <input
            data-testid="blog-search"
            placeholder="Search essays…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="editorial-input flex-1 min-w-[200px] font-blog italic text-lg"
          />
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setCategory("")}
              data-testid="filter-all"
              className={`px-3 py-1 rounded-full border font-ui text-xs uppercase tracking-widest ${
                !category ? "bg-black text-[hsl(var(--blog-surface))] border-black" : "border-black/30"
              }`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                data-testid={`filter-${c}`}
                className={`px-3 py-1 rounded-full border font-ui text-xs uppercase tracking-widest ${
                  category === c ? "bg-black text-[hsl(var(--blog-surface))] border-black" : "border-black/30"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <AdSlot content={settings.ad_sidebar} label="Journal Sponsor" height="h-16" testid="ad-blog-top" />

        <div className="mt-12 space-y-16">
          {filtered.length === 0 && (
            <div className="font-ui text-sm text-muted-foreground py-20 text-center">
              No essays match your filters.
            </div>
          )}
          {filtered.map((p, i) => (
            <Link key={p.id} to={`/blog/${p.slug}`} className="group grid grid-cols-1 md:grid-cols-12 gap-8 items-start" data-testid={`blog-list-item-${i}`}>
              {p.cover_image && (
                <div className="md:col-span-5 overflow-hidden">
                  <img src={fileUrl(p.cover_image)} alt={p.title} className="blog-img w-full aspect-[4/3] object-cover" />
                </div>
              )}
              <div className={p.cover_image ? "md:col-span-7" : "md:col-span-12"}>
                <div className="font-ui text-[10px] uppercase tracking-widest text-[hsl(var(--blog-accent))]">
                  {formatDate(p.publish_at)} {p.category ? `· ${p.category}` : ""}
                </div>
                <h2 className="font-blog text-4xl md:text-5xl mt-3 leading-[1.05] group-hover:italic transition-all">
                  {p.title}
                </h2>
                {p.excerpt && <p className="font-ui text-base text-muted-foreground mt-4 max-w-2xl">{p.excerpt}</p>}
                {p.tags?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <span key={t} className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
