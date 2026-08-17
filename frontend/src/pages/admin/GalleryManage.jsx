import React, { useEffect, useState } from "react";
import api, { fileUrl } from "@/lib/api";
import ImageUpload from "@/components/ImageUpload";
import { Plus, Trash2, Edit3, X } from "lucide-react";
import { toast } from "sonner";

export default function GalleryManage() {
  const [albums, setAlbums] = useState([]);
  const [selected, setSelected] = useState(null); // album details
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [newAlbum, setNewAlbum] = useState({ title: "", description: "", cover_image: null });
  const [uploadUrl, setUploadUrl] = useState(null);
  const [caption, setCaption] = useState("");

  const loadAlbums = () => api.get("/albums").then((r) => setAlbums(r.data));
  const loadAlbum = (id) => api.get(`/albums/${id}`).then((r) => setSelected(r.data));

  useEffect(() => { loadAlbums(); }, []);

  const createAlbum = async () => {
    if (!newAlbum.title.trim()) return toast.error("Title required");
    try {
      await api.post("/albums", newAlbum);
      toast.success("Album created");
      setCreating(false);
      setNewAlbum({ title: "", description: "", cover_image: null });
      loadAlbums();
    } catch { toast.error("Failed"); }
  };

  const deleteAlbum = async (id) => {
    if (!window.confirm("Delete album and all its photos?")) return;
    await api.delete(`/albums/${id}`);
    toast.success("Deleted");
    if (selected?.id === id) setSelected(null);
    loadAlbums();
  };

  const updateAlbum = async () => {
    if (!editing) return;
    await api.put(`/albums/${editing.id}`, {
      title: editing.title, description: editing.description, cover_image: editing.cover_image,
    });
    setEditing(null);
    loadAlbums();
    if (selected) loadAlbum(selected.id);
    toast.success("Saved");
  };

  const addImage = async () => {
    if (!uploadUrl) return toast.error("Upload an image first");
    await api.post(`/albums/${selected.id}/images`, { url: uploadUrl, caption });
    setUploadUrl(null);
    setCaption("");
    loadAlbum(selected.id);
    loadAlbums();
    toast.success("Photo added");
  };

  const removeImage = async (imgId) => {
    if (!window.confirm("Remove photo?")) return;
    await api.delete(`/gallery-images/${imgId}`);
    loadAlbum(selected.id);
    loadAlbums();
  };

  return (
    <div data-testid="admin-gallery">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
        <div>
          <div className="font-ui text-[10px] uppercase tracking-[0.4em] text-zinc-500">Media</div>
          <h1 className="font-blog italic text-5xl mt-1">Gallery</h1>
        </div>
        <button
          onClick={() => setCreating(true)}
          data-testid="new-album-btn"
          className="inline-flex items-center gap-2 bg-white text-black px-4 py-2.5 text-xs uppercase tracking-widest"
        >
          <Plus size={14} /> New album
        </button>
      </div>

      {creating && (
        <div className="border p-6 mb-8 space-y-4" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
          <div className="flex items-center justify-between">
            <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">New album</div>
            <button onClick={() => setCreating(false)}><X size={16} /></button>
          </div>
          <input placeholder="Title" value={newAlbum.title} onChange={(e) => setNewAlbum({ ...newAlbum, title: e.target.value })} className="w-full bg-transparent border-b border-zinc-700 py-2 font-blog text-2xl focus:outline-none focus:border-white" data-testid="album-title" />
          <textarea placeholder="Description" value={newAlbum.description} onChange={(e) => setNewAlbum({ ...newAlbum, description: e.target.value })} className="w-full bg-transparent border border-zinc-700 p-3 focus:outline-none focus:border-white" data-testid="album-description" />
          <ImageUpload value={newAlbum.cover_image} onChange={(v) => setNewAlbum({ ...newAlbum, cover_image: v })} label="Cover image" testid="album-cover" />
          <button onClick={createAlbum} data-testid="album-create-submit" className="bg-white text-black px-5 py-2.5 text-xs uppercase tracking-widest">Create album</button>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4 mb-10">
        {albums.map((a) => (
          <div key={a.id} className={`border p-4 ${selected?.id === a.id ? "border-white" : ""}`} style={{ borderColor: selected?.id === a.id ? "white" : "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }} data-testid={`album-item-${a.id}`}>
            {a.cover_image && <img src={fileUrl(a.cover_image)} alt="" className="w-full aspect-video object-cover mb-3 border border-zinc-800" />}
            <div className="flex items-start justify-between">
              <div>
                <div className="font-blog text-xl text-white">{a.title}</div>
                <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500 mt-1">{a.image_count} photos</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setEditing(a)} className="p-1.5 border border-zinc-700 text-zinc-400 hover:text-white" data-testid={`edit-album-${a.id}`}><Edit3 size={13} /></button>
                <button onClick={() => deleteAlbum(a.id)} className="p-1.5 border border-zinc-700 text-zinc-400 hover:text-[hsl(var(--gossip-accent))]" data-testid={`delete-album-${a.id}`}><Trash2 size={13} /></button>
              </div>
            </div>
            <button onClick={() => loadAlbum(a.id)} className="mt-3 text-xs uppercase tracking-widest text-white underline" data-testid={`open-album-${a.id}`}>
              Manage photos →
            </button>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/80 z-40 flex items-center justify-center p-4">
          <div className="border w-full max-w-lg p-6 space-y-4" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }}>
            <div className="flex items-center justify-between">
              <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">Edit album</div>
              <button onClick={() => setEditing(null)}><X size={16} /></button>
            </div>
            <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full bg-transparent border-b border-zinc-700 py-2 font-blog text-2xl" />
            <textarea value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full bg-transparent border border-zinc-700 p-3" />
            <ImageUpload value={editing.cover_image} onChange={(v) => setEditing({ ...editing, cover_image: v })} label="Cover image" testid="edit-album-cover" />
            <button onClick={updateAlbum} className="bg-white text-black px-5 py-2.5 text-xs uppercase tracking-widest">Save</button>
          </div>
        </div>
      )}

      {selected && (
        <div className="border p-6 mt-4" style={{ borderColor: "hsl(var(--admin-border))", background: "hsl(var(--admin-surface))" }} data-testid="album-manage-panel">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">Managing photos in</div>
              <div className="font-blog italic text-3xl">{selected.title}</div>
            </div>
            <button onClick={() => setSelected(null)} className="text-zinc-400 hover:text-white"><X size={18} /></button>
          </div>
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <div className="space-y-3 border border-zinc-800 p-4">
              <div className="font-ui text-[10px] uppercase tracking-widest text-zinc-500">Add photo</div>
              <ImageUpload value={uploadUrl} onChange={setUploadUrl} label="Upload photo" testid="album-photo-upload" />
              <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption (optional)" className="w-full bg-transparent border-b border-zinc-700 py-2 focus:outline-none focus:border-white" data-testid="album-photo-caption" />
              <button onClick={addImage} className="bg-white text-black px-5 py-2 text-xs uppercase tracking-widest" data-testid="album-photo-add">Add to album</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {selected.images.map((img) => (
                <div key={img.id} className="relative border border-zinc-800 group">
                  <img src={fileUrl(img.url)} alt="" className="w-full aspect-square object-cover" />
                  {img.caption && <div className="p-2 text-[10px] text-zinc-400">{img.caption}</div>}
                  <button
                    onClick={() => removeImage(img.id)}
                    data-testid={`remove-photo-${img.id}`}
                    className="absolute top-1 right-1 bg-black/70 text-white p-1 opacity-0 group-hover:opacity-100 hover:bg-[hsl(var(--gossip-accent))]"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
