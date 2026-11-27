export function parseAdminListSearchParams(
  searchParams?: Record<string, string | string[] | undefined>,
) {
  const rawPage = Array.isArray(searchParams?.page) ? searchParams?.page[0] : searchParams?.page;
  const rawSize = Array.isArray(searchParams?.pageSize)
    ? searchParams?.pageSize[0]
    : searchParams?.pageSize;
  const rawQ = Array.isArray(searchParams?.q) ? searchParams?.q[0] : searchParams?.q;

  const page = Math.max(1, parseInt(String(rawPage || "1"), 10) || 1);
  const pageSize = Math.min(100, Math.max(5, parseInt(String(rawSize || "20"), 10) || 20));
  const q = String(rawQ || "").trim().toLowerCase();

  return { page, pageSize, q };
}

export function filterRowsByQuery(rows: Record<string, unknown>[], q: string) {
  if (!q) return rows;
  return rows.filter((row) => {
    try {
      return JSON.stringify(row).toLowerCase().includes(q);
    } catch {
      return false;
    }
  });
}

export function paginateSlice<T>(items: T[], page: number, pageSize: number) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const pageSafe = Math.min(Math.max(1, page), totalPages);
  const start = (pageSafe - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  return { slice, total, totalPages, page: pageSafe };
}
