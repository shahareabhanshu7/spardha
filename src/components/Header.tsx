import React from 'react';
import { Trophy, ShieldCheck, User as UserIcon, LogIn, Building2, UserCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { UserAvatar } from './common/UserAvatar';

interface HeaderProps {
  activePortal: 'athlete' | 'organizer' | 'admin';
  onSelectPortal: (portal: 'athlete' | 'organizer' | 'admin') => void;
  onOpenLoginModal: () => void;
  onOpenProfileModal?: () => void;
  onOpenWorkspaceModal?: (tab?: 'calendar' | 'gmail' | 'contacts' | 'maps') => void;
}

export const Header: React.FC<HeaderProps> = React.memo(({
  activePortal,
  onSelectPortal,
  onOpenLoginModal,
  onOpenProfileModal,
  onOpenWorkspaceModal,
}) => {
  const { currentUser } = useAuth();

  const getRoleBadge = (role?: UserRole, isVerified?: boolean) => {
    switch (role) {
      case 'admin':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-900 text-cyan-300 border border-cyan-500/40 shadow-2xs shadow-cyan-500/20"><ShieldCheck className="w-3 h-3 text-cyan-400" /> System Admin</span>;
      case 'organizer':
        return isVerified ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-950 text-cyan-300 border border-blue-800/60"><UserCheck className="w-3 h-3 text-cyan-400" /> Verified Organizer</span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800/60"><AlertCircle className="w-3 h-3" /> Organizer (Pending)</span>
        );
      case 'athlete':
      default:
        return <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-950 text-blue-200 border border-blue-800/60"><UserIcon className="w-3 h-3 text-cyan-400" /> Athlete</span>;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-blue-900/40 shadow-md shadow-black/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectPortal('athlete')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl text-white tracking-tight">
                  Spardha<span className="text-cyan-400">.</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">National Sports & Tournament Portal</p>
            </div>
          </div>

          {/* Active Portal Title & Workspace Hub */}
          <div className="hidden md:flex items-center gap-3">
            <span className="px-3.5 py-1.5 bg-slate-900 text-cyan-300 text-xs font-bold rounded-lg border border-blue-800/60 shadow-xs">
              {activePortal === 'admin'
                ? 'Admin Console'
                : activePortal === 'organizer'
                ? 'Organizer Portal'
                : 'Athlete Portal'}
            </span>

            {onOpenWorkspaceModal && (
              <button
                id="google-workspace-nav-btn"
                onClick={() => onOpenWorkspaceModal('calendar')}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-blue-800/60 rounded-lg text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer hover:border-cyan-500/50"
                title="Open Google Calendar, Gmail, Contacts & Maps Hub"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-xs shadow-cyan-400 animate-pulse" />
                  Google Workspace & Maps
                </span>
              </button>
            )}
          </div>

          {/* Tools & Auth */}
          <div className="flex items-center gap-2.5">
            {currentUser ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  id="user-profile-nav-btn"
                  onClick={onOpenProfileModal}
                  className="flex items-center gap-2 p-1.5 -m-1.5 rounded-xl hover:bg-slate-900 active:bg-slate-800 transition-all text-left group border border-transparent hover:border-blue-900/60 cursor-pointer"
                  title="Click to view My Profile & Passes"
                >
                  <div className="relative">
                    <UserAvatar
                      src={currentUser.avatar}
                      name={currentUser.name}
                      className="w-8 h-8 group-hover:ring-2 group-hover:ring-cyan-400 transition-all shadow-xs"
                      iconClassName="w-4 h-4 text-slate-400"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-2 ring-slate-950 shadow-2xs shadow-cyan-500" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-slate-100 group-hover:text-cyan-400 transition-colors leading-tight flex items-center gap-1">
                      {currentUser.name}
                    </p>
                    <div className="mt-0.5">{getRoleBadge(currentUser.role, currentUser.isVerified)}</div>
                  </div>
                </button>
              </div>
            ) : (
              <button
                id="header-login-btn"
                onClick={onOpenLoginModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-sm shadow-blue-500/20 hover:shadow-md hover:shadow-cyan-500/30 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-cyan-300" /> Register / Login
              </button>
            )}
          </div>

        </div>

      </div>
    </header>
  );
});

Header.displayName = 'Header';

