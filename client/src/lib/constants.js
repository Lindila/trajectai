import {
  Banknote,
  Bike,
  Briefcase,
  Bus,
  Car,
  Croissant,
  Dumbbell,
  Euro,
  Footprints,
  Landmark,
  Leaf,
  MapPin,
  Package,
  Pill,
  School,
  ShoppingCart,
  Stethoscope,
  Zap,
} from 'lucide-react';

export const CATEGORIES = {
  mairie: { label: 'Mairie', icon: Landmark, color: '#7c5cf0' },
  ecole: { label: 'École / crèche', icon: School, color: '#e0508f' },
  travail: { label: 'Travail', icon: Briefcase, color: '#475569' },
  supermarche: { label: 'Supermarché', icon: ShoppingCart, color: '#16a34a' },
  relais: { label: 'Point relais / Poste', icon: Package, color: '#f59e0b' },
  pharmacie: { label: 'Pharmacie', icon: Pill, color: '#0d9488' },
  boulangerie: { label: 'Boulangerie', icon: Croissant, color: '#c2710c' },
  banque: { label: 'Banque', icon: Banknote, color: '#4f46e5' },
  medecin: { label: 'Médecin / santé', icon: Stethoscope, color: '#dc2626' },
  sport: { label: 'Salle de sport', icon: Dumbbell, color: '#2a78d6' },
  autre: { label: 'Autre', icon: MapPin, color: '#64748b' },
};

export const MODES = {
  car: { label: 'Voiture', short: 'Voiture', icon: Car },
  transit: { label: 'Transports en commun', short: 'Transports', icon: Bus },
  bike: { label: 'Vélo', short: 'Vélo', icon: Bike },
  walk: { label: 'Marche', short: 'À pied', icon: Footprints },
};

export const PRIORITIES = {
  time: { label: 'Gagner du temps', short: 'Plus rapide', icon: Zap, tone: 'brand' },
  cost: { label: 'Dépenser moins', short: 'Moins cher', icon: Euro, tone: 'cheap' },
  co2: { label: 'Polluer moins', short: 'Moins polluant', icon: Leaf, tone: 'eco' },
};

// Même formule que le serveur : temps de base + temps par article.
export const shoppingMinutes = (n) => Math.min(90, Math.round(6 + 1.3 * n));

export const fmtDuration = (min) => {
  if (min == null) return '—';
  const m = Math.round(min);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
};
export const fmtEuro = (v) => `${Number(v).toFixed(2).replace('.', ',')} €`;
export const fmtKg = (v) => `${Number(v).toFixed(1).replace('.', ',')} kg`;
export const fmtNum = (v) => new Intl.NumberFormat('fr-FR').format(v);

// Journée fictive de Karim : lieux publics réels, sans lien avec de vrais clients.
export const DEMO_DAY = {
  start: { label: '12 place Léon Blum, 75011 Paris', lat: 48.8584927, lon: 2.3795271 },
  stops: [
    { label: 'Intervention 1 · 8 rue du Général Renault', sub: '75011 Paris', lat: 48.8612538, lon: 2.378449, category: 'autre', duration: 30 },
    { label: 'Fournisseur · 52 rue Rambuteau', sub: '75003 Paris', lat: 48.861602, lon: 2.352202, category: 'autre', duration: 20 },
    { label: 'Intervention 2 · 20 bis avenue Parmentier', sub: '75011 Paris', lat: 48.860236, lon: 2.3791681, category: 'autre', duration: 35 },
    { label: 'Intervention 3 · 18 rue Faidherbe', sub: '75011 Paris', lat: 48.8515515, lon: 2.3839728, category: 'autre', duration: 30 },
    { label: 'Intervention 4 · 115 rue de Bagnolet', sub: '75020 Paris', lat: 48.8598781, lon: 2.4031404, category: 'autre', duration: 30 },
    { label: 'Intervention 5 · 66 rue des Couronnes', sub: '75020 Paris', lat: 48.8700268, lon: 2.3853663, category: 'autre', duration: 30 },
  ],
  mode: 'car',
  priority: 'cost',
};
