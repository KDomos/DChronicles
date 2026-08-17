import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X, Send } from "lucide-react";
import api, { fileUrl } from "@/lib/api";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/blog", label: "Blog" },
  { to: "/gossip", label: "Gossip" },
  { to: "/gallery", label: "Gallery" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState({ site_title: "District Chronicle", site_tagline: "" });
  const [ticker, setTicker] = useState([]);
  const loc = useLocation();

  useEffect(() => {
    api.get("/settings").then((r) => setSettings(r.data)).catch(() => {});
    api.get("/posts", { params: { kind: "gossip", status: "published", limit: 8 } })
      .then((r) => setTicker(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  return (
    <div className="min-h-screen flex flex-col noise bg-background text-foreground">
      {/* Top ticker */}
      {ticker.length > 0 && (
        <div className="bg-black text-white overflow-hidden border-b border-black" data-testid="news-ticker">
          <div className="flex items-center">
            <span className="font-gossip font-black text-xs px-3 py-1.5 bg-[hsl(var(--gossip-accent))] tracking-widest uppercase whitespace-nowrap">
              District Wire
            </span>
            <div className="overflow-hidden flex-1 relative">
              <div className="flex marquee-track whitespace-nowrap">
                {[...ticker, ...ticker].map((p, i) => (
                  <Link
                    key={i}
                    to={`/gossip/${p.slug}`}
                    className="font-ui text-xs px-6 py-1.5 hover:text-[hsl(var(--gossip-accent))]"
                    data-testid={`ticker-item-${i}`}
                  >
                    ● {p.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b-2 border-black bg-background sticky top-0 z-30 backdrop-blur-md bg-background/95">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center justify-between py-4">
            <Link to="/" className="flex flex-col" data-testid="site-logo">
              <span className="font-blog italic text-2xl md:text-3xl leading-none tracking-tight">
                {settings.site_title || "District Chronicle"}
              </span>
              <span className="font-ui text-[10px] tracking-[0.3em] uppercase text-muted-foreground mt-1">
                {settings.site_tagline || "Est. 2026 — Personal & Local"}
              </span>
            </Link>
            <button
              className="md:hidden p-2"
              onClick={() => setOpen((v) => !v)}
              data-testid="mobile-menu-toggle"
              aria-label="Menu"
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
            <nav className="hidden md:flex items-center gap-1">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === "/"}
                  data-testid={`nav-${n.label.toLowerCase()}`}
                  className={({ isActive }) =>
                    `font-ui text-sm uppercase tracking-wider px-4 py-2 border-b-2 ${
                      isActive
                        ? "border-[hsl(var(--gossip-accent))] text-black"
                        : "border-transparent text-muted-foreground hover:text-black"
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </div>
          {open && (
            <div className="md:hidden pb-4 flex flex-col gap-1" data-testid="mobile-menu">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === "/"}
                  className={({ isActive }) =>
                    `font-ui text-sm uppercase tracking-wider py-3 border-b border-border ${
                      isActive ? "text-[hsl(var(--gossip-accent))]" : "text-foreground"
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 relative z-10">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t-2 border-black bg-[hsl(var(--blog-surface))]">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-14 grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="font-blog italic text-3xl">{settings.site_title}</div>
            <p className="font-ui text-sm text-muted-foreground mt-3 max-w-md">
              {settings.site_tagline || "A personal blog & local news journal. Written, edited, and published by one hand."}
            </p>
          </div>
          <div>
            <div className="font-gossip text-xs uppercase tracking-widest mb-3">Sections</div>
            <ul className="space-y-2 font-ui text-sm">
              {NAV.slice(1, 5).map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="hover:text-[hsl(var(--gossip-accent))]">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-gossip text-xs uppercase tracking-widest mb-3">Get in touch</div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 font-ui text-sm border-b-2 border-black pb-1 hover:text-[hsl(var(--gossip-accent))]"
              data-testid="footer-contact-link"
            >
              <Send size={14} /> Send a tip / message
            </Link>
            <div className="mt-6 font-ui text-xs text-muted-foreground">
              © {new Date().getFullYear()} — All rights reserved.
            </div>
            <Link to="/admin/login" className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground/70 hover:text-black mt-3 inline-block" data-testid="footer-admin-link">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
