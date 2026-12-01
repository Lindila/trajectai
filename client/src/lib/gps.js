// Ouvrir l'itinéraire dans une application GPS (Google Maps, Waze) pour le guidage virage par virage.
// Ces liens n'ouvrent l'autre application que si l'usager clique dessus.
const GOOGLE_MODE = { car: 'driving', transit: 'transit', bike: 'bicycling', walk: 'walking' };
const ll = (p) => `${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;

export const googleMapsTo = (p, mode) =>
  `https://www.google.com/maps/dir/?api=1&destination=${ll(p)}&travelmode=${GOOGLE_MODE[mode] || 'driving'}`;

export const wazeTo = (p) => `https://waze.com/ul?ll=${ll(p)}&navigate=yes`;

// Toute la journée dans l'ordre optimisé (Google Maps accepte jusqu'à 9 étapes intermédiaires).
export function googleMapsRoute(start, steps, returnToStart, mode) {
  const points = steps.slice(0, returnToStart ? 9 : 10);
  const destination = returnToStart ? start : points[points.length - 1];
  const waypoints = (returnToStart ? points : points.slice(0, -1)).map(ll).join('|');
  const params = new URLSearchParams({ api: '1', origin: ll(start), destination: ll(destination), travelmode: GOOGLE_MODE[mode] || 'driving' });
  if (waypoints) params.set('waypoints', waypoints);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
