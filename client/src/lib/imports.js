// Fichiers locaux : un lieu par ligne, ou événements iCalendar non récurrents.
const unescapeIcs = (s) => s.replace(/\\n/gi, ' ').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');

export function parseSheet(rows, selectedDate) {
  if (!rows.length) throw new Error('Le tableau est vide. Ajoutez les colonnes Date et Adresse.');
  const normalize = (s) => String(s || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const header = rows[0].map(normalize);
  const dateCol = header.indexOf('date');
  const addressCol = header.findIndex((s) => ['adresse', 'lieu'].includes(s));
  const timeCol = header.findIndex((s) => ['heure', 'horaire'].includes(s));
  if (dateCol < 0 || addressCol < 0) throw new Error('Le tableau doit commencer par les colonnes Date et Adresse (ou Lieu).');
  const items = [];
  let skipped = 0;
  rows.slice(1).forEach((row, index) => {
    const rawDate = String(row[dateCol] || '').trim();
    const location = String(row[addressCol] || '').trim();
    if (!rawDate && !location) return;
    const iso = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const fr = rawDate.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
    const date = iso ? rawDate : fr ? `${fr[3]}-${fr[2].padStart(2, '0')}-${fr[1].padStart(2, '0')}` : '';
    const dateObj = date ? new Date(`${date}T00:00:00Z`) : null;
    const validDate = dateObj && !Number.isNaN(dateObj.getTime()) && dateObj.toISOString().slice(0, 10) === date;
    const rawTime = timeCol < 0 ? '' : String(row[timeCol] || '').trim();
    const matchTime = rawTime.match(/^(\d{1,2})(?:[:hH](\d{2}))?$/);
    const time = matchTime && Number(matchTime[1]) < 24 && Number(matchTime[2] || 0) < 60 ? `${matchTime[1].padStart(2, '0')}:${matchTime[2] || '00'}` : '';
    if (!validDate || !location || (rawTime && !time)) { skipped++; return; }
    if (date === selectedDate) items.push({ id: String(index + 2), location, time: time || undefined });
  });
  if (skipped) throw new Error(`${skipped} ligne(s) ont une date, une adresse ou une heure invalide. Corrigez-les avant la synchronisation.`);
  return items;
}

export function parseImport(text, date, isCalendar = false) {
  if (!isCalendar) return { items: text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((location) => ({ location })), skippedRecurring: 0 };
  const unfolded = text.replace(/\r?\n[ \t]/g, '');
  const events = unfolded.split(/BEGIN:VEVENT\r?\n/i).slice(1);
  let skippedRecurring = 0;
  const items = [];
  for (const block of events) {
    const body = block.split(/END:VEVENT/i)[0];
    if (/^RRULE[;:]/im.test(body)) { skippedRecurring++; continue; }
    const prop = (key) => body.match(new RegExp(`^${key}(?:;[^:]*)?:(.*)$`, 'im'))?.[1]?.trim();
    const location = unescapeIcs(prop('LOCATION') || '');
    const start = prop('DTSTART') || '';
    if (!location) continue;
    // Les heures UTC sont converties ; les autres restent telles qu'écrites dans le fichier.
    const utc = /Z$/.test(start) && /^\d{8}T\d{6}Z$/.test(start);
    const parsed = utc ? new Date(`${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6, 8)}T${start.slice(9, 11)}:${start.slice(11, 13)}:${start.slice(13, 15)}Z`) : null;
    const localDate = parsed ? `${parsed.getFullYear()}${String(parsed.getMonth() + 1).padStart(2, '0')}${String(parsed.getDate()).padStart(2, '0')}` : start.slice(0, 8);
    if (localDate !== date.replaceAll('-', '')) continue;
    const time = parsed ? `${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}` : /^\d{8}T\d{4}/.test(start) ? `${start.slice(9, 11)}:${start.slice(11, 13)}` : null;
    items.push({ location, time });
  }
  return { items, skippedRecurring };
}
