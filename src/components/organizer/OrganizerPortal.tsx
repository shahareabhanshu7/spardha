import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  Calendar,
  Users,
  Trophy,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Edit3,
  FileText,
  Upload,
  CheckCircle,
  XCircle,
  Award,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSports } from '../../context/SportsContext';
import { Event } from '../../types';
import { CreateEventModal } from './CreateEventModal';
import { ManageParticipantsModal } from './ManageParticipantsModal';
import { PublishResultModal } from './PublishResultModal';
import { UserAvatar } from '../common/UserAvatar';

interface OrganizerPortalProps {
  onOpenWorkspace?: (tab?: 'calendar' | 'gmail' | 'contacts' | 'maps', targetEvt?: Event | null) => void;
}

export const OrganizerPortal: React.FC<OrganizerPortalProps> = React.memo(({ onOpenWorkspace }) => {
  const { currentUser } = useAuth();
  const { events, submitEventForApproval } = useSports();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [managingEvent, setManagingEvent] = useState<Event | null>(null);
  const [publishingEvent, setPublishingEvent] = useState<Event | null>(null);

  // Filter events organized by current user (Memoized)
  const myEvents = useMemo(() => {
    if (!currentUser) return [];
    return events.filter(
      (e) => e.organizerId === currentUser.id || e.organizerName === currentUser.organizationName
    );
  }, [events, currentUser]);

  const isVerified = Boolean(
    currentUser?.role === 'admin' ||
    currentUser?.isVerified === true ||
    currentUser?.verificationStatus === 'verified'
  );

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Organizer Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-blue-900/40">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 -top-10 w-64 h-64 bg-blue-600/15 rounded-full blur-2xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          
          <div className="flex items-center gap-4">
            <UserAvatar
              src={currentUser?.avatar}
              name={currentUser?.name}
              className="w-16 h-16 rounded-2xl border-2 border-cyan-400/50 shadow-lg shadow-cyan-500/10 shrink-0"
            />
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 bg-cyan-500/10 text-cyan-300 border border-cyan-400/30 rounded-full text-xs font-semibold flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-cyan-400" /> Organizer Portal Package
                </span>

                {isVerified ? (
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Organizer Account
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Verification Pending
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white">
                {currentUser?.organizationName || currentUser?.name || 'Tournament Organizer Dashboard'}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed">
                Create official sports events, upload poster graphics & rulebook PDFs, submit tournaments for Admin approval, manage athlete rosters, and publish official leaderboards.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => {
                setEditingEvent(null);
                setIsCreateOpen(true);
              }}
              className="px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-extrabold text-xs rounded-2xl shadow-lg shadow-blue-500/20 hover:shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 text-cyan-300" /> Create & Submit Event
            </button>
          </div>

        </div>
      </div>

      {/* Verification Warning Banner for Unverified Organizers */}
      {!isVerified && (
        <div id="organizer-pending-verification-alert-banner" className="p-4 bg-amber-950/60 border border-amber-800/60 rounded-2xl flex items-start gap-3.5 text-xs text-amber-200 shadow-lg">
          <div className="p-2 bg-amber-500 text-slate-950 rounded-xl shadow-xs shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2">
              <p className="font-extrabold text-xs sm:text-sm text-amber-100">
                Account Pending Verification
              </p>
              <span className="px-2 py-0.5 bg-amber-900/80 text-amber-300 border border-amber-700/60 text-[10px] font-bold uppercase rounded-md">
                Event Creation Locked
              </span>
            </div>
            <p className="text-xs font-bold text-amber-300 leading-relaxed">
              Account Pending Verification: You cannot upload or publish tournament events until an administrator verifies and approves your organizer account.
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Under Spardha & National Sports Board rules, your organizer credentials and organization documents are pending administrator verification. Switch to the <strong>Admin Portal</strong> using the role switcher to approve this organizer account instantly for testing.
            </p>
          </div>
        </div>
      )}

      {/* Organizer Events Table / Cards */}
      <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Hosted Tournaments ({myEvents.length})
            </h3>
            <p className="text-xs text-slate-400">Track event approval pipeline, participant registrations, and results</p>
          </div>
        </div>

        {myEvents.length === 0 ? (
          <div className="text-center py-12 bg-slate-950/70 rounded-xl border border-dashed border-slate-800 space-y-3">
            <Building2 className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-xs font-bold text-slate-300">No hosted events found under this account</p>
            <p className="text-[11px] text-slate-500">Click below to create your first tournament and submit for approval.</p>
            <button
              onClick={() => {
                setEditingEvent(null);
                setIsCreateOpen(true);
              }}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-blue-500/20"
            >
              Host a Sports Event
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myEvents.map((evt) => {
              const isApproved = evt.status === 'approved';
              const isPending = evt.status === 'pending';
              const isRejected = evt.status === 'rejected';
              const isCompleted = evt.status === 'completed';
              const isDraft = evt.status === 'draft';

              return (
                <div
                  key={evt.id}
                  className="bg-slate-950 rounded-2xl border border-blue-900/40 overflow-hidden shadow-md hover:shadow-xl hover:border-cyan-500/40 transition-all flex flex-col justify-between"
                >
                  {/* Poster Thumbnail */}
                  <div className="relative h-40 bg-slate-950">
                    <img src={evt.posterUrl} alt={evt.title} className="w-full h-full object-cover opacity-85" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent"></div>

                    {/* Status Badge */}
                    <div className="absolute top-3 left-3">
                      {isApproved && (
                        <span className="px-2.5 py-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded-full flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Approved & Live
                        </span>
                      )}
                      {isPending && (
                        <span className="px-2.5 py-0.5 bg-amber-500 text-slate-950 text-[10px] font-bold rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Pending Admin Approval
                        </span>
                      )}
                      {isRejected && (
                        <span className="px-2.5 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      )}
                      {isCompleted && (
                        <span className="px-2.5 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center gap-1">
                          <Trophy className="w-3 h-3" /> Results Published
                        </span>
                      )}
                      {isDraft && (
                        <span className="px-2.5 py-0.5 bg-slate-800 text-slate-200 border border-slate-700 text-[10px] font-bold rounded-full">
                          Draft Mode
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <span className="text-[10px] text-cyan-300 font-bold uppercase">{evt.sport} • {evt.city}</span>
                      <h4 className="font-extrabold text-sm line-clamp-1 text-slate-100">{evt.title}</h4>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3 text-xs text-slate-300 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <p className="flex items-center gap-1.5 text-slate-200 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" /> {evt.startDate} to {evt.endDate}
                      </p>
                      <p className="flex items-center gap-1.5 text-slate-400">
                        <Users className="w-3.5 h-3.5 text-slate-500" />
                        <strong className="text-cyan-400">{evt.currentParticipantsCount}</strong> registered of {evt.maxParticipants} seats
                      </p>
                    </div>

                    {isRejected && evt.rejectionReason && (
                      <p className="p-2 bg-rose-950/60 border border-rose-900/60 rounded text-[11px] text-rose-300">
                        Rejection reason: {evt.rejectionReason}
                      </p>
                    )}

                    {/* Organizer Actions per UML Workflow */}
                    <div className="pt-3 border-t border-slate-800 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            setEditingEvent(evt);
                            setIsCreateOpen(true);
                          }}
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-blue-900/40 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-cyan-400" /> Edit Details
                        </button>

                        <button
                          onClick={() => setManagingEvent(evt)}
                          className="px-2.5 py-1.5 bg-blue-950 hover:bg-blue-900 text-cyan-300 border border-blue-800/60 rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5 text-cyan-400" /> Roster ({evt.currentParticipantsCount})
                        </button>
                      </div>

                      {isDraft && (
                        <button
                          onClick={() => submitEventForApproval(evt.id)}
                          className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          Submit Event for Approval <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {(isApproved || isCompleted) && (
                        <button
                          onClick={() => setPublishingEvent(evt)}
                          className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trophy className="w-3.5 h-3.5" /> Publish Tournament Results
                        </button>
                      )}
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateEventModal
        isOpen={isCreateOpen}
        eventToEdit={editingEvent}
        onClose={() => {
          setIsCreateOpen(false);
          setEditingEvent(null);
        }}
      />

      <ManageParticipantsModal
        event={managingEvent}
        isOpen={!!managingEvent}
        onClose={() => setManagingEvent(null)}
        onOpenWorkspace={onOpenWorkspace}
      />

      <PublishResultModal
        event={publishingEvent}
        isOpen={!!publishingEvent}
        onClose={() => setPublishingEvent(null)}
      />

    </div>
  );
});

OrganizerPortal.displayName = 'OrganizerPortal';
