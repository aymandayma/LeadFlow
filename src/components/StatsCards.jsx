import React from 'react';
import { Users, UserPlus, PhoneCall, AlertCircle } from 'lucide-react';

export default function StatsCards({ stats, onStatClick }) {
  const cards = [
    {
      id: 'total',
      label: 'Total Leads',
      value: stats.total,
      icon: Users,
      iconClass: 'text-slate-600 bg-slate-100',
      valueClass: 'text-crm-text',
    },
    {
      id: 'new',
      label: 'New Leads',
      value: stats.newCount,
      icon: UserPlus,
      iconClass: 'text-blue-700 bg-blue-50',
      valueClass: 'text-crm-text',
    },
    {
      id: 'contacted',
      label: 'Contacted Leads',
      value: stats.contactedCount,
      icon: PhoneCall,
      iconClass: 'text-teal-700 bg-teal-50',
      valueClass: 'text-crm-text',
    },
    {
      id: 'overdue',
      label: 'Overdue Follow-ups',
      value: stats.overdueCount,
      icon: AlertCircle,
      iconClass:
        stats.overdueCount > 0
          ? 'text-red-700 bg-red-50'
          : 'text-crm-accent bg-crm-accent-soft',
      valueClass: stats.overdueCount > 0 ? 'text-red-700' : 'text-crm-text',
    },
  ];

  return (
    <section
      aria-label="Lead statistics"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onStatClick?.(card.id)}
            className="crm-panel flex items-center justify-between px-4 py-3.5 text-left transition hover:border-slate-300"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-crm-muted">
                {card.label}
              </p>
              <p className={`mt-1 text-2xl font-bold leading-none ${card.valueClass}`}>
                {card.value}
              </p>
            </div>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded ${card.iconClass}`}
            >
              <Icon className="h-4.5 w-4.5" />
            </span>
          </button>
        );
      })}
    </section>
  );
}
