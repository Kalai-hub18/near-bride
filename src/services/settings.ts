import { load, save } from './storage';
import type { PlatformSettings } from './types';

export const DEFAULT_SETTINGS: PlatformSettings = { commissionPercent: 10 };
export const MAX_COMMISSION = 30;

export async function getSettings(): Promise<PlatformSettings> {
  return { ...DEFAULT_SETTINGS, ...(await load<Partial<PlatformSettings>>('settings', {})) };
}

export async function saveSettings(next: PlatformSettings): Promise<PlatformSettings> {
  const pct = next.commissionPercent;
  if (!Number.isFinite(pct) || pct < 0 || pct > MAX_COMMISSION) {
    throw new Error(`Commission must be between 0 and ${MAX_COMMISSION}%.`);
  }
  const clean = { commissionPercent: Math.round(pct * 100) / 100 };
  await save('settings', clean);
  return clean;
}

export const commissionOn = (price: number, percent: number) => Math.round((price * percent) / 100);
