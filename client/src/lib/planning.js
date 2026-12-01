// Journées prévues : l'usager prépare à l'avance ses journées (lundi, mercredi, samedi…).
// Enregistrées UNIQUEMENT dans ce navigateur, à la demande de l'usager, et supprimables à tout moment.
const KEY = 'trajectai-planned';
const MAX = 30;

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
};
const write = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
};
const notify = () => window.dispatchEvent(new Event('traject:planned'));

export const plannedDays = () => read().sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

export function savePlanned(form) {
  const entry = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    savedAt: new Date().toISOString(),
    name: form.name || '',
    date: form.date,
    time: form.time,
    mode: form.mode,
    priority: form.priority,
    returnToStart: form.returnToStart,
    start: form.start,
    stops: form.stops.map(({ label, sub, lat, lon, category, constraint, duration, items, important }) => ({
      label, sub, lat, lon, category, constraint, duration, items, important,
    })),
  };
  const ok = write([entry, ...read()].slice(0, MAX));
  notify();
  return ok;
}

export function removePlanned(id) {
  write(read().filter((d) => d.id !== id));
  notify();
}
