import React, { useEffect, useState } from "react";
import api from "@/lib/api";

export default function About() {
  const [s, setS] = useState({ site_title: "", about_content: "" });

  useEffect(() => {
    api.get("/settings").then((r) => setS(r.data));
  }, []);

  return (
    <div className="min-h-screen bg-[hsl(var(--blog-surface))]" data-testid="about-page">
      <div className="max-w-3xl mx-auto px-6 md:px-10 pt-16 pb-24">
        <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--blog-accent))]">
          About
        </div>
        <h1 className="font-blog italic text-6xl md:text-8xl mt-3 leading-[0.95]">
          The Story
        </h1>
        <div className="mt-12 prose-editorial" dangerouslySetInnerHTML={{
          __html: (s.about_content || "This site is a personal blog and a local news journal. Written, edited, and published by one hand — a place for slow essays and fast dispatches.\n\nUpdate this content in the admin dashboard under Settings.").split(/\n{2,}/).map((para) => `<p>${para.replace(/\n/g, "<br/>")}</p>`).join(""),
        }} />
      </div>
    </div>
  );
}
