import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Calendar,
  MapPin,
  Trophy,
  ShieldCheck,
  Ticket,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle,
  XCircle,
  Clock,
  Map,
} from 'lucide-react';
import { useSports } from '../../context/SportsContext';
import { useAuth } from '../../context/AuthContext';
import { Event, Registration, EventResult, ALL_SPORTS } from '../../types';
import { EventDetailModal } from '../common/EventDetailModal';
import { EventRegisterModal } from './EventRegisterModal';
import { TicketModal } from '../common/TicketModal';
import { ResultModal } from '../common/ResultModal';
import { TournamentMapView } from '../maps/TournamentMapView';
import { useDebounce } from '../../hooks/useDebounce';
import { FullPosterModal, PosterRestrictionModal } from '../common/PosterModals';

interface AthletePortalProps {
  onRequireLogin: (targetEvent?: Event) => void;
  pendingEvent?: Event | null;
  onClearPendingEvent?: () => void;
  onOpenWorkspace?: (tab?: 'calendar' | 'gmail' | 'contacts' | 'maps', targetEvt?: Event | null) => void;
}

export const AthletePortal: React.FC<AthletePortalProps> = React.memo(({
  onRequireLogin,
  pendingEvent,
  onClearPendingEvent,
  onOpenWorkspace,
}) => {
  const { currentUser } = useAuth();
  const {
    filteredEvents,
    events,
    registrations,
    results,
    filters,
    setFilters,
    resetFilters,
  } = useSports();

  const [activeSubTab, setActiveSubTab] = useState<'events' | 'map' | 'my-tickets' | 'results'>('events');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [registeringEvent, setRegisteringEvent] = useState<Event | null>(null);
  const [viewTicket, setViewTicket] = useState<Registration | null>(null);
  const [viewResult, setViewResult] = useState<EventResult | null>(null);
  const [fullPosterEvent, setFullPosterEvent] = useState<Event | null>(null);
  const [restrictedPosterEvent, setRestrictedPosterEvent] = useState<Event | null>(null);

  const handlePosterClick = (event: Event, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      onRequireLogin(event);
      return;
    }
    const isAdmin = currentUser.role === 'admin';
    const isRegistered = registrations.some(
      (r) => r.eventId === event.id && (r.athleteId === currentUser.id || r.athleteEmail === currentUser.email)
    );
    if (isAdmin || isRegistered) {
      setFullPosterEvent(event);
    } else {
      setRestrictedPosterEvent(event);
    }
  };

  // Local debounced search input - explicitly initialized to an empty string ("")
  const [localSearch, setLocalSearch] = useState('');
  const debouncedSearch = useDebounce(localSearch, 250);

  // Explicitly ensure search query and city are empty on initial mount
  useEffect(() => {
    setLocalSearch('');
    setFilters((prev) => ({
      ...prev,
      searchQuery: '',
      city: '',
    }));
  }, [setFilters]);

  // Synchronize debounced search with SportsContext filter
  useEffect(() => {
    if (debouncedSearch !== filters.searchQuery) {
      setFilters((prev) => ({ ...prev, searchQuery: debouncedSearch }));
    }
  }, [debouncedSearch, filters.searchQuery, setFilters]);

  // Synchronize when filters are reset externally
  useEffect(() => {
    if (!filters.searchQuery && localSearch !== '') {
      setLocalSearch('');
    }
  }, [filters.searchQuery, localSearch]);

  // Restore session: when guest logs in or registers after clicking an event, automatically open full details modal!
  useEffect(() => {
    if (currentUser && pendingEvent) {
      setSelectedEvent(pendingEvent);
      if (onClearPendingEvent) {
        onClearPendingEvent();
      }
    }
  }, [currentUser, pendingEvent, onClearPendingEvent]);

  // My Registrations for current logged-in athlete (memoized)
  const myRegistrations = useMemo(() => {
    return registrations.filter(
      (r) => r.athleteId === currentUser?.id || r.athleteEmail === currentUser?.email
    );
  }, [registrations, currentUser]);

  const CITIES = useMemo(() => {
    const eventCities = Array.from(new Set(events.map((e) => e.city).filter(Boolean)));
    return Array.from(
      new Set([
        '',
        ...eventCities,
        'Mumbai',
        'Bengaluru',
        'Delhi NCR',
        'Pune',
        'Hyderabad',
        'Chennai',
        'Kolkata',
      ])
    );
  }, [events]);

  const SPORTS = useMemo(
    () => ['', ...ALL_SPORTS],
    []
  );

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Athlete Header Hero */}
      <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-blue-900/40">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 -top-10 w-64 h-64 bg-blue-600/15 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-xs font-semibold text-cyan-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Athlete Discovery & Tournament Portal
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            Find & Compete in Official Sports Events Across India
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed max-w-2xl">
            Register for verified state and national level tournaments, download QR entry passes, track schedule updates, and collect official achievements.
          </p>

          {/* Quick Sub-Tab Navigation */}
          <div className="pt-4 flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => setActiveSubTab('events')}
              className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'events'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30 ring-1 ring-cyan-400/50'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-blue-900/40'
              }`}
            >
              <Search className="w-4 h-4 text-cyan-300" /> Discover Events ({filteredEvents.length})
            </button>

            <button
              onClick={() => setActiveSubTab('map')}
              className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'map'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30 ring-1 ring-cyan-400/50'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-blue-900/40'
              }`}
            >
              <Map className="w-4 h-4 text-cyan-400" /> Interactive Venue Map
            </button>

            <button
              onClick={() => setActiveSubTab('my-tickets')}
              className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'my-tickets'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30 ring-1 ring-cyan-400/50'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-blue-900/40'
              }`}
            >
              <Ticket className="w-4 h-4 text-cyan-300" /> My Registrations ({myRegistrations.length})
            </button>

            <button
              onClick={() => setActiveSubTab('results')}
              className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'results'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-500/30 ring-1 ring-cyan-400/50'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-blue-900/40'
              }`}
            >
              <Trophy className="w-4 h-4 text-amber-300" /> Leaderboards & Results ({results.length})
            </button>
          </div>

        </div>
      </div>

      {/* SUB-TAB 1: DISCOVER EVENTS */}
      {activeSubTab === 'events' && (
        <div className="space-y-6">
          
          {/* Search & Filter Bar */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-blue-900/40 shadow-xl space-y-4">
            
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoComplete="off"
                  spellCheck="false"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search events by title, sport, city, or organizer..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 focus:outline-hidden"
                />
              </div>

              {/* City / Location Filter */}
              <select
                id="tournament-location-filter"
                value={filters.city || ''}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                className="px-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs font-medium text-slate-200 focus:ring-2 focus:ring-cyan-500 cursor-pointer"
              >
                <option value="">(All Cities in India)</option>
                {CITIES.filter((c) => c !== '').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              {/* Sport Category Filter */}
              <select
                id="tournament-sport-filter"
                value={filters.sport || ''}
                onChange={(e) => setFilters({ ...filters, sport: e.target.value })}
                className="px-3 py-2.5 bg-slate-950 border border-blue-900/50 rounded-xl text-xs font-medium text-slate-200 focus:ring-2 focus:ring-cyan-500 cursor-pointer"
              >
                <option value="">(All Sports Categories)</option>
                {SPORTS.filter((s) => s !== '').map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

          </div>

          {/* Events Grid */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Upcoming Tournaments ({filteredEvents.length})
              </h3>
              <span className="text-xs text-slate-400">Showing approved open events</span>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="p-12 text-center bg-slate-900 rounded-2xl border border-blue-900/40 space-y-3 shadow-xl">
                <Trophy className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-slate-200">No events matched your search filters</p>
                <p className="text-xs text-slate-400">Try adjusting your sport or city criteria above.</p>
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-blue-500/20"
                >
                  Clear Search Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-slate-900 rounded-2xl border border-blue-900/40 overflow-hidden shadow-md hover:shadow-xl hover:border-cyan-500/50 transition-all flex flex-col group cursor-pointer"
                    onClick={() => {
                      if (!currentUser) {
                        onRequireLogin(event);
                      } else {
                        setSelectedEvent(event);
                      }
                    }}
                  >
                    {/* Event Poster Card Image */}
                    <div
                      className="relative h-44 bg-slate-950 overflow-hidden cursor-pointer group/poster"
                      onClick={(e) => handlePosterClick(event, e)}
                      title="Click to view full poster"
                    >
                      <img
                        src={event.posterUrl}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover/poster:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent"></div>

                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="px-2.5 py-0.5 bg-blue-600/90 backdrop-blur-md text-white text-[10px] font-bold rounded-full uppercase shadow-xs">
                          {event.sport}
                        </span>
                        {event.organizerVerified && (
                          <span className="px-2 py-0.5 bg-cyan-600/90 text-white text-[10px] font-semibold rounded-full flex items-center gap-1 backdrop-blur-md shadow-xs">
                            <ShieldCheck className="w-3 h-3 text-cyan-200" /> Verified
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <span className="text-[11px] text-cyan-300 font-bold block">
                          Prize Pool: ₹{event.prizePool.toLocaleString('en-IN')}
                        </span>
                        <h4 className="font-extrabold text-sm line-clamp-1 leading-snug text-white">{event.title}</h4>
                      </div>
                    </div>

                    {/* Event Card Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5 text-xs text-slate-300">
                        <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{event.startDate} to {event.endDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" />
                          <span className="line-clamp-1">{event.venue}, {event.city}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          By <strong className="text-slate-200">{event.organizerName}</strong>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="text-slate-500 text-[10px] block font-semibold uppercase tracking-wider">Entry Fee</span>
                          <span className="font-extrabold text-slate-100 text-sm">
                            {event.entryFee === 0 ? 'FREE' : `₹${event.entryFee.toLocaleString('en-IN')}`}
                          </span>
                        </div>

                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!currentUser) {
                                onRequireLogin(event);
                              } else {
                                setSelectedEvent(event);
                              }
                            }}
                            className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs hover:shadow-cyan-500/20 flex items-center justify-center gap-1 group-hover:scale-[1.02] cursor-pointer"
                          >
                            <span>Click Here</span>
                            <ArrowRight className="w-3.5 h-3.5 text-cyan-300 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* SUB-TAB 2: INTERACTIVE VENUE MAP */}
      {activeSubTab === 'map' && (
        <div className="space-y-6">
          <TournamentMapView
            events={events.filter((e) => e.status === 'approved')}
            selectedEvent={selectedEvent}
            onSelectEvent={(evt) => {
              if (!currentUser) {
                onRequireLogin(evt);
              } else {
                setSelectedEvent(evt);
              }
            }}
            height="560px"
          />
        </div>
      )}

      {/* SUB-TAB 3: MY REGISTRATIONS & TICKETS */}
      {activeSubTab === 'my-tickets' && (
        <div className="space-y-4">
          <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-1">
              Athlete Registration Passes ({myRegistrations.length})
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Your active tournament entry permits and generated e-tickets for venue gate verification.
            </p>

            {myRegistrations.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/70 rounded-xl border border-dashed border-slate-800">
                <Ticket className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-300">No active tournament registrations yet</p>
                <p className="text-[11px] text-slate-500 mb-3">Explore upcoming events and register to receive your ticket code.</p>
                <button
                  onClick={() => setActiveSubTab('events')}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-blue-500/20"
                >
                  Browse Available Tournaments
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {myRegistrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="p-4 bg-slate-950 border border-blue-900/40 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-cyan-500/40 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-blue-950 text-cyan-300 border border-blue-800/60 text-[10px] font-bold rounded">
                          {reg.eventSport}
                        </span>
                        <span className="font-mono text-xs font-bold text-cyan-400">Ref: {reg.ticketCode}</span>
                        {reg.checkedIn && (
                          <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800/60 text-[10px] font-bold rounded flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Checked In
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-slate-100">{reg.eventTitle}</h4>
                      <p className="text-xs text-slate-400">
                        {reg.eventDate} • {reg.eventVenue}, {reg.eventCity} • Category: {reg.category}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setViewTicket(reg)}
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-cyan-500/20 flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Ticket className="w-4 h-4 text-cyan-300" /> View Entry Pass
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: RESULTS & LEADERBOARDS */}
      {activeSubTab === 'results' && (
        <div className="space-y-4">
          <div className="bg-slate-900 p-6 rounded-2xl border border-blue-900/40 shadow-xl">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider mb-1">
              Published Tournament Leaderboards ({results.length})
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Official standings, winners, and prize distributions published by verified organizers.
            </p>

            {results.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/70 rounded-xl border border-dashed border-slate-800">
                <Trophy className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-300">No published results available yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.map((res) => (
                  <div
                    key={res.id}
                    className="p-5 bg-slate-950 border border-amber-500/30 rounded-2xl space-y-3 shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 bg-amber-950 text-amber-300 border border-amber-800/60 text-[10px] font-bold rounded-full">
                        Official Results
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Published: {new Date(res.publishedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-sm text-slate-100">{res.eventTitle}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{res.summary}</p>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-xs text-slate-400">
                        Champion: <strong className="text-amber-300">{res.winners[0]?.athleteName}</strong>
                      </span>
                      <button
                        onClick={() => setViewResult(res)}
                        className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        Full Standings <Award className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      <EventDetailModal
        event={selectedEvent}
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onRegisterClick={(evt) => setRegisteringEvent(evt)}
      />

      <EventRegisterModal
        event={registeringEvent}
        isOpen={!!registeringEvent}
        onClose={() => setRegisteringEvent(null)}
        onSuccess={(reg) => {
          setViewTicket(reg);
          setActiveSubTab('my-tickets');
        }}
      />

      <TicketModal
        registration={viewTicket!}
        isOpen={!!viewTicket}
        onClose={() => setViewTicket(null)}
      />

      <ResultModal
        result={viewResult}
        isOpen={!!viewResult}
        onClose={() => setViewResult(null)}
      />

      <FullPosterModal
        event={fullPosterEvent}
        isOpen={!!fullPosterEvent}
        onClose={() => setFullPosterEvent(null)}
      />

      <PosterRestrictionModal
        event={restrictedPosterEvent}
        isOpen={!!restrictedPosterEvent}
        onClose={() => setRestrictedPosterEvent(null)}
        onRegister={(evt) => setRegisteringEvent(evt)}
      />

    </div>
  );
});

AthletePortal.displayName = 'AthletePortal';
