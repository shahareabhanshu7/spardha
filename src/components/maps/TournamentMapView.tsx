import React, { useState, useMemo } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { MapPin, Navigation, Calendar, Trophy, ExternalLink, Key, Search, Sparkles } from 'lucide-react';
import { Event, ALL_SPORTS } from '../../types';
import { getVenueCoordinates } from '../../services/venueLocations';

interface TournamentMapViewProps {
  events: Event[];
  selectedEvent?: Event | null;
  onSelectEvent?: (event: Event) => void;
  height?: string;
  defaultCenter?: { lat: number; lng: number };
  defaultZoom?: number;
}

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

export const TournamentMapView: React.FC<TournamentMapViewProps> = React.memo(({
  events,
  selectedEvent,
  onSelectEvent,
  height = '580px',
  defaultCenter = { lat: 20.5937, lng: 78.9629 }, // Center of India
  defaultZoom = 5,
}) => {
  const [activeMarkerEvent, setActiveMarkerEvent] = useState<Event | null>(null);
  const [activeMarkerAnchor, setActiveMarkerAnchor] = useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>('');
  const [searchCity, setSearchCity] = useState<string>('');

  // Map markers for events with geocoded coordinates
  const eventLocations = useMemo(() => {
    return events
      .filter((e) => e.status === 'approved')
      .filter((e) => !selectedSportFilter || e.sport === selectedSportFilter)
      .filter((e) => !searchCity || e.city.toLowerCase().includes(searchCity.toLowerCase()) || e.venue.toLowerCase().includes(searchCity.toLowerCase()))
      .map((e) => {
        const coords = getVenueCoordinates(e.venue, e.city);
        return {
          event: e,
          coords,
        };
      });
  }, [events, selectedSportFilter, searchCity]);

  // Center based on selected event or first event
  const mapCenter = useMemo(() => {
    if (selectedEvent) {
      return getVenueCoordinates(selectedEvent.venue, selectedEvent.city);
    }
    if (eventLocations.length > 0 && selectedSportFilter !== '') {
      return eventLocations[0].coords;
    }
    return defaultCenter;
  }, [selectedEvent, eventLocations, selectedSportFilter, defaultCenter]);

  // If no Google Maps API key provided yet, render the compliant, polished splash screen
  if (!hasValidKey) {
    return (
      <div
        id="google-maps-setup-splash"
        className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-white flex flex-col items-center justify-center text-center shadow-xl relative overflow-hidden"
        style={{ minHeight: height }}
      >
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-xl space-y-6">
          <div className="w-16 h-16 bg-indigo-500/20 border border-indigo-500/30 rounded-2xl flex items-center justify-center mx-auto text-indigo-400 shadow-inner">
            <MapPin className="w-8 h-8 animate-pulse" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Google Maps Platform Integration
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Google Maps API Key Required
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Experience interactive tournament venue navigation, real-time stadium routes, and nationwide sports locator across India.
            </p>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 text-left text-xs space-y-3.5 backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                1
              </div>
              <div>
                <span className="text-slate-300 font-semibold">Get a Google Maps API Key:</span>
                <p className="text-slate-400 mt-0.5">
                  Visit the{' '}
                  <a
                    href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-400 font-semibold hover:underline inline-flex items-center gap-0.5"
                  >
                    Google Cloud Console <ExternalLink className="w-3 h-3" />
                  </a>{' '}
                  and enable Maps JavaScript API & Places API.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                2
              </div>
              <div>
                <span className="text-slate-300 font-semibold">Configure Secret in AI Studio:</span>
                <p className="text-slate-400 mt-0.5">
                  When the <strong className="text-slate-200">"Enter your environment variable to continue"</strong> popup appears, paste your API key. Or click <strong className="text-slate-200">Settings (⚙️) → Secrets</strong>, add <code className="text-indigo-300 bg-slate-900 px-1.5 py-0.5 rounded">GOOGLE_MAPS_PLATFORM_KEY</code>, and save.
                </p>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500">
            The platform will automatically recompile and load the live interactive 3D map.
          </div>
        </div>
      </div>
    );
  }

  const sportsList = ['', ...ALL_SPORTS];

  return (
    <div className="w-full bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm flex flex-col">
      {/* Map Control Bar */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Live Tournament Map</h3>
            <p className="text-xs text-slate-500">
              Showing {eventLocations.length} approved sporting venues across India
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* City / Venue Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoComplete="off"
              spellCheck="false"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              placeholder="Search venue or city..."
              className="pl-8 pr-3 py-1.5 bg-slate-900 border border-blue-900/50 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          {/* Sport Filter */}
          <select
            value={selectedSportFilter}
            onChange={(e) => setSelectedSportFilter(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            {sportsList.map((sport) => (
              <option key={sport} value={sport}>
                {sport === '' ? 'All Sports' : sport}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Google Map */}
      <div style={{ width: '100%', height, position: 'relative' }}>
        <APIProvider apiKey={API_KEY} version="weekly">
          <Map
            defaultCenter={mapCenter}
            defaultZoom={defaultZoom}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
            gestureHandling="greedy"
            disableDefaultUI={false}
          >
            {eventLocations.map(({ event: evt, coords }) => (
              <AdvancedMarker
                key={evt.id}
                position={coords}
                title={`${evt.title} - ${evt.venue}`}
                onClick={(e) => {
                  if (e.target) {
                    setActiveMarkerAnchor(e.target as unknown as google.maps.marker.AdvancedMarkerElement);
                    setActiveMarkerEvent(evt);
                  }
                }}
              >
                <Pin
                  background={evt.sport === 'Badminton' ? '#4f46e5' : evt.sport === 'Marathon' ? '#059669' : evt.sport === 'Football' ? '#d97706' : '#7c3aed'}
                  borderColor="#ffffff"
                  glyphColor="#ffffff"
                  scale={selectedEvent?.id === evt.id ? 1.25 : 1.0}
                />
              </AdvancedMarker>
            ))}

            {activeMarkerEvent && activeMarkerAnchor && (
              <InfoWindow
                anchor={activeMarkerAnchor}
                onCloseClick={() => {
                  setActiveMarkerEvent(null);
                  setActiveMarkerAnchor(null);
                }}
              >
                <div className="p-1 max-w-xs space-y-2 text-slate-900 font-sans">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-md">
                      {activeMarkerEvent.sport}
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {activeMarkerEvent.city}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 leading-tight">
                    {activeMarkerEvent.title}
                  </h4>

                  <div className="text-[11px] text-slate-600 space-y-1">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{activeMarkerEvent.venue}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{activeMarkerEvent.startDate}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Trophy className="w-3 h-3 text-amber-500 shrink-0" />
                      <span className="font-semibold text-slate-800">
                        ₹{activeMarkerEvent.prizePool.toLocaleString('en-IN')} Prize Pool
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${activeMarkerEvent.venue}, ${activeMarkerEvent.city}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <Navigation className="w-3 h-3 text-indigo-600" /> Directions
                    </a>

                    {onSelectEvent && (
                      <button
                        onClick={() => onSelectEvent(activeMarkerEvent)}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        View Event
                      </button>
                    )}
                  </div>
                </div>
              </InfoWindow>
            )}
          </Map>
        </APIProvider>
      </div>
    </div>
  );
});

TournamentMapView.displayName = 'TournamentMapView';
