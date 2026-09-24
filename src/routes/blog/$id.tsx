import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Tag, User } from "lucide-react";
import { getPostById, type BlogPost } from "../../lib/blog-store";

export const Route = createFileRoute("/blog/$id")({
  component: BlogPostPage,
});

function BlogPostPage() {
  const { id } = Route.useParams();
  const [post, setPost] = useState<BlogPost | null | undefined>(undefined);

  useEffect(() => {
    const found = getPostById(id);
    setPost(found ?? null);
  }, [id]);

  if (post === undefined) {
    return (
      <div className="min-h-screen bg-[#03082B] flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-[#4F7FFF] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (post === null || !post.published) {
    return (
      <div className="min-h-screen bg-[#03082B] text-white flex flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-semibold">Post not found</h1>
        <Link to="/" className="text-[#4F7FFF] hover:underline flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#03082B] text-white">
      {/* Nav bar */}
      <header className="sticky top-0 z-50 border-b border-white/5 backdrop-blur-md bg-[#03082B]/80">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white/70 hover:text-white transition text-sm">
            <ArrowLeft className="h-4 w-4" /> Vortelixa Ai
          </Link>
          <Link to="/#blog" className="text-sm text-white/50 hover:text-white transition">
            All Posts
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-16">
        <motion.article
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Category badge */}
          {post.category && (
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#4F7FFF]/20 text-[#7FA8FF] border border-[#4F7FFF]/30 mb-6">
              {post.category}
            </span>
          )}

          {/* Title */}
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-6">{post.title}</h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-5 text-sm text-white/50 mb-10 pb-10 border-b border-white/10">
            <span className="flex items-center gap-1.5">
              <User className="h-4 w-4" /> {post.author || "Vortelixa Ai"}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {new Date(post.createdAt).toLocaleDateString("en-US", {
                year: "numeric", month: "long", day: "numeric",
              })}
            </span>
            {post.tags.length > 0 && (
              <span className="flex items-center gap-1.5 flex-wrap">
                <Tag className="h-4 w-4" />
                {post.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 rounded bg-white/5 text-white/60 text-xs">{t}</span>
                ))}
              </span>
            )}
          </div>

          {/* Cover image */}
          {post.coverImage && (
            <div className="mb-10 rounded-2xl overflow-hidden aspect-[16/7]">
              <img
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Content */}
          <div
            className="prose-blog"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </motion.article>

        {/* Back link */}
        <div className="mt-16 pt-8 border-t border-white/10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[#4F7FFF] hover:text-[#7FA8FF] transition text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Vortelixa Ai
          </Link>
        </div>
      </main>
    </div>
  );
}
