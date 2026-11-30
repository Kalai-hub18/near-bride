/**
 * Reviews, complaints, provider verification and admin statistics (development mode: on-device).
 * The role checks here only guard against mistakes in this app. Real enforcement of "only admins can
 * do this" must be row-level security on the Supabase backend; anything on a phone can be tampered with.
 */
import { load, save } from './storage';
import { listAllBookings, listAllProviders, getBooking } from './api';
import { notify } from './notifications';
import type {
  Booking, Complaint, ComplaintStatus, Provider, Review, UserProfile, VerificationStatus,
} from './types';

const nowIso = () => new Date().toISOString();
const newId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

function requireAdmin(user: UserProfile) {
  if (user.role !== 'admin') throw new Error('Only an administrator can do this.');
}

// ---- Provider verification ----

/** Specialist profiles saved before verification existed have no decision yet, which means pending. Demo providers have none. */
export const statusOf = (p: Provider): VerificationStatus | 'demo' =>
  p.verification?.status ?? (p.isSeedData ? 'demo' : 'pending');

export async function setVerification(
  admin: UserProfile, providerId: string, status: VerificationStatus, note?: string,
): Promise<void> {
  requireAdmin(admin);
  const mine = await load<Provider[]>('my-providers', []);
  const p = mine.find((x) => x.id === providerId);
  if (!p) throw new Error('Demo providers are sample data and cannot be verified or suspended.');
  if ((status === 'rejected' || status === 'suspended') && !note?.trim()) {
    throw new Error('Add a short reason so the specialist knows what to fix.');
  }
  const next: Provider = {
    ...p, verified: status === 'approved',
    verification: { status, note: note?.trim() || undefined, decidedAt: nowIso() },
  };
  await save('my-providers', mine.map((x) => (x.id === providerId ? next : x)));
  if (p.ownerId) {
    const msg: Record<VerificationStatus, [string, string]> = {
      approved: ['You are verified', 'An administrator approved your profile. You now show a verified badge.'],
      rejected: ['Profile needs changes', `Your profile was not approved. Reason: ${note?.trim()}. Update it and save to resubmit.`],
      suspended: ['Account suspended', `Your account is suspended and hidden from customers. Reason: ${note?.trim()}.`],
      pending: ['Profile under review', 'Your profile is back in the verification queue.'],
    };
    await notify(p.ownerId, msg[status][0], msg[status][1], '/dashboard');
  }
}

// ---- Reviews ----

export async function listAllReviews(): Promise<Review[]> {
  return (await load<Review[]>('reviews', [])).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Reviews customers can see on a provider's profile. */
export async function listReviewsFor(providerId: string): Promise<Review[]> {
  return (await listAllReviews()).filter((r) => r.providerId === providerId && !r.hidden);
}

export async function getReviewForBooking(bookingId: string): Promise<Review | undefined> {
  return (await listAllReviews()).find((r) => r.bookingId === bookingId);
}

export async function addReview(
  user: UserProfile, bookingId: string, rating: number, comment: string,
): Promise<Review> {
  const b = await getBooking(bookingId);
  if (!b || b.customerId !== user.id) throw new Error('You can only review your own bookings.');
  if (b.status !== 'completed') throw new Error('You can review a booking once it is completed.');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error('Choose a rating from 1 to 5 stars.');
  const text = comment.trim();
  if (text.length > 500) throw new Error('Keep your review under 500 characters.');
  const all = await load<Review[]>('reviews', []);
  if (all.some((r) => r.bookingId === bookingId)) throw new Error('You already reviewed this booking.');
  const review: Review = {
    id: newId('rv'), bookingId, providerId: b.providerId, customerId: user.id, customerName: user.name,
    rating, comment: text, createdAt: nowIso(),
  };
  await save('reviews', [...all, review]);
  const owner = (await listAllProviders()).find((p) => p.id === b.providerId)?.ownerId;
  if (owner) await notify(owner, 'New review', `${user.name} gave you ${rating} star${rating > 1 ? 's' : ''}.`, '/dashboard');
  return review;
}

export async function setReviewHidden(admin: UserProfile, reviewId: string, hidden: boolean, reason?: string): Promise<void> {
  requireAdmin(admin);
  if (hidden && !reason?.trim()) throw new Error('Add a reason for hiding this review.');
  const all = await load<Review[]>('reviews', []);
  if (!all.some((r) => r.id === reviewId)) throw new Error('Review not found.');
  await save('reviews', all.map((r) => (r.id === reviewId
    ? { ...r, hidden, hiddenReason: hidden ? reason?.trim() : undefined } : r)));
}

// ---- Complaints ----

export const COMPLAINT_REASONS = [
  'Did not show up', 'Late arrival', 'Poor service quality', 'Price or payment dispute',
  'Rude behaviour', 'Safety concern', 'Other',
];

const COMPLAINABLE = ['accepted', 'confirmed', 'in_progress', 'completed', 'cancelled'];

export async function listComplaints(): Promise<Complaint[]> {
  return (await load<Complaint[]>('complaints', [])).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function fileComplaint(
  user: UserProfile, bookingId: string, reason: string, description: string,
): Promise<Complaint> {
  const b = await getBooking(bookingId);
  if (!b) throw new Error('Booking not found.');
  const provider = (await listAllProviders()).find((p) => p.id === b.providerId);
  const raisedBy: Complaint['raisedBy'] | null =
    user.id === b.customerId ? 'customer' : provider?.ownerId === user.id ? 'provider' : null;
  if (!raisedBy) throw new Error('You can only report a booking you are part of.');
  if (!COMPLAINABLE.includes(b.status)) throw new Error('You can report a booking once it has been accepted.');
  if (!COMPLAINT_REASONS.includes(reason)) throw new Error('Choose what went wrong.');
  const text = description.trim();
  if (text.length < 10) throw new Error('Describe what happened in at least 10 characters.');
  if (text.length > 1000) throw new Error('Keep the description under 1000 characters.');
  const all = await load<Complaint[]>('complaints', []);
  if (all.some((c) => c.bookingId === bookingId && c.raisedById === user.id && c.status === 'open')) {
    throw new Error('You already have an open report for this booking.');
  }
  const c: Complaint = {
    id: newId('cp'), bookingId, providerId: b.providerId, providerName: b.providerName,
    customerId: b.customerId, customerName: b.customerName, raisedBy, raisedById: user.id,
    reason, description: text, status: 'open', createdAt: nowIso(),
  };
  await save('complaints', [...all, c]);
  await notify('role:admin', 'New complaint', `${raisedBy === 'customer' ? b.customerName : b.providerName}: ${reason}.`, '/admin');
  return c;
}

export async function resolveComplaint(
  admin: UserProfile, id: string, status: Exclude<ComplaintStatus, 'open'>, resolution: string,
): Promise<void> {
  requireAdmin(admin);
  if (resolution.trim().length < 5) throw new Error('Write a short note explaining the outcome.');
  const all = await load<Complaint[]>('complaints', []);
  const c = all.find((x) => x.id === id);
  if (!c) throw new Error('Complaint not found.');
  if (c.status !== 'open') throw new Error('This complaint is already closed.');
  await save('complaints', all.map((x) => (x.id === id
    ? { ...x, status, resolution: resolution.trim(), resolvedAt: nowIso() } : x)));
  await notify(c.raisedById, status === 'resolved' ? 'Your report was resolved' : 'Your report was closed',
    resolution.trim(), c.raisedBy === 'customer' ? '/bookings' : '/dashboard');
}

// ---- Overview numbers ----

export interface AdminStats {
  providers: { total: number; pending: number; approved: number; rejected: number; suspended: number; demo: number };
  bookings: { total: number; completed: number; active: number };
  /** Sum of completed bookings (service + travel), INR. */
  completedValue: number;
  /** Platform commission on completed bookings, INR. Older bookings without a snapshot count as 0. */
  commissionEarned: number;
  openComplaints: number;
  reviews: { total: number; hidden: number };
}

const LIVE_STATUSES: Booking['status'][] = ['requested', 'accepted', 'confirmed', 'in_progress'];

export async function getAdminStats(): Promise<AdminStats> {
  const [providers, bookings, complaints, reviews] = await Promise.all([
    listAllProviders(), listAllBookings(), listComplaints(), listAllReviews(),
  ]);
  const count = (s: VerificationStatus) => providers.filter((p) => statusOf(p) === s).length;
  const completed = bookings.filter((b) => b.status === 'completed');
  return {
    providers: {
      total: providers.length, pending: count('pending'), approved: count('approved'),
      rejected: count('rejected'), suspended: count('suspended'), demo: providers.filter((p) => p.isSeedData).length,
    },
    bookings: { total: bookings.length, completed: completed.length, active: bookings.filter((b) => LIVE_STATUSES.includes(b.status)).length },
    completedValue: completed.reduce((t, b) => t + b.total, 0),
    commissionEarned: completed.reduce((t, b) => t + (b.commission ?? 0), 0),
    openComplaints: complaints.filter((c) => c.status === 'open').length,
    reviews: { total: reviews.length, hidden: reviews.filter((r) => r.hidden).length },
  };
}
