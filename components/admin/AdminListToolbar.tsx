type Props = {
  basePath: string;
  q: string;
  pageSize: number;
};

export default function AdminListToolbar({ basePath, q, pageSize }: Props) {
  return (
    <form method="get" className="mt-4 flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
        Tìm nhanh
        <input
          name="q"
          defaultValue={q}
          placeholder="Tên, SĐT, email, nội dung…"
          className="min-w-[200px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-800"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
        Số dòng / trang
        <select
          name="pageSize"
          defaultValue={String(pageSize)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-normal text-slate-800"
        >
          {[10, 20, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <input type="hidden" name="page" value="1" />
      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Áp dụng
      </button>
      <a
        href={basePath}
        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
      >
        Reset
      </a>
    </form>
  );
}
