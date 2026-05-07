/**
 * Shared Type Definitions for Jolie Travel App
 */

export type UserRole = 'guide' | 'traveler' | 'admin' | 'unassigned';

export interface ItineraryItem {
  id: string;
  userId: string;
  storyId: string;
  scheduledDate?: string; // ISO string
  order: number;
  notes?: string;
  createdAt: any;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  bio?: string;
  isVerified?: boolean;
  verificationStatus?: 'none' | 'pending' | 'verified' | 'rejected';
  hasSeenWorkflow?: boolean;
  
  // Guide Economy
  specialties?: string[];
  languages?: string[];
  certifications?: string[];
  narrativeStyle?: string;
  responseTime?: string;
  bookingSuccessRate?: number;
  rating?: number;
  reviewCount?: number;
  featuredJourneys?: string[];
  pricing?: string;
  availability?: string;
  
  followerCount?: number;
  followingCount?: number;

  createdAt: any;
  updatedAt: any;
}

export interface Story {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  title: string;
  description: string;
  category: string;
  content: StorySection[];
  image: string;
  rating: number;
  resonanceCount?: number;
  status: 'draft' | 'published' | 'archived' | 'awaiting_ai';
  progress?: number;
  tags: string[];
  reported?: boolean;
  reportedBy?: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  createdAt: any;
  updatedAt: any;
  reach?: number;
}

export interface StorySection {
  id: string;
  type: 'text' | 'image' | 'quote';
  label?: string;
  title?: string;
  body?: string;
  image?: string;
  cite?: string;
}

export interface MediaAsset {
  id: string;
  url: string;
  type: 'photo' | 'audio' | 'note';
  title?: string;
  duration?: number;
  location?: {
    lat: number;
    lng: number;
  };
  createdAt: any;
  userId: string;
}

export interface Booking {
  id: string;
  guideId: string;
  travelerId: string;
  storyId?: string;
  tourName: string;
  customerName: string;
  customerAvatar?: string;
  date: string;
  timeSlot?: string;
  guests: number;
  price: number;
  currency: string;
  status: 'inquiry' | 'negotiation' | 'confirmed' | 'upcoming' | 'completed' | 'cancelled' | 'archived';
  paymentStatus: 'unpaid' | 'partial' | 'paid' | 'refunded';
  notes: string;
  customRequests?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Collection {
  id: string;
  title: string;
  description: string;
  type: 'featured' | 'themed' | 'region';
  image: string;
  storyIds: string[];
  curatorId: string;
  createdAt: any;
}

export interface Review {
  id: string;
  userId: string;
  guideId: string;
  bookingId: string;
  rating: number;
  comment: string;
  tags?: string[];
  createdAt: any;
}

export interface Tour {
  id: string;
  userId: string;
  title: string;
  status: 'active' | 'completed';
  startedAt: any;
  endedAt?: any;
  fragmentsCount: number;
}

export interface Capture {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  storyId: string;
  type: 'photo' | 'note';
  content: string;
  location?: {
    lat: number;
    lng: number;
  };
  createdAt: any;
}

export interface Moment {
  id: string;
  userId: string;
  tourId: string;
  type: 'photo' | 'note';
  content: string;
  timestamp: any;
}

export interface VerificationRequest {
  id: string;
  userId: string;
  email: string;
  fullName: string;
  specialization: string;
  portfolioUrl?: string;
  message?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
  updatedAt: any;
}
