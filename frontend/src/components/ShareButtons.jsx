import React from "react";
import { Twitter, Facebook, Link2, MessageCircle } from "lucide-react";
import { toast } from "sonner";

export default function ShareButtons({ url, title, variant = "blog" }) {
  const fullUrl = typeof window !== "undefined" ? window.location.origin + url : url;
  const encodedUrl = encodeURIComponent(fullUrl);
  const encodedTitle = encodeURIComponent(title || "");

  const items = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      icon: MessageCircle,
      testid: "share-whatsapp",
    },
    {
      label: "Twitter",
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      icon: Twitter,
      testid: "share-twitter",
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: Facebook,
      testid: "share-facebook",
    },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  const isNews = variant === "gossip";
  return (
    <div className={`flex items-center gap-2 ${isNews ? "" : ""}`}>
      <span className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground mr-2">Share</span>
      {items.map((it) => {
        const Icon = it.icon;
        return (
          <a
            key={it.label}
            href={it.href}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={it.testid}
            className={
              isNews
                ? "border border-black w-9 h-9 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
                : "rounded-full border border-black/20 w-9 h-9 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
            }
            aria-label={it.label}
          >
            <Icon size={15} />
          </a>
        );
      })}
      <button
        onClick={copyLink}
        data-testid="share-copy"
        className={
          isNews
            ? "border border-black w-9 h-9 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
            : "rounded-full border border-black/20 w-9 h-9 flex items-center justify-center hover:bg-black hover:text-white transition-colors"
        }
        aria-label="Copy link"
      >
        <Link2 size={15} />
      </button>
    </div>
  );
}
