/**
 * Centralised data-access layer. Screens only call these functions.
 * Today they are backed by local seed data (development mode). To go live, replace the
 * bodies with Supabase queries; signatures stay the same.
 */
import Constants from 'expo-constants';
import { seedLocalities } from '../data/localities';
import { seedProviders } from '../data/providers';
import { categories } from '../data/categories';
import { load, save } from './storage';
import { notify } from './notifications';
import { commissionOn, getSettings } from './settings';
import { endTimeOf, validateSlot } from '../lib/schedule';
import type {
  Booking, BookingDraft, BookingStatus, Locality, Provider, Review, ServiceCategory, UserProfile,
} from './types';

const extra = (Constants.expoConfig?.extra ?? {}) as { supabaseUrl?: string; supabaseAnonKey?: string };
export const isBackendConfigured = Boolean(extra.supabaseUrl && extra.supabaseAnonKey);
export const DEV_MODE = !isBackendConfigured;

export async function listCategories(): Promise<ServiceCategory[]> {
  return categories;
}

export async function listLocalities(): Promise<Locality[]> {
  const custom = await load<Locality[]>('custom-localities', []);
  return [...seedLocalities, ...custom];
}

export async function addLocality(input: Omit<Locality, 'id' | 'custom'>): Promise<Locality> {
  const custom = await load<Locality[]>('custom-localities', []);
  const loc: Locality = { ...input, id: `custom-${Date.now()}`, custom: true };
  await save('custom-localities', [...custom, loc]);
  return loc;
}

/** Blends visible customer reviews into a provider's displayed rating (seed ratings count as the baseline). */
function withReviews(p: Provider, reviews: Review[]): Provider {
  const own = reviews.filter((r) => r.providerId === p.id && !r.hidden);
  if (own.length === 0) return p;
  const count = p.reviewCount + own.length;
  const sum = p.rating * p.reviewCount + own.reduce((t, r) => t + r.rating, 0);
  return { ...p, rating: Math.round((sum / count) * 10) / 10, reviewCount: count };
}

/** Every provider including rejected and suspended ones. For admin screens and booking-side checks only. */
export async function listAllProviders(): Promise<Provider[]> {
  const mine = await load<Provider[]>('my-providers', []);
  const reviews = await load<Review[]>('reviews', []);
  return [...seedProviders, ...mine].map((p) => withReviews(p, reviews));
}

const hiddenFromCustomers = (p: Provider) => p.verification?.status === 'rejected' || p.verification?.status === 'suspended';

/** What customers can see and book. */
export async function listProviders(): Promise<Provider[]> {
  return (await listAllProviders()).filter((p) => !hiddenFromCustomers(p));
}

export async function getProvider(id: string): Promise<Provider | undefined> {
  return (await listProviders()).find((p) => p.id === id);
}

export async function getMyProvider(userId: string): Promise<Provider | undefined> {
  const mine = await load<Provider[]>('my-providers', []);
  return mine.find((p) => p.ownerId === userId);
}

/**
 * Dev mode: stored on-device. The admin decision is never taken from the caller: new profiles start
 * as pending, edits keep the current decision, and a rejected profile that is re-saved goes back to pending.
 */
export async function saveMyProvider(p: Provider): Promise<void> {
  const mine = await load<Provider[]>('my-providers', []);
  const existing = mine.find((x) => x.id === p.id);
  const prev = existing?.verification?.status;
  const status = !prev || prev === 'rejected' ? 'pending' : prev;
  const verification = status === prev && existing?.verification ? existing.verification : { status };
  const clean: Provider = { ...p, verified: status === 'approved', verification, rating: 0, reviewCount: 0 };
  const next = existing ? mine.map((x) => (x.id === p.id ? clean : x)) : [...mine, clean];
  await save('my-providers', next);
  if (status === 'pending' && prev !== 'pending') {
    await notify('role:admin', existing ? 'Specialist resubmitted' : 'New specialist to verify',
      `${clean.name || 'A specialist'} is waiting for verification.`, '/admin');
  }
}

// ---- Auth (development mode: stored on-device only, NOT secure) ----
interface DevAccount extends UserProfile { password: string }

/** Development-only admin login so the admin tools can be tried without a backend. Never ship this. */
export const DEV_ADMIN = { email: 'admin@nearbride.app', password: 'admin123' };

async function devAccounts(): Promise<DevAccount[]> {
  const accounts = await load<DevAccount[]>('dev-accounts', []);
  if (accounts.some((a) => a.role === 'admin')) return accounts;
  const admin: DevAccount = { id: 'u-admin', name: 'NearBride Admin', email: DEV_ADMIN.email, password: DEV_ADMIN.password, role: 'admin' };
  const next = [...accounts, admin];
  await save('dev-accounts', next);
  return next;
}

export async function register(
  name: string, email: string, password: string, role: 'customer' | 'provider' = 'customer',
): Promise<UserProfile> {
  if (!DEV_MODE) throw new Error('Supabase auth is not wired up yet.');
  const accounts = await devAccounts();
  if (accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('An account with this email already exists.');
  }
  const acct: DevAccount = { id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name, email, password, role };
  await save('dev-accounts', [...accounts, acct]);
  const { password: _pw, ...profile } = acct;
  return profile;
}

export async function login(email: string, password: string): Promise<UserProfile> {
  if (!DEV_MODE) throw new Error('Supabase auth is not wired up yet.');
  const accounts = await devAccounts();
  const a = accounts.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
  if (!a) throw new Error('Incorrect email or password.');
  const { password: _pw, ...profile } = a;
  return profile;
}

// ---- Bookings (development mode: on-device storage) ----
// The checks below stand in for backend validation. On a single device they are reliable, but they
// cannot stop two different phones booking the same slot; that needs the Supabase version
// (a transaction or exclusion constraint on provider_id + time range).
export const PLATFORM_FEE = 0; // INR; no online payments yet, so no fee is charged.

const nowIso = () => new Date().toISOString();

async function allBookings(): Promise<Booking[]> {
  return load<Booking[]>('bookings', []);
}

export async function getBooking(id: string): Promise<Booking | undefined> {
  return (await allBookings()).find((b) => b.id === id);
}

/** Every booking, for the admin overview. */
export async function listAllBookings(): Promise<Booking[]> {
  return allBookings();
}

export async function listBookings(who: { customerId: string } | { providerId: string }): Promise<Booking[]> {
  const all = await allBookings();
  return all.filter((b) => ('customerId' in who ? b.customerId === who.customerId : b.providerId === who.providerId));
}

export async function getPlan(userId: string): Promise<BookingDraft[]> {
  return load<BookingDraft[]>(`plan-${userId}`, []);
}
export async function savePlan(userId: string, items: BookingDraft[]): Promise<void> {
  await save(`plan-${userId}`, items);
}

/** Creates one independent request per draft. All-or-nothing: if any slot is invalid, none are created. */
export async function createBookings(drafts: BookingDraft[], customer: UserProfile): Promise<Booking[]> {
  if (drafts.length === 0) throw new Error('Your wedding plan is empty.');
  const existing = await allBookings();
  const providers = await listProviders();
  for (const d of drafts) {
    const p = providers.find((x) => x.id === d.providerId);
    if (!p) throw new Error(`${d.providerName} is no longer available.`);
    const err = validateSlot(p, d, existing);
    if (err) throw new Error(err);
    if (d.mode === 'home' && d.address.trim().length < 5) throw new Error(`Add a service address for ${d.providerName}.`);
  }
  const eventId = `ev-${Date.now()}`;
  const { commissionPercent } = await getSettings();
  const created: Booking[] = drafts.map((d, i) => ({
    ...d,
    commissionRate: commissionPercent,
    commission: commissionOn(d.price, commissionPercent),
    id: `bk-${Date.now()}-${i}`,
    customerId: customer.id,
    customerName: customer.name,
    eventId,
    platformFee: PLATFORM_FEE,
    total: d.price + d.travelCharge + PLATFORM_FEE,
    endTime: endTimeOf(d.startTime, d.durationMins),
    status: 'requested',
    history: [{ status: 'requested', at: nowIso(), by: 'customer' }],
    createdAt: nowIso(),
  }));
  await save('bookings', [...existing, ...created]);
  for (const b of created) {
    const owner = providers.find((x) => x.id === b.providerId)?.ownerId;
    if (owner) await notify(owner, 'New booking request', `${customer.name} requested ${b.serviceTitle} on ${b.date} at ${b.startTime}.`, '/dashboard');
  }
  return created;
}

type Actor = 'customer' | 'provider';
const TRANSITIONS: Record<Actor, Partial<Record<BookingStatus, BookingStatus[]>>> = {
  provider: {
    requested: ['accepted', 'rejected'],
    accepted: ['cancelled'],
    confirmed: ['in_progress', 'cancelled'],
    in_progress: ['completed'],
  },
  customer: {
    requested: ['cancelled'],
    accepted: ['confirmed', 'cancelled'],
    confirmed: ['cancelled'],
  },
};

export function allowedNext(actor: Actor, status: BookingStatus): BookingStatus[] {
  return TRANSITIONS[actor][status] ?? [];
}

export async function updateBookingStatus(id: string, actor: Actor, to: BookingStatus): Promise<Booking> {
  const all = await allBookings();
  const b = all.find((x) => x.id === id);
  if (!b) throw new Error('Booking not found.');
  if (!allowedNext(actor, b.status).includes(to)) throw new Error(`A ${actor} cannot move a ${b.status} booking to ${to}.`);
  const p = (await listAllProviders()).find((x) => x.id === b.providerId);
  if (actor === 'provider' && p?.verification?.status === 'suspended') {
    throw new Error('Your account is suspended, so you cannot update bookings. Contact NearBride support.');
  }
  if (to === 'accepted') {
    if (!p) throw new Error('Provider profile not found.');
    const err = validateSlot(p, b, all, b.id); // re-check: another request may have been accepted meanwhile
    if (err) throw new Error(err);
  }
  const updated: Booking = { ...b, status: to, history: [...b.history, { status: to, at: nowIso(), by: actor }] };
  await save('bookings', all.map((x) => (x.id === id ? updated : x)));
  await notifyStatus(updated, actor, p?.ownerId);
  return updated;
}

const WHEN = (b: Booking) => `${b.serviceTitle} on ${b.date} at ${b.startTime}`;

/** Tells the other side of a booking that its status changed. */
async function notifyStatus(b: Booking, actor: Actor, providerOwnerId?: string) {
  if (actor === 'provider') {
    const text: Partial<Record<BookingStatus, [string, string, string]>> = {
      accepted: ['Booking accepted', `${b.providerName} accepted ${WHEN(b)}. Confirm it to lock it in.`, '/bookings'],
      rejected: ['Booking declined', `${b.providerName} could not take ${WHEN(b)}.`, '/bookings'],
      cancelled: ['Booking cancelled', `${b.providerName} cancelled ${WHEN(b)}.`, '/bookings'],
      in_progress: ['Service started', `${b.providerName} has started ${b.serviceTitle}.`, '/bookings'],
      completed: ['Service completed', `How was ${b.serviceTitle} with ${b.providerName}? Leave a review.`, `/review/${b.id}`],
    };
    const m = text[b.status];
    if (m) await notify(b.customerId, m[0], m[1], m[2]);
  } else if (providerOwnerId) {
    const text: Partial<Record<BookingStatus, string>> = {
      confirmed: `${b.customerName} confirmed ${WHEN(b)}.`,
      cancelled: `${b.customerName} cancelled ${WHEN(b)}.`,
    };
    const body = text[b.status];
    if (body) await notify(providerOwnerId, b.status === 'confirmed' ? 'Booking confirmed' : 'Booking cancelled', body, '/dashboard');
  }
}
