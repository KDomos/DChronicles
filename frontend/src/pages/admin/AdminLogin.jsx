import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { formatApiError } from "@/lib/api";
import { LogIn } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("admin@site.com");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password);
      const to = loc.state?.from || "/admin";
      nav(to, { replace: true });
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "hsl(var(--admin-bg))", color: "hsl(var(--admin-text))" }} data-testid="admin-login-page">
      <div className="w-full max-w-md">
        <div className="mb-10">
          <div className="font-blog italic text-4xl">Editor</div>
          <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500 mt-1">Admin Console</div>
        </div>
        <form onSubmit={submit} className="border p-8 space-y-5" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border-b border-zinc-700 py-2 mt-1 focus:outline-none focus:border-white"
              data-testid="login-email"
              required
            />
          </div>
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border-b border-zinc-700 py-2 mt-1 focus:outline-none focus:border-white"
              data-testid="login-password"
              required
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            data-testid="login-submit"
            className="w-full inline-flex items-center justify-center gap-2 bg-white text-black py-3 font-ui text-xs uppercase tracking-widest hover:bg-[hsl(var(--gossip-accent))] hover:text-white transition-colors disabled:opacity-50"
          >
            <LogIn size={14} /> {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <div className="mt-6 text-center font-ui text-xs text-zinc-500">
          Default: admin@site.com / admin123 (change in .env)
        </div>
      </div>
    </div>
  );
}
