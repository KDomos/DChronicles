import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { fileUrl } from "@/lib/api";
import { Camera } from "lucide-react";

const FALLBACKS = [
  "https://images.pexels.com/photos/5651879/pexels-photo-5651879.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  "https://images.unsplash.com/photo-1782364743022-81d2b0d9cc9e?crop=entropy&cs=srgb&fm=jpg&w=800&q=80",
  "https://images.unsplash.com/photo-1495020689067-958852a7765e?crop=entropy&cs=srgb&fm=jpg&w=800&q=80",
];

export default function Gallery() {
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    api.get("/albums").then((r) => setAlbums(r.data));
  }, []);

  return (
    <div className="min-h-screen" data-testid="gallery-page">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-14 pb-24">
        <div className="border-b-2 border-black pb-6 mb-10">
          <div className="font-gossip text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--gossip-accent))]">
            Pictorial
          </div>
          <h1 className="font-gossip font-black text-6xl md:text-8xl mt-2 leading-[0.9] flex items-center gap-6 flex-wrap">
            <Camera size={64} strokeWidth={2.5} /> GALLERY
          </h1>
          <p className="font-ui text-sm text-muted-foreground mt-4 max-w-xl">
            Photo essays and daily snapshots — a visual field notebook of the district.
          </p>
        </div>

        {albums.length === 0 ? (
          <div className="border-2 border-dashed border-black p-16 text-center font-ui text-sm text-muted-foreground">
            No albums yet. Create one from the admin dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {albums.map((a, i) => (
              <Link
                key={a.id}
                to={`/gallery/${a.id}`}
                className="group block relative overflow-hidden border-2 border-black bg-black"
                data-testid={`album-card-${i}`}
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <img
                    src={fileUrl(a.cover_image) || FALLBACKS[i % FALLBACKS.length]}
                    alt={a.title}
                    className="gossip-img w-full h-full object-cover"
                  />
                </div>
                <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-black via-black/40 to-transparent">
                  <div className="font-gossip text-[10px] uppercase tracking-widest text-[hsl(var(--gossip-accent))]">
                    Album · {a.image_count} photos
                  </div>
                  <h3 className="text-white font-gossip font-black text-3xl md:text-4xl leading-tight mt-1">
                    {a.title}
                  </h3>
                  {a.description && (
                    <p className="text-white/80 font-ui text-sm mt-2 line-clamp-2">{a.description}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
