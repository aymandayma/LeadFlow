import React, { useState, useRef, useEffect } from 'react';
import {
  Mountain,
  Search,
  Bell,
  ChevronDown,
  Settings,
  Plus,
  X,
  AlertTriangle,
  Users,
} from 'lucide-react';
import { getInitials } from '../utils/leadUtils';
import { formatDisplayDate } from '../utils/dateUtils';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'leads', label: 'Leads' },
  { id: 'followups', label: 'Follow-ups' },
  { id: 'settings', label: 'Settings' },
];

export default function TopNav({
  activeTab,
  onSelectTab,
  searchQuery,
  onGlobalSearch,
  onAddLead,
  overdueLeads,
  totalLeadsCount,
  profile,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const summaryRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const activeMobileLinkRef = useRef(null);

  // Close popovers on outside click
  useEffect(() => {
    function handleOutsideClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (summaryRef.current && !summaryRef.current.contains(e.target)) {
        setSummaryOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Cmd/Ctrl + K focuses the search input
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth >= 1024 && desktopSearchRef.current) {
          desktopSearchRef.current.focus();
        } else {
          setMobileSearchOpen(true);
          setTimeout(() => mobileSearchRef.current?.focus(), 40);
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Keep active link scrolled into view on tablet/mobile horizontal nav row
  useEffect(() => {
    activeMobileLinkRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [activeTab]);

  const handleNavClick = (tabId) => {
    onSelectTab(tabId);
    setSummaryOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-[1540px] px-4 sm:px-6 lg:px-8">
        {/* Main Row (~80px on desktop) */}
        <div className="flex h-16 items-center justify-between gap-3 lg:h-20 lg:gap-6">
          {/* Left: Mountain Icon + LeadFlow */}
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex h-10 shrink-0 items-center gap-2.5 rounded-full pr-2 text-left transition duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
            aria-label="LeadFlow home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-[#15803D]">
              <Mountain className="h-5 w-5" strokeWidth={2.2} />
            </span>
            <span className="text-xl font-bold tracking-tight text-[#15803D]">
              LeadFlow
            </span>
          </button>

          {/* Center: Desktop Pill Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1.5 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 ${
                    isActive
                      ? 'bg-[#15803D] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-green-50 hover:text-[#15803D]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'followups' && overdueLeads.length > 0 && (
                    <span
                      className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {overdueLeads.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Search, Summary Pill, Notifications, Profile */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Desktop Search Field with ⌘K hint */}
            <div className="relative hidden w-64 items-center lg:flex xl:w-72">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              <input
                ref={desktopSearchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onGlobalSearch(e.target.value)}
                placeholder="Search leads by name…"
                aria-label="Search leads"
                className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-14 text-sm text-slate-800 placeholder:text-slate-400 transition-all duration-200 hover:border-slate-300 focus:border-[#15803D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]/20"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onGlobalSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 transition duration-200 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500">
                  ⌘K
                </kbd>
              )}
            </div>

            {/* Mobile / Tablet Search Icon Button */}
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setTimeout(() => mobileSearchRef.current?.focus(), 40);
              }}
              aria-label="Toggle search"
              aria-expanded={mobileSearchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:bg-green-50 hover:text-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 lg:hidden"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Quick Summary Pill (Hidden on small screens) */}
            <div className="relative hidden md:block" ref={summaryRef}>
              <button
                type="button"
                onClick={() => {
                  setSummaryOpen((prev) => !prev);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                aria-expanded={summaryOpen}
                aria-haspopup="menu"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-700 transition-all duration-200 hover:border-green-200 hover:bg-green-50 hover:text-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                <Users className="h-4 w-4 text-[#15803D]" />
                <span className="whitespace-nowrap">
                  {totalLeadsCount} {totalLeadsCount === 1 ? 'Lead' : 'Leads'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {summaryOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSummaryOpen(false);
                      onAddLead();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition duration-200 hover:bg-green-50 hover:text-[#15803D]"
                  >
                    <Plus className="h-4 w-4 text-[#15803D]" />
                    Add New Lead
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNavClick('leads')}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition duration-200 hover:bg-slate-50"
                  >
                    <span>All Leads</span>
                    <span className="text-xs font-semibold text-slate-500">
                      {totalLeadsCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNavClick('followups')}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition duration-200 hover:bg-slate-50"
                  >
                    <span>Overdue</span>
                    <span className="text-xs font-semibold text-orange-600">
                      {overdueLeads.length}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Circular Notification Button with Orange Dot */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                  setSummaryOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:bg-green-50 hover:text-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                <Bell className="h-4 w-4" />
                {overdueLeads.length > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-orange-500 ring-2 ring-white"
                  />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-lg">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Overdue Follow-ups
                    </span>
                    <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-700">
                      {overdueLeads.length}
                    </span>
                  </div>
                  {overdueLeads.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-500">
                      All follow-ups are up to date.
                    </div>
                  ) : (
                    <ul className="max-h-60 divide-y divide-slate-100 overflow-y-auto">
                      {overdueLeads.slice(0, 5).map((lead) => (
                        <li key={lead.id} className="px-4 py-2.5 transition hover:bg-slate-50">
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-500" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-800">
                                {lead.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                Due {formatDisplayDate(lead.followUpDate)} &middot; {lead.status}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="border-t border-slate-100 p-2">
                    <button
                      type="button"
                      onClick={() => handleNavClick('followups')}
                      className="w-full rounded-xl py-2 text-center text-xs font-semibold text-[#15803D] transition duration-200 hover:bg-green-50"
                    >
                      View all follow-ups
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Circular Profile Button */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                  setSummaryOpen(false);
                }}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-[#15803D] text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                {getInitials(profile.name)}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-lg"
                >
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {profile.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{profile.role}</p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        onAddLead();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition duration-200 hover:bg-green-50 hover:text-[#15803D]"
                    >
                      <Plus className="h-4 w-4 text-[#15803D]" />
                      Add Lead
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleNavClick('settings')}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition duration-200 hover:bg-slate-50"
                    >
                      <Settings className="h-4 w-4 text-slate-500" />
                      Settings
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Expandable Search Input on Tablet / Mobile */}
        {mobileSearchOpen && (
          <div className="pb-3 lg:hidden">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              <input
                ref={mobileSearchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onGlobalSearch(e.target.value)}
                placeholder="Search leads by name…"
                aria-label="Search leads"
                className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-800 placeholder:text-slate-400 transition-all duration-200 focus:border-[#15803D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]/20"
              />
              <button
                type="button"
                onClick={() => {
                  onGlobalSearch('');
                  setMobileSearchOpen(false);
                }}
                aria-label="Close search"
                className="absolute right-2.5 flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Second Row on Tablet / Mobile: Horizontally Scrollable Pills (Scrollbar Hidden) */}
        <nav
          aria-label="Mobile navigation"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-slate-100 py-2.5 lg:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                ref={isActive ? activeMobileLinkRef : null}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 ${
                  isActive
                    ? 'bg-[#15803D] text-white shadow-sm'
                    : 'text-slate-700 hover:bg-green-50 hover:text-[#15803D]'
                }`}
              >
                <span className="whitespace-nowrap">{item.label}</span>
                {item.id === 'followups' && overdueLeads.length > 0 && (
                  <span
                    className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-orange-100 text-orange-700'
                    }`}
                  >
                    {overdueLeads.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
