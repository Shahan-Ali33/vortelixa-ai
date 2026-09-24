import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut, Plus, Pencil, Trash2, Eye, EyeOff, Save, X, ArrowLeft,
  Image as ImageIcon, Bold, Italic, Underline, List, ListOrdered,
  Heading1, Heading2, Link2, AlignLeft, AlignCenter, AlignRight,
  CheckCircle, Globe, Lock, Search, Tag, LayoutDashboard,
} from "lucide-react";
import {
  getAllPosts, createPost, updatePost, deletePost, togglePublish,
  slugify, type BlogPost,
} from "../lib/blog-store";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

/* ── Auth ── */
const ADMIN_USER = "vortel11";
const ADMIN_PASS = "Vort990";
const SESSION_KEY = "vortelixa_admin_session";

function isLoggedIn(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === "true";
}

/* ── Rich-text toolbar button ── */
function ToolBtn({
  title, onMouseDown, children,
}: {
  title: string;
  onMouseDown: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={onMouseDown}
      className="h-8 w-8 grid place-items-center rounded hover:bg-white/10 text-white/70 hover:text-white transition"
    >
      {children}
    </button>
  );
}

/* ── Rich-text editor ── */
function RichEditor({
  value, onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lastHtml = useRef(value);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
      lastHtml.current = value;
    }
  }, []); // only on mount

  const emit = () => {
    if (!ref.current) return;
    const html = ref.current.innerHTML;
    if (html !== lastHtml.current) {
      lastHtml.current = html;
      onChange(html);
    }
  };

  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    ref.current?.focus();
    emit();
  };

  const insertLink = () => {
    const url = prompt("Enter URL:", "https://");
    if (url) exec("createLink", url);
  };

  return (
    <div className="rounded-xl border border-white/10 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-0.5 p-2 border-b border-white/10 bg-white/5">
        <ToolBtn title="Bold" onMouseDown={(e) => { e.preventDefault(); exec("bold"); }}><Bold className="h-4 w-4" /></ToolBtn>
        <ToolBtn title="Italic" onMouseDown={(e) => { e.preventDefault(); exec("italic"); }}><Italic className="h-4 w-4" /></ToolBtn>
        <ToolBtn title="Underline" onMouseDown={(e) => { e.preventDefault(); exec("underline"); }}><Underline className="h-4 w-4" /></ToolBtn>
        <div className="w-px bg-white/10 mx-1" />
        <ToolBtn title="Heading 1" onMouseDown={(e) => { e.preventDefault(); exec("formatBlock", "<h2>"); }}><Heading1 className="h-4 w-4" /></ToolBtn>
        <ToolBtn title="Heading 2" onMouseDown={(e) => { e.preventDefault(); exec("formatBlock", "<h3>"); }}><Heading2 className="h-4 w-4" /></ToolBtn>
        <div className="w-px bg-white/10 mx-1" />
        <ToolBtn title="Bullet list" onMouseDown={(e) => { e.preventDefault(); exec("insertUnorderedList"); }}><List className="h-4 w-4" /></ToolBtn>
        <ToolBtn title="Numbered list" onMouseDown={(e) => { e.preventDefault(); exec("insertOrderedList"); }}><ListOrdered className="h-4 w-4" /></ToolBtn>
        <div className="w-px bg-white/10 mx-1" />
        <ToolBtn title="Align left" onMouseDown={(e) => { e.preventDefault(); exec("justifyLeft"); }}><AlignLeft className="h-4 w-4" /></ToolBtn>
        <ToolBtn title="Align center" onMouseDown={(e) => { e.preventDefault(); exec("justifyCenter"); }}><AlignCenter className="h-4 w-4" /></ToolBtn>
        <ToolBtn title="Align right" onMouseDown={(e) => { e.preventDefault(); exec("justifyRight"); }}><AlignRight className="h-4 w-4" /></ToolBtn>
        <div className="w-px bg-white/10 mx-1" />
        <ToolBtn title="Insert link" onMouseDown={(e) => { e.preventDefault(); insertLink(); }}><Link2 className="h-4 w-4" /></ToolBtn>
      </div>
      {/* Editable area */}
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onBlur={emit}
        className="min-h-[320px] p-4 text-white/90 text-sm leading-relaxed focus:outline-none bg-transparent prose-blog"
        data-placeholder="Write your blog content here…"
      />
    </div>
  );
}

/* ── Default blank post ── */
function blank(): Omit<BlogPost, "id" | "createdAt" | "updatedAt"> {
  return {
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverImage: "",
    category: "",
    tags: [],
    author: "Vortelixa Ai",
    published: false,
  };
}

/* ── Post editor modal ── */
function PostEditor({
  initial, onSave, onClose,
}: {
  initial: Partial<BlogPost> | null;
  onSave: (data: Omit<BlogPost, "id" | "createdAt" | "updatedAt">, id?: string) => void;
  onClose: () => void;
}) {
  const isEdit = !!initial?.id;
  const [form, setForm] = useState<Omit<BlogPost, "id" | "createdAt" | "updatedAt">>({
    ...blank(),
    ...(initial ?? {}),
    tags: initial?.tags ?? [],
  });
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleTitle = (v: string) => {
    set("title", v);
    if (!isEdit || !form.slug) set("slug", slugify(v));
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) set("tags", [...form.tags, t]);
    setTagInput("");
  };

  const removeTag = (t: string) => set("tags", form.tags.filter((x) => x !== t));

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => set("coverImage", reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (publish: boolean) => {
    if (!form.title.trim()) return alert("Title is required");
    if (!form.content.trim()) return alert("Content is required");
    setSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    onSave({ ...form, published: publish }, initial?.id);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#020619]/95 backdrop-blur-sm overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-white">
            {isEdit ? "Edit Post" : "New Post"}
          </h2>
          <button onClick={onClose} className="h-9 w-9 grid place-items-center rounded-lg glass hover:bg-white/10 transition text-white/70 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleTitle(e.target.value)}
              placeholder="Post title…"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition text-xl font-semibold"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Slug</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => set("slug", slugify(e.target.value))}
              placeholder="auto-generated-from-title"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white/70 placeholder-white/20 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition text-sm font-mono"
            />
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Excerpt</label>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              placeholder="Short description shown in the blog list…"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition text-sm resize-none"
            />
          </div>

          {/* Category + Author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                placeholder="e.g. AI, Automation…"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Author</label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => set("author", e.target.value)}
                placeholder="Author name"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition text-sm"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Tags</label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {form.tags.map((t) => (
                <span key={t} className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#4F7FFF]/20 text-[#7FA8FF] text-xs border border-[#4F7FFF]/30">
                  {t}
                  <button type="button" onClick={() => removeTag(t)} className="hover:text-white">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                placeholder="Add tag…"
                className="flex-1 rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none transition text-sm"
              />
              <button type="button" onClick={addTag} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm transition">
                Add
              </button>
            </div>
          </div>

          {/* Cover image */}
          <div>
            <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Cover Image</label>
            <div className="flex items-start gap-4">
              {form.coverImage && (
                <div className="relative shrink-0">
                  <img src={form.coverImage} alt="cover" className="h-24 w-40 object-cover rounded-xl border border-white/10" />
                  <button type="button" onClick={() => set("coverImage", "")} className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-500 grid place-items-center">
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
              )}
              <label className="flex-1 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/20 hover:border-[#4F7FFF]/50 px-6 py-6 cursor-pointer transition">
                <ImageIcon className="h-6 w-6 text-white/30" />
                <span className="text-xs text-white/50">Click to upload image</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
              </label>
            </div>
          </div>

          {/* Content editor */}
          <div>
            <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Content *</label>
            <RichEditor value={form.content} onChange={(v) => set("content", v)} />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(false)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl glass hover:bg-white/10 text-white text-sm font-medium transition disabled:opacity-50"
            >
              <Save className="h-4 w-4" /> Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmit(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white text-sm font-semibold transition hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <Globe className="h-4 w-4" />
              )}
              {isEdit ? "Update & Publish" : "Publish Now"}
            </button>
            <button type="button" onClick={onClose} className="ml-auto text-sm text-white/50 hover:text-white transition">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Login screen ── */
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const u = user.trim();
    const p = pass.trim();
    if (u === ADMIN_USER && p === ADMIN_PASS) {
      sessionStorage.setItem(SESSION_KEY, "true");
      onLogin();
    } else {
      setError("Invalid credentials");
      setTimeout(() => setError(""), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#03082B] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-gradient-to-br from-[#4F7FFF] to-[#2952CC] items-center justify-center mb-4 shadow-lg shadow-[#4F7FFF]/30">
            <Lock className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
          <p className="text-sm text-white/50 mt-1">Vortelixa Ai</p>
        </div>

        <form onSubmit={submit} className="glass rounded-2xl p-8 space-y-5">
          <div>
            <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Username</label>
            <input
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={user}
              onChange={(e) => setUser(e.target.value)}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition"
            />
          </div>
          <div>
            <label className="block text-xs text-white/50 uppercase tracking-widest mb-2">Password</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 pr-12 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-sm text-red-400 text-center"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white font-semibold hover:opacity-90 transition"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-white/40 hover:text-white transition flex items-center justify-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Dashboard ── */
function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [editing, setEditing] = useState<Partial<BlogPost> | null | false>(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [toast, setToast] = useState("");

  const refresh = useCallback(() => setPosts(getAllPosts()), []);

  useEffect(() => {
    refresh();
    const handler = () => refresh();
    window.addEventListener("vortelixa_blogs_changed", handler);
    return () => window.removeEventListener("vortelixa_blogs_changed", handler);
  }, [refresh]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleSave = (data: Omit<BlogPost, "id" | "createdAt" | "updatedAt">, id?: string) => {
    if (id) {
      updatePost(id, data);
      showToast(data.published ? "Post updated & published!" : "Post saved as draft.");
    } else {
      createPost(data);
      showToast(data.published ? "Post published!" : "Draft saved.");
    }
    refresh();
    setEditing(false);
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    deletePost(id);
    showToast("Post deleted.");
    refresh();
  };

  const handleToggle = (id: string) => {
    const updated = togglePublish(id);
    if (updated) showToast(updated.published ? "Post published!" : "Post unpublished.");
    refresh();
  };

  const filtered = posts
    .filter((p) =>
      filter === "all" ? true : filter === "published" ? p.published : !p.published
    )
    .filter((p) =>
      search ? p.title.toLowerCase().includes(search.toLowerCase()) : true
    );

  const published = posts.filter((p) => p.published).length;
  const drafts = posts.filter((p) => !p.published).length;

  return (
    <div className="min-h-screen bg-[#03082B] text-white">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#020619]/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#4F7FFF] to-[#2952CC] grid place-items-center">
              <LayoutDashboard className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-white">Vortelixa Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm text-white/50 hover:text-white transition flex items-center gap-1.5">
              <Globe className="h-4 w-4" /> View Site
            </Link>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: "Total Posts", value: posts.length },
            { label: "Published", value: published },
            { label: "Drafts", value: drafts },
          ].map((s) => (
            <div key={s.label} className="glass rounded-2xl p-5 text-center">
              <div className="text-3xl font-bold text-gradient">{s.value}</div>
              <div className="text-xs text-white/50 mt-1 uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-[#4F7FFF] focus:outline-none focus:ring-2 focus:ring-[#4F7FFF]/30 transition text-sm"
            />
          </div>
          {/* Filter tabs */}
          <div className="flex rounded-xl bg-white/5 border border-white/10 p-1 gap-1">
            {(["all", "published", "draft"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition ${filter === f ? "bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white" : "text-white/50 hover:text-white"}`}
              >
                {f}
              </button>
            ))}
          </div>
          {/* New post */}
          <button
            onClick={() => setEditing({})}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4F7FFF] to-[#2952CC] text-white text-sm font-semibold hover:opacity-90 transition"
          >
            <Plus className="h-4 w-4" /> New Post
          </button>
        </div>

        {/* Post list */}
        {filtered.length === 0 ? (
          <div className="text-center py-24 text-white/30">
            <Pencil className="h-10 w-10 mx-auto mb-4 opacity-30" />
            <p className="text-lg">{search ? "No posts match your search" : "No posts yet — create your first one!"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filtered.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="glass rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  {/* Cover thumb */}
                  {post.coverImage ? (
                    <img src={post.coverImage} alt="" className="h-16 w-24 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="h-16 w-24 rounded-xl bg-white/5 grid place-items-center shrink-0">
                      <ImageIcon className="h-5 w-5 text-white/20" />
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${post.published ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                        {post.published ? <><Globe className="h-3 w-3" /> Published</> : <><Lock className="h-3 w-3" /> Draft</>}
                      </span>
                      {post.category && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-[#4F7FFF]/20 text-[#7FA8FF] border border-[#4F7FFF]/20">
                          <Tag className="h-3 w-3" /> {post.category}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-semibold text-white truncate">{post.title}</h3>
                    <p className="text-xs text-white/40 mt-0.5">
                      {new Date(post.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {post.tags.length > 0 && ` · ${post.tags.slice(0, 3).join(", ")}`}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {post.published && (
                      <a
                        href={`/blog/${post.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 w-9 grid place-items-center rounded-lg glass hover:bg-white/10 transition text-white/60 hover:text-white"
                        title="View live"
                      >
                        <Eye className="h-4 w-4" />
                      </a>
                    )}
                    <button
                      onClick={() => handleToggle(post.id)}
                      title={post.published ? "Unpublish" : "Publish"}
                      className={`h-9 w-9 grid place-items-center rounded-lg glass hover:bg-white/10 transition ${post.published ? "text-green-400 hover:text-yellow-400" : "text-yellow-400 hover:text-green-400"}`}
                    >
                      {post.published ? <CheckCircle className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => setEditing(post)}
                      className="h-9 w-9 grid place-items-center rounded-lg glass hover:bg-white/10 transition text-white/60 hover:text-white"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(post.id, post.title)}
                      className="h-9 w-9 grid place-items-center rounded-lg glass hover:bg-red-500/20 transition text-white/60 hover:text-red-400"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Post editor modal */}
      <AnimatePresence>
        {editing !== false && (
          <motion.div key="editor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <PostEditor
              initial={editing || null}
              onSave={handleSave}
              onClose={() => setEditing(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0D1F5C] border border-[#4F7FFF]/40 text-white text-sm shadow-2xl z-[200]"
          >
            <CheckCircle className="h-4 w-4 text-green-400" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Main page component ── */
function AdminPage() {
  const [authed, setAuthed] = useState(isLoggedIn());

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  };

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;
  return <Dashboard onLogout={logout} />;
}
