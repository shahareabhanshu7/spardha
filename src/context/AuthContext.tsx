import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { User, UserRole } from '../types';
import { StorageService } from '../services/storage';

export const ADMIN_EMAIL = 'abhanshu07@spardha.in';
export const ADMIN_PASSWORD = 'abc123!?!';
export const AUTHORIZED_ADMIN_EMAILS = [ADMIN_EMAIL];

export const isAuthorizedAdminEmail = (email?: string): boolean => {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
};

export interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (identifier: string, password?: string, targetRole?: UserRole) => Promise<LoginResult>;
  loginAsDemoUser: (userId: string) => void;
  switchRole: (role: UserRole) => void;
  registerUser: (userData: Omit<User, 'id' | 'createdAt'>) => Promise<User | null>;
  logout: () => Promise<void>;
  updateUserVerification: (userId: string, isVerified: boolean) => Promise<void>;
  toggleUserBlocked: (userId: string) => Promise<void>;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<void>;
  updateUserProfile: (userId: string, updatedData: Partial<Omit<User, 'id' | 'createdAt'>>) => Promise<User | null>;
  resetPassword: (identifier: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  deleteUser: (userId: string) => Promise<boolean>;
  AUTHORIZED_ADMIN_EMAILS: string[];
  isAuthorizedAdminEmail: (email?: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const loadedUsers = StorageService.getUsers();
    setUsers(loadedUsers);
    const storedUser = StorageService.getCurrentUser();
    setCurrentUser(storedUser);
  }, []);

  const loginAsDemoUser = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
      StorageService.setCurrentUser(found);
    }
  };

  const switchRole = (role: UserRole) => {
    if (role === 'admin') {
      const adminFound = users.find(
        (u) => u.role === 'admin' && isAuthorizedAdminEmail(u.email)
      );
      if (adminFound) {
        setCurrentUser(adminFound);
        StorageService.setCurrentUser(adminFound);
      }
      return;
    }
    const found = users.find((u) => u.role === role);
    if (found) {
      setCurrentUser(found);
      StorageService.setCurrentUser(found);
    } else {
      const newUser: User = {
        id: `user-${role}-${Date.now()}`,
        name: role === 'organizer' ? 'Tournament Organizer' : 'Athlete User',
        email: `${role}@spardha.in`,
        role: role,
        isVerified: role === 'organizer' ? true : undefined,
        verificationStatus: role === 'organizer' ? 'verified' : undefined,
        city: 'Mumbai',
        state: 'Maharashtra',
        avatar: `https://images.unsplash.com/photo-${role === 'organizer' ? '1507003211169-0a1dd7228f2d' : '1534528741775-53994a69daeb'}?auto=format&fit=crop&q=80&w=300`,
        createdAt: new Date().toISOString(),
      };
      const updatedUsers = [newUser, ...users];
      setUsers(updatedUsers);
      StorageService.saveUsers(updatedUsers);
      setCurrentUser(newUser);
      StorageService.setCurrentUser(newUser);
    }
  };

  const login = async (
    identifier: string,
    password?: string,
    targetRole: UserRole = 'athlete'
  ): Promise<LoginResult> => {
    const cleanInput = identifier.trim();
    const cleanLower = cleanInput.toLowerCase();
    const inputDigits = cleanInput.replace(/\D/g, '');

    // Check if logging in with Administrator credentials
    if (cleanLower === ADMIN_EMAIL.toLowerCase()) {
      if (password !== ADMIN_PASSWORD) {
        return {
          success: false,
          error: 'Access Denied: Invalid administrator credentials.',
        };
      }

      let adminUser = users.find(
        (u) => u.email && u.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()
      );

      if (!adminUser) {
        adminUser = {
          id: 'user-admin-1',
          name: 'System Administrator',
          email: ADMIN_EMAIL,
          password: ADMIN_PASSWORD,
          role: 'admin',
          phone: '+91 99000 11223',
          city: 'New Delhi',
          state: 'Delhi',
          avatar:
            'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300',
          createdAt: new Date().toISOString(),
        };
        const updatedUsers = [
          adminUser,
          ...users.filter((u) => u.email?.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() && u.role !== 'admin'),
        ];
        setUsers(updatedUsers);
        StorageService.saveUsers(updatedUsers);
      } else {
        adminUser = { ...adminUser, role: 'admin', password: ADMIN_PASSWORD };
        const updatedUsers = users.map((u) => (u.id === adminUser!.id ? adminUser! : u));
        setUsers(updatedUsers);
        StorageService.saveUsers(updatedUsers);
      }

      setCurrentUser(adminUser);
      StorageService.setCurrentUser(adminUser);
      return { success: true };
    }

    // Match user credentials
    const found = users.find((u) => {
      // Check email match
      const emailMatch = u.email && u.email.trim().toLowerCase() === cleanLower;

      // Check phone match
      let phoneMatch = false;
      if (u.phone) {
        const uPhoneClean = u.phone.trim();
        const uPhoneDigits = uPhoneClean.replace(/\D/g, '');
        if (uPhoneClean === cleanInput) {
          phoneMatch = true;
        } else if (inputDigits && uPhoneDigits) {
          phoneMatch =
            uPhoneDigits === inputDigits ||
            (inputDigits.length >= 10 && uPhoneDigits.endsWith(inputDigits.slice(-10))) ||
            (uPhoneDigits.length >= 10 && inputDigits.endsWith(uPhoneDigits.slice(-10)));
        }
      }

      const matchesId = emailMatch || phoneMatch;
      const matchesPass = !password || u.password === password;
      return matchesId && matchesPass;
    });

    if (!found) {
      return {
        success: false,
        error: cleanInput.includes('@')
          ? 'Invalid email address or password.'
          : 'Invalid mobile number or password.',
      };
    }

    if (found.isBlocked) {
      return {
        success: false,
        error: 'This account has been suspended by the administrator.',
      };
    }

    // If user specifically selected targetRole, make sure they have that role or assign it if applicable
    let userToSet = found;
    if (targetRole && found.role !== targetRole && found.role !== 'admin') {
      userToSet = { ...found, role: targetRole };
      const updatedUsers = users.map((u) => (u.id === userToSet.id ? userToSet : u));
      setUsers(updatedUsers);
      StorageService.saveUsers(updatedUsers);
    }

    setCurrentUser(userToSet);
    StorageService.setCurrentUser(userToSet);
    return { success: true };
  };

  const registerUser = async (userData: Omit<User, 'id' | 'createdAt'>): Promise<User | null> => {
    // Prevent registering with admin role directly
    if (userData.role === 'admin') {
      return null;
    }

    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      isVerified: userData.role === 'organizer' ? false : userData.isVerified,
      verificationStatus: userData.role === 'organizer' ? 'pending' : userData.verificationStatus,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [newUser, ...users];
    setUsers(updatedUsers);
    StorageService.saveUsers(updatedUsers);
    setCurrentUser(newUser);
    StorageService.setCurrentUser(newUser);
    return newUser;
  };

  const logout = async () => {
    setCurrentUser(null);
    StorageService.setCurrentUser(null);
  };

  const updateUserVerification = async (userId: string, isVerified: boolean) => {
    const updated = users.map((u) =>
      u.id === userId
        ? {
            ...u,
            isVerified,
            verificationStatus: (isVerified ? 'verified' : 'unverified') as 'verified' | 'unverified',
          }
        : u
    );
    setUsers(updated);
    StorageService.saveUsers(updated);

    if (currentUser?.id === userId) {
      const updatedCurrent = {
        ...currentUser,
        isVerified,
        verificationStatus: (isVerified ? 'verified' : 'unverified') as 'verified' | 'unverified',
      };
      setCurrentUser(updatedCurrent);
      StorageService.setCurrentUser(updatedCurrent);
    }
  };

  const toggleUserBlocked = async (userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    
    // Prevent blocking administrators
    if (targetUser?.role === 'admin') {
      console.warn('Blocked attempt to suspend an administrator account.');
      return;
    }

    const updated = users.map((u) => (u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u));
    setUsers(updated);
    StorageService.saveUsers(updated);
  };

  const updateUserRole = async (userId: string, newRole: UserRole) => {
    const targetUser = users.find((u) => u.id === userId);
    
    // Completely lock the 'admin' role - prevent demotion or changing from 'admin'
    if (targetUser?.role === 'admin') {
      console.warn('Blocked attempt to change role of an existing administrator.');
      return;
    }

    if (newRole === 'admin') {
      if (!targetUser || !isAuthorizedAdminEmail(targetUser.email)) {
        console.warn('Blocked unauthorized elevation to admin role');
        return;
      }
    }
    const updated = users.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
    setUsers(updated);
    StorageService.saveUsers(updated);

    if (currentUser?.id === userId) {
      const updatedCurrent = { ...currentUser, role: newRole };
      setCurrentUser(updatedCurrent);
      StorageService.setCurrentUser(updatedCurrent);
    }
  };

  const updateUserProfile = async (
    userId: string,
    updatedData: Partial<Omit<User, 'id' | 'createdAt'>>
  ): Promise<User | null> => {
    let resultUser: User | null = null;
    const updated = users.map((u) => {
      if (u.id === userId) {
        const merged: User = { ...u, ...updatedData };
        resultUser = merged;
        return merged;
      }
      return u;
    });

    if (!resultUser) return null;

    setUsers(updated);
    StorageService.saveUsers(updated);

    if (currentUser?.id === userId) {
      setCurrentUser(resultUser);
      StorageService.setCurrentUser(resultUser);
    }

    return resultUser;
  };

  const resetPassword = async (
    identifier: string,
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanInput = identifier.trim();
    const cleanLower = cleanInput.toLowerCase();
    const inputDigits = cleanInput.replace(/\D/g, '');

    const user = users.find((u) => {
      const emailMatch = u.email && u.email.trim().toLowerCase() === cleanLower;
      let phoneMatch = false;
      if (u.phone) {
        const uPhoneClean = u.phone.trim();
        const uPhoneDigits = uPhoneClean.replace(/\D/g, '');
        if (uPhoneClean === cleanInput) {
          phoneMatch = true;
        } else if (inputDigits && uPhoneDigits) {
          phoneMatch =
            uPhoneDigits === inputDigits ||
            (inputDigits.length >= 10 && uPhoneDigits.endsWith(inputDigits.slice(-10))) ||
            (uPhoneDigits.length >= 10 && inputDigits.endsWith(uPhoneDigits.slice(-10)));
        }
      }
      return emailMatch || phoneMatch;
    });

    if (!user) {
      return { success: false, error: 'No account registered with this email or mobile number.' };
    }

    if (isAuthorizedAdminEmail(user.email)) {
      return {
        success: false,
        error: 'Administrator credentials are managed via primary security protocol and cannot be reset through public portal.',
      };
    }

    const updatedUsers = users.map((u) => (u.id === user.id ? { ...u, password: newPassword } : u));
    setUsers(updatedUsers);
    StorageService.saveUsers(updatedUsers);

    if (currentUser?.id === user.id) {
      const updatedCurrent = { ...currentUser, password: newPassword };
      setCurrentUser(updatedCurrent);
      StorageService.setCurrentUser(updatedCurrent);
    }

    return { success: true };
  };

  const deleteUser = async (userId: string): Promise<boolean> => {
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return false;

    // Prevent deleting any administrator account
    if (targetUser.role === 'admin' || isAuthorizedAdminEmail(targetUser.email)) {
      console.warn('Cannot delete administrator accounts.');
      return false;
    }

    const updated = users.filter((u) => u.id !== userId);
    setUsers(updated);
    StorageService.saveUsers(updated);

    if (currentUser?.id === userId) {
      setCurrentUser(null);
      StorageService.setCurrentUser(null);
    }
    return true;
  };

  const contextValue = useMemo(
    () => ({
      currentUser,
      users,
      login,
      loginAsDemoUser,
      switchRole,
      registerUser,
      logout,
      updateUserVerification,
      toggleUserBlocked,
      updateUserRole,
      updateUserProfile,
      resetPassword,
      deleteUser,
      AUTHORIZED_ADMIN_EMAILS,
      isAuthorizedAdminEmail,
    }),
    [currentUser, users]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
