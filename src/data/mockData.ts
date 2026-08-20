import { User, Event, Registration, EventResult } from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-athlete-1',
    name: 'Aarav Sharma',
    email: 'athlete@spardha.in',
    password: 'password123',
    phone: '+91 98765 43210',
    role: 'athlete',
    city: 'Mumbai',
    state: 'Maharashtra',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    createdAt: '2026-08-01T10:00:00.000Z',
  },
  {
    id: 'user-organizer-1',
    name: 'Rohan Verma',
    email: 'organizer@spardha.in',
    password: 'password123',
    phone: '+91 98123 45678',
    role: 'organizer',
    isVerified: true,
    verificationStatus: 'verified',
    city: 'Mumbai',
    state: 'Maharashtra',
    organizationName: 'Maharashtra Sports Council',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
    createdAt: '2026-07-15T14:30:00.000Z',
  },
  {
    id: 'user-organizer-2',
    name: 'Pooja Deshmukh',
    email: 'pooja.sports@spardha.in',
    password: 'password123',
    phone: '+91 98222 33445',
    role: 'organizer',
    isVerified: false,
    verificationStatus: 'pending',
    city: 'Pune',
    state: 'Maharashtra',
    organizationName: 'Pune Badminton & Athletics Club',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
    createdAt: '2026-08-10T11:00:00.000Z',
  },
  {
    id: 'user-admin-1',
    name: 'System Administrator',
    email: 'abhanshu07@spardha.in',
    password: 'abc123!?!',
    phone: '+91 99000 11223',
    role: 'admin',
    city: 'New Delhi',
    state: 'Delhi',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300',
    createdAt: '2026-06-01T09:00:00.000Z',
  },
];

export const INITIAL_EVENTS: Event[] = [];

export const INITIAL_REGISTRATIONS: Registration[] = [];
export const INITIAL_RESULTS: EventResult[] = [];


