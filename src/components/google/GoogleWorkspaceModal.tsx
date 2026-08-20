import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Mail,
  Users,
  MapPin,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Plus,
  Trash2,
  Send,
  RefreshCw,
  LogOut,
  Sparkles,
  ShieldCheck,
  Search,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSports } from '../../context/SportsContext';
import {
  signInWithGoogle,
  signOutGoogle,
  isGoogleConnected,
  getGoogleAccessToken,
} from '../../services/googleAuth';
import {
  addTournamentToGoogleCalendar,
  listTournamentCalendarEvents,
  deleteCalendarEvent,
} from '../../services/googleCalendar';
import {
  sendGmailMessage,
  sendBroadcastToAthletes,
} from '../../services/googleGmail';
import {
  fetchGoogleContacts,
  createGoogleContact,
} from '../../services/googleContacts';
import { GoogleCalendarEvent, GoogleContact, Event as TournamentEvent } from '../../types';
import { TournamentMapView } from '../maps/TournamentMapView';

interface GoogleWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'calendar' | 'gmail' | 'contacts' | 'maps';
  targetEvent?: TournamentEvent | null;
}

export const GoogleWorkspaceModal: React.FC<GoogleWorkspaceModalProps> = React.memo(({
  isOpen,
  onClose,
  initialTab = 'calendar',
  targetEvent,
}) => {
  const { user } = useAuth();
  const { events, registrations } = useSports();

  const [activeTab, setActiveTab] = useState<'calendar' | 'gmail' | 'contacts' | 'maps'>(initialTab);
  const [isConnected, setIsConnected] = useState<boolean>(isGoogleConnected());
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Calendar State
  const [calendarEvents, setCalendarEvents] = useState<GoogleCalendarEvent[]>([]);
  const [isLoadingCalendar, setIsLoadingCalendar] = useState<boolean>(false);
  const [calendarSyncSuccess, setCalendarSyncSuccess] = useState<string | null>(null);
  const [selectedEventToSync, setSelectedEventToSync] = useState<string>(targetEvent?.id || (events[0]?.id || ''));

  // Gmail State
  const [gmailRecipient, setGmailRecipient] = useState<string>('');
  const [gmailSubject, setGmailSubject] = useState<string>('');
  const [gmailBody, setGmailBody] = useState<string>('');
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);
  const [emailStatus, setEmailStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [broadcastEventId, setBroadcastEventId] = useState<string>(targetEvent?.id || (events[0]?.id || ''));

  // Contacts State
  const [contacts, setContacts] = useState<GoogleContact[]>([]);
  const [isLoadingContacts, setIsLoadingContacts] = useState<boolean>(false);
  const [contactSearch, setContactSearch] = useState<string>('');
  const [isAddingContact, setIsAddingContact] = useState<boolean>(false);
  const [newContactName, setNewContactName] = useState<string>('');
  const [newContactEmail, setNewContactEmail] = useState<string>('');
  const [newContactPhone, setNewContactPhone] = useState<string>('');
  const [contactStatus, setContactStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setIsConnected(isGoogleConnected());
      if (isGoogleConnected()) {
        loadCalendarData();
        loadContactsData();
      }
    }
  }, [isOpen, initialTab]);

  const handleGoogleSignIn = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const res = await signInWithGoogle();
      if (res) {
        setIsConnected(true);
        loadCalendarData();
        loadContactsData();
      }
    } catch (err: any) {
      setAuthError(err.message || 'Failed to connect Google account.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await signOutGoogle();
    setIsConnected(false);
    setCalendarEvents([]);
    setContacts([]);
  };

  const loadCalendarData = async () => {
    if (!getGoogleAccessToken()) return;
    setIsLoadingCalendar(true);
    const res = await listTournamentCalendarEvents();
    if (res.success && res.events) {
      setCalendarEvents(res.events);
    }
    setIsLoadingCalendar(false);
  };

  const loadContactsData = async () => {
    if (!getGoogleAccessToken()) return;
    setIsLoadingContacts(true);
    const res = await fetchGoogleContacts();
    if (res.success && res.contacts) {
      setContacts(res.contacts);
    }
    setIsLoadingContacts(false);
  };

  const handleSyncEventToCalendar = async () => {
    const evt = events.find((e) => e.id === selectedEventToSync);
    if (!evt) return;
    setIsLoadingCalendar(true);
    setCalendarSyncSuccess(null);
    const res = await addTournamentToGoogleCalendar(evt);
    if (res.success) {
      setCalendarSyncSuccess(`Synced "${evt.title}" to your Google Calendar!`);
      loadCalendarData();
    } else {
      setAuthError(res.error || 'Failed to sync event to calendar');
    }
    setIsLoadingCalendar(false);
  };

  const handleDeleteCalendarItem = async (eventId?: string, title?: string) => {
    if (!eventId) return;
    const confirmed = window.confirm(`Are you sure you want to remove "${title || 'this event'}" from your Google Calendar?`);
    if (!confirmed) return;

    const res = await deleteCalendarEvent(eventId, title);
    if (res.success) {
      setCalendarEvents((prev) => prev.filter((e) => e.id !== eventId));
    } else {
      alert(res.error || 'Failed to delete event');
    }
  };

  const handleSendCustomEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gmailRecipient || !gmailSubject || !gmailBody) return;

    setIsSendingEmail(true);
    setEmailStatus(null);
    const res = await sendGmailMessage({
      to: gmailRecipient,
      subject: gmailSubject,
      bodyHtml: `<div style="font-family: sans-serif; padding: 16px;">${gmailBody.replace(/\n/g, '<br/>')}</div>`,
      bodyText: gmailBody,
    });

    if (res.success) {
      setEmailStatus({ type: 'success', message: `Email dispatched successfully via your Gmail account!` });
      setGmailRecipient('');
      setGmailSubject('');
      setGmailBody('');
    } else {
      setEmailStatus({ type: 'error', message: res.error || 'Failed to send email' });
    }
    setIsSendingEmail(false);
  };

  const handleSendBroadcast = async () => {
    const evt = events.find((e) => e.id === broadcastEventId);
    if (!evt || !gmailSubject || !gmailBody) return;

    const eventRegs = registrations.filter((r) => r.eventId === evt.id);
    const emails = eventRegs.map((r) => r.athleteEmail);

    if (emails.length === 0) {
      setEmailStatus({ type: 'error', message: 'No registered athletes found for this event.' });
      return;
    }

    const confirmed = window.confirm(`Send broadcast email to ${emails.length} registered athlete(s) for "${evt.title}"?`);
    if (!confirmed) return;

    setIsSendingEmail(true);
    setEmailStatus(null);

    const res = await sendBroadcastToAthletes({
      recipients: emails,
      eventTitle: evt.title,
      subject: gmailSubject,
      message: gmailBody,
      organizerName: user?.name || 'Tournament Organizer',
    });

    if (res.success) {
      setEmailStatus({
        type: 'success',
        message: `Broadcast delivered to ${res.sentCount} athlete(s) via Gmail!`,
      });
      setGmailSubject('');
      setGmailBody('');
    } else {
      setEmailStatus({
        type: 'error',
        message: `Broadcast failed: ${res.errors.join(', ')}`,
      });
    }
    setIsSendingEmail(false);
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName) return;

    const res = await createGoogleContact({
      name: newContactName,
      email: newContactEmail,
      phone: newContactPhone,
      organization: 'Spardha Athlete Partner',
    });

    if (res.success && res.data) {
      setContacts((prev) => [res.data!, ...prev]);
      setContactStatus(`Contact "${newContactName}" saved to Google Contacts!`);
      setNewContactName('');
      setNewContactEmail('');
      setNewContactPhone('');
      setIsAddingContact(false);
    } else {
      alert(res.error || 'Failed to create contact in Google Contacts');
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const q = contactSearch.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q))
    );
  });

  if (!isOpen) return null;

  return (
    <div
      id="google-workspace-hub-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto"
    >
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-8 max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/20 border border-indigo-400/30 rounded-2xl">
              <Sparkles className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight text-white">Google Workspace & Maps Hub</h2>
                <span className="px-2 py-0.5 bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-[10px] font-bold uppercase tracking-wider rounded-full">
                  Official Integration
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Calendar sync, Gmail notifications, Google Contacts & Interactive Venue Maps
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Account Connection Bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            {isConnected ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Connected to Google Workspace
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-semibold">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600" /> Google Account Not Connected
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isConnected ? (
              <button
                onClick={handleGoogleSignOut}
                className="px-3 py-1.5 bg-white hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 hover:border-red-200 rounded-xl font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Disconnect
              </button>
            ) : (
              <button
                onClick={handleGoogleSignIn}
                disabled={isAuthenticating}
                className="px-4 py-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl font-semibold shadow-xs flex items-center gap-2 transition-all cursor-pointer hover:shadow-md disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                {isAuthenticating ? 'Connecting...' : 'Sign in with Google'}
              </button>
            )}
          </div>
        </div>

        {authError && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6 bg-slate-50/50 gap-2">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'calendar'
                ? 'border-indigo-600 text-indigo-600 bg-white shadow-xs rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4" /> Google Calendar
          </button>

          <button
            onClick={() => setActiveTab('gmail')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'gmail'
                ? 'border-indigo-600 text-indigo-600 bg-white shadow-xs rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Mail className="w-4 h-4" /> Gmail Messaging
          </button>

          <button
            onClick={() => setActiveTab('contacts')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'contacts'
                ? 'border-indigo-600 text-indigo-600 bg-white shadow-xs rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" /> Google Contacts
          </button>

          <button
            onClick={() => setActiveTab('maps')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'maps'
                ? 'border-indigo-600 text-indigo-600 bg-white shadow-xs rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-4 h-4" /> Google Maps
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* TAB 1: GOOGLE CALENDAR */}
          {activeTab === 'calendar' && (
            <div className="space-y-6">
              {!isConnected && (
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-indigo-900 space-y-1">
                    <p className="font-bold">Connect your Google Calendar to sync match schedules & tournament alerts.</p>
                    <p className="text-indigo-700">
                      Sign in above to add registered tournaments, get automatic match reminders, and view calendar schedules.
                    </p>
                  </div>
                </div>
              )}

              {/* Sync Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Sync Tournament to Google Calendar</h3>
                    <p className="text-xs text-slate-500">
                      Add official match dates, venue locations, and schedule reminders directly to your calendar
                    </p>
                  </div>
                  <button
                    onClick={loadCalendarData}
                    disabled={isLoadingCalendar || !isConnected}
                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                    title="Refresh calendar events"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoadingCalendar ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={selectedEventToSync}
                    onChange={(e) => setSelectedEventToSync(e.target.value)}
                    className="flex-1 min-w-[240px] px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    {events.map((evt) => (
                      <option key={evt.id} value={evt.id}>
                        {evt.title} ({evt.sport} - {evt.city})
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleSyncEventToCalendar}
                    disabled={isLoadingCalendar || !isConnected}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" /> Add to Calendar
                  </button>
                </div>

                {calendarSyncSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{calendarSyncSuccess}</span>
                  </div>
                )}
              </div>

              {/* Synced Events List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Upcoming Spardha Tournament Events on Google Calendar
                </h4>

                {calendarEvents.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 bg-slate-50 border border-slate-200 border-dashed rounded-2xl text-xs">
                    {isConnected ? 'No Spardha tournament events found in your Google Calendar.' : 'Connect your Google account above to view your calendar events.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {calendarEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="p-4 bg-white border border-slate-200 rounded-2xl hover:border-indigo-300 transition-all flex flex-col justify-between space-y-3"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="text-xs font-bold text-slate-900 leading-tight">
                              {evt.summary}
                            </h5>
                            <button
                              onClick={() => handleDeleteCalendarItem(evt.id, evt.summary)}
                              className="text-slate-400 hover:text-red-600 transition-colors p-1"
                              title="Delete event from Google Calendar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="mt-2 text-[11px] text-slate-600 space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3 h-3 text-indigo-600" />
                              <span>{evt.start?.dateTime ? new Date(evt.start.dateTime).toLocaleString() : evt.start?.date}</span>
                            </div>
                            {evt.location && (
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                <span className="truncate">{evt.location}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {evt.htmlLink && (
                          <a
                            href={evt.htmlLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-indigo-600 font-semibold hover:underline inline-flex items-center gap-1 self-start"
                          >
                            Open in Google Calendar <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: GMAIL MESSAGING */}
          {activeTab === 'gmail' && (
            <div className="space-y-6">
              {!isConnected && (
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start gap-3">
                  <Mail className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-indigo-900 space-y-1">
                    <p className="font-bold">Dispatch official tournament emails directly through your Gmail account.</p>
                    <p className="text-indigo-700">
                      Sign in above to send tournament confirmations, match schedules, and broadcasts to athletes.
                    </p>
                  </div>
                </div>
              )}

              {emailStatus && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-center gap-2 font-medium border ${
                    emailStatus.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {emailStatus.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  )}
                  <span>{emailStatus.message}</span>
                </div>
              )}

              {/* Organizer Broadcast Section (if organizer/admin or general) */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Broadcast Tournament Announcement</h3>
                    <p className="text-xs text-slate-500">
                      Send official notifications, schedule updates, or venue changes to all registered participants
                    </p>
                  </div>
                  <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-bold uppercase">
                    Organizer Dispatch
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Select Tournament</label>
                    <select
                      value={broadcastEventId}
                      onChange={(e) => setBroadcastEventId(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      {events.map((evt) => {
                        const regCount = registrations.filter((r) => r.eventId === evt.id).length;
                        return (
                          <option key={evt.id} value={evt.id}>
                            {evt.title} ({regCount} registered participants)
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                    <input
                      type="text"
                      placeholder="e.g. Schedule Update: Reporting Time Moved to 8:30 AM"
                      value={gmailSubject}
                      onChange={(e) => setGmailSubject(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Message Content</label>
                    <textarea
                      rows={3}
                      placeholder="Enter the announcement or instructions for the athletes..."
                      value={gmailBody}
                      onChange={(e) => setGmailBody(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={handleSendBroadcast}
                      disabled={isSendingEmail || !isConnected || !gmailSubject || !gmailBody}
                      className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {isSendingEmail ? 'Dispatching...' : 'Broadcast to Registered Athletes'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Direct 1-on-1 Email Form */}
              <form onSubmit={handleSendCustomEmail} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900">Send Direct Email</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient Email</label>
                    <input
                      type="email"
                      required
                      placeholder="athlete@example.com"
                      value={gmailRecipient}
                      onChange={(e) => setGmailRecipient(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      placeholder="Tournament Inquiry / Update"
                      value={gmailSubject}
                      onChange={(e) => setGmailSubject(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Message Body</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Type your message here..."
                    value={gmailBody}
                    onChange={(e) => setGmailBody(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSendingEmail || !isConnected}
                    className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" /> Send Email via Gmail
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: GOOGLE CONTACTS */}
          {activeTab === 'contacts' && (
            <div className="space-y-6">
              {!isConnected && (
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start gap-3">
                  <Users className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-indigo-900 space-y-1">
                    <p className="font-bold">Connect Google Contacts (People API) for seamless team invitations.</p>
                    <p className="text-indigo-700">
                      Import coach, athlete, and teammate details directly into Spardha with one click.
                    </p>
                  </div>
                </div>
              )}

              {contactStatus && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{contactStatus}</span>
                </div>
              )}

              {/* Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={contactSearch}
                    onChange={(e) => setContactSearch(e.target.value)}
                    placeholder="Search Google contacts by name, email, or phone..."
                    className="w-full pl-8 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAddingContact(!isAddingContact)}
                    disabled={!isConnected}
                    className="px-3 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Add New Contact
                  </button>

                  <button
                    onClick={loadContactsData}
                    disabled={isLoadingContacts || !isConnected}
                    className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-40"
                    title="Reload contacts"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoadingContacts ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Add New Contact Form */}
              {isAddingContact && (
                <form onSubmit={handleCreateContact} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-slate-900">Add Athlete / Partner to Google Contacts</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={newContactEmail}
                      onChange={(e) => setNewContactEmail(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number (+91...)"
                      value={newContactPhone}
                      onChange={(e) => setNewContactPhone(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingContact(false)}
                      className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg"
                    >
                      Save Contact
                    </button>
                  </div>
                </form>
              )}

              {/* Contacts Grid */}
              {filteredContacts.length === 0 ? (
                <div className="text-center py-8 text-slate-400 bg-slate-50 border border-slate-200 border-dashed rounded-2xl text-xs">
                  {isConnected ? 'No matching Google Contacts found.' : 'Connect your Google account to access your contacts.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredContacts.map((contact, idx) => (
                    <div
                      key={contact.resourceName || idx}
                      className="p-3.5 bg-white border border-slate-200 rounded-2xl hover:border-indigo-300 transition-all flex items-start gap-3"
                    >
                      {contact.photoUrl ? (
                        <img
                          src={contact.photoUrl}
                          alt={contact.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {contact.name.charAt(0)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-bold text-slate-900 truncate">{contact.name}</h5>
                        {contact.email && (
                          <p className="text-[11px] text-slate-500 truncate">{contact.email}</p>
                        )}
                        {contact.phone && (
                          <p className="text-[11px] text-slate-400 font-mono">{contact.phone}</p>
                        )}
                        {contact.organization && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-medium">
                            {contact.organization}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: GOOGLE MAPS */}
          {activeTab === 'maps' && (
            <div className="space-y-4">
              <TournamentMapView
                events={events}
                selectedEvent={targetEvent}
                height="500px"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Authenticated directly via Google Identity Services & OAuth 2.0</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
});

GoogleWorkspaceModal.displayName = 'GoogleWorkspaceModal';
