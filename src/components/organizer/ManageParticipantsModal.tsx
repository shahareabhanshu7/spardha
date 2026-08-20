import React, { useState, useMemo } from 'react';
import {
  X,
  Users,
  CheckCircle,
  Search,
  Download,
  ShieldCheck,
  Mail,
  Phone,
  Send,
  UserPlus,
  CheckCircle2,
} from 'lucide-react';
import { Event, Registration } from '../../types';
import { useSports } from '../../context/SportsContext';
import { useDebounce } from '../../hooks/useDebounce';
import { createGoogleContact } from '../../services/googleContacts';
import { isGoogleConnected, signInWithGoogle } from '../../services/googleAuth';

interface ManageParticipantsModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenWorkspace?: (tab?: 'calendar' | 'gmail' | 'contacts' | 'maps', targetEvt?: Event | null) => void;
}

export const ManageParticipantsModal: React.FC<ManageParticipantsModalProps> = React.memo(({
  event,
  isOpen,
  onClose,
  onOpenWorkspace,
}) => {
  const { registrations, toggleParticipantCheckIn } = useSports();
  const [search, setSearch] = useState('');
  const [savedContacts, setSavedContacts] = useState<Record<string, boolean>>({});
  const debouncedSearch = useDebounce(search, 250);

  const eventRegistrations = useMemo(() => {
    if (!event) return [];
    return registrations.filter((r) => r.eventId === event.id);
  }, [registrations, event]);

  const filteredRegistrations = useMemo(() => {
    const q = debouncedSearch.toLowerCase().trim();
    if (!q) return eventRegistrations;
    return eventRegistrations.filter(
      (r) =>
        r.athleteName.toLowerCase().includes(q) ||
        r.ticketCode.toLowerCase().includes(q) ||
        r.athleteEmail.toLowerCase().includes(q)
    );
  }, [eventRegistrations, debouncedSearch]);

  if (!isOpen || !event) return null;

  const handleSaveContact = async (reg: Registration) => {
    try {
      if (!isGoogleConnected()) {
        await signInWithGoogle();
      }
      const res = await createGoogleContact({
        name: reg.athleteName,
        email: reg.athleteEmail,
        phone: reg.athletePhone,
        organization: `${event.title} - ${reg.category}`,
      });
      if (res.success) {
        setSavedContacts((prev) => ({ ...prev, [reg.id]: true }));
      } else {
        alert(res.error || 'Failed to save to Google Contacts');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to save contact');
    }
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      ['Ticket Code,Name,Email,Phone,Category,Status,Checked In']
        .concat(
          eventRegistrations.map(
            (r) =>
              `${r.ticketCode},${r.athleteName},${r.athleteEmail},${r.athletePhone},${r.category},${r.status},${
                r.checkedIn ? 'Yes' : 'No'
              }`
          )
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${event.title.replace(/\s+/g, '_')}_Participants.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-blue-900/40 overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-blue-900/40 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white">Manage Registered Participants</h3>
              <p className="text-xs text-cyan-300">{event.title} ({eventRegistrations.length} Athletes)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4 text-xs text-slate-300">
          
          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-950 p-3 rounded-xl border border-blue-900/40">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search athlete by name, email, or ticket reference code..."
                className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onOpenWorkspace && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenWorkspace('gmail', event);
                  }}
                  className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-blue-500/20"
                  title="Broadcast notification to all registered athletes via Gmail"
                >
                  <Send className="w-3.5 h-3.5 text-cyan-300" /> Broadcast via Gmail
                </button>
              )}

              <button
                onClick={handleExportCSV}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-lg flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer shadow-sm shadow-emerald-500/20"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="border border-blue-900/40 rounded-xl overflow-hidden bg-slate-950">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 border-b border-blue-900/40 text-slate-300 font-bold">
                  <th className="p-3">Ticket Code</th>
                  <th className="p-3">Athlete Details</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Check-In Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-900/30">
                {filteredRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500 italic">
                      No participants registered yet for this event.
                    </td>
                  </tr>
                ) : (
                  filteredRegistrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-slate-900/70 transition-colors">
                      <td className="p-3 font-mono font-bold text-cyan-400">{reg.ticketCode}</td>
                      <td className="p-3">
                        <p className="font-bold text-slate-100">{reg.athleteName}</p>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-500" /> {reg.athleteEmail}
                        </p>
                        {reg.athletePhone && (
                          <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-slate-500" /> {reg.athletePhone}
                          </p>
                        )}
                      </td>
                      <td className="p-3 font-medium text-slate-300">{reg.category}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            reg.checkedIn
                              ? 'bg-emerald-950/80 border border-emerald-700/60 text-emerald-300'
                              : 'bg-amber-950/80 border border-amber-700/60 text-amber-300'
                          }`}
                        >
                          {reg.checkedIn ? 'Checked In' : 'Gate Pending'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleSaveContact(reg)}
                            disabled={savedContacts[reg.id]}
                            className={`p-1.5 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                              savedContacts[reg.id]
                                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-blue-900/40'
                            }`}
                            title="Save athlete to Google Contacts"
                          >
                            {savedContacts[reg.id] ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <UserPlus className="w-3.5 h-3.5 text-cyan-400" />
                            )}
                          </button>

                          <button
                            onClick={() => toggleParticipantCheckIn(reg.id)}
                            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                              reg.checkedIn
                                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-blue-900/40'
                                : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-xs'
                            }`}
                          >
                            {reg.checkedIn ? 'Undo Check-In' : 'Gate Check-In'}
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

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950 border-t border-blue-900/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-blue-900/40 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
          >
            Close Participant Register
          </button>
        </div>

      </div>
    </div>
  );
});

ManageParticipantsModal.displayName = 'ManageParticipantsModal';
