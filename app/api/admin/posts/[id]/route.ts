import { NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/adminGuard";
import {
  deletePost,
  getPostById,
  updatePost,
  type UpsertPostInput,
} from "@/lib/postsStore";

export const runtime = "nodejs";

function unauthorized() {
  return NextResponse.json(
    { ok: false, error: "Unauthorized" },
    { status: 401 },
  );
}

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, { params }: RouteParams) {
  if (!isAuthorizedAdminRequest(req)) return unauthorized();
  const { id } = await params;
  const post = getPostById(id);
  if (!post) {
    return NextResponse.json(
      { ok: false, error: "Post not found" },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true, data: post });
}

export async function PATCH(req: Request, { params }: RouteParams) {
  if (!isAuthorizedAdminRequest(req)) return unauthorized();
  const { id } = await params;

  try {
    const patch = (await req.json()) as Partial<UpsertPostInput>;
    const updated = updatePost(id, patch);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Post not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, data: updated });
  } catch (error) {
    console.error("Update post failed", error);
    return NextResponse.json(
      { ok: false, error: "Invalid payload or internal error" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  if (!isAuthorizedAdminRequest(req)) return unauthorized();
  const { id } = await params;
  const ok = deletePost(id);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Post not found" },
      { status: 404 },
    );
  }
  return NextResponse.json({ ok: true });
}
