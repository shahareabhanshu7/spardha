import { User, Event, Registration, EventResult } from '../types';
import { INITIAL_USERS, INITIAL_EVENTS, INITIAL_REGISTRATIONS, INITIAL_RESULTS } from '../data/mockData';

const STORAGE_KEYS = {
  USERS: 'spardha_users',
  CURRENT_USER: 'spardha_current_user',
  EVENTS: 'spardha_events',
  REGISTRATIONS: 'spardha_registrations',
  RESULTS: 'spardha_results',
};

// Clear any possible legacy filter or search cache from localStorage/sessionStorage
if (typeof window !== 'undefined') {
  try {
    ['spardha_search', 'spardha_filters', 'spardha_city', 'searchQuery', 'cityFilter'].forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
  } catch (e) {
    // Ignore storage access errors
  }
}

export const StorageService = {
  // Users
  getUsers: (): User[] => {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitized: User[] = parsed.map((u: User) => {
            const isAbhanshuAdmin = u.email?.trim().toLowerCase() === 'abhanshu07@spardha.in';
            const normalizedRole = u.role === 'admin' && !isAbhanshuAdmin ? 'athlete' : u.role;
            return {
              ...u,
              email: u.email === 'admin@spardha.in' ? 'abhanshu07@spardha.in' : u.email,
              password: isAbhanshuAdmin ? 'abc123!?!' : (u.password || 'password123'),
              role: normalizedRole,
              createdAt: u.createdAt || new Date().toISOString(),
              state: u.state || (u.city === 'Mumbai' ? 'Maharashtra' : u.city === 'Delhi' || u.city === 'New Delhi' ? 'Delhi' : undefined),
            };
          });
          
          // Ensure abhanshu07@spardha.in admin exists in list
          if (!sanitized.some((u: User) => u.email?.trim().toLowerCase() === 'abhanshu07@spardha.in')) {
            const defaultAdmin = INITIAL_USERS.find((u) => u.email === 'abhanshu07@spardha.in') || INITIAL_USERS[3];
            if (defaultAdmin) {
              sanitized.push(defaultAdmin);
            }
          }
          return sanitized;
        }
      } catch (e) {
        console.error('Failed to parse users', e);
      }
    }
    StorageService.saveUsers(INITIAL_USERS);
    return INITIAL_USERS;
  },
  saveUsers: (users: User[]) => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },
  
  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },
  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  // Events
  getEvents: (): Event[] => {
    const data = localStorage.getItem(STORAGE_KEYS.EVENTS);
    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          // Filter out demo volleyball events
          const filtered = parsed.filter((e: Event) => {
            const title = e.title?.toLowerCase() || '';
            const id = e.id?.toLowerCase() || '';
            return !title.includes('volleyball') && !title.includes('pvl') && !id.includes('volleyball');
          });
          return filtered;
        }
      } catch (e) {
        console.error('Failed to parse events', e);
      }
    }
    StorageService.saveEvents(INITIAL_EVENTS);
    return INITIAL_EVENTS;
  },
  saveEvents: (events: Event[]) => {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  },

  // Registrations
  getRegistrations: (): Registration[] => {
    const data = localStorage.getItem(STORAGE_KEYS.REGISTRATIONS);
    return data ? JSON.parse(data) : INITIAL_REGISTRATIONS;
  },
  saveRegistrations: (registrations: Registration[]) => {
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(registrations));
  },

  // Results
  getResults: (): EventResult[] => {
    const data = localStorage.getItem(STORAGE_KEYS.RESULTS);
    return data ? JSON.parse(data) : INITIAL_RESULTS;
  },
  saveResults: (results: EventResult[]) => {
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(results));
  },

  resetAll: () => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
};

