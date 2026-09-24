// Blog storage utility — persists to localStorage, works on any host.
// On a real backend you'd swap these functions for API calls.

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;       // HTML string from the simple rich-text editor
  coverImage: string;    // URL or base64 data-URL
  category: string;
  tags: string[];
  author: string;
  published: boolean;
  createdAt: string;     // ISO date string
  updatedAt: string;
}

const KEY = "vortelixa_blogs";

function load(): BlogPost[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as BlogPost[]) : [];
  } catch {
    return [];
  }
}

function save(posts: BlogPost[]): void {
  localStorage.setItem(KEY, JSON.stringify(posts));
  // Dispatch a custom event so other tabs / components can react
  window.dispatchEvent(new CustomEvent("vortelixa_blogs_changed"));
}

export function getAllPosts(): BlogPost[] {
  return load().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getPublishedPosts(): BlogPost[] {
  return getAllPosts().filter((p) => p.published);
}

export function getPostById(id: string): BlogPost | undefined {
  return load().find((p) => p.id === id);
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return load().find((p) => p.slug === slug);
}

export function createPost(
  data: Omit<BlogPost, "id" | "createdAt" | "updatedAt">
): BlogPost {
  const posts = load();
  const post: BlogPost = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  save([...posts, post]);
  return post;
}

export function updatePost(
  id: string,
  data: Partial<Omit<BlogPost, "id" | "createdAt">>
): BlogPost | null {
  const posts = load();
  const idx = posts.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const updated: BlogPost = {
    ...posts[idx],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  posts[idx] = updated;
  save(posts);
  return updated;
}

export function deletePost(id: string): void {
  const posts = load().filter((p) => p.id !== id);
  save(posts);
}

export function togglePublish(id: string): BlogPost | null {
  const posts = load();
  const post = posts.find((p) => p.id === id);
  if (!post) return null;
  return updatePost(id, { published: !post.published });
}

/** Generate a URL-safe slug from a title */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}
