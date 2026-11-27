import Link from "next/link";
import AdminLogoutButton from "@/components/AdminLogoutButton";

type Props = {
  active:
    | "posts"
    | "lien-he"
    | "dat-lich"
    | "bang-xep-hang"
    | "khac"
    | "a-eye-sessions"
    | "chat-stats";
};

const linkClass = (isActive: boolean) =>
  `block rounded-lg px-3 py-2 text-sm font-semibold ${
    isActive
      ? "border border-blue-100 bg-blue-50 text-blue-700"
      : "text-slate-600 hover:bg-slate-100"
  }`;

export default function AdminSidebar({ active }: Props) {
  return (
    <aside className="border-b border-slate-200 bg-white px-4 py-5 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-6 lg:py-8">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          OrcaX CMS
        </p>
        <h1 className="mt-2 text-2xl font-black text-slate-900">Admin</h1>
        <p className="mt-1 text-xs text-slate-500">Nội bộ VISI</p>
      </div>

      <nav className="space-y-2">
        <Link href="/admin/posts" className={linkClass(active === "posts")}>
          Quản lý bài viết
        </Link>
        <Link href="/admin/lien-he" className={linkClass(active === "lien-he")}>
          Liên hệ
        </Link>
        <Link href="/admin/dat-lich" className={linkClass(active === "dat-lich")}>
          Đặt lịch
        </Link>
        <Link
          href="/admin/bang-xep-hang"
          className={linkClass(active === "bang-xep-hang")}
        >
          Bảng xếp hạng
        </Link>
        <Link href="/admin/khac" className={linkClass(active === "khac")}>
          Khác
        </Link>
        <Link
          href="/admin/a-eye-sessions"
          className={linkClass(active === "a-eye-sessions")}
        >
          A‑Eye Sessions
        </Link>
        <Link href="/admin/chat-stats" className={linkClass(active === "chat-stats")}>
          Chat Stats
        </Link>
      </nav>

      <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
        <p className="font-semibold text-slate-800">Mẹo vận hành</p>
        <p className="mt-1">1. Upload ảnh trước rồi dán vào Hero image.</p>
        <p className="mt-1">2. Slug và thời gian đọc được tự động tính.</p>
        <p className="mt-1">3. Dùng Draft trước khi Publish.</p>
      </div>

      <div className="mt-4">
        <AdminLogoutButton />
      </div>
    </aside>
  );
}
