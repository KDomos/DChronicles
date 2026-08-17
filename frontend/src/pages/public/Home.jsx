import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Camera } from "lucide-react";
import api, { fileUrl } from "@/lib/api";
import AdSlot from "@/components/AdSlot";

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
}

const HERO_GOSSIP = "https://images.unsplash.com/photo-1781413587644-63623a927710?crop=entropy&cs=srgb&fm=jpg&w=1400&q=80";
const HERO_BLOG = "https://images.unsplash.com/photo-1536766768598-e09213fdcf22?crop=entropy&cs=srgb&fm=jpg&w=1200&q=80";

export default function Home() {
  const [gossip, setGossip] = useState([]);
  const [blog, setBlog] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    api.get("/posts", { params: { kind: "gossip", limit: 7 } }).then((r) => setGossip(r.data));
    api.get("/posts", { params: { kind: "blog", limit: 5 } }).then((r) => setBlog(r.data));
    api.get("/albums").then((r) => setAlbums((r.data || []).slice(0, 4)));
    api.get("/settings").then((r) => setSettings(r.data)).catch(() => {});
  }, []);

  const lead = gossip[0];
  const rest = gossip.slice(1, 7);

  return (
    <div data-testid="home-page">
      {/* GOSSIP / DISTRICT WIRE HERO */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 pt-10">
        <div className="flex items-end justify-between border-b-2 border-black pb-3 mb-6">
          <div>
            <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--gossip-accent))]">
              District Wire · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </div>
            <h2 className="font-gossip font-black text-4xl md:text-6xl mt-1">Local Gossip &amp; News</h2>
          </div>
          <Link to="/gossip" className="hidden md:inline-flex items-center gap-1 font-ui text-xs uppercase tracking-widest border-b-2 border-black pb-1 hover:text-[hsl(var(--gossip-accent))]" data-testid="see-all-gossip">
            All Reports <ArrowUpRight size={14} />
          </Link>
        </div>

        {lead || rest.length ? (
          <div className="grid md:grid-cols-3 gap-0 border-2 border-black">
            {/* LEAD */}
            {lead && (
              <Link
                to={`/gossip/${lead.slug}`}
                className="md:col-span-2 group relative border-b-2 md:border-b-0 md:border-r-2 border-black overflow-hidden bg-white"
                data-testid="lead-gossip"
              >
                <div className="aspect-[16/10] overflow-hidden bg-zinc-100">
                  <img
                    src={fileUrl(lead.cover_image) || HERO_GOSSIP}
                    alt={lead.title}
                    className="gossip-img w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 md:p-10">
                  {lead.category && (
                    <span className="inline-block bg-[hsl(var(--gossip-accent))] text-white font-gossip text-[10px] tracking-widest uppercase px-2.5 py-1">
                      {lead.category}
                    </span>
                  )}
                  <h3 className="font-gossip font-black text-3xl md:text-5xl leading-[1.05] mt-4">
                    {lead.title}
                  </h3>
                  {lead.excerpt && (
                    <p className="font-ui text-sm text-muted-foreground mt-4 max-w-2xl">{lead.excerpt}</p>
                  )}
                  <div className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground mt-6">
                    {formatDate(lead.publish_at)} · {lead.views || 0} reads
                  </div>
                </div>
              </Link>
            )}
            {/* GRID */}
            <div className={`${lead ? "" : "md:col-span-3"} grid grid-cols-1 md:grid-cols-1`}>
              {rest.slice(0, 4).map((p, i) => (
                <Link
                  key={p.id}
                  to={`/gossip/${p.slug}`}
                  className={`group block p-5 md:p-6 border-b-2 border-black last:border-b-0 hover:bg-black hover:text-white transition-colors`}
                  data-testid={`gossip-mini-${i}`}
                >
                  {p.category && (
                    <span className="font-gossip text-[10px] tracking-widest uppercase text-[hsl(var(--gossip-accent))]">
                      {p.category}
                    </span>
                  )}
                  <h4 className="font-gossip font-bold text-xl md:text-2xl leading-tight mt-1.5">
                    {p.title}
                  </h4>
                  <div className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground group-hover:text-white/70 mt-3">
                    {formatDate(p.publish_at)}
                  </div>
                </Link>
              ))}
              {rest.length === 0 && !lead && (
                <div className="p-8 font-ui text-sm text-muted-foreground">No news yet — post from admin.</div>
              )}
            </div>
          </div>
        ) : (
          <div className="border-2 border-dashed border-black p-12 text-center font-ui text-sm text-muted-foreground">
            No gossip posts yet. Head to the admin dashboard to publish.
          </div>
        )}
      </section>

      {/* AD SLOT */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 mt-14">
        <AdSlot content={settings.ad_header} label="Header Sponsor" height="h-20" testid="ad-header" />
      </div>

      {/* BLOG — WARM EDITORIAL */}
      <section className="mt-20 bg-[hsl(var(--blog-surface))] border-y border-[hsl(var(--blog-border))] py-20">
        <div className="max-w-[1100px] mx-auto px-6 md:px-10 grid md:grid-cols-12 gap-12 items-start">
          <div className="md:col-span-5 md:sticky md:top-32">
            <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--blog-accent))]">
              Journal
            </div>
            <h2 className="font-blog italic text-5xl md:text-6xl mt-3 leading-[1]">
              From the desk<br />of the writer.
            </h2>
            <p className="font-ui text-sm text-muted-foreground mt-6 max-w-sm">
              Slower reads. Personal essays, reflections on district life, and dispatches from behind the reporter's notebook.
            </p>
            <Link
              to="/blog"
              className="mt-8 inline-flex items-center gap-2 rounded-full border-2 border-black px-5 py-2.5 font-ui text-xs uppercase tracking-widest hover:bg-black hover:text-[hsl(var(--blog-surface))] transition-colors"
              data-testid="see-all-blog"
            >
              All essays <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="md:col-span-7 space-y-14">
            {blog.length === 0 && (
              <div className="font-ui text-sm text-muted-foreground">
                No blog posts yet.
              </div>
            )}
            {blog.map((p, i) => (
              <Link
                key={p.id}
                to={`/blog/${p.slug}`}
                className="group block"
                data-testid={`blog-item-${i}`}
              >
                <div className="grid grid-cols-5 gap-6">
                  <div className="col-span-2 overflow-hidden">
                    <img
                      src={fileUrl(p.cover_image) || HERO_BLOG}
                      alt={p.title}
                      className="blog-img w-full aspect-[4/5] object-cover"
                    />
                  </div>
                  <div className="col-span-3">
                    <div className="font-ui text-[10px] uppercase tracking-widest text-[hsl(var(--blog-accent))]">
                      {formatDate(p.publish_at)} {p.category ? `· ${p.category}` : ""}
                    </div>
                    <h3 className="font-blog text-3xl md:text-4xl mt-2 leading-[1.1] group-hover:italic transition-all">
                      {p.title}
                    </h3>
                    {p.excerpt && (
                      <p className="font-ui text-sm text-muted-foreground mt-3 line-clamp-3">{p.excerpt}</p>
                    )}
                    <span className="mt-4 inline-block font-ui text-xs uppercase tracking-widest border-b border-black pb-0.5">
                      Read on
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY TEASER */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 mt-24">
        <div className="flex items-end justify-between border-b-2 border-black pb-3 mb-6">
          <div>
            <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--gossip-accent))]">
              Pictorial
            </div>
            <h2 className="font-gossip font-black text-4xl md:text-5xl mt-1 flex items-center gap-3">
              <Camera size={32} strokeWidth={2.5} /> The Gallery
            </h2>
          </div>
          <Link to="/gallery" className="hidden md:inline-flex items-center gap-1 font-ui text-xs uppercase tracking-widest border-b-2 border-black pb-1 hover:text-[hsl(var(--gossip-accent))]" data-testid="see-all-gallery">
            Open Gallery <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {albums.length === 0 && (
            <div className="col-span-full font-ui text-sm text-muted-foreground py-6">
              No albums yet.
            </div>
          )}
          {albums.map((a, i) => (
            <Link
              key={a.id}
              to={`/gallery/${a.id}`}
              className="group block aspect-square overflow-hidden bg-zinc-100 border-2 border-black relative"
              data-testid={`gallery-preview-${i}`}
            >
              <img
                src={fileUrl(a.cover_image) || `https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=600&q=80&fit=crop&auto=format`}
                alt={a.title}
                className="gossip-img w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-end p-4 bg-gradient-to-t from-black/70 to-transparent">
                <div>
                  <div className="text-white font-gossip font-bold text-lg leading-tight">{a.title}</div>
                  <div className="text-white/80 font-ui text-[10px] uppercase tracking-widest mt-1">
                    {a.image_count} photos
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-6 md:px-10 mt-16 mb-8">
        <AdSlot content={settings.ad_footer} label="Homepage Footer Sponsor" height="h-24" testid="ad-home-footer" />
      </div>
    </div>
  );
}
