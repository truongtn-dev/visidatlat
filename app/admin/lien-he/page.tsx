import type { Metadata } from "next";
import AdminSidebar from "@/components/AdminSidebar";
import { ensureAdminSessionOrRedirect } from "@/lib/adminPageAuth";
import {
  filterRowsByQuery,
  paginateSlice,
  parseAdminListSearchParams,
} from "@/lib/adminListParams";
import {
  formatAdminTimestamp,
  maskPhoneAdmin,
  pickRowField,
  truncateText,
} from "@/lib/adminRowFormat";
import { fetchLienHeAdminRows } from "@/lib/googleSheetAdminFetch";
import AdminListToolbar from "@/components/admin/AdminListToolbar";
import AdminPagination from "@/components/admin/AdminPagination";
import { AdminSheetTable } from "@/components/admin/AdminSheetTable";
import AdminWebhookHint from "@/components/admin/AdminWebhookHint";

export const metadata: Metadata = {
  title: "Admin - Liên hệ",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const BASE = "/admin/lien-he";

type Props = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function AdminLienHePage({ searchParams }: Props) {
  ensureAdminSessionOrRedirect();
  const { page, pageSize, q } = parseAdminListSearchParams(searchParams);
  const { rows: rawRows, error } = await fetchLienHeAdminRows();
  const filtered = filterRowsByQuery(rawRows, q);
  const { slice, total, totalPages, page: pageSafe } = paginateSlice(
    filtered,
    page,
    pageSize,
  );

  const columns = [
    {
      header: "Thời gian",
      render: (row: Record<string, unknown>) =>
        formatAdminTimestamp(
          pickRowField(row, ["timestamp", "Timestamp", "time", "date", "Date"]),
        ),
    },
    {
      header: "Nguồn",
      tdClass: "max-w-[140px]",
      render: (row: Record<string, unknown>) => (
        <span className="break-all text-xs text-slate-600">
          {truncateText(pickRowField(row, ["source", "Source", "topic", "Topic"]), 80) || "—"}
        </span>
      ),
    },
    {
      header: "Họ tên",
      render: (row: Record<string, unknown>) =>
        pickRowField(row, ["name", "Name", "ho_ten", "full_name", "fullname"]) || "—",
    },
    {
      header: "SĐT",
      render: (row: Record<string, unknown>) =>
        maskPhoneAdmin(pickRowField(row, ["phone", "Phone", "sdt", "SĐT"])),
    },
    {
      header: "Email",
      tdClass: "max-w-[180px]",
      render: (row: Record<string, unknown>) => (
        <span className="break-all text-xs">
          {pickRowField(row, ["email", "Email"]) || "—"}
        </span>
      ),
    },
    {
      header: "Nội dung / Ghi chú",
      tdClass: "max-w-md",
      render: (row: Record<string, unknown>) => (
        <span className="text-xs leading-relaxed text-slate-700">
          {truncateText(
            pickRowField(row, [
              "message",
              "Message",
              "noi_dung",
              "note",
              "interestsText",
              "interests",
            ]),
            220,
          ) || "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <AdminSidebar active="lien-he" />

        <main className="px-4 py-6 lg:px-8 lg:py-8">
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">Liên hệ</p>
            <p className="mt-1 text-sm text-slate-600">
              Các yêu cầu liên hệ từ form (sheet LienHe). Dữ liệu lưu trên Google Sheet — không cần mở
              Sheet để xem nhanh.
            </p>
            <AdminListToolbar basePath={BASE} q={q} pageSize={pageSize} />
            <div className="mt-3">
              <AdminWebhookHint
                actions={["getLienHe", "getContacts"]}
                note="Ưu tiên getLienHe; nếu không có dòng hoặc không đọc được dữ liệu, hệ thống thử getContacts."
              />
            </div>
          </div>

          {error ? (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <p className="font-semibold">Không đọc được dữ liệu</p>
              <p className="mt-1">{error}</p>
            </div>
          ) : null}

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-2 text-xs text-slate-500">
              {total} bản ghi
              {q ? ` (sau lọc tìm kiếm)` : ""}
            </div>
            <AdminSheetTable columns={columns} rows={slice} />
            <AdminPagination
              basePath={BASE}
              page={pageSafe}
              totalPages={totalPages}
              pageSize={pageSize}
              q={q}
            />
          </section>
        </main>
      </div>
    </div>
  );
}
