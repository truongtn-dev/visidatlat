import type { Metadata } from "next";
import AdminContentManager from "@/components/AdminContentManager";
import AdminSidebar from "@/components/AdminSidebar";
import { getAllPosts } from "@/lib/postsStore";
import { ensureAdminSessionOrRedirect } from "@/lib/adminPageAuth";

export const metadata: Metadata = {
  title: "Admin - Quản lý bài viết",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminPostsPage() {
  ensureAdminSessionOrRedirect();
  const posts = getAllPosts();

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <AdminSidebar active="posts" />

        <main className="px-4 py-6 lg:px-8 lg:py-8">
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">Quản lý bài viết</p>
            <p className="mt-1 text-sm text-slate-600">
              Tạo, chỉnh sửa, publish bài viết. Slug và thời gian đọc được tự
              động tính.
            </p>
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <AdminContentManager isAuthorized={true} initialPosts={posts} />
          </section>
        </main>
      </div>
    </div>
  );
}
