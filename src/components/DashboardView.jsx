import React from 'react';
import { Plus, ArrowRight, AlertTriangle } from 'lucide-react';
import StatsCards from './StatsCards';
import LeadsTable from './LeadsTable';
import { formatTodayBanner, getFollowUpCategory } from '../utils/dateUtils';
import { LEAD_STATUSES, STATUS_STYLES } from '../utils/leadUtils';

export default function DashboardView({
  leads,
  stats,
  onAddLead,
  onEditLead,
  onDeleteLead,
  onStatusChange,
  onNavigate,
  onFilterNavigate,
}) {
  const overdueLeads = leads
    .filter((lead) => getFollowUpCategory(lead) === 'overdue')
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

  const dueTodayLeads = leads.filter((lead) => getFollowUpCategory(lead) === 'due_today');
  const attentionLeads = [...overdueLeads, ...dueTodayLeads].slice(0, 6);

  const recentLeads = [...leads]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 6);

  const statusBreakdown = LEAD_STATUSES.map((status) => {
    const count =
      status === 'New'
        ? stats.newCount
        : status === 'Contacted'
        ? stats.contactedCount
        : status === 'Won'
        ? stats.wonCount
        : stats.lostCount;
    const pct =
      stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
    return { status, count, pct };
  });

  const handleStatClick = (statId) => {
    if (statId === 'total') onFilterNavigate('All');
    if (statId === 'new') onFilterNavigate('New');
    if (statId === 'contacted') onFilterNavigate('Contacted');
    if (statId === 'overdue') onNavigate('followups', 'overdue');
  };

  return (
    <div className="space-y-4">
      {/* Full-width Hero Banner with Mountain Summit Background */}
      <section className="relative left-1/2 -mt-5 w-screen -translate-x-1/2 overflow-hidden">
        <div className="relative min-h-[220px] w-full sm:min-h-[250px] lg:min-h-[270px]">
          <img
            src="/images/hero-mountain.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover object-[72%_30%] sm:object-[68%_32%] lg:object-[65%_35%]"
          />

          {/* Soft white overlay behind headline for readability */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/65 to-white/15 sm:from-white/88 sm:via-white/55 sm:to-transparent"
          />

          {/* Bottom gradient fading cleanly into the page background (#EDF2F7) */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#EDF2F7] via-[#EDF2F7]/50 to-transparent"
          />

          {/* Existing Headline & Action Content */}
          <div className="relative z-10 mx-auto flex h-full min-h-[220px] max-w-[1440px] flex-col justify-between gap-4 px-4 pb-10 pt-7 sm:min-h-[250px] sm:flex-row sm:items-end sm:px-6 lg:min-h-[270px]">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-crm-text sm:text-3xl">
                Dashboard
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-600">
                {formatTodayBanner()}
              </p>
            </div>
            <button type="button" onClick={onAddLead} className="crm-btn-primary self-start sm:self-auto">
              <Plus className="h-4 w-4" />
              Add Lead
            </button>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <div className="relative z-10 -mt-8">
        <StatsCards stats={stats} onStatClick={handleStatClick} />
      </div>

      {/* Pipeline Status Overview */}
      <section className="crm-panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-crm-text">Status Breakdown</h2>
          <button
            type="button"
            onClick={() => onNavigate('leads')}
            className="inline-flex items-center gap-1 text-xs font-medium text-crm-accent hover:underline"
          >
            Open Leads
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded bg-slate-100">
          {stats.total > 0 &&
            statusBreakdown.map((item) =>
              item.count > 0 ? (
                <div
                  key={item.status}
                  style={{ width: `${(item.count / stats.total) * 100}%` }}
                  className={STATUS_STYLES[item.status].bar}
                  title={`${item.status}: ${item.count} (${item.pct}%)`}
                />
              ) : null
            )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {statusBreakdown.map((item) => (
            <button
              key={item.status}
              type="button"
              onClick={() => onFilterNavigate(item.status)}
              className="flex items-center justify-between rounded border border-crm-border bg-slate-50/70 px-3 py-2 text-left transition hover:border-slate-300 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-crm-text">
                <span className={`h-2 w-2 rounded-full ${STATUS_STYLES[item.status].dot}`} />
                {item.status}
              </span>
              <span className="text-xs font-semibold text-crm-text">
                {item.count}
                <span className="ml-1 font-normal text-crm-muted">({item.pct}%)</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Needs Attention Table */}
      <section className="crm-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-crm-border px-4 py-3">
          <div className="flex items-center gap-2">
            {overdueLeads.length > 0 && (
              <AlertTriangle className="h-4 w-4 text-red-600" />
            )}
            <h2 className="text-sm font-semibold text-crm-text">
              Follow-ups Needing Attention
            </h2>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-crm-muted">
              {attentionLeads.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('followups')}
            className="inline-flex items-center gap-1 text-xs font-medium text-crm-accent hover:underline"
          >
            View all follow-ups
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <LeadsTable
          leads={attentionLeads}
          showSelection={false}
          onEdit={onEditLead}
          onDelete={onDeleteLead}
          onStatusChange={onStatusChange}
          emptyMessage="No overdue or due-today follow-ups."
        />
      </section>

      {/* Recent Leads Table */}
      <section className="crm-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-crm-border px-4 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-crm-text">Recent Leads</h2>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-crm-muted">
              {recentLeads.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('leads')}
            className="inline-flex items-center gap-1 text-xs font-medium text-crm-accent hover:underline"
          >
            View all ({leads.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <LeadsTable
          leads={recentLeads}
          showSelection={false}
          onEdit={onEditLead}
          onDelete={onDeleteLead}
          onStatusChange={onStatusChange}
          emptyMessage="No leads yet. Click Add Lead to create your first entry."
        />
      </section>
    </div>
  );
}
