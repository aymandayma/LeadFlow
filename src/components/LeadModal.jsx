import React, { useState, useEffect, useRef } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { LEAD_STATUSES, validateLeadForm } from '../utils/leadUtils';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  status: 'New',
  followUpDate: '',
};

export default function LeadModal({
  isOpen,
  mode,
  initialLead,
  isSaving = false,
  serverError = null,
  onSave,
  onClose,
}) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (serverError?.details && typeof serverError.details === 'object') {
      setErrors((prev) => ({ ...prev, ...serverError.details }));
    }
  }, [serverError]);

  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && initialLead) {
        setValues({
          name: initialLead.name || '',
          email: initialLead.email || '',
          phone: initialLead.phone || '',
          status: initialLead.status || 'New',
          followUpDate: initialLead.followUpDate || '',
        });
      } else {
        setValues(EMPTY_FORM);
      }
      setErrors({});
      setTimeout(() => nameInputRef.current?.focus(), 40);
    }
  }, [isOpen, mode, initialLead]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    const nextValue = e.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field] || (errors.contact && (field === 'email' || field === 'phone'))) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
        contact: field === 'email' || field === 'phone' ? undefined : prev.contact,
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSaving) return;
    const validationErrors = validateLeadForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      status: values.status,
      followUpDate: values.followUpDate || '',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-md border border-crm-border bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-crm-border px-5 py-3.5">
          <div>
            <h2 id="lead-modal-title" className="text-[15px] font-semibold text-crm-text">
              {mode === 'edit' ? 'Edit Lead' : 'Add Lead'}
            </h2>
            <p className="text-xs text-crm-muted">
              Name and at least one contact method are required.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-crm-muted transition hover:bg-slate-100 hover:text-crm-text"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
          {(serverError?.message && !serverError?.details) && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{serverError.message}</span>
            </div>
          )}

          {errors.contact && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{errors.contact}</span>
            </div>
          )}

          <div>
            <label htmlFor="lead-name" className="mb-1 block text-xs font-medium text-crm-text">
              Customer Name <span className="text-red-600">*</span>
            </label>
            <input
              ref={nameInputRef}
              id="lead-name"
              type="text"
              value={values.name}
              onChange={handleChange('name')}
              placeholder="e.g. Jordan Lee"
              className={`crm-input ${errors.name ? 'border-red-300 bg-red-50/40' : ''}`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-email" className="mb-1 block text-xs font-medium text-crm-text">
                Email Address
              </label>
              <input
                id="lead-email"
                type="email"
                value={values.email}
                onChange={handleChange('email')}
                placeholder="name@company.com"
                className={`crm-input ${errors.email ? 'border-red-300 bg-red-50/40' : ''}`}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="lead-phone" className="mb-1 block text-xs font-medium text-crm-text">
                Phone Number
              </label>
              <input
                id="lead-phone"
                type="tel"
                value={values.phone}
                onChange={handleChange('phone')}
                placeholder="+1 (555) 123-4567"
                className="crm-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-status" className="mb-1 block text-xs font-medium text-crm-text">
                Status
              </label>
              <select
                id="lead-status"
                value={values.status}
                onChange={handleChange('status')}
                className="crm-input cursor-pointer"
              >
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="lead-followup"
                className="mb-1 block text-xs font-medium text-crm-text"
              >
                Follow-up Date
              </label>
              <input
                id="lead-followup"
                type="date"
                value={values.followUpDate}
                onChange={handleChange('followUpDate')}
                className="crm-input"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-crm-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="crm-btn-secondary disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="crm-btn-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? 'Saving...'
                : mode === 'edit'
                ? 'Save Changes'
                : 'Save Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
