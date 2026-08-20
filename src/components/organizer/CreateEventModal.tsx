import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Upload,
  FileText,
  Image,
  Trophy,
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  Lock,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { Event, SportCategory, RuleItem, EventScheduleItem, ALL_SPORTS } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useSports } from '../../context/SportsContext';
import { STATES_LIST, getCitiesForState } from '../../data/indianLocations';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventToEdit?: Event | null;
}

export const CreateEventModal: React.FC<CreateEventModalProps> = ({
  isOpen,
  onClose,
  eventToEdit,
}) => {
  const { currentUser } = useAuth();
  const { createEvent, updateEvent, submitEventForApproval } = useSports();

  // Verification Check
  const isApprovedOrganizer = Boolean(
    currentUser?.role === 'admin' ||
    currentUser?.isVerified === true ||
    currentUser?.verificationStatus === 'verified'
  );

  const [showPendingAlertModal, setShowPendingAlertModal] = useState(false);

  const [title, setTitle] = useState(eventToEdit?.title || '');
  const [sport, setSport] = useState<SportCategory>(eventToEdit?.sport || 'Badminton');
  const [description, setDescription] = useState(eventToEdit?.description || '');
  const [posterUrl, setPosterUrl] = useState(eventToEdit?.posterUrl || '');
  const [rulebookUrl, setRulebookUrl] = useState(eventToEdit?.rulebookUrl || '');
  const [stateName, setStateName] = useState(eventToEdit?.state || '');
  const [city, setCity] = useState(eventToEdit?.city || '');

  const handleStateChange = (selectedState: string) => {
    setStateName(selectedState);
    setCity('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPosterUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const [venue, setVenue] = useState(eventToEdit?.venue || '');
  const [startDate, setStartDate] = useState(eventToEdit?.startDate || '2026-10-01');
  const [endDate, setEndDate] = useState(eventToEdit?.endDate || '2026-10-03');
  const [registrationDeadline, setRegistrationDeadline] = useState(eventToEdit?.registrationDeadline || '2026-09-25');
  const [entryFee, setEntryFee] = useState<number>(eventToEdit?.entryFee || 500);
  const [prizePool, setPrizePool] = useState<number>(eventToEdit?.prizePool || 100000);
  const [maxParticipants, setMaxParticipants] = useState<number>(eventToEdit?.maxParticipants || 64);

  // Dynamic Rules & Schedule
  const [rules, setRules] = useState<RuleItem[]>(
    eventToEdit?.rules || [
      { id: '1', category: 'General', description: 'Standard national tournament scoring and equipment rules.' },
      { id: '2', category: 'Verification', description: 'Original government photo ID required at gate check-in.' },
    ]
  );

  const [schedule, setSchedule] = useState<EventScheduleItem[]>(
    eventToEdit?.schedule || [
      { time: '08:30 AM', activity: 'Player Registration & ID Verification', venueSection: 'Reception Desk' },
      { time: '10:00 AM', activity: 'First Round Knockout Matches', venueSection: 'Main Arena' },
    ]
  );

  if (!isOpen) return null;

  const handleAddRule = () => {
    setRules([...rules, { id: `${Date.now()}`, category: 'General', description: '' }]);
  };

  const handleRemoveRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const handleAddSchedule = () => {
    setSchedule([...schedule, { time: '12:00 PM', activity: 'Match Session', venueSection: 'Court 1' }]);
  };

  const handleRemoveSchedule = (index: number) => {
    setSchedule(schedule.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent, isDraft: boolean = false) => {
    e.preventDefault();
    if (!currentUser) return;

    // Enforce administrator verification check
    if (!isApprovedOrganizer) {
      setShowPendingAlertModal(true);
      return;
    }

    if (!stateName || !city) {
      alert('Please select both State / UT and Host City.');
      return;
    }

    const eventPayload = {
      title,
      sport,
      organizerId: currentUser.id,
      organizerName: currentUser.organizationName || currentUser.name,
      organizerVerified: !!currentUser.isVerified,
      description,
      posterUrl,
      rulebookUrl,
      city,
      state: stateName,
      venue,
      startDate,
      endDate,
      registrationDeadline,
      entryFee: Number(entryFee),
      prizePool: Number(prizePool),
      maxParticipants: Number(maxParticipants),
      status: (isDraft ? 'draft' : 'pending') as any, // Organizers submit for Admin approval!
      rules,
      schedule,
    };

    if (eventToEdit) {
      updateEvent(eventToEdit.id, eventPayload);
    } else {
      createEvent(eventPayload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[85vh] shadow-2xl border border-blue-900/40 flex flex-col overflow-hidden relative">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-blue-900/40 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-white">
              {eventToEdit ? 'Edit Sports Event' : 'Create & Submit New Tournament'}
            </h3>
            <p className="text-xs text-cyan-300">
              Organizer: {currentUser?.organizationName || currentUser?.name}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prominent Verification Alert Banner (When Unverified / Pending) */}
        {!isApprovedOrganizer && (
          <div
            id="create-event-pending-verification-banner"
            className="p-4 bg-amber-950/40 border-b border-amber-800/60 text-amber-200 flex items-start gap-3.5 shrink-0"
          >
            <div className="p-2 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-xl shadow-xs shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-extrabold text-xs sm:text-sm text-amber-200">
                  Account Pending Verification
                </h4>
                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold uppercase rounded-md">
                  Upload & Publishing Blocked
                </span>
              </div>
              <p className="text-xs font-bold text-amber-300 leading-relaxed">
                Account Pending Verification: You cannot upload or publish tournament events until an administrator verifies and approves your organizer account.
              </p>
              <p className="text-[11px] text-amber-400/90 leading-relaxed">
                Under National Sports Board guidelines, organizer credentials and official club documents must be vetted and verified by a platform administrator before events can be published to athletes.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={(e) => handleSubmit(e, false)} className="flex flex-col overflow-hidden flex-1 relative">
          
          <div className="overflow-y-auto p-6 space-y-6 text-xs text-slate-300 pb-28">
            {/* Step 1: Basic Event Details */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 border-b border-blue-900/40 pb-1">
                1. General Event Specification
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Tournament Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Maharashtra State Badminton Cup 2026"
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Sport Category *</label>
                  <select
                    value={sport}
                    onChange={(e) => setSport(e.target.value as SportCategory)}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden cursor-pointer"
                  >
                    {ALL_SPORTS.map(s => (
                      <option key={s} value={s} className="bg-slate-950 text-slate-100">{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tournament Overview & Format *</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe tournament structure, qualification rounds, BWF/national rules, etc."
                  className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Step 2: Location & Dates */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 border-b border-blue-900/40 pb-1">
                2. Venue, Location & Timings
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">State / UT *</label>
                  <select
                    required
                    value={stateName}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden cursor-pointer"
                  >
                    <option value="" className="bg-slate-950 text-slate-400">Select State / UT</option>
                    {STATES_LIST.map((st) => (
                      <option key={st} value={st} className="bg-slate-950 text-slate-100">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Host City *</label>
                  <select
                    required
                    disabled={!stateName}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden disabled:bg-slate-900/50 disabled:text-slate-600 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <option value="" className="bg-slate-950 text-slate-400">{!stateName ? 'Select State First' : 'Select City / Location'}</option>
                    {getCitiesForState(stateName).map((ct) => (
                      <option key={ct} value={ct} className="bg-slate-950 text-slate-100">
                        {ct}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Venue Address / Stadium *</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Andheri Sports Complex, Field 2"
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">End Date *</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Registration Deadline *</label>
                  <input
                    type="date"
                    required
                    value={registrationDeadline}
                    onChange={(e) => setRegistrationDeadline(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Fees & Prize Pools */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 border-b border-blue-900/40 pb-1">
                3. Entry Fees & Prize Distribution
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Entry Fee (INR ₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={entryFee}
                    onChange={(e) => setEntryFee(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Total Prize Pool (INR ₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={prizePool}
                    onChange={(e) => setPrizePool(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Max Participant Limit *</label>
                  <input
                    type="number"
                    required
                    min={4}
                    value={maxParticipants}
                    onChange={(e) => setMaxParticipants(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 focus:bg-slate-900 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Step 4: Poster & Rulebook Upload (Requirement in UML) */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 border-b border-blue-900/40 pb-1 flex items-center gap-1.5">
                <Upload className="w-4 h-4" /> 4. Upload Poster & Rulebook Documents
              </h4>

              <div>
                <label className="block font-semibold text-slate-300 mb-2">Event Poster Image</label>
                
                {posterUrl ? (
                  <div className="relative w-full h-48 rounded-xl overflow-hidden mb-3 border border-blue-900/40">
                    <img src={posterUrl} alt="Event Poster" className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 flex gap-2">
                      <label className="p-2 bg-slate-900/90 hover:bg-slate-900 text-slate-200 rounded-lg shadow-sm border border-blue-900/40 cursor-pointer transition-colors backdrop-blur-sm">
                        <Upload className="w-4 h-4 text-cyan-400" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPosterUrl('')}
                        className="p-2 bg-slate-900/90 hover:bg-rose-950 text-rose-400 rounded-lg shadow-sm border border-rose-900/40 cursor-pointer transition-colors backdrop-blur-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-32 px-4 py-6 bg-slate-950 hover:bg-slate-900/80 border-2 border-dashed border-blue-900/50 hover:border-cyan-400 rounded-xl cursor-pointer transition-colors group">
                    <div className="p-3 bg-slate-900 border border-blue-900/40 rounded-full shadow-sm mb-2 group-hover:scale-110 transition-transform">
                      <Image className="w-5 h-5 text-cyan-400" />
                    </div>
                    <span className="text-sm font-semibold text-slate-200">Click to upload poster</span>
                    <span className="text-xs text-slate-500 mt-1">JPEG, PNG, WEBP (Max 5MB)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
                
                <input type="text" className="hidden" required value={posterUrl} onChange={() => {}} />
              </div>

              {/* Rulebook Document Builder */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="font-semibold text-slate-300">Tournament Rules & Guidelines</label>
                  <button
                    type="button"
                    onClick={handleAddRule}
                    className="px-2.5 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Add Rule
                  </button>
                </div>

                <div className="space-y-2">
                  {rules.map((rule, index) => (
                    <div key={rule.id || index} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Category (e.g. Attire)"
                        value={rule.category}
                        onChange={(e) => {
                          const updated = [...rules];
                          updated[index].category = e.target.value;
                          setRules(updated);
                        }}
                        className="w-1/3 px-2.5 py-1.5 bg-slate-950 border border-blue-900/50 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:outline-hidden"
                      />
                      <input
                        type="text"
                        placeholder="Rule Description"
                        value={rule.description}
                        onChange={(e) => {
                          const updated = [...rules];
                          updated[index].description = e.target.value;
                          setRules(updated);
                        }}
                        className="flex-1 px-2.5 py-1.5 bg-slate-950 border border-blue-900/50 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveRule(index)}
                        className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-slate-950 border-t border-blue-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.3)]">
            <div>
              <p className="font-bold text-slate-200 flex items-center gap-1.5">
                {!isApprovedOrganizer && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                Submission Workflow
              </p>
              <p className="text-[11px] text-slate-400">
                {!isApprovedOrganizer ? (
                  <span className="text-amber-400 font-semibold">
                    Submission restricted: Administrator account verification required.
                  </span>
                ) : (
                  <>
                    Event will be placed in <strong className="text-amber-400">Pending Approval</strong> state for System Admin verification.
                  </>
                )}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={(e) => {
                  if (!isApprovedOrganizer) {
                    setShowPendingAlertModal(true);
                  } else {
                    handleSubmit(e, true);
                  }
                }}
                className={`px-3.5 py-2 border rounded-xl font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer ${
                  !isApprovedOrganizer
                    ? 'bg-slate-800/50 border-blue-900/20 text-slate-500'
                    : 'bg-slate-800 hover:bg-slate-700 border-blue-900/40 text-slate-200'
                }`}
              >
                Save Draft
              </button>

              <button
                type={isApprovedOrganizer ? 'submit' : 'button'}
                onClick={(e) => {
                  if (!isApprovedOrganizer) {
                    e.preventDefault();
                    setShowPendingAlertModal(true);
                  }
                }}
                className={`px-5 py-2 rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-all cursor-pointer ${
                  !isApprovedOrganizer
                    ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-500/20'
                    : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-blue-500/20'
                }`}
              >
                {!isApprovedOrganizer ? (
                  <>
                    <ShieldAlert className="w-4 h-4" /> Verification Required
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-cyan-300" /> Submit for Approval
                  </>
                )}
              </button>
            </div>
          </div>

        </form>

        {/* Dedicated Alert Modal when unverified organizer tries to publish or clicks alert */}
        {showPendingAlertModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
            <div
              id="account-pending-verification-alert-modal"
              className="bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-amber-600/50 text-slate-100 relative space-y-5"
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-xs mx-auto">
                <ShieldAlert className="w-8 h-8 text-amber-400" />
              </div>

              <div className="text-center space-y-2">
                <span className="px-3 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-extrabold uppercase tracking-wide rounded-full inline-block">
                  Organizer Verification Required
                </span>
                <h3 className="text-lg font-black text-white">
                  Account Pending Verification
                </h3>
                <div className="p-4 bg-amber-950/50 rounded-2xl border border-amber-600/40 text-left">
                  <p className="text-xs font-bold text-amber-200 leading-relaxed">
                    "Account Pending Verification: You cannot upload or publish tournament events until an administrator verifies and approves your organizer account."
                  </p>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pt-1">
                  To protect athlete safety, ensure legitimate prize pool distribution, and uphold national sports standards, only verified organizer accounts can create or publish official tournaments.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-blue-900/40 space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Organizer Account:</span>
                  <span className="font-bold text-slate-100">{currentUser?.organizationName || currentUser?.name}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Current Status:</span>
                  <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold rounded-md uppercase text-[10px]">
                    {currentUser?.verificationStatus || 'Pending Verification'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>Administrator Clearance:</span>
                  <span className="font-semibold text-slate-300">Pending Review</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPendingAlertModal(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-blue-900/30 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Understood
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPendingAlertModal(false);
                    onClose();
                  }}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
