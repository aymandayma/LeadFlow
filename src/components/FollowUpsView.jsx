import React from 'react';
import { Plus } from 'lucide-react';
import LeadsTable from './LeadsTable';
import { getFollowUpCategory } from '../utils/dateUtils';

const CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'due_today', label: 'Due Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
];

export default function FollowUpsView({
  leads,
  selectedCategory,
  onSelectCategory,
  onAddLead,
  onEditLead,
  onDeleteLead,
  onStatusChange,
}) {
  const sortByDate = (list) =>
    [...list].sort((a, b) =>
      (a.followUpDate || '9999-12-31').localeCompare(b.followUpDate || '9999-12-31')
    );

  const categorized = {
    overdue: sortByDate(leads.filter((l) => getFollowUpCategory(l) === 'overdue')),
    due_today: sortByDate(leads.filter((l) => getFollowUpCategory(l) === 'due_today')),
    upcoming: sortByDate(leads.filter((l) => getFollowUpCategory(l) === 'upcoming')),
    completed: sortByDate(leads.filter((l) => getFollowUpCategory(l) === 'completed')),
  };

  const getTabCount = (id) => {
    if (id === 'all') {
      return (
        categorized.overdue.length +
        categorized.due_today.length +
        categorized.upcoming.length +
        categorized.completed.length
      );
    }
    return categorized[id].length;
  };

  const visibleLeads =
    selectedCategory === 'all'
      ? [
          ...categorized.overdue,
          ...categorized.due_today,
          ...categorized.upcoming,
          ...categorized.completed,
        ]
      : categorized[selectedCategory] || [];

  return (
    <div className="crm-panel overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-crm-border px-5 py-4">
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-lg font-semibold text-crm-text">Follow-ups</h1>
          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-crm-muted">
            {categorized.overdue.length} overdue
          </span>
        </div>
        <button type="button" onClick={onAddLead} className="crm-btn-primary">
          <Plus className="h-4 w-4" />
          Add Lead
        </button>
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Follow-up categories"
        className="flex items-center gap-1 overflow-x-auto border-b border-crm-border bg-white px-5"
      >
        {CATEGORY_TABS.map((tab) => {
          const isActive = selectedCategory === tab.id;
          const count = getTabCount(tab.id);
          const isOverdueTab = tab.id === 'overdue' && count > 0;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(tab.id)}
              className={`relative flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-[13px] font-medium transition ${
                isActive ? 'text-crm-accent' : 'text-crm-muted hover:text-crm-text'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  isOverdueTab
                    ? 'bg-red-50 text-red-700'
                    : isActive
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

      {/* Follow-ups Table */}
      <LeadsTable
        leads={visibleLeads}
        showSelection={false}
        onEdit={onEditLead}
        onDelete={onDeleteLead}
        onStatusChange={onStatusChange}
        emptyMessage="No follow-ups in this category."
      />

      <div className="border-t border-crm-border bg-white px-5 py-2.5 text-xs text-crm-muted">
        Showing {visibleLeads.length} follow-up{visibleLeads.length === 1 ? '' : 's'}
      </div>
    </div>
  );
}
