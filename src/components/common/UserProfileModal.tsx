import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  Building2,
  Ticket,
  Trophy,
  CheckCircle2,
  Clock,
  QrCode,
  ArrowRight,
  LogOut,
  AlertCircle,
  Edit3,
  Save,
  RotateCcw,
  Camera,
  Upload,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';
import { User, UserRole, Registration } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useSports } from '../../context/SportsContext';
import { STATES_LIST, getCitiesForState } from '../../data/indianLocations';
import { UserAvatar } from './UserAvatar';
import { TicketModal } from './TicketModal';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExploreEvents?: () => void;
  initialTab?: 'passes' | 'details' | 'hosted' | 'edit';
}

const DEFAULT_AVATAR_FALLBACK =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';

export const UserProfileModal: React.FC<UserProfileModalProps> = React.memo(({
  isOpen,
  onClose,
  onExploreEvents,
  initialTab = 'passes',
}) => {
  const { currentUser, logout, updateUserProfile } = useAuth();
  const { registrations, events } = useSports();
  const [selectedTicket, setSelectedTicket] = useState<Registration | null>(null);
  const [activeTab, setActiveTab] = useState<'passes' | 'details' | 'hosted'>(
    initialTab === 'edit' || initialTab === 'passes' ? 'passes' : initialTab
  );
  const [isEditing, setIsEditing] = useState(initialTab === 'edit');

  // Edit form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [city, setCity] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoUploadSuccess, setPhotoUploadSuccess] = useState(false);

  const photoTimerRef = useRef<NodeJS.Timeout | null>(null);
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // File input ref for Gallery / Device upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Edit status indicators
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  // Logout confirmation state
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (photoTimerRef.current) clearTimeout(photoTimerRef.current);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  // Sync form state when currentUser changes or modal opens
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setPhone(currentUser.phone || '');
      const userState = currentUser.state || 'Maharashtra';
      setSelectedState(userState);
      setCity(currentUser.city || (getCitiesForState(userState)[0] || 'Mumbai'));
      setOrganizationName(currentUser.organizationName || '');
      setAvatar(currentUser.avatar || DEFAULT_AVATAR_FALLBACK);
    }
  }, [currentUser, isOpen]);

  // Handle state dropdown changes and cascade to cities
  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    const availableCities = getCitiesForState(newState);
    if (availableCities.length > 0) {
      setCity(availableCities[0]);
    } else {
      setCity('');
    }
  };

  // Convert uploaded image file to optimized Base64 Data URL
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (JPG, PNG, WEBP, etc.).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setFormError('Image size exceeds 8MB. Please choose a smaller photo.');
      return;
    }

    setIsProcessingPhoto(true);
    setFormError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      const rawDataUrl = event.target?.result as string;
      if (!rawDataUrl) {
        setIsProcessingPhoto(false);
        return;
      }

      // Optimize image dimensions for smooth local storage and fast rendering
      const img = new Image();
      img.onload = () => {
        const maxDim = 360;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
          setAvatar(compressedDataUrl);
        } else {
          setAvatar(rawDataUrl);
        }
        setIsProcessingPhoto(false);
        setPhotoUploadSuccess(true);
        if (photoTimerRef.current) clearTimeout(photoTimerRef.current);
        photoTimerRef.current = setTimeout(() => setPhotoUploadSuccess(false), 3000);
      };
      img.onerror = () => {
        setAvatar(rawDataUrl);
        setIsProcessingPhoto(false);
        setPhotoUploadSuccess(true);
        if (photoTimerRef.current) clearTimeout(photoTimerRef.current);
        photoTimerRef.current = setTimeout(() => setPhotoUploadSuccess(false), 3000);
      };
      img.src = rawDataUrl;
    };
    reader.onerror = () => {
      setFormError('Failed to read selected image file from device storage.');
      setIsProcessingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  // Reset form changes
  const handleResetForm = () => {
    if (currentUser) {
      setName(currentUser.name || '');
      setPhone(currentUser.phone || '');
      setSelectedState(currentUser.state || 'Maharashtra');
      setCity(currentUser.city || '');
      setOrganizationName(currentUser.organizationName || '');
      setAvatar(currentUser.avatar || DEFAULT_AVATAR_FALLBACK);
      setFormError('');
    }
  };

  // Save profile changes
  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setFormError('');

    if (!name.trim()) {
      setFormError('Full Name cannot be empty.');
      return;
    }

    if (!selectedState) {
      setFormError('Please select a State or Union Territory.');
      return;
    }

    if (!city.trim()) {
      setFormError('Please select or enter your City / Location.');
      return;
    }

    if (currentUser.role === 'organizer' && !organizationName.trim()) {
      setFormError('Please enter your Organization or Sports Club name.');
      return;
    }

    setIsSaving(true);

    try {
      const updated = await updateUserProfile(currentUser.id, {
        name: name.trim(),
        phone: phone.trim() || undefined,
        state: selectedState,
        city: city.trim(),
        organizationName: organizationName.trim() || undefined,
        avatar: avatar.trim() || undefined,
      });

      if (updated) {
        setSaveSuccess(true);
        setIsEditing(false);
        // Auto-dismiss toast after 4 seconds
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(() => {
          setSaveSuccess(false);
        }, 4000);
      } else {
        setFormError('Failed to save profile changes. Please try again.');
      }
    } catch {
      setFormError('An unexpected error occurred while updating your profile.');
    } finally {
      setIsSaving(false);
    }
  };



  const handleRequestLogout = () => {
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      setShowLogoutConfirm(false);
      onClose();
      setIsLoggingOut(false);
    } catch {
      setIsLoggingOut(false);
    }
  };

  const handleCancelLogout = () => {
    if (!isLoggingOut) {
      setShowLogoutConfirm(false);
    }
  };

  // Memoize registrations belonging to this user
  const userRegistrations = useMemo(() => {
    if (!currentUser) return [];
    return registrations.filter(
      (r) =>
        r.athleteId === currentUser.id ||
        (currentUser.email && r.athleteEmail?.toLowerCase() === currentUser.email.toLowerCase())
    );
  }, [registrations, currentUser]);

  // Memoize events organized by this user if organizer
  const organizedEvents = useMemo(() => {
    if (!currentUser) return [];
    return events.filter((e) => e.organizerId === currentUser.id);
  }, [events, currentUser]);

  if (!isOpen || !currentUser) return null;

  const getRoleBadge = (role: UserRole, isVerified?: boolean) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-950/80 text-purple-300 border border-purple-800/60 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> Authorized Admin
          </span>
        );
      case 'organizer':
        return isVerified ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 shadow-2xs">
            <Building2 className="w-3.5 h-3.5 text-emerald-400" /> Verified Organizer
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-950/80 text-amber-300 border border-amber-800/60 shadow-2xs">
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" /> Organizer (Pending Verification)
          </span>
        );
      case 'athlete':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-950/80 text-cyan-300 border border-blue-800/60 shadow-2xs">
            <UserIcon className="w-3.5 h-3.5 text-cyan-400" /> Athlete Member
          </span>
        );
    }
  };

  const getStatusBadge = (status: Registration['status'], checkedIn: boolean) => {
    if (checkedIn) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/60">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Checked-In
        </span>
      );
    }
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-950/80 text-cyan-300 border border-blue-800/60">
            <CheckCircle2 className="w-3 h-3 text-cyan-400" /> Confirmed
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/60">
            <Clock className="w-3 h-3 text-amber-400" /> Pending
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-950/80 text-rose-300 border border-rose-800/60">
            Cancelled
          </span>
        );
      default:
        return null;
    }
  };

  const formattedDate = currentUser.createdAt
    ? new Date(currentUser.createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Active Member';

  const citiesList = getCitiesForState(selectedState);
  const isBase64Avatar = avatar.startsWith('data:image/');

  return (
    <>
      <div
        id="user-profile-modal-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          id="user-profile-modal-container"
          className="bg-slate-900 rounded-2xl sm:rounded-3xl max-w-2xl w-full shadow-2xl border border-blue-900/40 overflow-hidden my-6 transition-all"
        >
          {/* Top Modal Header */}
          <div className="px-6 py-4 bg-slate-950 text-white flex items-center justify-between border-b border-blue-900/40">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/20">
                <UserIcon className="w-4 h-4 text-cyan-200" />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-white">My Account & Passes</h3>
                <p className="text-[11px] text-slate-400">Manage your profile, tournament registrations, and e-passes</p>
              </div>
            </div>
            <button
              id="close-profile-modal-btn"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer border border-blue-900/30"
              title="Close profile"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            {/* Global Success Notification Toast */}
            {saveSuccess && (
              <div
                id="profile-save-success-toast"
                className="p-4 bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 rounded-2xl flex items-start justify-between gap-3 shadow-xs animate-fade-in"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-emerald-200">Profile Updated Successfully!</h5>
                    <p className="text-[11px] text-emerald-400 mt-0.5">
                      Your changes have been saved to your persistent account and synchronized in real-time across the platform.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSaveSuccess(false)}
                  className="text-emerald-400 hover:text-emerald-200 p-1 rounded-lg hover:bg-emerald-900/60 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* User Profile Hero Card */}
            <div className="bg-gradient-to-br from-blue-950/60 via-slate-950 to-slate-900 p-5 rounded-2xl border border-blue-900/50 shadow-xs relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                {/* Avatar */}
                <div className="relative shrink-0 group">
                  <UserAvatar
                    src={currentUser.avatar}
                    name={currentUser.name}
                    className="w-20 h-20 rounded-2xl border-2 border-cyan-500/40 shadow-md"
                    iconClassName="w-8 h-8 text-slate-400"
                  />
                  <div className="absolute -bottom-1.5 -right-1.5">
                    {currentUser.role === 'admin' ? (
                      <span className="w-6 h-6 rounded-full bg-purple-600 border-2 border-slate-900 text-white flex items-center justify-center shadow-xs">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </span>
                    ) : currentUser.role === 'organizer' ? (
                      <span className="w-6 h-6 rounded-full bg-emerald-600 border-2 border-slate-900 text-white flex items-center justify-center shadow-xs">
                        <Building2 className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="w-6 h-6 rounded-full bg-blue-600 border-2 border-slate-900 text-white flex items-center justify-center shadow-xs">
                        <Trophy className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Main Details */}
                <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-100 truncate">{currentUser.name}</h2>
                      <div className="mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        {getRoleBadge(currentUser.role, currentUser.isVerified)}
                        {currentUser.organizationName && (
                          <span className="text-xs text-cyan-300 font-semibold bg-slate-900 px-2.5 py-0.5 rounded-full border border-blue-900/50 shadow-2xs">
                            🏢 {currentUser.organizationName}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quick Edit Profile Action Button */}
                    <button
                      id="hero-edit-profile-btn"
                      type="button"
                      onClick={() => {
                        if (isEditing) {
                          handleResetForm();
                          setIsEditing(false);
                        } else {
                          setIsEditing(true);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                        isEditing
                          ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                          : 'bg-slate-900 hover:bg-slate-850 text-cyan-300 border border-blue-900/50 hover:border-cyan-500/50'
                      }`}
                    >
                      {isEditing ? (
                        <>
                          <X className="w-3.5 h-3.5 text-slate-400" />
                          Cancel Editing
                        </>
                      ) : (
                        <>
                          <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                          Edit Profile
                        </>
                      )}
                    </button>
                  </div>

                  {/* Contact Info Pills */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-slate-300">
                    {currentUser.email && (
                      <div className="flex items-center justify-center sm:justify-start gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="truncate">{currentUser.email}</span>
                      </div>
                    )}
                    {currentUser.phone && (
                      <div className="flex items-center justify-center sm:justify-start gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>{currentUser.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-center sm:justify-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>
                        {currentUser.city}
                        {currentUser.state ? `, ${currentUser.state}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-center sm:justify-start gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>Joined: {formattedDate}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Metrics Bar */}
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-blue-900/40 text-center">
                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-blue-900/40 shadow-2xs">
                  <span className="text-[11px] font-semibold text-slate-400 block">Registered Passes</span>
                  <span className="text-lg font-black text-cyan-400">{userRegistrations.length}</span>
                </div>
                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-blue-900/40 shadow-2xs">
                  <span className="text-[11px] font-semibold text-slate-400 block">Checked-In</span>
                  <span className="text-lg font-black text-emerald-400">
                    {userRegistrations.filter((r) => r.checkedIn).length}
                  </span>
                </div>
                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-blue-900/40 shadow-2xs">
                  <span className="text-[11px] font-semibold text-slate-400 block">
                    {currentUser.role === 'organizer' ? 'Hosted Events' : 'Account Status'}
                  </span>
                  <span className="text-lg font-black text-slate-200">
                    {currentUser.role === 'organizer' ? (
                      organizedEvents.length
                    ) : (
                      <span className="text-xs font-bold text-emerald-400 uppercase">Active</span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {!isEditing ? (
              <>
                {/* Navigation Tabs */}
                <div className="flex items-center border-b border-blue-900/40 overflow-x-auto no-scrollbar space-x-3 text-xs font-bold">
                  <button
                    id="profile-tab-passes"
                    onClick={() => setActiveTab('passes')}
                    className={`pb-2.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      activeTab === 'passes'
                        ? 'border-cyan-400 text-cyan-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    Tournament Passes ({userRegistrations.length})
                  </button>

                  {currentUser.role === 'organizer' && (
                    <button
                      id="profile-tab-hosted"
                      onClick={() => setActiveTab('hosted')}
                      className={`pb-2.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                        activeTab === 'hosted'
                          ? 'border-cyan-400 text-cyan-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      My Organized Events ({organizedEvents.length})
                    </button>
                  )}

                  <button
                    id="profile-tab-details"
                    onClick={() => setActiveTab('details')}
                    className={`pb-2.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      activeTab === 'details'
                        ? 'border-cyan-400 text-cyan-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    Account Info & Security
                  </button>
                </div>

                {/* TAB 1: Registered Tournament Passes */}
                {activeTab === 'passes' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                        My Registered Tournaments & Entry Passes
                      </h4>
                      {userRegistrations.length > 0 && (
                        <span className="text-[11px] text-slate-400">Click a pass to view QR code</span>
                      )}
                    </div>

                    {userRegistrations.length === 0 ? (
                      <div className="p-8 text-center bg-slate-950 rounded-2xl border border-dashed border-blue-900/40 space-y-3">
                        <div className="w-12 h-12 rounded-full bg-blue-950 text-cyan-400 mx-auto flex items-center justify-center border border-blue-900/60 shadow-xs">
                          <Ticket className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-200">No Tournament Passes Yet</p>
                          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                            You haven't registered for any tournaments yet. Explore live sports events and grab your official entry pass!
                          </p>
                        </div>
                        {onExploreEvents && (
                          <button
                            onClick={() => {
                              onClose();
                              onExploreEvents();
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-colors cursor-pointer"
                          >
                            <Trophy className="w-3.5 h-3.5 text-cyan-300" /> Explore Sports Tournaments
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {userRegistrations.map((reg) => (
                          <div
                            key={reg.id}
                            className="p-4 bg-slate-950 hover:bg-slate-850 rounded-2xl border border-blue-900/40 hover:border-cyan-500/40 transition-all shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                          >
                            <div className="space-y-1.5 flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[11px] font-bold rounded-md border border-slate-700">
                                  {reg.eventSport}
                                </span>
                                <span className="text-xs font-semibold text-cyan-300">{reg.category}</span>
                                {getStatusBadge(reg.status, reg.checkedIn)}
                              </div>
                              <h5 className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 transition-colors truncate">
                                {reg.eventTitle}
                              </h5>
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-slate-500" /> {reg.eventDate}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-slate-500" /> {reg.eventVenue}, {reg.eventCity}
                                </span>
                                <span className="font-mono text-cyan-400 font-bold text-[11px]">
                                  Pass #{reg.ticketCode}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                              <button
                                id={`view-pass-btn-${reg.id}`}
                                onClick={() => setSelectedTicket(reg)}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-colors cursor-pointer"
                              >
                                <QrCode className="w-3.5 h-3.5 text-cyan-300" /> View E-Pass
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: Hosted Tournaments (for organizers) */}
                {activeTab === 'hosted' && currentUser.role === 'organizer' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                        Tournaments Organized by {currentUser.name}
                      </h4>
                      <span className="text-[11px] text-slate-400">{organizedEvents.length} Events Total</span>
                    </div>

                    {organizedEvents.length === 0 ? (
                      <div className="p-8 text-center bg-slate-950 rounded-2xl border border-dashed border-blue-900/40 space-y-2">
                        <Building2 className="w-10 h-10 text-slate-500 mx-auto" />
                        <p className="text-xs font-bold text-slate-300">No Tournaments Created Yet</p>
                        <p className="text-xs text-slate-500">
                          Use the Organizer Dashboard to create and publish your first tournament.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {organizedEvents.map((evt) => (
                          <div
                            key={evt.id}
                            className="p-3.5 bg-slate-950 rounded-xl border border-blue-900/40 flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-100">{evt.title}</span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    evt.status === 'approved'
                                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                      : evt.status === 'pending'
                                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                                  }`}
                                >
                                  {evt.status}
                                </span>
                              </div>
                              <p className="text-slate-400 mt-0.5">
                                {evt.sport} • {evt.city} • {evt.startDate} • {evt.currentParticipantsCount} Participants
                              </p>
                            </div>
                            <span className="font-bold text-cyan-400">
                              {evt.entryFee === 0 ? 'Free' : `₹${evt.entryFee}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: Account Info & Verification Security */}
                {activeTab === 'details' && (
                  <div className="space-y-4 text-xs text-slate-300">
                    <div className="bg-slate-950 p-4 rounded-2xl border border-blue-900/40 space-y-3">
                      <h4 className="font-bold text-slate-100 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-cyan-400" /> Account Security & Role Verification
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-300">
                        <div className="bg-slate-900 p-3 rounded-xl border border-blue-900/40">
                          <span className="text-[11px] text-slate-400 block">Official ID</span>
                          <span className="font-mono font-bold text-slate-100">{currentUser.id}</span>
                        </div>
                        <div className="bg-slate-900 p-3 rounded-xl border border-blue-900/40">
                          <span className="text-[11px] text-slate-400 block">Assigned Role</span>
                          <span className="font-bold text-slate-100 capitalize">{currentUser.role}</span>
                        </div>
                        <div className="bg-slate-900 p-3 rounded-xl border border-blue-900/40">
                          <span className="text-[11px] text-slate-400 block">Registration State / City</span>
                          <span className="font-bold text-slate-100">
                            {currentUser.city}, {currentUser.state || 'India'}
                          </span>
                        </div>
                        <div className="bg-slate-900 p-3 rounded-xl border border-blue-900/40">
                          <span className="text-[11px] text-slate-400 block">Authentication Method</span>
                          <span className="font-bold text-slate-100">
                            {currentUser.email ? 'Email + Password' : 'Mobile OTP'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {currentUser.role === 'admin' && (
                      <div className="p-3.5 bg-purple-950/60 rounded-xl border border-purple-900/60 text-purple-200">
                        <p className="font-bold">🛡️ National Sports Board Administrator Clearance</p>
                        <p className="text-[11px] text-purple-300 mt-0.5">
                          Your account possesses administrative privileges to review tournament submissions, verify organizers, and publish national leaderboards.
                        </p>
                      </div>
                    )}

                    {/* Active Session Management & Sign Out */}
                    <div className="bg-slate-950 p-4 rounded-2xl border border-blue-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <h5 className="font-bold text-slate-100 flex items-center gap-1.5">
                          <LogOut className="w-3.5 h-3.5 text-slate-400" /> Active Session Management
                        </h5>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Sign out of your active account session and return to the public tournament portal.
                        </p>
                      </div>
                      <button
                        type="button"
                        id="account-security-logout-btn"
                        onClick={handleRequestLogout}
                        className="px-4 py-2 bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-800/60 font-bold text-xs rounded-xl shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <LogOut className="w-3.5 h-3.5 text-rose-400" /> Log Out
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* DIRECT EDIT PROFILE MODE */
              <form id="edit-profile-form" onSubmit={handleSaveChanges} className="space-y-5">
                <div className="flex items-center justify-between pb-2 border-b border-blue-900/40">
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                      <Edit3 className="w-4 h-4 text-cyan-400" /> Edit Personal & Organization Details
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Update your photo, personal identity, and contact information across the Spardha portal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleResetForm();
                      setIsEditing(false);
                    }}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1 p-1 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                </div>

                {formError && (
                  <div className="p-3 bg-rose-950/70 border border-rose-800/60 text-rose-300 rounded-xl flex items-center gap-2 text-xs">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* HIDDEN FILE INPUT FOR REAL PHOTO GALLERY UPLOAD */}
                <input
                  id="user-photo-file-input"
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                {/* EXCLUSIVE PROFILE PHOTO GALLERY / DEVICE UPLOAD SECTION */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-blue-900/40 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-cyan-400" /> Profile Photo
                    </label>
                    {photoUploadSuccess && (
                      <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1 animate-fade-in">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Photo Loaded!
                      </span>
                    )}
                  </div>

                  {/* Interactive Drag & Drop / Click to Upload Box */}
                  <div
                    id="gallery-photo-upload-zone"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-4 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col sm:flex-row items-center gap-4 ${
                      isDraggingOver
                        ? 'border-cyan-400 bg-blue-950/60 scale-[1.01]'
                        : 'border-blue-900/60 bg-slate-900 hover:border-cyan-500/50 hover:bg-blue-950/30'
                    }`}
                  >
                    {/* Live Avatar Preview */}
                    <div className="relative shrink-0">
                      <UserAvatar
                        src={avatar}
                        name="Avatar Preview"
                        className="w-16 h-16 rounded-2xl border-2 border-cyan-500/40 shadow-md"
                        iconClassName="w-7 h-7 text-slate-400"
                      />
                      {isBase64Avatar && (
                        <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 bg-emerald-600 text-white rounded-md text-[9px] font-bold shadow-2xs">
                          Device Photo
                        </span>
                      )}
                    </div>

                    {/* Upload Prompt Text & Action Button */}
                    <div className="flex-1 text-center sm:text-left min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-slate-200 flex items-center justify-center sm:justify-start gap-1.5">
                            <Upload className="w-3.5 h-3.5 text-cyan-400" />
                            Upload Photo from Device / Gallery
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Click to browse files or drag & drop image here (JPG, PNG, WebP)
                          </p>
                        </div>
                        <div className="flex items-center justify-center sm:justify-end gap-2">
                          {avatar && avatar !== DEFAULT_AVATAR_FALLBACK && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAvatar(DEFAULT_AVATAR_FALLBACK);
                              }}
                              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/60 rounded-xl transition-colors shrink-0 cursor-pointer"
                              title="Reset to default photo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            id="select-device-photo-btn"
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              fileInputRef.current?.click();
                            }}
                            disabled={isProcessingPhoto}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-colors shrink-0 cursor-pointer"
                          >
                            {isProcessingPhoto ? (
                              <>
                                <Clock className="w-3.5 h-3.5 animate-spin" /> Processing...
                              </>
                            ) : (
                              <>
                                <ImageIcon className="w-3.5 h-3.5 text-cyan-300" /> Choose from Gallery
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Inputs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        id="edit-profile-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs font-semibold text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:outline-hidden focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">
                      Phone Number (Optional / Mobile Link)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        id="edit-profile-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs font-semibold text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:outline-hidden focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      />
                    </div>
                  </div>

                  {/* State / UT Dropdown */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">
                      State / Union Territory <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <select
                        id="edit-profile-state"
                        value={selectedState}
                        onChange={(e) => handleStateChange(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs font-semibold text-slate-100 focus:bg-slate-900 focus:outline-hidden focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all cursor-pointer"
                      >
                        <option value="">Select State / UT</option>
                        {STATES_LIST.map((st) => (
                          <option key={st} value={st} className="bg-slate-950 text-slate-100">
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* City / Location */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300 block">
                      City / Location <span className="text-rose-400">*</span>
                    </label>
                    {citiesList.length > 0 ? (
                      <select
                        id="edit-profile-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs font-semibold text-slate-100 focus:bg-slate-900 focus:outline-hidden focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all cursor-pointer"
                      >
                        {citiesList.map((ct) => (
                          <option key={ct} value={ct} className="bg-slate-950 text-slate-100">
                            {ct}
                          </option>
                        ))}
                        {city && !citiesList.includes(city) && (
                          <option value={city} className="bg-slate-950 text-slate-100">{city} (Current)</option>
                        )}
                      </select>
                    ) : (
                      <input
                        id="edit-profile-city-text"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City / District"
                        className="w-full px-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs font-semibold text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:outline-hidden focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      />
                    )}
                  </div>

                  {/* Organization / Sports Club Name */}
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                      <span>
                        Organization / Sports Club Name{' '}
                        {currentUser.role === 'organizer' && <span className="text-rose-400">*</span>}
                      </span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {currentUser.role === 'organizer' ? 'Required for Organizers' : 'Optional for Athletes'}
                      </span>
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        id="edit-profile-org-name"
                        type="text"
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder="e.g., Apex Cricket Academy / Mumbai Sports Federation"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs font-semibold text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:outline-hidden focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      />
                    </div>
                  </div>

                  {/* Read-Only Account Email */}
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-400 block">
                      Primary Email Address (Managed by System)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="email"
                        disabled
                        value={currentUser.email || 'Mobile User (No email registered)'}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-xs font-medium text-slate-400 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-blue-900/40">
                  <button
                    id="reset-profile-btn"
                    type="button"
                    onClick={() => {
                      handleResetForm();
                      setIsEditing(false);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-blue-900/30"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Discard Changes
                  </button>

                  <button
                    id="save-profile-btn"
                    type="submit"
                    disabled={isSaving || isProcessingPhoto}
                    className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSaving ? (
                      <>
                        <Clock className="w-3.5 h-3.5 animate-spin" /> Saving Changes...
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5 text-cyan-300" /> Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Modal Footer / Navigation Options */}
          <div className="px-6 py-4 bg-slate-950 border-t border-blue-900/40 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              id="profile-logout-btn"
              type="button"
              onClick={handleRequestLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300 px-3.5 py-2 hover:bg-rose-950/50 border border-rose-900/60 rounded-xl transition-all w-full sm:w-auto justify-center cursor-pointer shadow-2xs"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" /> Log Out
            </button>

            <button
              id="back-to-dashboard-btn"
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5 text-cyan-300" /> Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      {/* Ticket Pass Viewer Popup if clicked */}
      {selectedTicket && (
        <TicketModal
          registration={selectedTicket}
          isOpen={!!selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}

      {/* Logout Confirmation Dialog Modal */}
      {showLogoutConfirm && (
        <div
          id="logout-confirmation-backdrop"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isLoggingOut) {
              handleCancelLogout();
            }
          }}
        >
          <div
            id="logout-confirmation-modal"
            className="bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-blue-900/40 overflow-hidden animate-fade-in"
          >
            <div className="p-6 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-950/80 text-rose-400 border border-rose-850/60 flex items-center justify-center shrink-0 shadow-inner">
                  <LogOut className="w-6 h-6 text-rose-400" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h4 className="text-base font-bold text-slate-100">
                    Are you sure you want to log out?
                  </h4>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    You will be signed out of your account as <strong className="text-slate-100 font-semibold">{currentUser?.name}</strong> ({currentUser?.email || currentUser?.phone || 'Active Session'}) and returned to the public tournament explore portal.
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-950 border-t border-blue-900/40 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
              <button
                id="cancel-logout-btn"
                type="button"
                disabled={isLoggingOut}
                onClick={handleCancelLogout}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 font-bold text-xs rounded-xl border border-blue-900/30 shadow-2xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-logout-btn"
                type="button"
                disabled={isLoggingOut}
                onClick={handleConfirmLogout}
                className="w-full sm:w-auto px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isLoggingOut ? (
                  <>
                    <Clock className="w-3.5 h-3.5 animate-spin" /> Logging Out...
                  </>
                ) : (
                  <>
                    <LogOut className="w-3.5 h-3.5" /> Yes, Log Out
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

UserProfileModal.displayName = 'UserProfileModal';
