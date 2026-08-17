import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api, { fileUrl, formatApiError } from "@/lib/api";
import ShareButtons from "@/components/ShareButtons";
import AdSlot from "@/components/AdSlot";
import { toast } from "sonner";
import { Heart, MessageCircle } from "lucide-react";

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function PostSingle({ kind }) {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [related, setRelated] = useState([]);
  const [settings, setSettings] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setPost(null);
    api.get(`/posts/${slug}`).then((r) => {
      setPost(r.data);
      api.get(`/posts/${r.data.id}/comments`).then((c) => setComments(c.data));
      api.get("/posts", { params: { kind: r.data.kind, limit: 6 } }).then((rel) => {
        setRelated(rel.data.filter((x) => x.id !== r.data.id).slice(0, 4));
      });
    }).catch(() => {});
    api.get("/settings").then((r) => setSettings(r.data)).catch(() => {});
  }, [slug]);

  const react = async () => {
    if (!post) return;
    try {
      const { data } = await api.post(`/posts/${post.id}/reactions`, { kind: "like" });
      setPost({ ...post, reactions: data });
      toast.success("Thanks for the love");
    } catch (e) {
      toast.error("Try again");
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!name.trim() || !body.trim()) {
      toast.error("Name and comment are required");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/posts/${post.id}/comments`, {
        author_name: name, author_email: email, body,
      });
      setComments([data, ...comments]);
      setName(""); setEmail(""); setBody("");
      toast.success("Comment posted");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Failed to post");
    } finally {
      setSubmitting(false);
    }
  };

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center font-ui text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  const isNews = post.kind === "gossip";
  const listPath = isNews ? "/gossip" : "/blog";
  const detailPath = isNews ? `/gossip/${post.slug}` : `/blog/${post.slug}`;
  const totalReactions = Object.values(post.reactions || {}).reduce((a, b) => a + b, 0);

  return (
    <article
      data-testid="post-single"
      className={isNews ? "bg-background" : "bg-[hsl(var(--blog-surface))]"}
    >
      <div className={`max-w-[1100px] mx-auto px-6 md:px-10 pt-14 pb-24 ${isNews ? "" : ""}`}>
        <Link to={listPath} className="font-ui text-xs uppercase tracking-widest text-muted-foreground hover:text-black" data-testid="back-link">
          ← Back to {isNews ? "Wire" : "Journal"}
        </Link>

        <header className="mt-8 mb-10 max-w-3xl">
          {post.category && (
            <span className={
              isNews
                ? "inline-block bg-[hsl(var(--gossip-accent))] text-white font-gossip text-[10px] tracking-widest uppercase px-2.5 py-1"
                : "font-ui text-[10px] uppercase tracking-widest text-[hsl(var(--blog-accent))]"
            }>
              {post.category}
            </span>
          )}
          <h1 className={
            isNews
              ? "font-gossip font-black text-4xl md:text-7xl leading-[0.95] mt-4"
              : "font-blog text-5xl md:text-7xl leading-[1.02] mt-3 italic"
          }>
            {post.title}
          </h1>
          <div className="mt-5 flex items-center justify-between flex-wrap gap-4">
            <div className="font-ui text-xs uppercase tracking-widest text-muted-foreground">
              {formatDate(post.publish_at)} · {post.views || 0} reads
            </div>
            <ShareButtons url={detailPath} title={post.title} variant={post.kind} />
          </div>
        </header>

        {post.cover_image && (
          <figure className="mb-12 -mx-6 md:mx-0">
            <img src={fileUrl(post.cover_image)} alt={post.title} className="w-full max-h-[600px] object-cover" />
          </figure>
        )}

        <div className="grid md:grid-cols-12 gap-10">
          <div className="md:col-span-8">
            {post.excerpt && (
              <p className={isNews ? "font-gossip font-bold text-xl md:text-2xl leading-snug mb-8 border-l-4 border-[hsl(var(--gossip-accent))] pl-5" : "font-blog italic text-2xl md:text-3xl leading-snug mb-10 text-[hsl(var(--blog-accent))]"}>
                {post.excerpt}
              </p>
            )}
            <div
              className={isNews ? "prose-news max-w-none" : "prose-editorial max-w-none"}
              dangerouslySetInnerHTML={{
                __html: post.body
                  .split(/\n{2,}/)
                  .map((para) => `<p>${para.replace(/\n/g, "<br/>")}</p>`)
                  .join(""),
              }}
            />
            {post.tags?.length > 0 && (
              <div className="mt-12 pt-8 border-t border-black/20 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <span key={t} className="font-ui text-xs uppercase tracking-widest px-3 py-1 border border-black/30">
                    #{t}
                  </span>
                ))}
              </div>
            )}

            {/* React + share bar */}
            <div className="mt-10 flex items-center gap-4 flex-wrap">
              <button
                onClick={react}
                data-testid="react-btn"
                className="flex items-center gap-2 border-2 border-black px-4 py-2 font-ui text-sm hover:bg-black hover:text-white transition-colors"
              >
                <Heart size={16} /> {totalReactions} reactions
              </button>
              <ShareButtons url={detailPath} title={post.title} variant={post.kind} />
            </div>

            {/* Comments */}
            <section className="mt-16" data-testid="comments-section">
              <div className="flex items-center gap-3 mb-6">
                <MessageCircle size={18} />
                <h3 className="font-gossip font-bold text-2xl uppercase tracking-tight">
                  Comments · {comments.length}
                </h3>
              </div>
              <form onSubmit={submitComment} className="space-y-4 border-t-2 border-b-2 border-black py-8 mb-10">
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    className="editorial-input"
                    placeholder="Your name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    data-testid="comment-name"
                  />
                  <input
                    className="editorial-input"
                    placeholder="Your email (optional)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="comment-email"
                  />
                </div>
                <textarea
                  className="editorial-input w-full min-h-[100px] resize-y font-blog italic text-lg"
                  placeholder="Say something…"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  data-testid="comment-body"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="comment-submit"
                  className={
                    isNews
                      ? "border-2 border-black px-5 py-2.5 font-gossip text-xs uppercase tracking-widest hover:bg-black hover:text-white transition-colors disabled:opacity-50"
                      : "rounded-full border-2 border-black px-5 py-2.5 font-ui text-xs uppercase tracking-widest hover:bg-black hover:text-[hsl(var(--blog-surface))] transition-colors disabled:opacity-50"
                  }
                >
                  {submitting ? "Sending…" : "Post comment"}
                </button>
              </form>
              <div className="space-y-6">
                {comments.length === 0 && (
                  <div className="font-ui text-sm text-muted-foreground">Be the first to comment.</div>
                )}
                {comments.map((c) => (
                  <div key={c.id} className="border-l-2 border-black pl-4 py-1" data-testid={`comment-${c.id}`}>
                    <div className="font-gossip font-bold text-sm">
                      {c.author_name}
                      <span className="font-ui font-normal text-xs uppercase tracking-widest text-muted-foreground ml-3">
                        {formatDate(c.created_at)}
                      </span>
                    </div>
                    <p className="font-blog text-lg mt-1 leading-snug">{c.body}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="md:col-span-4 space-y-8">
            <AdSlot content={settings.ad_sidebar} label="Sponsor" height="h-64" testid="ad-post-sidebar" />
            <div>
              <div className="font-gossip text-[10px] uppercase tracking-widest text-[hsl(var(--gossip-accent))] mb-4">
                More {isNews ? "reports" : "essays"}
              </div>
              <div className="space-y-5">
                {related.map((p) => (
                  <Link key={p.id} to={`${listPath}/${p.slug}`} className="group block" data-testid={`related-${p.id}`}>
                    <h4 className={isNews ? "font-gossip font-bold text-lg leading-tight group-hover:text-[hsl(var(--gossip-accent))]" : "font-blog text-xl leading-tight group-hover:italic"}>
                      {p.title}
                    </h4>
                    <div className="font-ui text-[10px] uppercase tracking-widest text-muted-foreground mt-1">
                      {formatDate(p.publish_at)}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
