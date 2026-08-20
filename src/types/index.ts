export type UserRole = 'athlete' | 'organizer' | 'admin';

export interface User {
  id: string;
  name: string;
  email?: string;
  password?: string;
  role: UserRole;
  isVerified?: boolean; // For Organizers
  verificationStatus?: 'verified' | 'pending' | 'rejected' | 'unverified';
  city: string;
  state?: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  organizationName?: string;
  createdAt: string;
  isBlocked?: boolean;
}

export type SportCategory = 
  | 'Cricket'
  | 'Football'
  | 'Badminton'
  | 'Athletics'
  | 'Kabaddi'
  | 'Basketball'
  | 'Tennis'
  | 'Chess'
  | 'Swimming'
  | 'Table Tennis'
  | 'Marathon'
  | 'Volleyball'
  | 'Hockey'
  | 'Wrestling'
  | 'Boxing'
  | 'Weightlifting'
  | 'Archery'
  | 'Shooting'
  | 'Kho Kho'
  | 'Mallakhamb'
  | 'Cycling'
  | 'Gymnastics'
  | 'Fencing'
  | 'Squash'
  | 'Other';

export const ALL_SPORTS: SportCategory[] = [
  'Cricket', 'Football', 'Badminton', 'Athletics', 'Kabaddi', 'Basketball', 
  'Tennis', 'Chess', 'Swimming', 'Table Tennis', 'Marathon', 'Volleyball', 
  'Hockey', 'Wrestling', 'Boxing', 'Weightlifting', 'Archery', 'Shooting', 
  'Kho Kho', 'Mallakhamb', 'Cycling', 'Gymnastics', 'Fencing', 'Squash', 'Other'
];

export type EventStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'completed';

export interface RuleItem {
  id: string;
  category: string;
  description: string;
}

export interface EventScheduleItem {
  time: string;
  activity: string;
  venueSection?: string;
}

export interface Event {
  id: string;
  title: string;
  sport: SportCategory;
  organizerId: string;
  organizerName: string;
  organizerVerified: boolean;
  description: string;
  posterUrl: string;
  rulebookUrl?: string;
  city: string;
  state: string;
  venue: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  entryFee: number; // in INR (0 for Free)
  prizePool: number; // in INR
  maxParticipants: number;
  currentParticipantsCount: number;
  status: EventStatus;
  rejectionReason?: string;
  rules: RuleItem[];
  schedule: EventScheduleItem[];
  createdAt: string;
  tags?: string[];
}

export type RegistrationStatus = 'confirmed' | 'pending' | 'cancelled';

export interface Registration {
  id: string;
  eventId: string;
  eventTitle: string;
  eventSport: SportCategory;
  eventDate: string;
  eventCity: string;
  eventVenue: string;
  organizerId: string;
  athleteId: string;
  athleteName: string;
  athleteEmail: string;
  athletePhone: string;
  age: number;
  category: string; // e.g., 'Men Singles U-19', 'Open Category', 'Senior Women'
  emergencyContact: string;
  registrationDate: string;
  status: RegistrationStatus;
  ticketCode: string; // Ref e.g., SPD-2026-X948
  paymentTxnId: string; // e.g., UPI-883920193
  notes?: string;
  checkedIn: boolean;
}

export interface WinnerItem {
  position: 1 | 2 | 3;
  athleteId?: string;
  athleteName: string;
  scoreOrTime: string;
  category: string;
  prizeAmount: number;
}

export interface EventResult {
  id: string;
  eventId: string;
  eventTitle: string;
  organizerId: string;
  publishedAt: string;
  winners: WinnerItem[];
  summary: string;
  rulebookNotes?: string;
}

export interface EventFilters {
  searchQuery: string;
  sport: string;
  city: string;
  status: string;
  maxFee: number | null;
  organizerFilter: string;
}

export interface SystemAnalytics {
  totalAthletes: number;
  totalOrganizers: number;
  verifiedOrganizers: number;
  pendingOrganizers: number;
  totalEvents: number;
  approvedEvents: number;
  pendingEvents: number;
  rejectedEvents: number;
  completedEvents: number;
  totalRegistrations: number;
  totalPrizePoolDistributed: number;
  topSports: { name: string; count: number }[];
  cityBreakdown: { city: string; count: number }[];
}

export interface GoogleCalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  htmlLink?: string;
}

export interface GoogleContact {
  resourceName?: string;
  etag?: string;
  name: string;
  email?: string;
  phone?: string;
  organization?: string;
  photoUrl?: string;
}

export interface GoogleEmailMessage {
  id: string;
  threadId?: string;
  snippet?: string;
  subject?: string;
  from?: string;
  to?: string;
  date?: string;
  body?: string;
}

export interface VenueLocation {
  lat: number;
  lng: number;
  venueName: string;
  address: string;
  city: string;
  state: string;
}
