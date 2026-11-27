import { NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/adminGuard";
import {
  createPost,
  getAllPosts,
  type UpsertPostInput,
} from "@/lib/postsStore";

export const runtime = "nodejs";

function unauthorized() {
  return NextResponse.json(
    { ok: false, error: "Unauthorized" },
    { status: 401 },
  );
}

function stripMarkdown(input: string) {
  return input
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^\)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^\)]*\)/g, "$1")
    .replace(/[#>*_~\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildExcerpt(excerpt: unknown, content: string) {
  const normalizedExcerpt = typeof excerpt === "string" ? excerpt.trim() : "";
  if (normalizedExcerpt) return normalizedExcerpt;
  const plain = stripMarkdown(content);
  if (!plain) return "";
  return plain.length > 180 ? `${plain.slice(0, 177).trim()}...` : plain;
}

export async function GET(req: Request) {
  if (!isAuthorizedAdminRequest(req)) return unauthorized();
  const posts = getAllPosts();
  return NextResponse.json({ ok: true, data: posts });
}

export async function POST(req: Request) {
  if (!isAuthorizedAdminRequest(req)) return unauthorized();

  try {
    const body = (await req.json()) as Partial<UpsertPostInput> & {
      sections?: unknown;
    };
    const normalizedTitle =
      typeof body.title === "string" ? body.title.trim() : "";
    if (!normalizedTitle) {
      return NextResponse.json(
        { ok: false, error: "Vui lòng nhập tiêu đề bài viết." },
        { status: 400 },
      );
    }

    const nowDate = new Date().toISOString().slice(0, 10);
    const legacySections = Array.isArray(body.sections) ? body.sections : [];
    const legacyContent = legacySections
      .map((section) => {
        if (!section || typeof section !== "object") return "";
        const heading = String(
          (section as { heading?: unknown }).heading || "",
        ).trim();
        const paragraphs = Array.isArray(
          (section as { paragraphs?: unknown }).paragraphs,
        )
          ? ((section as { paragraphs?: unknown[] }).paragraphs || [])
              .map((paragraph) => String(paragraph || "").trim())
              .filter(Boolean)
          : [];
        return [`## ${heading}`, "", ...paragraphs].join("\n").trim();
      })
      .filter(Boolean)
      .join("\n\n");
    const normalizedContent =
      typeof body.content === "string" ? body.content : legacyContent;
    const normalizedExcerpt = buildExcerpt(body.excerpt, normalizedContent);

    const input: UpsertPostInput = {
      title: normalizedTitle,
      excerpt: normalizedExcerpt || normalizedTitle,
      category: body.category || "Cẩm nang",
      tags: Array.isArray(body.tags) ? body.tags : [],
      publishedAt: body.publishedAt || nowDate,
      author: body.author || "Nhóm VISI",
      heroImage: body.heroImage || "/images/banner-bg.jpg",
      clinicalReviewer: body.clinicalReviewer,
      content: normalizedContent,
      status: body.status === "draft" ? "draft" : "published",
      slug: body.slug,
      views: 0,
    };

    const created = createPost(input);
    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch (error) {
    console.error("Create post failed", error);
    return NextResponse.json(
      { ok: false, error: "Invalid payload or internal error" },
      { status: 500 },
    );
  }
}
