import React, { useState } from 'react';
import { X, CheckCircle2, ShieldAlert, CreditCard, ArrowRight } from 'lucide-react';
import { Event, Registration } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useSports } from '../../context/SportsContext';
import { PaymentCheckoutModal } from './PaymentCheckoutModal';

interface EventRegisterModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (registration: Registration) => void;
}

export const EventRegisterModal: React.FC<EventRegisterModalProps> = ({
  event,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { currentUser } = useAuth();
  const { registerForEvent } = useSports();

  const [athleteName, setAthleteName] = useState(currentUser?.name || 'Aarav Sharma');
  const [athleteEmail, setAthleteEmail] = useState(currentUser?.email || 'aarav.sharma@example.in');
  const [athletePhone, setAthletePhone] = useState(currentUser?.phone || '+91 98200 11223');
  const [age, setAge] = useState(22);
  const [category, setCategory] = useState('Open Category');
  const [emergencyContact, setEmergencyContact] = useState('+91 98200 00000 (Parent)');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  if (!isOpen || !event) return null;

  const performRegistration = async (paymentTxnId?: string) => {
    if (!currentUser) return;
    setIsSubmitting(true);
    try {
      const reg = await registerForEvent({
        eventId: event.id,
        athleteId: currentUser.id,
        athleteName,
        athleteEmail,
        athletePhone,
        age: Number(age),
        category,
        emergencyContact,
        notes,
        paymentTxnId,
      });
      setIsSubmitting(false);
      setShowPaymentModal(false);
      onClose();
      onSuccess(reg);
    } catch (error) {
      console.error("Registration failed:", error);
      alert("Registration failed.");
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    if (event.entryFee > 0) {
      setShowPaymentModal(true);
    } else {
      await performRegistration();
    }
  };

  const handlePaymentSuccess = async (txnId: string) => {
    await performRegistration(txnId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl border border-blue-900/40 overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-blue-900/40 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-white">Event Registration Form</h3>
            <p className="text-xs text-cyan-300">{event.title}</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden flex-1 relative">
          
          <div className="overflow-y-auto p-6 space-y-4 text-xs text-slate-300 pb-24">
            {/* Summary Banner */}
            <div className="p-3 bg-slate-950 border border-blue-900/40 rounded-xl flex justify-between items-center">
              <div>
                <span className="font-bold text-slate-100 block">{event.sport} • {event.city}</span>
                <span className="text-[11px] text-slate-400">{event.startDate} • {event.venue}</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-slate-400 block">Entry Fee</span>
                <span className="text-sm font-black text-cyan-400">
                  {event.entryFee === 0 ? 'FREE' : `₹${event.entryFee.toLocaleString('en-IN')}`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Athlete Full Name *</label>
                <input
                  type="text"
                  required
                  value={athleteName}
                  onChange={(e) => setAthleteName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={athleteEmail}
                  onChange={(e) => setAthleteEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Age *</label>
                <input
                  type="number"
                  required
                  min={10}
                  max={80}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Mobile Number *</label>
                <input
                  type="text"
                  required
                  value={athletePhone}
                  onChange={(e) => setAthletePhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden cursor-pointer"
                >
                  <option value="Open Category" className="bg-slate-950 text-slate-100">Open Category</option>
                  <option value="Under-19 (U-19)" className="bg-slate-950 text-slate-100">Under-19 (U-19)</option>
                  <option value="Under-17 (U-17)" className="bg-slate-950 text-slate-100">Under-17 (U-17)</option>
                  <option value="Seniors 35+" className="bg-slate-950 text-slate-100">Seniors 35+</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1">Emergency Contact Person & Phone *</label>
              <input
                type="text"
                required
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="e.g. Ramesh Sharma (Father) - +91 98000 00000"
                className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1">Special Requirements / T-Shirt Size / Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Size M, Left-handed court preference"
                className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
              />
            </div>

            {/* Payment Gateway Mock */}
            <div className="p-3 bg-emerald-950/60 border border-emerald-800/60 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="font-bold text-emerald-200">UPI / Card Gateway Simulated</p>
                  <p className="text-[10px] text-emerald-400">Instant registration ticket generated upon submission</p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-400">Verified Gateway</span>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 bg-slate-950 border-t border-blue-900/40 flex items-center justify-end gap-3 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.3)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-blue-900/30 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                'Processing Registration...'
              ) : (
                <>
                  Confirm Registration ({event.entryFee === 0 ? 'FREE' : `Pay ₹${event.entryFee}`}) <ArrowRight className="w-4 h-4 text-cyan-300" />
                </>
              )}
            </button>
          </div>

        </form>

      </div>
      
      <PaymentCheckoutModal
        isOpen={showPaymentModal}
        event={event}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};
