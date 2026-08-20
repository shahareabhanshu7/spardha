import React, { useState, useMemo, useCallback } from 'react';
import {
  ShieldCheck,
  Building2,
  CheckCircle,
  XCircle,
  Users,
  Trophy,
  BarChart3,
  AlertCircle,
  Search,
  Filter,
  Ban,
  Check,
  Eye,
  Calendar,
  MapPin,
  TrendingUp,
  Mail,
  Phone,
  Clock,
  UserCheck,
  ShieldAlert,
  ArrowUpDown,
  X,
  Tag,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useAuth, isAuthorizedAdminEmail } from '../../context/AuthContext';
import { useSports } from '../../context/SportsContext';
import { User, Event, UserRole } from '../../types';
import { EventDetailModal } from '../common/EventDetailModal';
import { FullPosterModal } from '../common/PosterModals';
import { UserAvatar } from '../common/UserAvatar';
import { useDebounce } from '../../hooks/useDebounce';

export const AdminPortal: React.FC = React.memo(() => {
  const { users, updateUserVerification, toggleUserBlocked, updateUserRole, deleteUser } = useAuth();
  const { events, registrations, approveEvent, rejectEvent, analytics } = useSports();

  const [activeAdminTab, setActiveAdminTab] = useState<'approvals' | 'organizers' | 'users' | 'analytics'>('approvals');
  const [rejectingEvent, setRejectingEvent] = useState<Event | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [previewEvent, setPreviewEvent] = useState<Event | null>(null);
  const [adminPosterEvent, setAdminPosterEvent] = useState<Event | null>(null);

  // Inspector User Modal
  const [inspectUser, setInspectUser] = useState<User | null>(null);

  // Delete User Confirmation State
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);

  // User Search & Filters (debounced)
  const [userSearch, setUserSearch] = useState('');
  const debouncedUserSearch = useDebounce(userSearch, 250);
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [userSort, setUserSort] = useState<'newest' | 'oldest' | 'name'>('newest');

  // Organizer Search & Filters (debounced)
  const [organizerSearch, setOrganizerSearch] = useState('');
  const debouncedOrganizerSearch = useDebounce(organizerSearch, 250);
  const [organizerStatusFilter, setOrganizerStatusFilter] = useState<string>('All');

  // Pending items memoization
  const pendingEvents = useMemo(() => events.filter((e) => e.status === 'pending'), [events]);
  const unverifiedOrganizers = useMemo(() => users.filter((u) => u.role === 'organizer' && !u.isVerified), [users]);
  const verifiedOrganizers = useMemo(() => users.filter((u) => u.role === 'organizer' && u.isVerified), [users]);
  const totalAthletes = useMemo(() => users.filter((u) => u.role === 'athlete').length, [users]);
  const totalOrganizers = useMemo(() => users.filter((u) => u.role === 'organizer').length, [users]);
  const totalAdmins = useMemo(() => users.filter((u) => u.role === 'admin').length, [users]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingEvent) return;
    rejectEvent(rejectingEvent.id, rejectionReason || 'Does not comply with national safety or scheduling regulations.');
    setRejectingEvent(null);
    setRejectionReason('');
  };

  // Filtered Organizers for Tab 2 (Memoized & Debounced)
  const filteredOrganizers = useMemo(() => {
    const q = debouncedOrganizerSearch.toLowerCase().trim();
    return users
      .filter((u) => u.role === 'organizer')
      .filter((org) => {
        const matchesSearch =
          !q ||
          org.name.toLowerCase().includes(q) ||
          (org.organizationName && org.organizationName.toLowerCase().includes(q)) ||
          (org.email && org.email.toLowerCase().includes(q)) ||
          (org.phone && org.phone.toLowerCase().includes(q)) ||
          (org.city && org.city.toLowerCase().includes(q)) ||
          (org.state && org.state.toLowerCase().includes(q));

        if (organizerStatusFilter === 'pending' && org.isVerified) return false;
        if (organizerStatusFilter === 'verified' && !org.isVerified) return false;
        return matchesSearch;
      })
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [users, debouncedOrganizerSearch, organizerStatusFilter]);

  // Filtered Users for Tab 3 (Memoized & Debounced)
  const filteredUsers = useMemo(() => {
    const q = debouncedUserSearch.toLowerCase().trim();
    return users
      .filter((u) => {
        const matchesSearch =
          !q ||
          u.name.toLowerCase().includes(q) ||
          (u.email && u.email.toLowerCase().includes(q)) ||
          (u.phone && u.phone.toLowerCase().includes(q)) ||
          (u.city && u.city.toLowerCase().includes(q)) ||
          (u.state && u.state.toLowerCase().includes(q)) ||
          (u.organizationName && u.organizationName.toLowerCase().includes(q));

        if (roleFilter !== 'All' && u.role !== roleFilter) return false;

        if (statusFilter === 'active' && u.isBlocked) return false;
        if (statusFilter === 'blocked' && !u.isBlocked) return false;
        if (statusFilter === 'pending_verification' && (u.role !== 'organizer' || u.isVerified)) return false;

        return matchesSearch;
      })
      .sort((a, b) => {
        if (userSort === 'name') return a.name.localeCompare(b.name);
        if (userSort === 'oldest') return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      });
  }, [users, debouncedUserSearch, roleFilter, statusFilter, userSort]);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Admin Hero Header */}
      <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-blue-900/40">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 -top-10 w-64 h-64 bg-blue-600/15 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 space-y-3 max-w-4xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-500/10 text-cyan-300 border border-cyan-400/30 rounded-full text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Admin Portal & Master Registry
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white">
            Spardha System Control Center
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed">
            Real-time management for new athlete and organizer registrations, tournament organizer credentials verification, event approvals, and security access controls across India.
          </p>

          {/* Quick Metrics Bar */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
              <span className="text-slate-300 block text-[10px]">Pending Approvals</span>
              <span className="text-lg font-black text-amber-300">{pendingEvents.length} Events</span>
            </div>

            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
              <span className="text-slate-300 block text-[10px]">Unverified Organizers</span>
              <span className="text-lg font-black text-amber-300">{unverifiedOrganizers.length} Accounts</span>
            </div>

            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
              <span className="text-slate-300 block text-[10px]">Total Athletes</span>
              <span className="text-lg font-black text-cyan-300">{totalAthletes} Athletes</span>
            </div>

            <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
              <span className="text-slate-300 block text-[10px]">Registered Users</span>
              <span className="text-lg font-black text-blue-300">{users.length} Users</span>
            </div>
          </div>

        </div>
      </div>

      {/* Admin Sub-Tabs */}
      <div className="flex border border-blue-900/40 bg-slate-900 rounded-2xl p-1.5 shadow-xl flex-wrap gap-1">
        <button
          onClick={() => setActiveAdminTab('approvals')}
          className={`flex-1 min-w-36 py-2.5 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeAdminTab === 'approvals'
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30 ring-1 ring-cyan-400/50'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-amber-400" /> Event Approvals ({pendingEvents.length})
        </button>

        <button
          onClick={() => setActiveAdminTab('organizers')}
          className={`flex-1 min-w-36 py-2.5 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeAdminTab === 'organizers'
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30 ring-1 ring-cyan-400/50'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4 text-cyan-400" /> Verify Organizers ({unverifiedOrganizers.length} Pending / {totalOrganizers} Total)
        </button>

        <button
          onClick={() => setActiveAdminTab('users')}
          className={`flex-1 min-w-36 py-2.5 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeAdminTab === 'users'
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30 ring-1 ring-cyan-400/50'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4 text-cyan-300" /> Manage Users & Roles ({users.length})
        </button>

        <button
          onClick={() => setActiveAdminTab('analytics')}
          className={`flex-1 min-w-36 py-2.5 px-4 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeAdminTab === 'analytics'
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30 ring-1 ring-cyan-400/50'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-cyan-300" /> System Analytics
        </button>
      </div>

      {/* TAB 1: APPROVE OR REJECT EVENTS */}
      {activeAdminTab === 'approvals' && (
        <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Submitted Events Awaiting Admin Approval ({pendingEvents.length})
              </h3>
              <p className="text-xs text-slate-400">Review tournament specifications, venues, and rulebooks before opening public registration.</p>
            </div>
          </div>

          {pendingEvents.length === 0 ? (
            <div className="text-center py-12 bg-slate-950/70 rounded-xl border border-dashed border-slate-800">
              <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-200">All submitted events have been reviewed!</p>
              <p className="text-[11px] text-slate-500">There are currently no pending event approval requests.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="p-5 bg-slate-950 border border-amber-500/30 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={evt.posterUrl}
                      alt={evt.title}
                      className="w-20 h-20 rounded-xl object-cover border border-blue-900/40 shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => setAdminPosterEvent(evt)}
                      title="Click to view full poster"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-blue-950 text-cyan-300 border border-blue-800/60 text-[10px] font-bold rounded">
                          {evt.sport}
                        </span>
                        <span className="text-[11px] font-semibold text-amber-300 bg-amber-950 border border-amber-800/60 px-2 py-0.5 rounded">
                          Pending Approval
                        </span>
                      </div>

                      <h4 className="font-extrabold text-sm text-slate-100">{evt.title}</h4>
                      <p className="text-xs text-slate-300">
                        Organized by <strong className="text-cyan-300">{evt.organizerName}</strong> • {evt.venue}, {evt.city} ({evt.startDate})
                      </p>
                      <p className="text-xs text-slate-400">
                        Entry Fee: ₹{evt.entryFee} • Prize Pool: ₹{evt.prizePool.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto justify-end pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                    <button
                      onClick={() => setPreviewEvent(evt)}
                      className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-blue-900/40 text-xs font-semibold rounded-xl flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-400" /> Preview
                    </button>

                    <button
                      onClick={() => setRejectingEvent(evt)}
                      className="px-3.5 py-2 bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-900/60 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject Event
                    </button>

                    <button
                      onClick={() => approveEvent(evt.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approve Event
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: VERIFY ORGANIZERS */}
      {activeAdminTab === 'organizers' && (
        <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-400" />
                Tournament Organizers Verification Directory ({filteredOrganizers.length})
              </h3>
              <p className="text-xs text-slate-400">
                All registered tournament organizers with real-time profile details, phone numbers, state/city locations, and official authorization actions.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-amber-950 border border-amber-800/60 text-amber-300 text-xs font-bold rounded-lg">
                {unverifiedOrganizers.length} Pending
              </span>
              <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-800/60 text-emerald-300 text-xs font-bold rounded-lg">
                {verifiedOrganizers.length} Verified
              </span>
            </div>
          </div>

          {/* Search and Filters for Organizers */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-950 p-3 rounded-xl border border-blue-900/40">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={organizerSearch}
                onChange={(e) => setOrganizerSearch(e.target.value)}
                placeholder="Search organizer by club name, contact person, email, phone, city, state..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={organizerStatusFilter}
                onChange={(e) => setOrganizerStatusFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 bg-slate-900 border border-blue-900/50 rounded-lg text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <option value="All">All Organizers</option>
                <option value="pending">Pending Verification Only</option>
                <option value="verified">Verified Organizers Only</option>
              </select>
            </div>
          </div>

          {/* Organizers Table */}
          <div className="border border-blue-900/40 rounded-xl overflow-x-auto bg-slate-950">
            <table className="w-full text-left text-xs border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-slate-900 border-b border-blue-900/40 text-slate-300 font-bold">
                  <th className="p-3">Organization & Contact Person</th>
                  <th className="p-3">Contact Details</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Registered On</th>
                  <th className="p-3">Verification Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredOrganizers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No organizer accounts found matching your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredOrganizers.map((org) => (
                    <tr key={org.id} className="hover:bg-slate-900/70 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            src={org.avatar}
                            name={org.name}
                            className="w-9 h-9 shadow-2xs border border-blue-900/40"
                            iconClassName="w-4 h-4 text-cyan-400"
                          />
                          <div>
                            <p className="font-bold text-slate-100 flex items-center gap-1.5 text-xs">
                              {org.organizationName || 'Individual Organizer'}
                            </p>
                            <p className="text-[11px] text-slate-400 flex items-center gap-1">
                              <UserIcon className="w-3 h-3 text-cyan-400 inline" /> {org.name}
                            </p>
                            <span className="text-[10px] font-mono text-cyan-400/70 block mt-0.5">
                              ID: {org.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-3 space-y-1">
                        <p className="text-slate-300 font-medium flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <a href={`mailto:${org.email}`} className="hover:text-cyan-300 hover:underline">
                            {org.email || 'No email provided'}
                          </a>
                        </p>
                        <p className="text-slate-400 text-[11px] flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{org.phone || 'Phone not provided'}</span>
                        </p>
                      </td>

                      <td className="p-3">
                        <p className="font-semibold text-slate-300 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          {org.city}{org.state ? `, ${org.state}` : ''}
                        </p>
                        {org.state && (
                          <span className="text-[10px] text-slate-500 block ml-4.5">{org.state}</span>
                        )}
                      </td>

                      <td className="p-3">
                        <p className="text-slate-400 font-medium flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          {formatDate(org.createdAt)}
                        </p>
                      </td>

                      <td className="p-3">
                        {org.isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800/60 text-[11px] font-bold rounded-lg shadow-2xs">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                            Verified Organizer
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-950 text-amber-300 border border-amber-800/60 text-[11px] font-bold rounded-lg shadow-2xs">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                            Verification Pending
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setInspectUser(org)}
                            className="p-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-blue-900/40 rounded-lg transition-colors cursor-pointer"
                            title="Inspect complete profile and events"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {org.isVerified ? (
                            <button
                              onClick={() => updateUserVerification(org.id, false)}
                              className="px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-900/60 font-bold rounded-lg transition-colors flex items-center gap-1 text-[11px] cursor-pointer"
                            >
                              <XCircle className="w-3 h-3 text-rose-400" />
                              Revoke
                            </button>
                          ) : (
                            <button
                              onClick={() => updateUserVerification(org.id, true)}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-xs transition-colors flex items-center gap-1 text-[11px] cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              Verify Account
                            </button>
                          )}

                          <button
                            id={`delete-org-${org.id}-btn`}
                            onClick={() => setUserToDelete(org)}
                            disabled={isAuthorizedAdminEmail(org.email)}
                            className="p-1.5 bg-rose-950/60 hover:bg-rose-900/60 text-rose-400 border border-rose-900/60 rounded-lg transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                            title="Permanently remove organizer account"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MANAGE USERS & ROLES */}
      {activeAdminTab === 'users' && (
        <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                Global User Accounts & Security Roles Directory ({filteredUsers.length} Users)
              </h3>
              <p className="text-xs text-slate-400">
                Complete real-time profiles of all registered Athletes, Organizers, and System Administrators with dynamic role modification and access controls.
              </p>
            </div>

            {/* Quick role counts */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 bg-blue-950 border border-blue-800/60 text-cyan-300 text-xs font-bold rounded-lg">
                {totalAthletes} Athletes
              </span>
              <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-800/60 text-emerald-300 text-xs font-bold rounded-lg">
                {totalOrganizers} Organizers
              </span>
              <span className="px-2.5 py-1 bg-purple-950 border border-purple-800/60 text-purple-300 text-xs font-bold rounded-lg">
                {totalAdmins} Admins
              </span>
            </div>
          </div>

          {/* Search, Filter & Sort Controls */}
          <div className="flex flex-col lg:flex-row gap-3 justify-between items-center bg-slate-950 p-3.5 rounded-xl border border-blue-900/40">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by name, email, phone, city, state, organization..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto flex-wrap sm:flex-nowrap">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="flex-1 sm:flex-initial px-3 py-2 bg-slate-900 border border-blue-900/50 rounded-lg text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <option value="All">All Roles</option>
                <option value="athlete">Athletes</option>
                <option value="organizer">Organizers</option>
                <option value="admin">Admins</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex-1 sm:flex-initial px-3 py-2 bg-slate-900 border border-blue-900/50 rounded-lg text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="active">Active Accounts</option>
                <option value="blocked">Blocked Accounts</option>
                <option value="pending_verification">Pending Verification</option>
              </select>

              <select
                value={userSort}
                onChange={(e) => setUserSort(e.target.value as any)}
                className="flex-1 sm:flex-initial px-3 py-2 bg-slate-900 border border-blue-900/50 rounded-lg text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
                <option value="name">Sort: Name (A-Z)</option>
              </select>
            </div>
          </div>

          {/* User Table */}
          <div className="border border-blue-900/40 rounded-xl overflow-x-auto text-xs bg-slate-950">
            <table className="w-full text-left border-collapse min-w-[850px]">
              <thead>
                <tr className="bg-slate-900 border-b border-blue-900/40 text-slate-300 font-bold">
                  <th className="p-3">User Profile</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Contact Details</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Registration Date</th>
                  <th className="p-3">Account Status</th>
                  <th className="p-3 text-right">Access & Role Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      No user accounts found matching your query.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-900/70 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            src={u.avatar}
                            name={u.name}
                            className="w-9 h-9 shadow-2xs border border-blue-900/40"
                            iconClassName="w-4 h-4 text-cyan-400"
                          />
                          <div>
                            <p className="font-bold text-slate-100">{u.name}</p>
                            {u.organizationName && (
                              <p className="text-[11px] font-semibold text-cyan-300 flex items-center gap-1">
                                <Building2 className="w-3 h-3 inline" /> {u.organizationName}
                              </p>
                            )}
                            <span className="text-[10px] font-mono text-cyan-400/70 block mt-0.5">
                              ID: {u.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                            u.role === 'admin'
                              ? 'bg-purple-950 text-purple-300 border border-purple-800/60'
                              : u.role === 'organizer'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                              : 'bg-blue-950 text-cyan-300 border border-blue-800/60'
                          }`}
                        >
                          {u.role === 'admin' && <ShieldCheck className="w-3 h-3 text-purple-400" />}
                          {u.role === 'organizer' && <Building2 className="w-3 h-3 text-emerald-400" />}
                          {u.role === 'athlete' && <UserIcon className="w-3 h-3 text-cyan-400" />}
                          {u.role}
                        </span>
                      </td>

                      <td className="p-3 space-y-1">
                        <p className="text-slate-300 font-medium flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <a href={`mailto:${u.email}`} className="hover:text-cyan-300 hover:underline">
                            {u.email || 'No email provided'}
                          </a>
                        </p>
                        <p className="text-slate-400 text-[11px] flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{u.phone || 'Phone not provided'}</span>
                        </p>
                      </td>

                      <td className="p-3">
                        <p className="font-semibold text-slate-300 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          {u.city}{u.state ? `, ${u.state}` : ''}
                        </p>
                        {u.state && (
                          <span className="text-[10px] text-slate-500 block ml-4.5">{u.state}</span>
                        )}
                      </td>

                      <td className="p-3">
                        <p className="text-slate-400 font-medium flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          {formatDate(u.createdAt)}
                        </p>
                      </td>

                      <td className="p-3 space-y-1">
                        <div>
                          {u.isBlocked ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-950 text-rose-300 font-bold rounded text-[10px] border border-rose-800/60">
                              <Ban className="w-3 h-3 text-rose-400" />
                              Blocked
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-950 text-emerald-300 font-bold rounded text-[10px] border border-emerald-800/60">
                              <Check className="w-3 h-3 text-emerald-400" />
                              Active
                            </span>
                          )}
                        </div>
                        {u.role === 'organizer' && (
                          <div>
                            {u.isVerified ? (
                              <span className="text-[10px] text-emerald-400 font-bold block">
                                ✓ Verified
                              </span>
                            ) : (
                              <span className="text-[10px] text-amber-400 font-bold block">
                                ⚠ Pending Verification
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Role modifier selector */}
                          <select
                            value={u.role}
                            disabled={u.role === 'admin'}
                            onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                            className={`px-2.5 py-1.5 border rounded-lg text-xs font-semibold shadow-2xs focus:ring-2 focus:ring-cyan-500 focus:outline-hidden ${
                              u.role === 'admin'
                                ? 'bg-slate-900 border-blue-900/20 text-slate-500 cursor-not-allowed opacity-50'
                                : 'bg-slate-900 border-blue-900/50 text-slate-200 hover:border-cyan-500/50 cursor-pointer'
                            }`}
                            title={u.role === 'admin' ? "Administrator role cannot be modified" : "Modify User Role"}
                          >
                            <option value="athlete">Athlete</option>
                            <option value="organizer">Organizer</option>
                            <option value="admin" disabled>Admin</option>
                          </select>

                          {/* Block/Unblock toggle */}
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => toggleUserBlocked(u.id)}
                              className={`px-2.5 py-1.5 font-bold rounded-lg text-[11px] transition-colors border cursor-pointer ${
                                u.isBlocked
                                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60 hover:bg-emerald-900/80'
                                  : 'bg-amber-950/80 text-amber-300 border-amber-800/60 hover:bg-amber-900/80'
                              }`}
                              title={u.isBlocked ? 'Activate User' : 'Block User'}
                            >
                              {u.isBlocked ? 'Activate' : 'Block'}
                            </button>
                          )}

                          {/* Direct Remove/Delete User Account Button */}
                          {u.role !== 'admin' && (
                            <button
                              id={`delete-user-${u.id}-btn`}
                              onClick={() => setUserToDelete(u)}
                              disabled={isAuthorizedAdminEmail(u.email)}
                              className="px-2.5 py-1.5 font-bold rounded-lg text-[11px] transition-colors border bg-rose-950/60 text-rose-300 border-rose-900/60 hover:bg-rose-900/60 flex items-center gap-1 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed shadow-2xs"
                              title={
                                isAuthorizedAdminEmail(u.email)
                                  ? 'Primary Administrator account cannot be deleted'
                                  : 'Permanently delete this user account from system registry'
                              }
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                              <span>Delete</span>
                            </button>
                          )}

                          {/* Inspect Modal Trigger */}
                          <button
                            onClick={() => setInspectUser(u)}
                            className="p-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-blue-900/40 rounded-lg transition-colors cursor-pointer"
                            title="Inspect complete user record"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM ANALYTICS */}
      {activeAdminTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Sport Breakdown */}
            <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-cyan-400" /> Sports Distribution
              </h4>
              <div className="space-y-2 text-xs">
                {analytics.topSports.map((s) => (
                  <div key={s.name} className="flex justify-between items-center p-2 bg-slate-950 rounded-lg border border-blue-900/30">
                    <span className="font-semibold text-slate-200">{s.name}</span>
                    <span className="font-extrabold text-cyan-400">{s.count} Events</span>
                  </div>
                ))}
              </div>
            </div>

            {/* City Distribution */}
            <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-400" /> Top Indian Cities
              </h4>
              <div className="space-y-2 text-xs">
                {analytics.cityBreakdown.map((c) => (
                  <div key={c.city} className="flex justify-between items-center p-2 bg-slate-950 rounded-lg border border-blue-900/30">
                    <span className="font-semibold text-slate-200">{c.city}</span>
                    <span className="font-extrabold text-emerald-400">{c.count} Events</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform Financials & Registrations */}
            <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-amber-400" /> Platform Overview
              </h4>
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-950 border border-blue-900/40 rounded-xl">
                  <span className="text-[11px] text-cyan-400 block font-semibold">Total Prize Pools Hosted</span>
                  <span className="text-lg font-black text-white">
                    ₹{analytics.totalPrizePoolDistributed.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 bg-slate-950 border border-emerald-900/40 rounded-xl">
                  <span className="text-[11px] text-emerald-400 block font-semibold">Confirmed Athlete Passes</span>
                  <span className="text-lg font-black text-emerald-300">
                    {analytics.totalRegistrations} Passes
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-blue-900/40">
            <h3 className="font-bold text-base text-slate-100">Reject Event Submission</h3>
            <p className="text-xs text-slate-400">
              Provide feedback or reason for rejecting <strong className="text-slate-200">{rejectingEvent.title}</strong>:
            </p>

            <form onSubmit={handleConfirmReject} className="space-y-4">
              <textarea
                rows={3}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Venue scheduling conflict or incomplete safety protocols..."
                className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              />

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setRejectingEvent(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN USER INSPECTION MODAL */}
      {inspectUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-slate-900 rounded-3xl max-w-xl w-full p-6 space-y-5 shadow-2xl border border-blue-900/40 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <UserAvatar
                  src={inspectUser.avatar}
                  name={inspectUser.name}
                  className="w-14 h-14 rounded-2xl border-2 border-cyan-400 shadow-md"
                  iconClassName="w-7 h-7 text-cyan-400"
                />
                <div>
                  <h3 className="font-extrabold text-base text-slate-100">{inspectUser.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold capitalize ${
                        inspectUser.role === 'admin'
                          ? 'bg-purple-950 text-purple-300 border border-purple-800/60'
                          : inspectUser.role === 'organizer'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                          : 'bg-blue-950 text-cyan-300 border border-blue-800/60'
                      }`}
                    >
                      {inspectUser.role}
                    </span>

                    {inspectUser.role === 'organizer' && (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          inspectUser.isVerified
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                            : 'bg-amber-950 text-amber-300 border border-amber-800/60'
                        }`}
                      >
                        {inspectUser.isVerified ? 'Verified' : 'Pending Verification'}
                      </span>
                    )}

                    {inspectUser.isBlocked && (
                      <span className="px-2 py-0.5 bg-rose-950 text-rose-300 border border-rose-800/60 rounded-md text-[10px] font-bold">
                        Blocked
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setInspectUser(null)}
                className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Attributes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-blue-900/40">
                <span className="text-slate-400 block text-[10px] font-semibold uppercase">Email Address</span>
                <span className="text-slate-100 font-bold break-all flex items-center gap-1.5 mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  {inspectUser.email || 'Not Provided'}
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-blue-900/40">
                <span className="text-slate-400 block text-[10px] font-semibold uppercase">Phone Number</span>
                <span className="text-slate-100 font-bold flex items-center gap-1.5 mt-0.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {inspectUser.phone || 'Not Provided'}
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-blue-900/40">
                <span className="text-slate-400 block text-[10px] font-semibold uppercase">Location</span>
                <span className="text-slate-100 font-bold flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  {inspectUser.city}{inspectUser.state ? `, ${inspectUser.state}` : ''}
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-blue-900/40">
                <span className="text-slate-400 block text-[10px] font-semibold uppercase">Registration Date</span>
                <span className="text-slate-100 font-bold flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  {formatDate(inspectUser.createdAt)}
                </span>
              </div>

              {inspectUser.organizationName && (
                <div className="sm:col-span-2 p-3 bg-slate-950 rounded-xl border border-cyan-500/40">
                  <span className="text-cyan-400 block text-[10px] font-semibold uppercase">Organization / Club</span>
                  <span className="text-slate-100 font-bold text-sm flex items-center gap-1.5 mt-0.5">
                    <Building2 className="w-4 h-4 text-cyan-400" />
                    {inspectUser.organizationName}
                  </span>
                </div>
              )}
            </div>

            {/* Quick Admin Controls on this User */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-blue-900/40 space-y-3">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Admin Role & Security Action
              </h4>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[180px]">
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">Assign User Role</label>
                  <select
                    value={inspectUser.role}
                    disabled={inspectUser.role === 'admin'}
                    onChange={(e) => {
                      const newRole = e.target.value as UserRole;
                      updateUserRole(inspectUser.id, newRole);
                      setInspectUser({ ...inspectUser, role: newRole });
                    }}
                    className={`w-full px-3 py-2 border rounded-xl text-xs font-bold shadow-2xs ${
                      inspectUser.role === 'admin'
                        ? 'bg-slate-900 border-blue-900/20 text-slate-500 cursor-not-allowed opacity-50'
                        : 'bg-slate-900 border-blue-900/50 text-slate-100 cursor-pointer'
                    }`}
                    title={inspectUser.role === 'admin' ? "Administrator role cannot be modified" : "Assign User Role"}
                  >
                    <option value="athlete">Athlete</option>
                    <option value="organizer">Organizer</option>
                    <option value="admin" disabled>Admin</option>
                  </select>
                </div>

                {inspectUser.role === 'organizer' && (
                  <div className="flex-1 min-w-[180px]">
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">Organizer Verification</label>
                    <button
                      onClick={() => {
                        const newVerified = !inspectUser.isVerified;
                        updateUserVerification(inspectUser.id, newVerified);
                        setInspectUser({ ...inspectUser, isVerified: newVerified });
                      }}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        inspectUser.isVerified
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-900/60 hover:bg-rose-900/60'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                      }`}
                    >
                      {inspectUser.isVerified ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                      {inspectUser.isVerified ? 'Revoke Verification' : 'Verify Organizer'}
                    </button>
                  </div>
                )}

                {inspectUser.role !== 'admin' && (
                  <div className="flex-1 min-w-[180px]">
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">Account Restriction</label>
                    <button
                      onClick={() => {
                        toggleUserBlocked(inspectUser.id);
                        setInspectUser({ ...inspectUser, isBlocked: !inspectUser.isBlocked });
                      }}
                      className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        inspectUser.isBlocked
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60 hover:bg-emerald-900'
                          : 'bg-amber-950 text-amber-300 border border-amber-800/60 hover:bg-amber-900'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      {inspectUser.isBlocked ? 'Unblock & Activate' : 'Block User Account'}
                    </button>
                  </div>
                )}

                {inspectUser.role !== 'admin' && (
                  <div className="flex-1 min-w-[180px]">
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">Permanent Removal</label>
                    <button
                      id="inspect-modal-delete-user-btn"
                      disabled={isAuthorizedAdminEmail(inspectUser.email)}
                      onClick={() => setUserToDelete(inspectUser)}
                      className="w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-35 disabled:cursor-not-allowed text-white shadow-2xs cursor-pointer"
                      title={
                        isAuthorizedAdminEmail(inspectUser.email)
                          ? 'Primary Administrator account cannot be deleted'
                          : 'Permanently delete this user account'
                      }
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Account
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* User Activity Snapshot */}
            <div className="border-t border-slate-800 pt-3 text-xs space-y-2">
              <h4 className="font-bold text-slate-100 text-xs">Activity & Records</h4>
              {inspectUser.role === 'athlete' && (
                <p className="text-slate-400 text-[11px]">
                  Registered Tournament Passes:{' '}
                  <strong className="text-cyan-400">{registrations.filter((r) => r.athleteId === inspectUser.id).length} Active Passes</strong>
                </p>
              )}
              {inspectUser.role === 'organizer' && (
                <p className="text-slate-400 text-[11px]">
                  Created Tournaments:{' '}
                  <strong className="text-cyan-400">{events.filter((e) => e.organizerId === inspectUser.id).length} Hosted Tournaments</strong>
                </p>
              )}
              {inspectUser.role === 'admin' && (
                <p className="text-slate-400 text-[11px]">
                  Security Clearance Level: <strong className="text-purple-300">National Sports Administration Authority</strong>
                </p>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setInspectUser(null)}
                className="px-5 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {userToDelete && (
        <div
          id="delete-user-confirmation-backdrop"
          className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeletingUser) {
              setUserToDelete(null);
            }
          }}
        >
          <div
            id="delete-user-confirmation-modal"
            className="bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-blue-900/40 overflow-hidden animate-fade-in"
          >
            <div className="p-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-950/80 border border-rose-800/60 text-rose-400 flex items-center justify-center shrink-0 shadow-inner">
                  <Trash2 className="w-6 h-6 text-rose-400" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h4 className="text-base font-bold text-slate-100">
                    Permanently Delete User Account?
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Are you sure you want to permanently delete the account for{' '}
                    <strong className="text-slate-100 font-bold">{userToDelete.name}</strong> (
                    {userToDelete.email || userToDelete.phone || userToDelete.id})?
                  </p>
                  <div className="mt-3 p-2.5 bg-rose-950/60 border border-rose-900/60 rounded-xl text-[11px] text-rose-300 leading-relaxed font-medium">
                    ⚠️ This user will be immediately purged from the system registry and all associated permission records.
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
              <button
                id="cancel-delete-user-btn"
                type="button"
                disabled={isDeletingUser}
                onClick={() => setUserToDelete(null)}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-slate-300 font-bold text-xs rounded-xl border border-blue-900/40 shadow-2xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-delete-user-btn"
                type="button"
                disabled={isDeletingUser}
                onClick={async () => {
                  try {
                    setIsDeletingUser(true);
                    await deleteUser(userToDelete.id);
                    if (inspectUser?.id === userToDelete.id) {
                      setInspectUser(null);
                    }
                    setUserToDelete(null);
                  } finally {
                    setIsDeletingUser(false);
                  }
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isDeletingUser ? (
                  <>
                    <Clock className="w-3.5 h-3.5 animate-spin" /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" /> Confirm Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      <EventDetailModal
        event={previewEvent}
        isOpen={!!previewEvent}
        onClose={() => setPreviewEvent(null)}
        onRegisterClick={() => {}}
      />

      <FullPosterModal
        event={adminPosterEvent}
        isOpen={!!adminPosterEvent}
        onClose={() => setAdminPosterEvent(null)}
      />

    </div>
  );
});

AdminPortal.displayName = 'AdminPortal';
