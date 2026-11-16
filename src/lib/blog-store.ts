// Blog store — backed by Cloud Firestore so blogs persist across all devices/users.

import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  where,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

const COL = "blogs";

function fromDoc(id: string, data: Record<string, unknown>): BlogPost {
  const toISO = (v: unknown): string => {
    if (!v) return new Date().toISOString();
    if (v instanceof Timestamp) return v.toDate().toISOString();
    if (typeof v === "string") return v;
    return new Date().toISOString();
  };
  return {
    id,
    title: (data.title as string) ?? "",
    slug: (data.slug as string) ?? "",
    excerpt: (data.excerpt as string) ?? "",
    content: (data.content as string) ?? "",
    coverImage: (data.coverImage as string) ?? "",
    category: (data.category as string) ?? "",
    tags: (data.tags as string[]) ?? [],
    author: (data.author as string) ?? "Vortelixa Ai",
    published: (data.published as boolean) ?? false,
    createdAt: toISO(data.createdAt),
    updatedAt: toISO(data.updatedAt),
  };
}

export async function getAllPosts(): Promise<BlogPost[]> {
  const snap = await getDocs(collection(db, COL));
  const posts = snap.docs.map((d) => fromDoc(d.id, d.data() as Record<string, unknown>));
  return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const snap = await getDocs(
    query(
      collection(db, COL),
      where("published", "==", true)
    )
  );
  const posts = snap.docs.map((d) => fromDoc(d.id, d.data() as Record<string, unknown>));
  // Sort in JS — avoids needing a Firestore composite index
  return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getPostById(id: string): Promise<BlogPost | null> {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) return null;
  return fromDoc(snap.id, snap.data() as Record<string, unknown>);
}

export async function createPost(
  data: Omit<BlogPost, "id" | "createdAt" | "updatedAt">
): Promise<BlogPost> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return {
    ...data,
    id: ref.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function updatePost(
  id: string,
  data: Partial<Omit<BlogPost, "id" | "createdAt">>
): Promise<void> {
  await updateDoc(doc(db, COL, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deletePost(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}

export async function togglePublish(id: string): Promise<boolean> {
  const post = await getPostById(id);
  if (!post) return false;
  const next = !post.published;
  await updateDoc(doc(db, COL, id), {
    published: next,
    updatedAt: serverTimestamp(),
  });
  return next;
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}
