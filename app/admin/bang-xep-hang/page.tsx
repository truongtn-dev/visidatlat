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
import { fetchAdminScores } from "@/lib/googleSheetAdminFetch";
import AdminListToolbar from "@/components/admin/AdminListToolbar";
import AdminPagination from "@/components/admin/AdminPagination";
import { AdminSheetTable } from "@/components/admin/AdminSheetTable";
import AdminWebhookHint from "@/components/admin/AdminWebhookHint";

export const metadata: Metadata = {
  title: "Admin - Bảng xếp hạng",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const BASE = "/admin/bang-xep-hang";

type Props = {
  searchParams?: Record<string, string | string[] | undefined>;
};

export default async function AdminBangXepHangPage({ searchParams }: Props) {
  ensureAdminSessionOrRedirect();
  const { page, pageSize, q } = parseAdminListSearchParams(searchParams);
  const { rows: rawRows, error } = await fetchAdminScores();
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
          pickRowField(row, ["timestamp", "Timestamp", "date", "Date", "time"]),
        ),
    },
    {
      header: "Nguồn",
      render: (row: Record<string, unknown>) =>
        truncateText(pickRowField(row, ["source", "Source"]), 32) || "—",
    },
    {
      header: "Tên",
      render: (row: Record<string, unknown>) =>
        pickRowField(row, ["name", "Name", "playername"]) || "—",
    },
    {
      header: "SĐT",
      render: (row: Record<string, unknown>) =>
        maskPhoneAdmin(pickRowField(row, ["phone", "Phone"])),
    },
    {
      header: "Điểm",
      render: (row: Record<string, unknown>) =>
        String(pickRowField(row, ["score", "Score"]) || "—"),
    },
    {
      header: "Hạng mục",
      render: (row: Record<string, unknown>) =>
        truncateText(pickRowField(row, ["category", "Category"]), 48) || "—",
    },
    {
      header: "Ghi chú",
      tdClass: "max-w-sm",
      render: (row: Record<string, unknown>) =>
        truncateText(pickRowField(row, ["metadata", "Metadata"]), 120) || "—",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <AdminSidebar active="bang-xep-hang" />

        <main className="px-4 py-6 lg:px-8 lg:py-8">
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">Bảng xếp hạng</p>
            <p className="mt-1 text-sm text-slate-600">
              Điểm minigame (sheet BangXepHang), đọc qua <code className="text-xs">action=getScores</code>.
            </p>
            <AdminListToolbar basePath={BASE} q={q} pageSize={pageSize} />
            <div className="mt-3">
              <AdminWebhookHint
                actions={["getScores"]}
                note="Script trả mảng JSON (hoặc object có mảng scores/rows/data)."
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
              {q ? ` (sau lọc)` : ""}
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
