import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { Save } from "lucide-react";
import { toast } from "sonner";

const FIELDS = [
  { key: "site_title", label: "Site title", type: "input" },
  { key: "site_tagline", label: "Site tagline", type: "input" },
  { key: "contact_email", label: "Contact email", type: "input" },
  { key: "whatsapp_number", label: "WhatsApp number (with country code)", type: "input" },
  { key: "about_content", label: "About page content", type: "textarea" },
  { key: "ad_header", label: "Header ad HTML", type: "textarea", small: true },
  { key: "ad_sidebar", label: "Sidebar ad HTML", type: "textarea", small: true },
  { key: "ad_footer", label: "Footer ad HTML", type: "textarea", small: true },
];

export default function Settings() {
  const [s, setS] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get("/settings").then((r) => setS(r.data)); }, []);

  if (!s) return <div className="text-zinc-500 text-sm">Loading…</div>;

  const save = async () => {
    setBusy(true);
    try {
      await api.put("/settings", s);
      toast.success("Settings saved");
    } catch { toast.error("Failed"); }
    finally { setBusy(false); }
  };

  return (
    <div data-testid="admin-settings">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
        <div>
          <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500">Configuration</div>
          <h1 className="font-blog italic text-5xl mt-1">Site settings</h1>
        </div>
        <button onClick={save} disabled={busy} data-testid="settings-save" className="inline-flex items-center gap-2 bg-white text-black px-4 py-2.5 text-xs uppercase tracking-widest disabled:opacity-50">
          <Save size={14} /> {busy ? "Saving…" : "Save"}
        </button>
      </div>

      <div className="space-y-5 max-w-3xl">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="text-[10px] uppercase tracking-widest text-zinc-500">{f.label}</label>
            {f.type === "textarea" ? (
              <textarea
                value={s[f.key] || ""}
                onChange={(e) => setS({ ...s, [f.key]: e.target.value })}
                data-testid={`setting-${f.key}`}
                className={`w-full bg-transparent border border-zinc-700 p-3 mt-1 focus:outline-none focus:border-white ${f.small ? "min-h-[80px]" : "min-h-[160px]"}`}
              />
            ) : (
              <input
                value={s[f.key] || ""}
                onChange={(e) => setS({ ...s, [f.key]: e.target.value })}
                data-testid={`setting-${f.key}`}
                className="w-full bg-transparent border-b border-zinc-700 py-2 mt-1 focus:outline-none focus:border-white"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
