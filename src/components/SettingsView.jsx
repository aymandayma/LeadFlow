import React, { useState, useRef } from 'react';
import { Download, Upload, RotateCcw, Trash2, Check } from 'lucide-react';
import { LEAD_STATUSES } from '../utils/leadUtils';

export default function SettingsView({
  profile,
  leadsCount,
  onSaveProfile,
  onExportLeads,
  onImportLeads,
  onResetDemoData,
  onClearAllLeads,
  onNotify,
}) {
  const [name, setName] = useState(profile.name || '');
  const [role, setRole] = useState(profile.role || '');
  const [email, setEmail] = useState(profile.email || '');
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef(null);

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      onNotify('Display name cannot be empty.', 'error');
      return;
    }
    onSaveProfile({
      name: trimmedName,
      role: role.trim() || 'Team Member',
      email: email.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          onNotify('Invalid JSON file: expected a list of leads.', 'error');
          return;
        }
        const cleaned = parsed
          .filter((item) => item && typeof item.name === 'string' && item.name.trim())
          .map((item) => ({
            id: item.id || `imp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name: item.name.trim(),
            email: typeof item.email === 'string' ? item.email.trim() : '',
            phone: typeof item.phone === 'string' ? item.phone.trim() : '',
            status: LEAD_STATUSES.includes(item.status) ? item.status : 'New',
            followUpDate: typeof item.followUpDate === 'string' ? item.followUpDate : '',
            createdAt: item.createdAt || new Date().toISOString(),
          }))
          .filter((item) => item.email || item.phone);

        if (cleaned.length === 0) {
          onNotify('No valid leads found in the selected file.', 'error');
          return;
        }

        onImportLeads(cleaned);
      } catch {
        onNotify('Could not read JSON file. Please check its format.', 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-crm-text">Settings</h1>
        <p className="text-xs text-crm-muted">
          Manage your profile and local browser storage.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Profile Panel */}
        <section className="crm-panel p-5 lg:col-span-2">
          <h2 className="border-b border-crm-border pb-3 text-sm font-semibold text-crm-text">
            Account Profile
          </h2>
          <form onSubmit={handleProfileSubmit} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="mb-1 block text-xs font-medium text-crm-text">
                  Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="crm-input"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="profile-role" className="mb-1 block text-xs font-medium text-crm-text">
                  Role / Title
                </label>
                <input
                  id="profile-role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="crm-input"
                  placeholder="e.g. Sales Lead"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-email" className="mb-1 block text-xs font-medium text-crm-text">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="crm-input"
                placeholder="you@example.com"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-crm-border pt-4">
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-crm-accent">
                  <Check className="h-3.5 w-3.5" />
                  Saved
                </span>
              )}
              <button type="submit" className="crm-btn-primary">
                Save Profile
              </button>
            </div>
          </form>
        </section>

        {/* Storage Panel */}
        <section className="crm-panel flex flex-col justify-between p-5">
          <div>
            <h2 className="border-b border-crm-border pb-3 text-sm font-semibold text-crm-text">
              Storage Status
            </h2>
            <div className="mt-4 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between rounded border border-crm-border bg-slate-50 px-3 py-2">
                <span className="text-crm-muted">Backend</span>
                <span className="font-medium text-crm-text">Express + SQLite</span>
              </div>
              <div className="flex items-center justify-between rounded border border-crm-border bg-slate-50 px-3 py-2">
                <span className="text-crm-muted">Status</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-crm-accent">
                  <span className="h-2 w-2 rounded-full bg-crm-accent" />
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between rounded border border-crm-border bg-slate-50 px-3 py-2">
                <span className="text-crm-muted">Saved Leads</span>
                <span className="font-semibold text-crm-text">{leadsCount}</span>
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs text-crm-muted">
            Lead records are persisted in the SQLite database through the LeadFlow REST API.
          </p>
        </section>
      </div>

      {/* Data Management */}
      <section className="crm-panel p-5">
        <h2 className="text-sm font-semibold text-crm-text">Data Management</h2>
        <p className="mt-0.5 text-xs text-crm-muted">
          Export, import, reset sample records, or clear local data.
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" onClick={onExportLeads} className="crm-btn-secondary">
            <Download className="h-3.5 w-3.5 text-crm-muted" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="crm-btn-secondary"
          >
            <Upload className="h-3.5 w-3.5 text-crm-muted" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Import leads JSON file"
          />

          <button type="button" onClick={onResetDemoData} className="crm-btn-secondary">
            <RotateCcw className="h-3.5 w-3.5 text-crm-muted" />
            Reset Demo Data
          </button>

          <button
            type="button"
            onClick={onClearAllLeads}
            className="inline-flex items-center gap-1.5 rounded border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All Leads
          </button>
        </div>
      </section>
    </div>
  );
}
