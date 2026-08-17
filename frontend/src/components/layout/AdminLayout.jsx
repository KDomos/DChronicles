import React from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, FileText, Newspaper, Image as ImgIcon, MessageSquare, User, Settings, Inbox, LogOut, ExternalLink } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const NAV = [
  { to: "/admin", end: true, label: "Overview", icon: LayoutDashboard },
  { to: "/admin/blog", label: "Blog Posts", icon: FileText },
  { to: "/admin/gossip", label: "Gossip", icon: Newspaper },
  { to: "/admin/gallery", label: "Gallery", icon: ImgIcon },
  { to: "/admin/comments", label: "Comments", icon: MessageSquare },
  { to: "/admin/portfolio", label: "Portfolio", icon: User },
  { to: "/admin/messages", label: "Messages", icon: Inbox },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div
      className="min-h-screen font-ui admin-scroll"
      style={{ background: "hsl(var(--admin-bg))", color: "hsl(var(--admin-text))" }}
    >
      <div className="flex">
        <aside
          className="w-64 min-h-screen border-r sticky top-0 hidden md:flex flex-col"
          style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}
        >
          <div className="px-6 py-6 border-b" style={{ borderColor: "hsl(var(--admin-border))" }}>
            <div className="font-blog italic text-2xl">Editor</div>
            <div className="text-[10px] tracking-[0.3em] uppercase text-zinc-500 mt-1">Admin Console</div>
          </div>
          <nav className="flex-1 py-4">
            {NAV.map((n) => {
              const Icon = n.icon;
              return (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  data-testid={`admin-nav-${n.label.toLowerCase().replace(/\s/g, "-")}`}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-6 py-3 text-sm border-l-2 ${
                      isActive
                        ? "border-white bg-white/5 text-white"
                        : "border-transparent text-zinc-400 hover:text-white hover:bg-white/5"
                    }`
                  }
                >
                  <Icon size={16} /> {n.label}
                </NavLink>
              );
            })}
          </nav>
          <div className="p-4 border-t space-y-2" style={{ borderColor: "hsl(var(--admin-border))" }}>
            <Link
              to="/"
              className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white"
              data-testid="admin-view-site"
            >
              <ExternalLink size={13} /> View public site
            </Link>
            <div className="text-xs text-zinc-500">Signed in as</div>
            <div className="text-sm text-white truncate">{user?.email}</div>
            <button
              onClick={async () => { await logout(); nav("/admin/login"); }}
              data-testid="admin-logout-btn"
              className="w-full mt-2 flex items-center justify-center gap-2 text-xs uppercase tracking-widest border border-zinc-700 hover:border-white hover:bg-white hover:text-black py-2 transition-colors"
            >
              <LogOut size={13} /> Log out
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {/* mobile header */}
          <div
            className="md:hidden border-b flex items-center justify-between px-4 py-3"
            style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}
          >
            <div className="font-blog italic text-xl">Editor</div>
            <button
              onClick={async () => { await logout(); nav("/admin/login"); }}
              className="text-xs uppercase tracking-widest text-zinc-400"
              data-testid="admin-logout-mobile"
            >
              Log out
            </button>
          </div>
          {/* mobile nav */}
          <div
            className="md:hidden overflow-x-auto flex gap-1 px-4 py-2 border-b"
            style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}
          >
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `text-xs px-3 py-1.5 whitespace-nowrap border ${
                    isActive ? "border-white text-white" : "border-transparent text-zinc-400"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </div>
          <div className="p-6 md:p-10 max-w-[1400px]">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
