import React, { useState } from 'react';
import {
  X,
  Calendar,
  MapPin,
  Trophy,
  Users,
  ShieldCheck,
  BookOpen,
  Clock,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Navigation,
} from 'lucide-react';
import { Event } from '../../types';
import { RulebookViewer } from './RulebookViewer';
import { addTournamentToGoogleCalendar } from '../../services/googleCalendar';
import { signInWithGoogle, isGoogleConnected } from '../../services/googleAuth';
import { useAuth } from '../../context/AuthContext';
import { useSports } from '../../context/SportsContext';
import { FullPosterModal, PosterRestrictionModal } from './PosterModals';

interface EventDetailModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onRegisterClick: (event: Event) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  isOpen,
  onClose,
  onRegisterClick,
}) => {
  const { currentUser } = useAuth();
  const { registrations } = useSports();
  const [showRulebook, setShowRulebook] = useState(false);
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [calendarSyncSuccess, setCalendarSyncSuccess] = useState<string | null>(null);
  const [showFullPoster, setShowFullPoster] = useState(false);
  const [showRestriction, setShowRestriction] = useState(false);

  if (!isOpen || !event) return null;

  const isFull = event.currentParticipantsCount >= event.maxParticipants;

  const handleHeroPosterClick = () => {
    if (!currentUser) {
      alert('Please log in and register for this event to view the full poster.');
      return;
    }
    const isAdmin = currentUser.role === 'admin';
    const isRegistered = registrations.some(
      (r) => r.eventId === event.id && (r.athleteId === currentUser.id || r.athleteEmail === currentUser.email)
    );
    if (isAdmin || isRegistered) {
      setShowFullPoster(true);
    } else {
      setShowRestriction(true);
    }
  };

  const handleSyncToGoogleCalendar = async () => {
    setIsSyncingCalendar(true);
    setCalendarSyncSuccess(null);
    try {
      if (!isGoogleConnected()) {
        await signInWithGoogle();
      }
      const res = await addTournamentToGoogleCalendar(event);
      if (res.success) {
        setCalendarSyncSuccess('Event synced with Google Calendar!');
      } else {
        alert(res.error || 'Failed to sync to Google Calendar');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to connect Google Calendar');
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  const mapDirectionUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${event.venue}, ${event.city}, ${event.state}`)}`;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in overflow-y-auto">
        <div className="bg-slate-900 rounded-2xl max-w-2xl w-full my-8 shadow-2xl border border-blue-900/40 overflow-hidden">
          
          {/* Poster Hero Banner */}
          <div
            className="relative h-56 sm:h-64 bg-slate-950 overflow-hidden cursor-pointer group/banner"
            onClick={handleHeroPosterClick}
            title="Click to view full poster"
          >
            <img
              src={event.posterUrl}
              alt={event.title}
              className="w-full h-full object-cover opacity-80 group-hover/banner:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent"></div>
            
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-slate-900/80 hover:bg-slate-850 text-slate-300 hover:text-white rounded-full backdrop-blur-md transition-colors cursor-pointer border border-blue-900/40"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-6 right-6 text-white space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 bg-blue-600 text-white text-[11px] font-bold rounded-full uppercase">
                  {event.sport}
                </span>
                {event.organizerVerified && (
                  <span className="px-2.5 py-0.5 bg-emerald-500/90 text-white text-[11px] font-semibold rounded-full flex items-center gap-1 backdrop-blur-md">
                    <ShieldCheck className="w-3 h-3" /> Verified Organizer
                  </span>
                )}
                <span className="px-2.5 py-0.5 bg-slate-800/80 text-slate-200 text-[11px] font-medium rounded-full border border-slate-700/50">
                  {event.city}, {event.state}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">{event.title}</h2>
            </div>
          </div>

          {/* Modal Content */}
          <div className="p-6 space-y-6 text-slate-200">
            
            {/* Highlights Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-950 border border-blue-900/40 rounded-xl">
                <span className="text-[11px] font-semibold text-slate-400 block">Entry Fee</span>
                <span className="text-sm font-black text-slate-100">
                  {event.entryFee === 0 ? 'FREE' : `₹${event.entryFee.toLocaleString('en-IN')}`}
                </span>
              </div>

              <div className="p-3 bg-amber-950/40 border border-amber-900/50 rounded-xl">
                <span className="text-[11px] font-semibold text-amber-400 block">Prize Pool</span>
                <span className="text-sm font-black text-amber-300">
                  ₹{event.prizePool.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="p-3 bg-slate-950 border border-blue-900/40 rounded-xl">
                <span className="text-[11px] font-semibold text-slate-400 block">Seats Available</span>
                <span className="text-sm font-black text-cyan-300">
                  {event.maxParticipants - event.currentParticipantsCount} / {event.maxParticipants}
                </span>
              </div>

              <div className="p-3 bg-blue-950/50 border border-blue-900/50 rounded-xl">
                <span className="text-[11px] font-semibold text-blue-300 block">Deadline</span>
                <span className="text-xs font-bold text-blue-200">{event.registrationDeadline}</span>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">About Tournament</h4>
              <p className="text-xs text-slate-300 leading-relaxed">{event.description}</p>
            </div>

            {/* Venue & Organizer Details with Google Actions */}
            <div className="p-4 bg-slate-950 border border-blue-900/40 rounded-2xl space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-slate-400 font-semibold block">Date & Venue</span>
                  <p className="font-bold text-slate-100 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" /> {event.startDate} to {event.endDate}
                  </p>
                  <p className="text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" /> {event.venue}, {event.city}
                  </p>
                </div>

                <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-4">
                  <span className="text-slate-400 font-semibold block">Organized By</span>
                  <p className="font-bold text-slate-100 flex items-center gap-1.5">
                    {event.organizerName}
                    {event.organizerVerified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
                  </p>
                  <button
                    onClick={() => setShowRulebook(true)}
                    className="inline-flex items-center gap-1 text-xs text-cyan-400 font-semibold hover:underline mt-1 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> View Official Rulebook & Schedule
                  </button>
                </div>
              </div>

              {/* Google Workspace & Maps Action Bar */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSyncToGoogleCalendar}
                    disabled={isSyncingCalendar}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-blue-950 text-cyan-300 border border-blue-900/50 hover:border-cyan-500/50 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    {isSyncingCalendar ? 'Syncing...' : 'Add to Google Calendar'}
                  </button>

                  <a
                    href={mapDirectionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-blue-900/40 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Venue Directions</span>
                    <ExternalLink className="w-3 h-3 text-slate-500" />
                  </a>
                </div>

                {calendarSyncSuccess && (
                  <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {calendarSyncSuccess}
                  </span>
                )}
              </div>
            </div>

            {/* Rules Summary */}
            {event.rules && event.rules.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Key Tournament Rules</h4>
                <ul className="space-y-1 text-xs text-slate-300">
                  {event.rules.slice(0, 3).map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-cyan-400 font-bold">•</span>
                      <span><strong className="text-slate-100">[{r.category}]</strong> {r.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Status Alert for Pending / Rejected Events */}
            {event.status === 'pending' && (
              <div className="p-3 bg-amber-950/60 border border-amber-900/60 rounded-xl text-xs text-amber-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>This event is currently <strong>Awaiting Admin Approval</strong>. Registrations will open once approved.</span>
              </div>
            )}

            {event.status === 'rejected' && (
              <div className="p-3 bg-rose-950/60 border border-rose-900/60 rounded-xl text-xs text-rose-300 space-y-1">
                <p className="font-bold">Event Rejected by Admin</p>
                <p className="text-[11px]">Reason: {event.rejectionReason || 'Does not meet national tournament standards.'}</p>
              </div>
            )}

          </div>

          {/* Footer Action */}
          <div className="px-6 py-4 bg-slate-950 border-t border-blue-900/40 flex items-center justify-between">
            <div className="text-xs">
              <span className="text-slate-400 block">Registration Status</span>
              <span className={`font-bold ${isFull ? 'text-rose-400' : 'text-emerald-400'}`}>
                {isFull ? 'Seats Filled' : 'Open for Registrations'}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-blue-900/40 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </button>

              {event.status === 'approved' && (
                <button
                  disabled={isFull}
                  onClick={() => {
                    onClose();
                    onRegisterClick(event);
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md flex items-center gap-1.5 transition-all cursor-pointer ${
                    isFull
                      ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-blue-500/20 hover:shadow-cyan-500/20'
                  }`}
                >
                  Register Now <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      <RulebookViewer
        event={event}
        isOpen={showRulebook}
        onClose={() => setShowRulebook(false)}
      />

      <FullPosterModal
        event={event}
        isOpen={showFullPoster}
        onClose={() => setShowFullPoster(false)}
      />

      <PosterRestrictionModal
        event={event}
        isOpen={showRestriction}
        onClose={() => setShowRestriction(false)}
        onRegister={(evt) => {
          onClose();
          onRegisterClick(evt);
        }}
      />
    </>
  );
};
