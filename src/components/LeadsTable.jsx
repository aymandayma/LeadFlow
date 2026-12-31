import React from 'react';
import { Pencil, Trash2, AlertTriangle, Clock } from 'lucide-react';
import {
  formatDisplayDate,
  getFollowUpCategory,
  getRelativeDateLabel,
} from '../utils/dateUtils';
import {
  LEAD_STATUSES,
  STATUS_STYLES,
  getAvatarColor,
  getInitials,
} from '../utils/leadUtils';

function formatDateAdded(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function LeadsTable({
  leads,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onDelete,
  onStatusChange,
  emptyMessage = 'No leads found.',
  showSelection = true,
}) {
  const allSelected =
    leads.length > 0 && leads.every((lead) => selectedIds.includes(lead.id));
  const someSelected =
    !allSelected && leads.some((lead) => selectedIds.includes(lead.id));

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[780px] border-collapse text-left">
        <thead>
          <tr className="border-b border-crm-border bg-slate-50/80">
            {showSelection && (
              <th className="w-10 px-3.5 py-2.5">
                <input
                  type="checkbox"
                  aria-label="Select all leads"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={onToggleSelectAll}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-crm-accent accent-crm-accent"
                />
              </th>
            )}
            <th className="crm-table-th">Date Added</th>
            <th className="crm-table-th">Customer Name</th>
            <th className="crm-table-th">Email / Phone</th>
            <th className="crm-table-th">Status</th>
            <th className="crm-table-th">Follow-up Date</th>
            <th className="crm-table-th text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-crm-border-light bg-white">
          {leads.length === 0 ? (
            <tr>
              <td
                colSpan={showSelection ? 7 : 6}
                className="px-4 py-10 text-center text-sm text-crm-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            leads.map((lead) => {
              const isSelected = selectedIds.includes(lead.id);
              const category = getFollowUpCategory(lead);
              const isOverdue = category === 'overdue';
              const isDueToday = category === 'due_today';
              const statusStyle = STATUS_STYLES[lead.status] || STATUS_STYLES.New;
              const relLabel = lead.followUpDate
                ? getRelativeDateLabel(lead.followUpDate)
                : '';

              return (
                <tr
                  key={lead.id}
                  className={`transition-colors ${
                    isSelected
                      ? 'bg-emerald-50/40'
                      : isOverdue
                      ? 'bg-red-50/25 hover:bg-red-50/45'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  {showSelection && (
                    <td className="w-10 px-3.5 py-2.5">
                      <input
                        type="checkbox"
                        aria-label={`Select ${lead.name}`}
                        checked={isSelected}
                        onChange={() => onToggleSelect(lead.id)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-crm-accent accent-crm-accent"
                      />
                    </td>
                  )}

                  {/* Date Added */}
                  <td className="crm-table-td text-crm-muted">
                    {formatDateAdded(lead.createdAt)}
                  </td>

                  {/* Customer Name with Small Circular Avatar */}
                  <td className="crm-table-td">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${getAvatarColor(
                          lead.name
                        )}`}
                      >
                        {getInitials(lead.name)}
                      </span>
                      <span className="max-w-[200px] truncate font-medium text-crm-text">
                        {lead.name}
                      </span>
                    </div>
                  </td>

                  {/* Email / Phone */}
                  <td className="crm-table-td">
                    <div className="flex flex-col leading-tight">
                      <span className="max-w-[220px] truncate text-[13px] text-crm-text">
                        {lead.email || <span className="text-crm-muted">—</span>}
                      </span>
                      <span className="mt-0.5 text-[11px] text-crm-muted">
                        {lead.phone || 'No phone'}
                      </span>
                    </div>
                  </td>

                  {/* Status Badge + Inline Select */}
                  <td className="crm-table-td">
                    <div className="inline-flex items-center gap-1.5">
                      <label htmlFor={`table-status-${lead.id}`} className="sr-only">
                        Status for {lead.name}
                      </label>
                      <select
                        id={`table-status-${lead.id}`}
                        value={lead.status}
                        onChange={(e) => onStatusChange(lead.id, e.target.value)}
                        className={`cursor-pointer rounded border px-2 py-0.5 text-[12px] font-medium transition focus:outline-none ${statusStyle.badge}`}
                      >
                        {LEAD_STATUSES.map((status) => (
                          <option
                            key={status}
                            value={status}
                            className="bg-white text-crm-text"
                          >
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  {/* Follow-up Date */}
                  <td className="crm-table-td">
                    {lead.followUpDate ? (
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            isOverdue
                              ? 'font-medium text-red-700'
                              : isDueToday
                              ? 'font-medium text-orange-700'
                              : 'text-crm-text'
                          }
                        >
                          {formatDisplayDate(lead.followUpDate)}
                        </span>
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-700">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            Overdue
                          </span>
                        )}
                        {isDueToday && (
                          <span className="inline-flex items-center gap-1 rounded border border-orange-200 bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-orange-700">
                            <Clock className="h-2.5 w-2.5" />
                            Today
                          </span>
                        )}
                        {category === 'upcoming' && relLabel && (
                          <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                            {relLabel}
                          </span>
                        )}
                        {category === 'completed' && (
                          <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-crm-muted">
                            Closed
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-crm-muted">No date</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="crm-table-td text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(lead)}
                        aria-label={`Edit ${lead.name}`}
                        title="Edit lead"
                        className="rounded p-1.5 text-crm-muted transition hover:bg-slate-100 hover:text-crm-text"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(lead)}
                        aria-label={`Delete ${lead.name}`}
                        title="Delete lead"
                        className="rounded p-1.5 text-crm-muted transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
