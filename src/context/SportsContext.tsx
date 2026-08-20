import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Event,
  Registration,
  EventResult,
  EventFilters,
  SystemAnalytics,
  EventStatus,
} from '../types';
import { StorageService } from '../services/storage';
import { useAuth } from './AuthContext';

interface SportsContextType {
  events: Event[];
  registrations: Registration[];
  results: EventResult[];
  filters: EventFilters;
  setFilters: React.Dispatch<React.SetStateAction<EventFilters>>;
  resetFilters: () => void;
  filteredEvents: Event[];
  
  // Event Actions
  createEvent: (eventData: Omit<Event, 'id' | 'createdAt' | 'currentParticipantsCount'>) => Promise<Event>;
  updateEvent: (eventId: string, eventData: Partial<Event>) => Promise<void>;
  submitEventForApproval: (eventId: string) => Promise<void>;
  approveEvent: (eventId: string) => Promise<void>;
  rejectEvent: (eventId: string, reason: string) => Promise<void>;
  
  // Registration Actions
  registerForEvent: (registrationData: {
    eventId: string;
    athleteId: string;
    athleteName: string;
    athleteEmail: string;
    athletePhone: string;
    age: number;
    category: string;
    emergencyContact: string;
    notes?: string;
    paymentTxnId?: string;
  }) => Promise<Registration>;
  cancelRegistration: (registrationId: string) => Promise<void>;
  toggleParticipantCheckIn: (registrationId: string) => Promise<void>;

  // Results Actions
  publishEventResult: (resultData: Omit<EventResult, 'id' | 'publishedAt'>) => Promise<EventResult>;

  // System
  analytics: SystemAnalytics;
  resetAllSystemData: () => void;
}

const DEFAULT_FILTERS: EventFilters = {
  searchQuery: '',
  sport: '',
  city: '',
  status: 'approved',
  maxFee: null,
  organizerFilter: '',
};

const SportsContext = createContext<SportsContextType | undefined>(undefined);

export const SportsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { users } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [results, setResults] = useState<EventResult[]>([]);
  const [filters, setFilters] = useState<EventFilters>(DEFAULT_FILTERS);

  useEffect(() => {
    setEvents(StorageService.getEvents());
    setRegistrations(StorageService.getRegistrations());
    setResults(StorageService.getResults());
  }, []);

  const saveEventsState = (newEvents: Event[]) => {
    setEvents(newEvents);
    StorageService.saveEvents(newEvents);
  };

  const saveRegistrationsState = (newRegistrations: Registration[]) => {
    setRegistrations(newRegistrations);
    StorageService.saveRegistrations(newRegistrations);
  };

  const saveResultsState = (newResults: EventResult[]) => {
    setResults(newResults);
    StorageService.saveResults(newResults);
  };

  // Filtered events calculation
  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      // Strictly require admin approval for public display / athlete portal discovery
      if (evt.status !== 'approved') {
        return false;
      }

      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const matchesTitle = evt.title?.toLowerCase().includes(q);
        const matchesSport = evt.sport?.toLowerCase().includes(q);
        const matchesCity = evt.city?.toLowerCase().includes(q);
        const matchesOrganizer = evt.organizerName?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesSport && !matchesCity && !matchesOrganizer) {
          return false;
        }
      }

      if (filters.sport && filters.sport !== '' && evt.sport?.toLowerCase() !== filters.sport.toLowerCase()) {
        return false;
      }
      if (filters.city && filters.city !== '' && evt.city?.toLowerCase() !== filters.city.toLowerCase()) {
        return false;
      }
      if (filters.status && filters.status !== '' && evt.status !== filters.status) {
        return false;
      }
      if (filters.maxFee !== null) {
        if (evt.entryFee > filters.maxFee) return false;
      }

      return true;
    });
  }, [events, filters]);

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  // Event Handlers
  const createEvent = async (eventData: Omit<Event, 'id' | 'createdAt' | 'currentParticipantsCount'>): Promise<Event> => {
    const newEvent: Event = {
      ...eventData,
      id: `event-${Date.now()}`,
      currentParticipantsCount: 0,
      createdAt: new Date().toISOString(),
    };
    const updated = [newEvent, ...events];
    saveEventsState(updated);
    return newEvent;
  };

  const updateEvent = async (eventId: string, eventData: Partial<Event>) => {
    const updated = events.map((e) => (e.id === eventId ? { ...e, ...eventData } : e));
    saveEventsState(updated);
  };

  const submitEventForApproval = async (eventId: string) => {
    await updateEvent(eventId, { status: 'pending' });
  };

  const approveEvent = async (eventId: string) => {
    await updateEvent(eventId, { status: 'approved', rejectionReason: undefined });
  };

  const rejectEvent = async (eventId: string, reason: string) => {
    await updateEvent(eventId, { status: 'rejected', rejectionReason: reason });
  };

  // Registration Handlers
  const registerForEvent = async (data: {
    eventId: string;
    athleteId: string;
    athleteName: string;
    athleteEmail: string;
    athletePhone: string;
    age: number;
    category: string;
    emergencyContact: string;
    notes?: string;
    paymentTxnId?: string;
  }): Promise<Registration> => {
    const event = events.find((e) => e.id === data.eventId);
    if (!event) throw new Error('Event not found');

    const randomTicket = `SPD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const generatedTxn = `UPI-${Math.floor(1000000000 + Math.random() * 9000000000)}`;

    const newRegistration: Registration = {
      id: `reg-${Date.now()}`,
      eventId: event.id,
      eventTitle: event.title,
      eventSport: event.sport,
      eventDate: event.startDate,
      eventCity: event.city,
      eventVenue: event.venue,
      organizerId: event.organizerId,
      athleteId: data.athleteId,
      athleteName: data.athleteName,
      athleteEmail: data.athleteEmail,
      athletePhone: data.athletePhone,
      age: data.age,
      category: data.category,
      emergencyContact: data.emergencyContact,
      registrationDate: new Date().toISOString(),
      status: 'confirmed',
      ticketCode: randomTicket,
      paymentTxnId: data.paymentTxnId || generatedTxn,
      notes: data.notes,
      checkedIn: false,
    };

    const updatedRegs = [newRegistration, ...registrations];
    saveRegistrationsState(updatedRegs);
    
    // Increment participants
    const updatedEvents = events.map((e) =>
      e.id === event.id ? { ...e, currentParticipantsCount: e.currentParticipantsCount + 1 } : e
    );
    saveEventsState(updatedEvents);

    return newRegistration;
  };

  const cancelRegistration = async (registrationId: string) => {
    const reg = registrations.find((r) => r.id === registrationId);
    if (!reg) return;

    const updatedRegs = registrations.map((r) =>
      r.id === registrationId ? { ...r, status: 'cancelled' as const } : r
    );
    saveRegistrationsState(updatedRegs);

    const event = events.find(e => e.id === reg.eventId);
    if (event) {
      const updatedEvents = events.map((e) =>
        e.id === reg.eventId ? { ...e, currentParticipantsCount: Math.max(0, e.currentParticipantsCount - 1) } : e
      );
      saveEventsState(updatedEvents);
    }
  };

  const toggleParticipantCheckIn = async (registrationId: string) => {
    const updated = registrations.map((r) =>
      r.id === registrationId ? { ...r, checkedIn: !r.checkedIn } : r
    );
    saveRegistrationsState(updated);
  };

  // Results Handlers
  const publishEventResult = async (resultData: Omit<EventResult, 'id' | 'publishedAt'>): Promise<EventResult> => {
    const newResult: EventResult = {
      ...resultData,
      id: `res-${Date.now()}`,
      publishedAt: new Date().toISOString(),
    };

    const updatedResults = [newResult, ...results];
    saveResultsState(updatedResults);

    await updateEvent(resultData.eventId, { status: 'completed' });

    return newResult;
  };

  // Analytics Computation
  const analytics = useMemo<SystemAnalytics>(() => {
    const athletes = users.filter((u) => u.role === 'athlete');
    const organizers = users.filter((u) => u.role === 'organizer');
    const verifiedOrgs = organizers.filter((u) => u.isVerified);
    const pendingOrgs = organizers.filter((u) => !u.isVerified);

    const approvedEvts = events.filter((e) => e.status === 'approved');
    const pendingEvts = events.filter((e) => e.status === 'pending');
    const rejectedEvts = events.filter((e) => e.status === 'rejected');
    const completedEvts = events.filter((e) => e.status === 'completed');

    const totalPrize = events.reduce((sum, e) => sum + (e.prizePool || 0), 0);

    const sportCounts: Record<string, number> = {};
    events.forEach((e) => {
      if (e.sport) {
        sportCounts[e.sport] = (sportCounts[e.sport] || 0) + 1;
      }
    });
    const topSports = Object.entries(sportCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const cityCounts: Record<string, number> = {};
    events.forEach((e) => {
      if (e.city) {
        cityCounts[e.city] = (cityCounts[e.city] || 0) + 1;
      }
    });
    const cityBreakdown = Object.entries(cityCounts)
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalAthletes: athletes.length,
      totalOrganizers: organizers.length,
      verifiedOrganizers: verifiedOrgs.length,
      pendingOrganizers: pendingOrgs.length,
      totalEvents: events.length,
      approvedEvents: approvedEvts.length,
      pendingEvents: pendingEvts.length,
      rejectedEvents: rejectedEvts.length,
      completedEvents: completedEvts.length,
      totalRegistrations: registrations.filter((r) => r.status === 'confirmed').length,
      totalPrizePoolDistributed: totalPrize,
      topSports,
      cityBreakdown,
    };
  }, [users, events, registrations]);

  const resetAllSystemData = () => {
    StorageService.resetAll();
    setEvents(StorageService.getEvents());
    setRegistrations(StorageService.getRegistrations());
    setResults(StorageService.getResults());
    setFilters(DEFAULT_FILTERS);
  };

  const contextValue = useMemo(
    () => ({
      events,
      registrations,
      results,
      filters,
      setFilters,
      resetFilters,
      filteredEvents,
      createEvent,
      updateEvent,
      submitEventForApproval,
      approveEvent,
      rejectEvent,
      registerForEvent,
      cancelRegistration,
      toggleParticipantCheckIn,
      publishEventResult,
      analytics,
      resetAllSystemData,
    }),
    [events, registrations, results, filters, filteredEvents, analytics]
  );

  return (
    <SportsContext.Provider value={contextValue}>
      {children}
    </SportsContext.Provider>
  );
};

export const useSports = () => {
  const context = useContext(SportsContext);
  if (!context) {
    throw new Error('useSports must be used within a SportsProvider');
  }
  return context;
};
