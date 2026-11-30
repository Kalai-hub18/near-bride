export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Locality {
  id: string;
  name: string;
  city: string;
  pincode: string;
  coords: Coordinates;
  custom?: boolean;
}

export interface ServiceCategory {
  id: string;
  name: string;
  icon: string; // MaterialCommunityIcons name
  blurb: string;
}

export interface ProviderService {
  categoryId: string;
  title: string;
  price: number; // INR
  durationMins: number;
  description: string;
}

export interface Provider {
  id: string;
  name: string;
  specialization: string;
  bio: string;
  verified: boolean;
  isSeedData: boolean; // demonstration record, never a real business
  rating: number;
  reviewCount: number;
  /** Approximate public location only (locality centre). Never a residential address. */
  baseLocalityId: string;
  coverageLocalityIds: string[];
  travelRadiusKm: number;
  homeService: boolean;
  studioService: boolean;
  travelChargePerKm: number;
  services: ProviderService[];
  workingDays: number[]; // 0 = Sunday
  workingHours: { start: string; end: string }; // "HH:mm"
  blockedDates: string[]; // YYYY-MM-DD
  portfolio: { id: string; label: string; categoryId: string; uri?: string }[];
  ownerId?: string;
  photoUri?: string;
  /** Admin decision for specialist-created profiles. Seed (demo) providers have none. */
  verification?: { status: VerificationStatus; note?: string; decidedAt?: string };
}

export type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface Address {
  id: string;
  label: string;
  localityId: string;
  line: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'provider' | 'admin';
}

export interface SearchQuery {
  localityId: string;
  categoryId?: string;
  date?: string; // YYYY-MM-DD
  time?: string; // HH:mm start time; the whole service must fit inside working hours
  atHome?: boolean;
  studio?: boolean;
  maxPrice?: number;
  minRating?: number;
  maxDistanceKm?: number;
}

export type SortMode = 'recommended' | 'nearest' | 'price' | 'rating';

export type BookingStatus =
  | 'requested' | 'accepted' | 'rejected' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface BookingDraft {
  id: string;
  providerId: string;
  providerName: string;
  categoryId: string;
  serviceTitle: string;
  price: number;
  travelCharge: number;
  mode: 'home' | 'studio';
  address: string;
  notes: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMins: number;
}

export interface Booking extends BookingDraft {
  customerId: string;
  customerName: string;
  eventId: string; // groups bookings made together for one wedding event
  platformFee: number;
  total: number;
  /** Commission snapshot taken when the booking was made (percent and INR on the service price). Absent on older bookings. */
  commissionRate?: number;
  commission?: number;
  endTime: string;
  status: BookingStatus;
  history: { status: BookingStatus; at: string; by: 'customer' | 'provider' | 'system' }[];
  createdAt: string;
}

export interface MatchResult {
  provider: Provider;
  service?: ProviderService;
  distanceKm: number | null;
  servesLocality: boolean;
  availableOnDate: boolean | null; // null = no date requested
  travelCharge: number;
  score: number;
}

export interface Review {
  id: string;
  bookingId: string;
  providerId: string;
  customerId: string;
  customerName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
  hidden?: boolean;
  hiddenReason?: string;
}

export type ComplaintStatus = 'open' | 'resolved' | 'dismissed';

export interface Complaint {
  id: string;
  bookingId: string;
  providerId: string;
  providerName: string;
  customerId: string;
  customerName: string;
  raisedBy: 'customer' | 'provider';
  raisedById: string;
  reason: string;
  description: string;
  status: ComplaintStatus;
  resolution?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface AppNotification {
  id: string;
  /** A user id, or 'role:admin' for every admin. */
  userId: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface PlatformSettings {
  /** Percent of the service price the platform keeps from each completed booking. */
  commissionPercent: number;
}
