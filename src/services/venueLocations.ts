import { VenueLocation } from '../types';

export const VENUE_LOCATIONS: Record<string, VenueLocation> = {
  mumbai: {
    lat: 19.1275,
    lng: 72.8335,
    venueName: 'Andheri Sports Complex (Shahaji Raje Krida Sankul)',
    address: 'Veera Desai Road, Andheri West',
    city: 'Mumbai',
    state: 'Maharashtra',
  },
  bengaluru: {
    lat: 12.9698,
    lng: 77.5926,
    venueName: 'Sree Kanteerava Stadium',
    address: 'Kasturba Road, Sampangi Rama Nagara',
    city: 'Bengaluru',
    state: 'Karnataka',
  },
  'delhi ncr': {
    lat: 28.5828,
    lng: 77.2343,
    venueName: 'Jawaharlal Nehru Stadium Complex',
    address: 'Pragati Vihar, Bhishma Pitamah Marg',
    city: 'Delhi NCR',
    state: 'Delhi',
  },
  pune: {
    lat: 18.5204,
    lng: 73.8567,
    venueName: 'Shiv Chhatrapati Sports Complex & Balewadi Stadium',
    address: 'Mahalunge, Balewadi',
    city: 'Pune',
    state: 'Maharashtra',
  },
  hyderabad: {
    lat: 17.4445,
    lng: 78.3498,
    venueName: 'G. M. C. Balayogi Athletic Stadium',
    address: 'Gachibowli Sports Complex',
    city: 'Hyderabad',
    state: 'Telangana',
  },
  chennai: {
    lat: 13.0604,
    lng: 80.2496,
    venueName: 'SDAT Tennis Stadium / Mayor Radhakrishnan Stadium',
    address: 'Nungambakkam High Road',
    city: 'Chennai',
    state: 'Tamil Nadu',
  },
  kolkata: {
    lat: 22.5697,
    lng: 88.4069,
    venueName: 'Vivekananda Yuba Bharati Krirangan (Salt Lake Stadium)',
    address: 'JB Block, Sector III, Bidhannagar',
    city: 'Kolkata',
    state: 'West Bengal',
  },
};

/**
 * Helper to get coordinates for any event venue/city with graceful geographic fallback
 */
export const getVenueCoordinates = (venueName: string, city: string): { lat: number; lng: number } => {
  const cityKey = (city || '').toLowerCase().trim();
  const venueLower = (venueName || '').toLowerCase().trim();

  // Check direct city key
  for (const [key, loc] of Object.entries(VENUE_LOCATIONS)) {
    if (cityKey.includes(key) || venueLower.includes(key)) {
      return { lat: loc.lat, lng: loc.lng };
    }
  }

  // Fallback coords for major Indian metros
  if (cityKey.includes('ahmedabad')) return { lat: 23.0225, lng: 72.5714 };
  if (cityKey.includes('jaipur')) return { lat: 26.9124, lng: 75.7873 };
  if (cityKey.includes('chandigarh')) return { lat: 30.7333, lng: 76.7794 };
  if (cityKey.includes('lucknow')) return { lat: 26.8467, lng: 80.9462 };

  // Default geographic coordinate center fallback for India
  return { lat: 19.076, lng: 72.8777 };
};
