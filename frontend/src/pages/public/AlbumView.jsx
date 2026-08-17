import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api, { fileUrl } from "@/lib/api";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export default function AlbumView() {
  const { albumId } = useParams();
  const [album, setAlbum] = useState(null);
  const [idx, setIdx] = useState(null);

  useEffect(() => {
    api.get(`/albums/${albumId}`).then((r) => setAlbum(r.data)).catch(() => {});
  }, [albumId]);

  useEffect(() => {
    const onKey = (e) => {
      if (idx === null) return;
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowRight" && idx < album.images.length - 1) setIdx(idx + 1);
      if (e.key === "ArrowLeft" && idx > 0) setIdx(idx - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, album]);

  if (!album) return <div className="max-w-3xl mx-auto px-6 py-24 text-center font-ui text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="min-h-screen" data-testid="album-view">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-14 pb-24">
        <Link to="/gallery" className="font-ui text-xs uppercase tracking-widest text-muted-foreground hover:text-black">← All albums</Link>
        <div className="border-b-2 border-black pb-6 mt-6 mb-10">
          <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--gossip-accent))]">
            {album.images.length} photos
          </div>
          <h1 className="font-gossip font-black text-5xl md:text-7xl mt-2 leading-[0.95]">{album.title}</h1>
          {album.description && <p className="font-ui text-sm text-muted-foreground mt-4 max-w-xl">{album.description}</p>}
        </div>

        {album.images.length === 0 ? (
          <div className="border-2 border-dashed border-black p-12 text-center font-ui text-sm text-muted-foreground">
            No photos in this album yet.
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-2 space-y-2">
            {album.images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setIdx(i)}
                data-testid={`album-image-${i}`}
                className="group block w-full break-inside-avoid border border-black overflow-hidden bg-zinc-100"
              >
                <img src={fileUrl(img.url)} alt={img.caption || album.title} className="gossip-img w-full object-cover" />
                {img.caption && (
                  <div className="p-3 border-t border-black font-ui text-xs text-left">{img.caption}</div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {idx !== null && album.images[idx] && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          data-testid="lightbox"
          onClick={() => setIdx(null)}
        >
          <button
            className="absolute top-6 right-6 text-white p-2"
            onClick={() => setIdx(null)}
            data-testid="lightbox-close"
          >
            <X size={28} />
          </button>
          {idx > 0 && (
            <button
              className="absolute left-6 text-white p-2"
              onClick={(e) => { e.stopPropagation(); setIdx(idx - 1); }}
              data-testid="lightbox-prev"
            >
              <ChevronLeft size={36} />
            </button>
          )}
          {idx < album.images.length - 1 && (
            <button
              className="absolute right-6 text-white p-2"
              onClick={(e) => { e.stopPropagation(); setIdx(idx + 1); }}
              data-testid="lightbox-next"
            >
              <ChevronRight size={36} />
            </button>
          )}
          <div className="max-w-6xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={fileUrl(album.images[idx].url)}
              alt=""
              className="max-h-[80vh] object-contain"
            />
            {album.images[idx].caption && (
              <div className="text-white/80 font-ui text-sm mt-4 text-center">{album.images[idx].caption}</div>
            )}
            <div className="text-white/50 font-ui text-xs uppercase tracking-widest mt-2">
              {idx + 1} / {album.images.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
