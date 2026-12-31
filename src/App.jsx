import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, RefreshCw, Database, Loader2 } from 'lucide-react';
import TopNav from './components/TopNav';
import DashboardView from './components/DashboardView';
import AllLeadsView from './components/AllLeadsView';
import FollowUpsView from './components/FollowUpsView';
import SettingsView from './components/SettingsView';
import LeadModal from './components/LeadModal';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import { createSeedLeads, DEFAULT_PROFILE } from './data/seedLeads';
import { getFollowUpCategory } from './utils/dateUtils';
import {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  getDashboardStats,
} from './services/leadApi';

const LEGACY_LEADS_KEY = 'leadflow_leads_v1';
const MIGRATION_FLAG_KEY = 'leadflow_migrated_v1';
const PROFILE_STORAGE_KEY = 'leadflow_profile_v1';

const EMPTY_STATS = {
  total: 0,
  newCount: 0,
  contactedCount: 0,
  overdueCount: 0,
  dueTodayCount: 0,
  wonCount: 0,
  lostCount: 0,
};

function loadInitialProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      name: parsed?.name || DEFAULT_PROFILE.name,
      role: parsed?.role || DEFAULT_PROFILE.role,
      email: parsed?.email ?? DEFAULT_PROFILE.email,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function readLegacyLocalStorageLeads() {
  try {
    if (localStorage.getItem(MIGRATION_FLAG_KEY) === 'true') return [];
    const raw = localStorage.getItem(LEGACY_LEADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => item && item.name) : [];
  } catch {
    return [];
  }
}

function mapApiStats(apiStats) {
  return {
    total: apiStats?.totalLeads ?? 0,
    newCount: apiStats?.newLeads ?? 0,
    contactedCount: apiStats?.contactedLeads ?? 0,
    overdueCount: apiStats?.overdueFollowUps ?? 0,
    dueTodayCount: apiStats?.dueTodayFollowUps ?? 0,
    wonCount: apiStats?.wonLeads ?? 0,
    lostCount: apiStats?.lostLeads ?? 0,
  };
}

export default function App() {
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [profile, setProfile] = useState(loadInitialProfile);
  const [activeTab, setActiveTab] = useState('dashboard');

  // API request states
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState(null);

  // One-time safe migration from legacy LocalStorage
  const [legacyLeads, setLegacyLeads] = useState([]);
  const [isMigrating, setIsMigrating] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [followUpCategory, setFollowUpCategory] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalRecords: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // Modals
  const [leadModal, setLeadModal] = useState({
    isOpen: false,
    mode: 'add',
    lead: null,
  });
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    action: null,
  });

  // Feedback toast
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist profile preference locally (leads source of truth is SQLite)
  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore profile storage errors
    }
  }, [profile]);

  // Fetch leads and dashboard stats from the Express/SQLite API
  const refreshData = useCallback(async ({
    silent = false,
    page = currentPage,
    limit = pageSize,
    search = searchQuery,
    status = statusFilter,
    followUp = dateFilter,
  } = {}) => {
    if (!silent) setIsLoading(true);
    setApiError('');
    try {
      const [leadPage, fetchedStats] = await Promise.all([
        getLeads({
          page,
          limit,
          search,
          status,
          followUp,
        }),
        getDashboardStats(),
      ]);
      setLeads(leadPage.data);
      setPagination(leadPage.pagination);
      if (
        leadPage.pagination.currentPage !== currentPage &&
        leadPage.pagination.currentPage > 0
      ) {
        setCurrentPage(leadPage.pagination.currentPage);
      }
      setStats(mapApiStats(fetchedStats));

      if (leadPage.data.length === 0) {
        const legacy = readLegacyLocalStorageLeads();
        setLegacyLeads(legacy);
      } else {
        setLegacyLeads([]);
      }
    } catch (err) {
      setApiError(
        err?.message ||
          'Unable to load leads from the backend server. Please verify the API is running.'
      );
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, statusFilter, dateFilter]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // One-time migration from LocalStorage -> SQLite
  const handleMigrateLegacyLeads = async () => {
    if (legacyLeads.length === 0 || isMigrating) return;
    setIsMigrating(true);
    let importedCount = 0;

    try {
      for (const item of legacyLeads) {
        if (!item?.name || (!item.email && !item.phone)) continue;
        await createLead({
          name: item.name,
          email: item.email || '',
          phone: item.phone || '',
          status: item.status || 'New',
          followUpDate: item.followUpDate || '',
        });
        importedCount += 1;
      }
      localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
      setLegacyLeads([]);
      await refreshData({ silent: true });
      notify(`Migrated ${importedCount} lead${importedCount === 1 ? '' : 's'} to SQLite.`);
    } catch (err) {
      notify(err?.message || 'Migration failed. Your browser backup was kept intact.', 'error');
    } finally {
      setIsMigrating(false);
    }
  };

  const handleDismissMigration = () => {
    try {
      localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
    } catch {
      // Ignore storage error
    }
    setLegacyLeads([]);
  };

  const overdueLeads = leads
    .filter((l) => getFollowUpCategory(l) === 'overdue')
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

  // Global search from header
  const handleGlobalSearch = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
    if (value.trim() && activeTab !== 'leads') {
      setActiveTab('leads');
    }
  };

  // Modal helpers
  const openAddModal = () => {
    setModalError(null);
    setLeadModal({ isOpen: true, mode: 'add', lead: null });
  };
  const openEditModal = (lead) => {
    setModalError(null);
    setLeadModal({ isOpen: true, mode: 'edit', lead });
  };
  const closeLeadModal = () => {
    if (isSaving) return;
    setModalError(null);
    setLeadModal((prev) => ({ ...prev, isOpen: false }));
  };

  const handleSaveLead = async (formData) => {
    if (isSaving) return;
    setIsSaving(true);
    setModalError(null);

    try {
      if (leadModal.mode === 'edit' && leadModal.lead) {
        await updateLead(leadModal.lead.id, formData);
        notify(`Updated "${formData.name}".`);
      } else {
        await createLead(formData);
        notify(`Added "${formData.name}".`);
      }
      setLeadModal((prev) => ({ ...prev, isOpen: false }));
      setCurrentPage(1);
      await refreshData({ silent: true, page: 1 });
    } catch (err) {
      setModalError({
        message: err?.message || 'Could not save lead. Please try again.',
        details: err?.details || null,
      });
      notify(err?.message || 'Could not save lead.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    const target = leads.find((l) => l.id === leadId);
    if (!target || target.status === newStatus) return;

    try {
      await updateLead(leadId, { status: newStatus });
      notify(`Marked "${target.name}" as ${newStatus}.`);
      await refreshData({ silent: true });
    } catch (err) {
      notify(err?.message || 'Could not update lead status.', 'error');
    }
  };

  const requestDeleteLead = (lead) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Lead',
      message: `Are you sure you want to delete "${lead.name}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
      action: async () => {
        try {
          await deleteLead(lead.id);
          notify(`Deleted "${lead.name}".`);
          await refreshData({ silent: true });
        } catch (err) {
          notify(err?.message || 'Could not delete lead.', 'error');
        }
      },
    });
  };

  const requestBulkDelete = (ids, onDone) => {
    setConfirmState({
      isOpen: true,
      title: 'Delete Selected Leads',
      message: `Are you sure you want to delete ${ids.length} selected lead${
        ids.length === 1 ? '' : 's'
      }? This action cannot be undone.`,
      confirmLabel: 'Delete Selected',
      action: async () => {
        try {
          await Promise.all(ids.map((id) => deleteLead(id)));
          onDone?.();
          notify(`Deleted ${ids.length} lead${ids.length === 1 ? '' : 's'}.`);
          await refreshData({ silent: true });
        } catch (err) {
          notify(err?.message || 'Could not delete selected leads.', 'error');
        }
      },
    });
  };

  const handleConfirm = async () => {
    const action = confirmState.action;
    setConfirmState((prev) => ({ ...prev, isOpen: false, action: null }));
    await action?.();
  };

  const closeConfirm = () => {
    setConfirmState((prev) => ({ ...prev, isOpen: false, action: null }));
  };

  // Navigation helpers
  const handleNavigate = (tab, category) => {
    setActiveTab(tab);
    if (tab === 'followups' && category) {
      setFollowUpCategory(category);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterNavigate = (status) => {
    setStatusFilter(status);
    setSearchQuery('');
    setDateFilter('all');
    setCurrentPage(1);
    setActiveTab('leads');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Data actions
  const handleExportLeads = () => {
    const blob = new Blob([JSON.stringify(leads, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `leadflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify('Exported leads backup as JSON.');
  };

  const handleImportLeads = async (imported) => {
    try {
      let count = 0;
      for (const item of imported) {
        await createLead({
          name: item.name,
          email: item.email || '',
          phone: item.phone || '',
          status: item.status || 'New',
          followUpDate: item.followUpDate || '',
        });
        count += 1;
      }
      await refreshData({ silent: true });
      notify(`Imported ${count} lead${count === 1 ? '' : 's'} into SQLite.`);
    } catch (err) {
      notify(err?.message || 'Failed to import leads.', 'error');
    }
  };

  const requestResetDemoData = () => {
    setConfirmState({
      isOpen: true,
      title: 'Load Demo Data',
      message: 'This will replace all leads in SQLite with the sample dataset.',
      confirmLabel: 'Load Demo Data',
      action: async () => {
        try {
          await Promise.all(leads.map((l) => deleteLead(l.id)));
          const seeded = createSeedLeads();
          for (const item of seeded) {
            await createLead({
              name: item.name,
              email: item.email || '',
              phone: item.phone || '',
              status: item.status,
              followUpDate: item.followUpDate || '',
            });
          }
          await refreshData({ silent: true });
          notify('Loaded sample leads into SQLite.');
        } catch (err) {
          notify(err?.message || 'Failed to load demo data.', 'error');
        }
      },
    });
  };

  const requestClearAllLeads = () => {
    setConfirmState({
      isOpen: true,
      title: 'Clear All Leads',
      message: `This will permanently delete all ${leads.length} lead${
        leads.length === 1 ? '' : 's'
      } from the SQLite database.`,
      confirmLabel: 'Clear All',
      action: async () => {
        try {
          await Promise.all(leads.map((l) => deleteLead(l.id)));
          await refreshData({ silent: true });
          notify('Cleared all leads from SQLite.');
        } catch (err) {
          notify(err?.message || 'Failed to clear leads.', 'error');
        }
      },
    });
  };

  const handleSaveProfile = (nextProfile) => {
    setProfile(nextProfile);
    notify('Profile updated.');
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-crm-bg">
      <TopNav
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        searchQuery={searchQuery}
        onGlobalSearch={handleGlobalSearch}
        onAddLead={openAddModal}
        overdueLeads={overdueLeads}
        totalLeadsCount={leads.length}
        profile={profile}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6">
        {/* Backend Error Banner */}
        {apiError && (
          <div
            role="alert"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{apiError}</span>
            </div>
            <button
              type="button"
              onClick={() => refreshData()}
              className="inline-flex items-center gap-1.5 rounded border border-red-300 bg-white px-3 py-1 text-xs font-medium text-red-700 transition hover:bg-red-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Safe One-Time LocalStorage Migration Banner */}
        {!apiError && !isLoading && legacyLeads.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
            <div className="flex items-center gap-2.5">
              <Database className="h-4 w-4 shrink-0 text-blue-700" />
              <span>
                Found <strong>{legacyLeads.length}</strong> saved lead
                {legacyLeads.length === 1 ? '' : 's'} in browser storage. Migrate them to SQLite?
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isMigrating}
                onClick={handleMigrateLegacyLeads}
                className="crm-btn-primary py-1 text-xs disabled:opacity-60"
              >
                {isMigrating ? 'Migrating...' : 'Migrate to SQLite'}
              </button>
              <button
                type="button"
                disabled={isMigrating}
                onClick={handleDismissMigration}
                className="crm-btn-secondary py-1 text-xs"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="crm-panel flex flex-col items-center justify-center gap-2 py-16 text-crm-muted">
            <Loader2 className="h-6 w-6 animate-spin text-crm-accent" />
            <p className="text-sm">Loading leads from database...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                leads={leads}
                stats={stats}
                onAddLead={openAddModal}
                onEditLead={openEditModal}
                onDeleteLead={requestDeleteLead}
                onStatusChange={handleStatusChange}
                onNavigate={handleNavigate}
                onFilterNavigate={handleFilterNavigate}
              />
            )}

            {activeTab === 'leads' && (
              <AllLeadsView
                leads={leads}
                searchQuery={searchQuery}
                onSearchChange={(value) => {
                  setSearchQuery(value);
                  setCurrentPage(1);
                }}
                statusFilter={statusFilter}
                onStatusFilterChange={(value) => {
                  setStatusFilter(value);
                  setCurrentPage(1);
                }}
                onAddLead={openAddModal}
                onEditLead={openEditModal}
                onDeleteLead={requestDeleteLead}
                onBulkDelete={requestBulkDelete}
                onExportLeads={handleExportLeads}
                onStatusChange={handleStatusChange}
                pagination={pagination}
                onPageChange={(page) => setCurrentPage(page)}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setCurrentPage(1);
                }}
                onFollowUpFilterChange={(value) => {
                  setDateFilter(value);
                  setCurrentPage(1);
                }}
              />
            )}

            {activeTab === 'followups' && (
              <FollowUpsView
                leads={leads}
                selectedCategory={followUpCategory}
                onSelectCategory={setFollowUpCategory}
                onAddLead={openAddModal}
                onEditLead={openEditModal}
                onDeleteLead={requestDeleteLead}
                onStatusChange={handleStatusChange}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                profile={profile}
                leadsCount={leads.length}
                onSaveProfile={handleSaveProfile}
                onExportLeads={handleExportLeads}
                onImportLeads={handleImportLeads}
                onResetDemoData={requestResetDemoData}
                onClearAllLeads={requestClearAllLeads}
                onNotify={notify}
              />
            )}
          </>
        )}
      </main>

      <LeadModal
        isOpen={leadModal.isOpen}
        mode={leadModal.mode}
        initialLead={leadModal.lead}
        isSaving={isSaving}
        serverError={modalError}
        onSave={handleSaveLead}
        onClose={closeLeadModal}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={handleConfirm}
        onCancel={closeConfirm}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
