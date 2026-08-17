import React from "react";

// Ad slot placeholder — when settings.ad_[slot] is empty, renders a "sponsor" ghost frame.
export default function AdSlot({ content, label = "Sponsor", height = "h-24", testid = "ad-slot" }) {
  if (content) {
    return (
      <div
        data-testid={testid}
        className={`w-full ${height} border border-dashed border-black/30 flex items-center justify-center overflow-hidden`}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    );
  }
  return (
    <div
      data-testid={testid}
      className={`w-full ${height} border border-dashed border-black/25 flex flex-col items-center justify-center bg-[hsl(var(--muted))]/40`}
    >
      <div className="font-gossip text-[10px] uppercase tracking-[0.35em] text-muted-foreground">
        {label}
      </div>
      <div className="font-ui text-[10px] text-muted-foreground/70 mt-1">
        Available ad space
      </div>
    </div>
  );
}
