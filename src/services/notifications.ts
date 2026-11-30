/**
 * In-app notification inbox (development mode: on-device storage).
 * These are NOT push notifications. Real push needs a backend to hold device tokens
 * and send via Expo's push service; see README.
 */
import { load, save } from './storage';
import type { AppNotification, UserProfile } from './types';

const KEY = 'notifications';
const MAX_KEPT = 300;

export async function notify(userId: string, title: string, body: string, link?: string): Promise<void> {
  const all = await load<AppNotification[]>(KEY, []);
  const n: AppNotification = {
    id: `nt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId, title, body, link, createdAt: new Date().toISOString(), read: false,
  };
  await save(KEY, [n, ...all].slice(0, MAX_KEPT));
}

const mine = (n: AppNotification, u: UserProfile) => n.userId === u.id || (u.role === 'admin' && n.userId === 'role:admin');

export async function listNotifications(user: UserProfile): Promise<AppNotification[]> {
  return (await load<AppNotification[]>(KEY, [])).filter((n) => mine(n, user));
}

export async function unreadCount(user: UserProfile): Promise<number> {
  return (await listNotifications(user)).filter((n) => !n.read).length;
}

export async function markRead(user: UserProfile, id: string): Promise<void> {
  const all = await load<AppNotification[]>(KEY, []);
  await save(KEY, all.map((n) => (n.id === id && mine(n, user) ? { ...n, read: true } : n)));
}

export async function markAllRead(user: UserProfile): Promise<void> {
  const all = await load<AppNotification[]>(KEY, []);
  await save(KEY, all.map((n) => (mine(n, user) ? { ...n, read: true } : n)));
}
