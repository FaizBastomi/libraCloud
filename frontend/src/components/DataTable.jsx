export default function DataTable({
  title,
  columns,
  data = [],
  loading = false,
  loadingMessage = 'Memuat data...',
  error = '',
  emptyMessage = 'Belum ada data.',
  onRefresh,
  toolbar,
  getRowKey = (row) => row.id,
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xs">
      {(title || toolbar || onRefresh) && (
        <div className="flex flex-col gap-3 border-b border-stone-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            {title && <h3 className="text-base font-bold text-main">{title}</h3>}
            {!loading && !error && (
              <span className="rounded-full border border-stone-300 bg-secondary px-2.5 py-0.5 text-xs font-semibold text-main">
                {data.length} data
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {toolbar}
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-stone-300 bg-secondary px-3.5 py-2 text-xs font-semibold text-main hover:bg-stone-200/70 active:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main disabled:opacity-60"
              >
                <svg
                  className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                <span>Refresh</span>
              </button>
            )}
          </div>
        </div>
      )}

      {error ? (
        <div className="p-6 text-center" role="alert">
          <p className="text-sm font-medium text-rose-700">{error}</p>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 active:bg-rose-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              Coba Lagi
            </button>
          )}
        </div>
      ) : loading ? (
        <div className="p-8 text-center text-sm text-slate-600" role="status" aria-live="polite">
          {loadingMessage}
        </div>
      ) : data.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-600">{emptyMessage}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
            <thead className="bg-secondary text-xs font-semibold uppercase tracking-wide text-main">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`whitespace-nowrap px-4 py-3 sm:px-6 ${col.headerClassName || ''}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {data.map((row) => (
                <tr key={getRowKey(row)} className="hover:bg-secondary/70">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 text-slate-700 sm:px-6 ${col.cellClassName || ''}`}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
