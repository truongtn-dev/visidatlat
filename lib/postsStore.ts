import { mkdirSync, readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import { randomUUID } from "crypto";

export type PostStatus = "draft" | "published";

export type PostSection = {
  heading: string;
  paragraphs: string[];
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  author: string;
  heroImage: string;
  clinicalReviewer?: string;
  content: string;
  views: number;
  status: PostStatus;
};

type StorePayload = {
  posts: Post[];
};

const STORE_DIR = join(process.cwd(), "data");
const STORE_PATH = join(STORE_DIR, "posts.json");

function ensureStoreFile() {
  if (!existsSync(STORE_DIR)) {
    mkdirSync(STORE_DIR, { recursive: true });
  }

  if (!existsSync(STORE_PATH)) {
    const payload: StorePayload = { posts: [] };
    writeFileSync(STORE_PATH, JSON.stringify(payload, null, 2), "utf-8");
  }
}

function readStore(): StorePayload {
  ensureStoreFile();
  const raw = readFileSync(STORE_PATH, "utf-8");
  const parsed = JSON.parse(raw) as { posts?: unknown[] };
  if (!parsed.posts || !Array.isArray(parsed.posts)) {
    return { posts: [] };
  }

  return {
    posts: parsed.posts
      .map((item) => normalizePost(item))
      .filter((item): item is Post => item !== null),
  };
}

function writeStore(payload: StorePayload) {
  ensureStoreFile();
  writeFileSync(STORE_PATH, JSON.stringify(payload, null, 2), "utf-8");
}

function toComparableDate(value: string) {
  const n = Date.parse(value);
  return Number.isFinite(n) ? n : 0;
}

export function slugify(input: string) {
  return input
    .replace(/[đĐ]/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function ensureUniqueSlug(posts: Post[], slug: string, exceptId?: string) {
  const base = slug || "bai-viet";
  let probe = base;
  let idx = 2;
  while (posts.some((p) => p.slug === probe && p.id !== exceptId)) {
    probe = `${base}-${idx}`;
    idx += 1;
  }
  return probe;
}

export function getAllPosts() {
  const { posts } = readStore();
  return [...posts].sort(
    (a, b) => toComparableDate(b.publishedAt) - toComparableDate(a.publishedAt),
  );
}

export function getPublishedPosts() {
  return getAllPosts().filter((post) => post.status === "published");
}

export function getPublishedPostBySlug(slug: string) {
  return getPublishedPosts().find((post) => post.slug === slug);
}

export type UpsertPostInput = Omit<
  Post,
  "id" | "slug" | "updatedAt" | "readTime"
> & {
  slug?: string;
};

function sectionsToMarkdown(sections: unknown): string {
  if (!Array.isArray(sections)) return "";

  return sections
    .map((section) => {
      if (!section || typeof section !== "object") return "";
      const heading = String(
        (section as { heading?: unknown }).heading || "",
      ).trim();
      const paragraphsRaw = (section as { paragraphs?: unknown }).paragraphs;
      const paragraphs = Array.isArray(paragraphsRaw)
        ? paragraphsRaw
            .map((paragraph) => String(paragraph || "").trim())
            .filter(Boolean)
        : [];

      if (!heading && paragraphs.length === 0) return "";
      return [`## ${heading}`, "", ...paragraphs].join("\n").trim();
    })
    .filter(Boolean)
    .join("\n\n");
}

function normalizePost(input: unknown): Post | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;

  const id = String(raw.id || "").trim();
  const title = String(raw.title || "").trim();
  if (!id || !title) return null;

  const fallbackPublishedAt = new Date().toISOString().slice(0, 10);
  const contentFromStore = String(raw.content || "").trim();
  const content = contentFromStore || sectionsToMarkdown(raw.sections);
  const readTimeSource = [title, String(raw.excerpt || ""), content].join(" ");

  return {
    id,
    slug: String(raw.slug || slugify(title) || id).trim(),
    title,
    excerpt: String(raw.excerpt || "").trim(),
    category: String(raw.category || "Cẩm nang").trim() || "Cẩm nang",
    tags: Array.isArray(raw.tags)
      ? raw.tags.map((tag) => String(tag || "").trim()).filter(Boolean)
      : [],
    publishedAt: String(raw.publishedAt || fallbackPublishedAt).slice(0, 10),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
    readTime:
      String(raw.readTime || "").trim() || estimateReadTimeText(readTimeSource),
    author: String(raw.author || "Nhóm VISI").trim() || "Nhóm VISI",
    heroImage:
      String(raw.heroImage || "/images/banner-bg.jpg").trim() ||
      "/images/banner-bg.jpg",
    clinicalReviewer: raw.clinicalReviewer
      ? String(raw.clinicalReviewer).trim()
      : undefined,
    content,
    views: Number(raw.views) || 0,
    status: raw.status === "draft" ? "draft" : "published",
  };
}

function estimateReadTimeText(input: string) {
  const words = input
    .trim()
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean).length;

  // Avg reading speed approximation for Vietnamese content.
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} phút đọc`;
}

function buildReadableCorpus(input: UpsertPostInput) {
  return [input.title, input.excerpt, input.content].join(" ").trim();
}

export function createPost(input: UpsertPostInput) {
  const payload = readStore();
  const now = new Date().toISOString();
  const slug = ensureUniqueSlug(
    payload.posts,
    slugify(input.slug || input.title),
  );
  const readTime = estimateReadTimeText(buildReadableCorpus(input));

  const post: Post = {
    ...input,
    id: randomUUID(),
    slug,
    readTime,
    updatedAt: now,
  };

  payload.posts.push(post);
  writeStore(payload);
  return post;
}

export function updatePost(id: string, patch: Partial<UpsertPostInput>) {
  const payload = readStore();
  const index = payload.posts.findIndex((item) => item.id === id);
  if (index < 0) return null;

  const prev = payload.posts[index];
  const mergedInput: UpsertPostInput = {
    title: patch.title ?? prev.title,
    excerpt: patch.excerpt ?? prev.excerpt,
    category: patch.category ?? prev.category,
    tags: patch.tags ?? prev.tags,
    publishedAt: patch.publishedAt ?? prev.publishedAt,
    author: patch.author ?? prev.author,
    heroImage: patch.heroImage ?? prev.heroImage,
    clinicalReviewer: patch.clinicalReviewer ?? prev.clinicalReviewer,
    content: patch.content ?? prev.content,
    views: patch.views ?? prev.views,
    status: patch.status ?? prev.status,
    slug: patch.slug ?? prev.slug,
  };

  const nextBase: Post = {
    ...prev,
    ...mergedInput,
    slug: prev.slug,
    readTime: estimateReadTimeText(buildReadableCorpus(mergedInput)),
    updatedAt: new Date().toISOString(),
  };

  if (patch.slug || patch.title) {
    const nextSlugSource = patch.slug || patch.title || prev.slug;
    nextBase.slug = ensureUniqueSlug(
      payload.posts,
      slugify(nextSlugSource),
      id,
    );
  }

  payload.posts[index] = nextBase;
  writeStore(payload);
  return nextBase;
}

export function deletePost(id: string) {
  const payload = readStore();
  const before = payload.posts.length;
  payload.posts = payload.posts.filter((item) => item.id !== id);
  if (payload.posts.length === before) return false;
  writeStore(payload);
  return true;
}

export function getPostById(id: string) {
  return getAllPosts().find((post) => post.id === id) || null;
}
