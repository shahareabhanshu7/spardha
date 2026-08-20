import React, { useState } from 'react';
import {
  X,
  QrCode,
  CheckCircle2,
  Download,
  Calendar,
  MapPin,
  Trophy,
  User,
  Hash,
  CreditCard,
  Mail,
  Send,
  Sparkles,
} from 'lucide-react';
import { Registration } from '../../types';
import { useSports } from '../../context/SportsContext';
import { sendRegistrationTicketEmail } from '../../services/googleGmail';
import { addTournamentToGoogleCalendar } from '../../services/googleCalendar';
import { signInWithGoogle, isGoogleConnected } from '../../services/googleAuth';

interface TicketModalProps {
  registration: Registration;
  isOpen: boolean;
  onClose: () => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({ registration, isOpen, onClose }) => {
  const { events } = useSports();
  const [isSendingGmail, setIsSendingGmail] = useState(false);
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const targetEvent = events.find((e) => e.id === registration.eventId);

  const handleSendGmail = async () => {
    if (!targetEvent) return;
    setIsSendingGmail(true);
    setStatusMessage(null);
    try {
      if (!isGoogleConnected()) {
        await signInWithGoogle();
      }
      const res = await sendRegistrationTicketEmail(registration, targetEvent);
      if (res.success) {
        setStatusMessage({ type: 'success', text: `Pass emailed to ${registration.athleteEmail} via Gmail!` });
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Failed to dispatch email' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Gmail dispatch failed' });
    } finally {
      setIsSendingGmail(false);
    }
  };

  const handleSyncCalendar = async () => {
    if (!targetEvent) return;
    setIsSyncingCalendar(true);
    setStatusMessage(null);
    try {
      if (!isGoogleConnected()) {
        await signInWithGoogle();
      }
      const res = await addTournamentToGoogleCalendar(targetEvent, { category: registration.category });
      if (res.success) {
        setStatusMessage({ type: 'success', text: 'Tournament synced to your Google Calendar!' });
      } else {
        setStatusMessage({ type: 'error', text: res.error || 'Failed to sync calendar' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Calendar sync failed' });
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-blue-900/40 overflow-hidden my-8">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-blue-900/40 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm sm:text-base">Event Entry Pass & Confirmation</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 bg-slate-900">
          
          {/* Confirmation Banner */}
          <div className="text-center space-y-1">
            <span className="inline-block px-3 py-1 bg-emerald-950/70 text-emerald-400 text-xs font-bold rounded-full border border-emerald-800/60">
              Registration Confirmed
            </span>
            <h2 className="text-lg font-extrabold text-slate-100 mt-2">{registration.eventTitle}</h2>
            <p className="text-xs text-slate-400">{registration.eventSport} • {registration.category}</p>
          </div>

          {/* Ticket Body Card */}
          <div className="p-5 bg-slate-950 border-2 border-dashed border-blue-900/60 rounded-2xl shadow-xs relative overflow-hidden">
            <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900 border-r border-blue-900/40"></div>
            <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900 border-l border-blue-900/40"></div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-2 text-left w-full sm:w-auto">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="font-bold text-slate-100">{registration.athleteName}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{registration.eventDate}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{registration.eventVenue}, {registration.eventCity}</span>
                </div>
              </div>

              {/* QR Code Simulation */}
              <div className="flex flex-col items-center bg-white p-2.5 rounded-xl border border-slate-700">
                <QrCode className="w-20 h-20 text-slate-950" />
                <span className="text-[10px] font-mono font-bold text-slate-800 mt-1">{registration.ticketCode}</span>
              </div>
            </div>

            {/* Ticket Metadata */}
            <div className="grid grid-cols-2 gap-3 pt-3 text-[11px] text-slate-300">
              <div>
                <span className="text-slate-400 block">Ticket Reference</span>
                <span className="font-mono font-bold text-cyan-300">{registration.ticketCode}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Payment Txn ID</span>
                <span className="font-mono font-bold text-slate-200">{registration.paymentTxnId}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Emergency Contact</span>
                <span className="font-medium text-slate-200">{registration.emergencyContact}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Check-in Status</span>
                <span className={`font-bold ${registration.checkedIn ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {registration.checkedIn ? 'Checked-In at Venue' : 'Pending Gate Check-In'}
                </span>
              </div>
            </div>

          </div>

          {/* Google Workspace Quick Actions */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleSendGmail}
                disabled={isSendingGmail}
                className="py-2 px-3 bg-slate-950 hover:bg-slate-800 border border-blue-900/40 rounded-xl text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                {isSendingGmail ? 'Sending...' : 'Email Pass via Gmail'}
              </button>

              <button
                onClick={handleSyncCalendar}
                disabled={isSyncingCalendar}
                className="py-2 px-3 bg-slate-950 hover:bg-slate-800 border border-blue-900/40 rounded-xl text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                {isSyncingCalendar ? 'Syncing...' : 'Add to Calendar'}
              </button>
            </div>

            {statusMessage && (
              <div
                className={`p-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border ${
                  statusMessage.type === 'success'
                    ? 'bg-emerald-950/60 border-emerald-900/60 text-emerald-300'
                    : 'bg-rose-950/60 border-rose-900/60 text-rose-300'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{statusMessage.text}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => window.print()}
              className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-cyan-300" /> Download / Print E-Pass
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-blue-900/30 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
