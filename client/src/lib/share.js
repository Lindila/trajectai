// Partage d'une journée par lien, SANS stockage : la journée est encodée dans le lien lui-même,
// après le « # ». Cette partie de l'adresse n'est jamais envoyée au serveur par le navigateur.
const MODES = ['car', 'transit', 'bike', 'walk'];
const PRIORITIES = ['time', 'cost', 'co2'];
const str = (v, max = 120) => (typeof v === 'string' ? v.slice(0, max) : '');
const num = (v, min, max) => (Number.isFinite(v) && v >= min && v <= max ? v : null);
const hhmm = (v) => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64Url(b64) {
  const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeTrip(form) {
  const data = {
    v: 1,
    n: str(form.name, 60),
    d: form.date,
    t: form.time,
    m: form.mode,
    p: form.priority,
    r: form.returnToStart ? 1 : 0,
    s: [str(form.start.label), Number(form.start.lat.toFixed(5)), Number(form.start.lon.toFixed(5))],
    st: form.stops.map((s) => ({
      l: str(s.label),
      a: Number(s.lat.toFixed(5)),
      o: Number(s.lon.toFixed(5)),
      c: s.category,
      ...(s.constraint?.type && s.constraint.type !== 'none' ? { k: [s.constraint.type, s.constraint.time] } : {}),
      ...(s.important ? { i: 1 } : {}),
      ...(s.duration != null && s.duration !== '' ? { u: Number(s.duration) } : {}),
      ...(s.items?.length ? { it: s.items.slice(0, 80).map((x) => str(x, 60)) } : {}),
    })),
  };
  return toBase64Url(JSON.stringify(data));
}

export const shareUrl = (form) => `${window.location.origin}/partage#j=${encodeTrip(form)}`;

// Décode et valide strictement : un lien modifié à la main ne peut rien injecter d'inattendu.
export function decodeTrip(hash) {
  try {
    const raw = new URLSearchParams(hash.replace(/^#/, '')).get('j');
    if (!raw || raw.length > 20000) return null;
    const d = JSON.parse(fromBase64Url(raw));
    if (d?.v !== 1 || !Array.isArray(d.s) || !Array.isArray(d.st)) return null;
    const start = { label: str(d.s[0]) || 'Départ', lat: num(d.s[1], -90, 90), lon: num(d.s[2], -180, 180) };
    if (start.lat == null || start.lon == null) return null;
    const stops = d.st.slice(0, 8).map((s) => {
      const k = Array.isArray(s.k) && ['before', 'after'].includes(s.k[0]) && hhmm(s.k[1]) ? { type: s.k[0], time: s.k[1] } : { type: 'none' };
      const out = { label: str(s.l) || 'Étape', lat: num(s.a, -90, 90), lon: num(s.o, -180, 180), category: str(s.c, 20) || 'autre', constraint: k };
      if (s.i) out.important = true;
      const u = num(s.u, 0, 480);
      if (u != null) out.duration = Math.round(u);
      if (Array.isArray(s.it)) out.items = s.it.slice(0, 80).map((x) => str(x, 60)).filter(Boolean);
      return out;
    }).filter((s) => s.lat != null && s.lon != null);
    if (stops.length < 2) return null;
    return {
      name: str(d.n, 60),
      date: typeof d.d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.d) ? d.d : null,
      time: hhmm(d.t),
      mode: MODES.includes(d.m) ? d.m : 'transit',
      priority: PRIORITIES.includes(d.p) ? d.p : 'time',
      returnToStart: d.r !== 0,
      start,
      stops,
    };
  } catch {
    return null;
  }
}
