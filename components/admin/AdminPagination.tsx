type Props = {
  basePath: string;
  page: number;
  totalPages: number;
  pageSize: number;
  q: string;
};

function buildHref(basePath: string, page: number, pageSize: number, q: string) {
  const sp = new URLSearchParams();
  if (q) sp.set("q", q);
  sp.set("page", String(page));
  sp.set("pageSize", String(pageSize));
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export default function AdminPagination({ basePath, page, totalPages, pageSize, q }: Props) {
  const prev = page > 1 ? page - 1 : null;
  const next = page < totalPages ? page + 1 : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-600">
      <span>
        Trang {page} / {totalPages}
      </span>
      <div className="flex gap-2">
        {prev != null ? (
          <a
            href={buildHref(basePath, prev, pageSize, q)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
          >
            ← Trước
          </a>
        ) : (
          <span className="rounded-lg border border-slate-100 px-3 py-1.5 text-slate-400">← Trước</span>
        )}
        {next != null ? (
          <a
            href={buildHref(basePath, next, pageSize, q)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sau →
          </a>
        ) : (
          <span className="rounded-lg border border-slate-100 px-3 py-1.5 text-slate-400">Sau →</span>
        )}
      </div>
    </div>
  );
}
