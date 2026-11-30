import type { Provider } from '../services/types';

/**
 * DEMONSTRATION DATA ONLY.
 * Every record below is fictional and exists so the app can be developed without a backend.
 * None of these are real businesses. Availability is a generated weekly pattern, not a live calendar.
 */
export const seedProviders: Provider[] = [
  {
    id: 'p1', name: 'Ananya Bridal Studio', specialization: 'South Indian Bridal Makeup',
    bio: 'Demo profile. HD and airbrush bridal makeup for traditional South Indian weddings.',
    verified: true, isSeedData: true, rating: 4.8, reviewCount: 126,
    baseLocalityId: 't-nagar', coverageLocalityIds: ['t-nagar', 'mambalam', 'nungambakkam', 'mylapore', 'adyar'],
    travelRadiusKm: 15, homeService: true, studioService: true, travelChargePerKm: 15,
    services: [
      { categoryId: 'bridal-makeup', title: 'HD Bridal Makeup', price: 18000, durationMins: 120, description: 'Full HD bridal look with trial discussion.' },
      { categoryId: 'bridal-makeup', title: 'Airbrush Bridal Makeup', price: 25000, durationMins: 150, description: 'Airbrush finish, long wear.' },
      { categoryId: 'engagement-makeup', title: 'Engagement Makeup', price: 9000, durationMins: 90, description: 'Soft, photo-friendly look.' },
      { categoryId: 'reception-makeup', title: 'Reception Makeup', price: 12000, durationMins: 105, description: 'Evening glam look.' },
    ],
    workingDays: [0, 1, 2, 3, 4, 5, 6], workingHours: { start: '04:00', end: '20:00' }, blockedDates: [],
    portfolio: [
      { id: 'a1', label: 'South Indian bridal', categoryId: 'bridal-makeup' },
      { id: 'a2', label: 'HD makeup', categoryId: 'bridal-makeup' },
      { id: 'a3', label: 'Reception look', categoryId: 'reception-makeup' },
    ],
  },
  {
    id: 'p2', name: 'Lakshmi Saree Pleats', specialization: 'Saree Pre-Pleating',
    bio: 'Demo profile. Pre-pleating for silk and heavy sarees, with same-day service.',
    verified: true, isSeedData: true, rating: 4.9, reviewCount: 211,
    baseLocalityId: 'mambalam', coverageLocalityIds: ['mambalam', 't-nagar', 'porur', 'nungambakkam', 'anna-nagar'],
    travelRadiusKm: 12, homeService: true, studioService: true, travelChargePerKm: 10,
    services: [
      { categoryId: 'pre-pleating', title: 'Silk Saree Pre-Pleating', price: 600, durationMins: 30, description: 'Pleats set and pinned.' },
      { categoryId: 'pre-pleating', title: 'Bridal Saree Pre-Pleating', price: 1200, durationMins: 45, description: 'Heavy bridal silk, with pallu setting.' },
    ],
    workingDays: [1, 2, 3, 4, 5, 6], workingHours: { start: '07:00', end: '19:00' }, blockedDates: [],
    portfolio: [
      { id: 'b1', label: 'Pleated Kanjivaram', categoryId: 'pre-pleating' },
      { id: 'b2', label: 'Box pleats', categoryId: 'pre-pleating' },
    ],
  },
  {
    id: 'p3', name: 'Priya Hair Artistry', specialization: 'Bridal Hairstyling',
    bio: 'Demo profile. Bridal buns, floral hairstyles and braids.',
    verified: true, isSeedData: true, rating: 4.6, reviewCount: 74,
    baseLocalityId: 'anna-nagar', coverageLocalityIds: ['anna-nagar', 'nungambakkam', 't-nagar', 'porur'],
    travelRadiusKm: 14, homeService: true, studioService: false, travelChargePerKm: 12,
    services: [
      { categoryId: 'hairstyling', title: 'Bridal Bun with Flowers', price: 4500, durationMins: 60, description: 'Traditional bun, flowers extra.' },
      { categoryId: 'hairstyling', title: 'Party Hairstyle', price: 1800, durationMins: 45, description: 'Updos and curls.' },
    ],
    workingDays: [0, 2, 3, 4, 5, 6], workingHours: { start: '05:00', end: '18:00' }, blockedDates: [],
    portfolio: [
      { id: 'c1', label: 'Bridal bun', categoryId: 'hairstyling' },
      { id: 'c2', label: 'Floral braid', categoryId: 'hairstyling' },
    ],
  },
  {
    id: 'p4', name: 'Meera Mehendi Studio', specialization: 'Bridal Mehendi',
    bio: 'Demo profile. Detailed bridal and Arabic mehendi.',
    verified: false, isSeedData: true, rating: 4.7, reviewCount: 58,
    baseLocalityId: 'mylapore', coverageLocalityIds: ['mylapore', 'adyar', 't-nagar', 'nungambakkam'],
    travelRadiusKm: 10, homeService: true, studioService: true, travelChargePerKm: 12,
    services: [
      { categoryId: 'mehendi', title: 'Bridal Mehendi (Full Hands & Feet)', price: 7000, durationMins: 240, description: 'Intricate bridal design.' },
      { categoryId: 'mehendi', title: 'Guest Mehendi (per hand)', price: 400, durationMins: 20, description: 'Simple designs.' },
    ],
    workingDays: [0, 1, 3, 4, 5, 6], workingHours: { start: '08:00', end: '20:00' }, blockedDates: [],
    portfolio: [
      { id: 'd1', label: 'Bridal mehendi', categoryId: 'mehendi' },
      { id: 'd2', label: 'Arabic design', categoryId: 'mehendi' },
    ],
  },
  {
    id: 'p5', name: 'Kavitha Bridal Draping', specialization: 'Kanjivaram & Madisar Draping',
    bio: 'Demo profile. Traditional Kanjivaram and Madisar draping for weddings.',
    verified: true, isSeedData: true, rating: 4.9, reviewCount: 143,
    baseLocalityId: 't-nagar', coverageLocalityIds: ['t-nagar', 'mambalam', 'adyar', 'mylapore', 'nungambakkam', 'velachery'],
    travelRadiusKm: 18, homeService: true, studioService: false, travelChargePerKm: 14,
    services: [
      { categoryId: 'draping', title: 'Kanjivaram Saree Draping', price: 1500, durationMins: 30, description: 'Traditional drape.' },
      { categoryId: 'draping', title: 'Madisar Draping (9-yard)', price: 2500, durationMins: 45, description: 'Authentic Madisar style.' },
      { categoryId: 'pre-pleating', title: 'Saree Pre-Pleating', price: 700, durationMins: 30, description: 'Pre-pleated and pinned.' },
    ],
    workingDays: [0, 1, 2, 3, 4, 5, 6], workingHours: { start: '04:30', end: '15:00' }, blockedDates: [],
    portfolio: [
      { id: 'e1', label: 'Madisar drape', categoryId: 'draping' },
      { id: 'e2', label: 'Kanjivaram drape', categoryId: 'draping' },
    ],
  },
  {
    id: 'p6', name: 'Revathi Bridal Beauty', specialization: 'Bridal Makeup & Hair',
    bio: 'Demo profile. Complete bridal makeup and hair packages in Coimbatore.',
    verified: true, isSeedData: true, rating: 4.5, reviewCount: 39,
    baseLocalityId: 'coimbatore', coverageLocalityIds: ['coimbatore'],
    travelRadiusKm: 20, homeService: true, studioService: true, travelChargePerKm: 12,
    services: [
      { categoryId: 'bridal-makeup', title: 'Bridal Makeup', price: 14000, durationMins: 120, description: 'Full bridal look.' },
      { categoryId: 'hairstyling', title: 'Bridal Hairstyle', price: 3500, durationMins: 60, description: 'Bun or braid with flowers.' },
    ],
    workingDays: [0, 1, 2, 3, 4, 5, 6], workingHours: { start: '05:00', end: '19:00' }, blockedDates: [],
    portfolio: [{ id: 'f1', label: 'Bridal look', categoryId: 'bridal-makeup' }],
  },
];
