import type { Locality } from '../services/types';

const L = (id: string, name: string, city: string, pincode: string, lat: number, lng: number): Locality => ({
  id, name, city, pincode, coords: { lat, lng },
});

// Approximate locality-centre coordinates (not exact addresses).
export const seedLocalities: Locality[] = [
  L('t-nagar', 'T. Nagar', 'Chennai', '600017', 13.0418, 80.2341),
  L('mambalam', 'West Mambalam', 'Chennai', '600033', 13.0381, 80.2209),
  L('anna-nagar', 'Anna Nagar', 'Chennai', '600040', 13.085, 80.2101),
  L('adyar', 'Adyar', 'Chennai', '600020', 13.0012, 80.2565),
  L('velachery', 'Velachery', 'Chennai', '600042', 12.9815, 80.218),
  L('tambaram', 'Tambaram', 'Chennai', '600045', 12.9249, 80.1),
  L('mylapore', 'Mylapore', 'Chennai', '600004', 13.0368, 80.2676),
  L('porur', 'Porur', 'Chennai', '600116', 13.0382, 80.1565),
  L('nungambakkam', 'Nungambakkam', 'Chennai', '600034', 13.0569, 80.2425),
  L('coimbatore', 'Coimbatore', 'Coimbatore', '641001', 11.0168, 76.9558),
  L('madurai', 'Madurai', 'Madurai', '625001', 9.9252, 78.1198),
  L('trichy', 'Trichy', 'Tiruchirappalli', '620001', 10.7905, 78.7047),
  L('salem', 'Salem', 'Salem', '636001', 11.6643, 78.146),
];
