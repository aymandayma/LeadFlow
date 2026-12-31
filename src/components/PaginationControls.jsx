import React from 'react';

function getVisiblePages(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  let start = Math.max(1, currentPage - 2);
  let end = Math.min(totalPages, start + 4);
  start = Math.max(1, end - 4);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export default function PaginationControls({
  pagination,
  onPageChange,
  onPageSizeChange,
}) {
  const currentPage = pagination?.currentPage || 1;
  const pageSize = pagination?.pageSize || 10;
  const totalRecords = pagination?.totalRecords || 0;
  const totalPages = pagination?.totalPages || 0;
  const start = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = totalRecords === 0
    ? 0
    : Math.min(currentPage * pageSize, totalRecords);
  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <div className="flex flex-col gap-3 border-t border-crm-border bg-white px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3 text-xs text-crm-muted">
        <span>
          Showing {start}-{end} of {totalRecords} leads
        </span>
        <label className="inline-flex items-center gap-2">
          <span>Records per page:</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded border border-crm-border bg-white px-2 py-1 text-xs text-crm-text"
          >
            {[5, 10, 25, 50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <nav aria-label="Leads pagination" className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!pagination?.hasPreviousPage}
          className="rounded border border-crm-border px-2.5 py-1 text-xs font-medium text-crm-text disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            aria-current={page === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(page)}
            className={`min-w-8 rounded border px-2 py-1 text-xs font-medium ${
              page === currentPage
                ? 'border-crm-accent bg-crm-accent text-white'
                : 'border-crm-border text-crm-text hover:bg-slate-50'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!pagination?.hasNextPage}
          className="rounded border border-crm-border px-2.5 py-1 text-xs font-medium text-crm-text disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </nav>
    </div>
  );
}