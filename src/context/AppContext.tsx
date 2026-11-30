import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../services/api';
import { load, save, remove } from '../services/storage';
import type { Address, Locality, UserProfile } from '../services/types';

interface AppState {
  ready: boolean;
  user: UserProfile | null;
  localities: Locality[];
  locality: Locality | null;
  addresses: Address[];
  recentIds: string[];
  seenOnboarding: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string, role?: 'customer' | 'provider') => Promise<void>;
  signOut: () => Promise<void>;
  setLocality: (l: Locality) => Promise<void>;
  addLocality: (input: Omit<Locality, 'id' | 'custom'>) => Promise<Locality>;
  saveAddress: (a: Omit<Address, 'id'>) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  markViewed: (providerId: string) => Promise<void>;
  finishOnboarding: () => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [localities, setLocalities] = useState<Locality[]>([]);
  const [locality, setLocalityState] = useState<Locality | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [seenOnboarding, setSeen] = useState(false);

  useEffect(() => {
    (async () => {
      const locs = await api.listLocalities();
      setLocalities(locs);
      setUser(await load<UserProfile | null>('user', null));
      const savedId = await load<string | null>('locality', null);
      setLocalityState(locs.find((l) => l.id === savedId) ?? null);
      setAddresses(await load<Address[]>('addresses', []));
      setRecentIds(await load<string[]>('recent', []));
      setSeen(await load<boolean>('onboarded', false));
      setReady(true);
    })();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const u = await api.login(email, password);
    setUser(u);
    await save('user', u);
  }, []);

  const signUp = useCallback(async (name: string, email: string, password: string, role: 'customer' | 'provider' = 'customer') => {
    const u = await api.register(name, email, password, role);
    setUser(u);
    await save('user', u);
  }, []);

  const signOut = useCallback(async () => {
    setUser(null);
    await remove('user');
  }, []);

  const setLocality = useCallback(async (l: Locality) => {
    setLocalityState(l);
    await save('locality', l.id);
  }, []);

  const addLocality = useCallback(async (input: Omit<Locality, 'id' | 'custom'>) => {
    const l = await api.addLocality(input);
    setLocalities((prev) => [...prev, l]);
    return l;
  }, []);

  const saveAddress = useCallback(async (a: Omit<Address, 'id'>) => {
    setAddresses((prev) => {
      const next = [...prev, { ...a, id: `a-${Date.now()}` }];
      save('addresses', next);
      return next;
    });
  }, []);

  const removeAddress = useCallback(async (id: string) => {
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      save('addresses', next);
      return next;
    });
  }, []);

  const markViewed = useCallback(async (providerId: string) => {
    setRecentIds((prev) => {
      const next = [providerId, ...prev.filter((i) => i !== providerId)].slice(0, 10);
      save('recent', next);
      return next;
    });
  }, []);

  const finishOnboarding = useCallback(async () => {
    setSeen(true);
    await save('onboarded', true);
  }, []);

  const value = useMemo(
    () => ({
      ready, user, localities, locality, addresses, recentIds, seenOnboarding,
      signIn, signUp, signOut, setLocality, addLocality, saveAddress, removeAddress, markViewed, finishOnboarding,
    }),
    [ready, user, localities, locality, addresses, recentIds, seenOnboarding, signIn, signUp, signOut,
      setLocality, addLocality, saveAddress, removeAddress, markViewed, finishOnboarding],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
