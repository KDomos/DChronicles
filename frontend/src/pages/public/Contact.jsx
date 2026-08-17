import React, { useEffect, useState } from "react";
import { Send, Mail, MessageCircle } from "lucide-react";
import api, { formatApiError } from "@/lib/api";
import { toast } from "sonner";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    api.get("/settings").then((r) => setSettings(r.data));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Fill required fields");
      return;
    }
    setBusy(true);
    try {
      await api.post("/contact", { name, email, subject, message });
      toast.success("Message sent — thanks!");
      setName(""); setEmail(""); setSubject(""); setMessage("");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Failed to send");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen" data-testid="contact-page">
      <div className="max-w-[1100px] mx-auto px-6 md:px-10 pt-14 pb-24 grid md:grid-cols-2 gap-16">
        <div>
          <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--gossip-accent))]">
            Get in touch
          </div>
          <h1 className="font-gossip font-black text-6xl md:text-7xl mt-3 leading-[0.95]">
            SEND A TIP.<br />OR A NOTE.
          </h1>
          <p className="font-ui text-sm text-muted-foreground mt-6 max-w-md">
            Have a scoop, a photo, a story lead, or just want to say hello? Drop it here — I read every submission.
          </p>
          <div className="mt-10 space-y-4 font-ui text-sm">
            {settings.contact_email && (
              <div className="flex items-center gap-3">
                <Mail size={16} /> <a href={`mailto:${settings.contact_email}`} className="border-b border-black">{settings.contact_email}</a>
              </div>
            )}
            {settings.whatsapp_number && (
              <div className="flex items-center gap-3">
                <MessageCircle size={16} /> <a href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer" className="border-b border-black">WhatsApp: {settings.whatsapp_number}</a>
              </div>
            )}
          </div>
        </div>

        <form onSubmit={submit} className="border-2 border-black p-8 space-y-5 bg-white" data-testid="contact-form">
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground">Your name *</label>
            <input value={name} onChange={(e)=>setName(e.target.value)} className="editorial-input w-full" data-testid="contact-name" />
          </div>
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground">Email *</label>
            <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="editorial-input w-full" data-testid="contact-email" />
          </div>
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground">Subject</label>
            <input value={subject} onChange={(e)=>setSubject(e.target.value)} className="editorial-input w-full" data-testid="contact-subject" />
          </div>
          <div>
            <label className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground">Message *</label>
            <textarea value={message} onChange={(e)=>setMessage(e.target.value)} className="editorial-input w-full min-h-[140px] font-blog italic text-lg" data-testid="contact-message" />
          </div>
          <button
            type="submit"
            disabled={busy}
            data-testid="contact-submit"
            className="inline-flex items-center gap-2 border-2 border-black bg-black text-white px-6 py-3 font-gossip text-xs uppercase tracking-widest hover:bg-[hsl(var(--gossip-accent))] hover:border-[hsl(var(--gossip-accent))] transition-colors disabled:opacity-50"
          >
            <Send size={14} /> {busy ? "Sending…" : "Send message"}
          </button>
        </form>
      </div>
    </div>
  );
}
