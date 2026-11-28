interface PageResult<T> {
  data: T[] | null;
  error: { message: string } | null;
}

/**
 * Reads every row, page by page. Supabase returns at most 1000 rows per
 * request by default, so a single select would quietly cut a class export
 * short. Pages advance by however many rows actually came back, so a project
 * with a lower row limit still gets everything. `page` must use a stable order.
 */
export async function fetchAllRows<T>(
  page: (from: number, to: number) => PromiseLike<PageResult<T>>,
  pageSize = 1000,
): Promise<{ rows: T[]; error: string | null }> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + pageSize - 1);
    if (error) return { rows, error: error.message };
    if (!data || data.length === 0) return { rows, error: null };
    rows.push(...data);
  }
}
