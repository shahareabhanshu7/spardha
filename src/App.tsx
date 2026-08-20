import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SportsProvider } from './context/SportsContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AthletePortal } from './components/athlete/AthletePortal';
import { OrganizerPortal } from './components/organizer/OrganizerPortal';
import { AdminPortal } from './components/admin/AdminPortal';
import { LoginModal } from './components/auth/LoginModal';
import { UserProfileModal } from './components/common/UserProfileModal';
import { GoogleWorkspaceModal } from './components/google/GoogleWorkspaceModal';
import { Event } from './types';

function MainApp() {
  const { currentUser } = useAuth();
  const [activePortal, setActivePortal] = useState<'athlete' | 'organizer' | 'admin'>('athlete');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const [workspaceTab, setWorkspaceTab] = useState<'calendar' | 'gmail' | 'contacts' | 'maps'>('calendar');
  const [workspaceTargetEvent, setWorkspaceTargetEvent] = useState<Event | null>(null);
  const [loginMessage, setLoginMessage] = useState('');
  const [pendingTargetEvent, setPendingTargetEvent] = useState<any>(null);

  // Automatically switch to role-appropriate portal when user logs in via Athlete Portal
  useEffect(() => {
    if (currentUser?.role === 'admin') {
      setActivePortal('admin');
    } else if (currentUser?.role === 'organizer') {
      setActivePortal('organizer');
    } else {
      setActivePortal('athlete');
    }
  }, [currentUser?.role]);

  const handleOpenLogin = (message?: string, targetEvent?: any) => {
    setLoginMessage(message || '');
    if (targetEvent) {
      setPendingTargetEvent(targetEvent);
    }
    setIsLoginOpen(true);
  };

  const handleOpenWorkspace = (tab: 'calendar' | 'gmail' | 'contacts' | 'maps' = 'calendar', targetEvt?: Event | null) => {
    setWorkspaceTab(tab);
    setWorkspaceTargetEvent(targetEvt || null);
    setIsWorkspaceOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* App Header */}
      <Header
        activePortal={activePortal}
        onSelectPortal={(portal) => {
          if (portal === 'admin' && currentUser?.role !== 'admin') {
            handleOpenLogin('Please log in with Administrator credentials to access the Admin Console.');
            return;
          }
          setActivePortal(portal);
        }}
        onOpenLoginModal={() => handleOpenLogin()}
        onOpenProfileModal={() => setIsProfileOpen(true)}
        onOpenWorkspaceModal={(tab) => handleOpenWorkspace(tab)}
      />

      {/* Main Content Area: Athlete Portal, Organizer Portal, or Admin Portal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activePortal === 'admin' && currentUser?.role === 'admin' ? (
          <AdminPortal />
        ) : activePortal === 'organizer' ? (
          <OrganizerPortal onOpenWorkspace={(tab, evt) => handleOpenWorkspace(tab, evt)} />
        ) : (
          <AthletePortal
            onRequireLogin={(targetEvent) =>
              handleOpenLogin(
                'Please login or register to view full event details and access tournaments',
                targetEvent
              )
            }
            pendingEvent={pendingTargetEvent}
            onClearPendingEvent={() => setPendingTargetEvent(null)}
            onOpenWorkspace={(tab, evt) => handleOpenWorkspace(tab, evt)}
          />
        )}
      </main>

      {/* App Footer */}
      <Footer />

      {/* User Profile & Active Passes Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />

      {/* Google Workspace & Maps Hub Modal */}
      <GoogleWorkspaceModal
        isOpen={isWorkspaceOpen}
        onClose={() => setIsWorkspaceOpen(false)}
        initialTab={workspaceTab}
        targetEvent={workspaceTargetEvent}
      />

      {/* Login / Register Dialog */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        message={loginMessage}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SportsProvider>
        <MainApp />
      </SportsProvider>
    </AuthProvider>
  );
}
