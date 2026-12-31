import React, { useState, useEffect } from 'react';
import { Search, Plus, Download, Trash2, X, Calendar } from 'lucide-react';
import LeadsTable from './LeadsTable';
import PaginationControls from './PaginationControls';
import { LEAD_STATUSES } from '../utils/leadUtils';

const STATUS_TABS = ['All', ...LEAD_STATUSES];

const DATE_FILTERS = [
  { id: 'all', label: 'All Dates' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'due_today', label: 'Due Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'unscheduled', label: 'No Date' },
];

export default function AllLeadsView({
  leads,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onAddLead,
  onEditLead,
  onDeleteLead,
  onBulkDelete,
  onExportLeads,
  onStatusChange,
  pagination,
  onPageChange,
  onPageSizeChange,
  onFollowUpFilterChange,
}) {
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState([]);

  const normalizedQuery = searchQuery.trim();

  // Remove stale selected IDs if leads were deleted/filtered out
  useEffect(() => {
    setSelectedIds((prev) =>
      prev.filter((id) => leads.some((lead) => lead.id === id))
    );
  }, [leads]);

  const getStatusCount = (status) => {
    if (status === 'All') return pagination?.totalRecords ?? leads.length;
    return leads.filter((l) => l.status === status).length;
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    const visibleIds = leads.map((l) => l.id);
    const allVisibleSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleBulkDeleteClick = () => {
    if (selectedIds.length === 0) return;
    onBulkDelete(selectedIds, () => setSelectedIds([]));
  };

  const hasActiveFilters =
    normalizedQuery.length > 0 || statusFilter !== 'All' || dateFilter !== 'all';

  const clearFilters = () => {
    onSearchChange('');
    onStatusFilterChange('All');
    setDateFilter('all');
    onFollowUpFilterChange('all');
  };

  return (
    <div className="crm-panel overflow-hidden">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-crm-border px-5 py-4">
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-lg font-semibold text-crm-text">Leads</h1>
          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-crm-muted">
            {leads.length} total
          </span>
        </div>

        <button type="button" onClick={onAddLead} className="crm-btn-primary">
          <Plus className="h-4 w-4" />
          Add Lead
        </button>
      </div>

      {/* Horizontal Status Tabs with Count Badges */}
      <div
        role="tablist"
        aria-label="Lead status tabs"
        className="flex items-center gap-1 overflow-x-auto border-b border-crm-border bg-white px-5"
      >
        {STATUS_TABS.map((status) => {
          const isActive = statusFilter === status;
          const count = getStatusCount(status);
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onStatusFilterChange(status)}
              className={`relative flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-[13px] font-medium transition ${
                isActive ? 'text-crm-accent' : 'text-crm-muted hover:text-crm-text'
              }`}
            >
              <span>{status}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  isActive
                    ? 'bg-crm-accent-soft text-crm-accent'
                    : 'bg-slate-100 text-crm-muted'
                }`}
              >
                {count}
              </span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-crm-accent" />
              )}
            </button>
          );
        })}
      </div>

      {/* Search, Date Filter & Table Action Toolbar */}
      <div className="flex flex-col gap-3 border-b border-crm-border bg-slate-50/50 px-5 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-crm-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
              }}
              placeholder="Filter by customer name..."
              aria-label="Filter by customer name"
              className="crm-input pl-8 pr-7"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-crm-muted hover:text-crm-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Date Filter */}
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-crm-muted" />
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                onFollowUpFilterChange(e.target.value);
              }}
              aria-label="Filter by follow-up date"
              className="crm-input cursor-pointer pl-8 pr-7 sm:w-40"
            >
              {DATE_FILTERS.map((df) => (
                <option key={df.id} value={df.id}>
                  {df.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-crm-accent hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Table Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 && (
            <>
              <span className="text-xs font-medium text-crm-muted">
                {selectedIds.length} selected
              </span>
              <button
                type="button"
                onClick={handleBulkDeleteClick}
                className="inline-flex items-center gap-1.5 rounded border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Selected
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onExportLeads}
            className="crm-btn-secondary py-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5 text-crm-muted" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Structured Enterprise Data Table */}
      <LeadsTable
        leads={leads}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        onEdit={onEditLead}
        onDelete={onDeleteLead}
        onStatusChange={onStatusChange}
        emptyMessage={
          hasActiveFilters
            ? 'No leads match the current search or filter criteria.'
            : 'No leads yet. Click Add Lead to create your first lead.'
        }
      />

      <PaginationControls
        pagination={pagination}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
