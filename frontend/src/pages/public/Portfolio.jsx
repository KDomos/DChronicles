import React, { useEffect, useState } from "react";
import api, { fileUrl } from "@/lib/api";
import { ExternalLink } from "lucide-react";

export default function Portfolio() {
  const [p, setP] = useState(null);

  useEffect(() => {
    api.get("/portfolio").then((r) => setP(r.data));
  }, []);

  if (!p) return <div className="max-w-3xl mx-auto px-6 py-24 text-center font-ui text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="min-h-screen bg-[hsl(var(--blog-surface))]" data-testid="portfolio-page">
      <div className="max-w-[1100px] mx-auto px-6 md:px-10 pt-16 pb-24 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          {p.profile_image && (
            <img
              src={fileUrl(p.profile_image)}
              alt={p.name}
              className="w-full aspect-[4/5] object-cover border-2 border-black"
              data-testid="portfolio-photo"
            />
          )}
          {p.links?.length > 0 && (
            <div className="mt-8 space-y-2">
              <div className="font-gossip text-[10px] uppercase tracking-[0.35em] text-[hsl(var(--blog-accent))]">
                Elsewhere
              </div>
              {p.links.map((l, i) => (
                <a
                  key={i}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`portfolio-link-${i}`}
                  className="flex items-center justify-between border-b border-black/20 py-2 font-ui text-sm hover:text-[hsl(var(--gossip-accent))]"
                >
                  <span>{l.label}</span>
                  <ExternalLink size={14} />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="md:col-span-7">
          <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--blog-accent))]">
            Portfolio
          </div>
          <h1 className="font-blog italic text-6xl md:text-7xl mt-3 leading-[1]">{p.name}</h1>
          <p className="font-blog text-2xl md:text-3xl italic text-[hsl(var(--blog-accent))] mt-4">{p.tagline}</p>
          {p.bio && (
            <div className="mt-10 prose-editorial" dangerouslySetInnerHTML={{
              __html: p.bio.split(/\n{2,}/).map((para) => `<p>${para.replace(/\n/g, "<br/>")}</p>`).join(""),
            }} />
          )}

          {p.skills?.length > 0 && (
            <div className="mt-12">
              <div className="font-gossip text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Skills &amp; craft</div>
              <div className="flex flex-wrap gap-2">
                {p.skills.map((s) => (
                  <span key={s} className="border border-black rounded-full px-3 py-1 font-ui text-xs uppercase tracking-widest">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {p.projects?.length > 0 && (
            <div className="mt-14">
              <div className="font-gossip text-xs uppercase tracking-widest text-[hsl(var(--blog-accent))] mb-6">Selected projects</div>
              <div className="space-y-10">
                {p.projects.map((prj, i) => (
                  <div key={i} className="grid md:grid-cols-5 gap-6 border-b border-[hsl(var(--blog-border))] pb-10 last:border-0" data-testid={`portfolio-project-${i}`}>
                    {prj.image && (
                      <img src={fileUrl(prj.image)} alt={prj.title} className="md:col-span-2 aspect-[4/3] object-cover border border-[hsl(var(--blog-border))]" />
                    )}
                    <div className={prj.image ? "md:col-span-3" : "md:col-span-5"}>
                      <h3 className="font-blog text-3xl italic">{prj.title}</h3>
                      {prj.description && <p className="font-ui text-sm text-muted-foreground mt-2">{prj.description}</p>}
                      {prj.url && (
                        <a
                          href={prj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid={`portfolio-project-link-${i}`}
                          className="inline-flex items-center gap-1 mt-3 font-ui text-xs uppercase tracking-widest border-b border-black pb-0.5"
                        >
                          Visit <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
