import type { ServiceCategory } from '../services/types';

export const categories: ServiceCategory[] = [
  { id: 'pre-pleating', name: 'Saree Pre-Pleating', icon: 'tailor', blurb: 'Perfect pleats, ready to wear' },
  { id: 'draping', name: 'Saree Draping', icon: 'hanger', blurb: 'Kanjivaram, Madisar & more' },
  { id: 'bridal-makeup', name: 'Bridal Makeup', icon: 'face-woman-shimmer', blurb: 'HD, airbrush & traditional' },
  { id: 'engagement-makeup', name: 'Engagement Makeup', icon: 'ring', blurb: 'Fresh, camera-ready looks' },
  { id: 'reception-makeup', name: 'Reception Makeup', icon: 'glass-wine', blurb: 'Evening glam' },
  { id: 'party-makeup', name: 'Party Makeup', icon: 'lipstick', blurb: 'For every celebration' },
  { id: 'hairstyling', name: 'Hairstyling', icon: 'hair-dryer', blurb: 'Buns, braids & updos' },
  { id: 'mehendi', name: 'Mehendi', icon: 'hand-heart', blurb: 'Intricate bridal designs' },
  { id: 'bridal-dressing', name: 'Bridal Dressing', icon: 'human-female-dance', blurb: 'Complete bridal styling' },
  { id: 'flowers', name: 'Flowers & Accessories', icon: 'flower-tulip', blurb: 'Gajra, jewellery & hair pieces' },
  { id: 'groom', name: 'Groom Grooming', icon: 'face-man-shimmer', blurb: 'Grooming for the groom' },
  { id: 'packages', name: 'Custom Bridal Packages', icon: 'package-variant-closed', blurb: 'Bundle it all together' },
];

export const getCategory = (id?: string) => categories.find((c) => c.id === id);
