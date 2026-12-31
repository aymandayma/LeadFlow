import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex max-w-sm justify-end">
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto flex items-center gap-2.5 rounded border px-3.5 py-2.5 text-[13px] font-medium shadow-md ${
          isError
            ? 'border-red-200 bg-red-50 text-red-800'
            : 'border-crm-border bg-white text-crm-text'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-crm-accent" />
        )}
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-1 rounded p-0.5 text-crm-muted hover:bg-slate-100 hover:text-crm-text"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
