// Export de la journée vers l'agenda de l'usager (Google Agenda, Apple Calendrier, Outlook)
// au format standard .ics. Le fichier est créé dans le navigateur : rien ne passe par nos serveurs.
const pad = (n) => String(n).padStart(2, '0');

// Heure « flottante » (sans fuseau) : l'agenda l'affiche à l'heure locale de l'usager.
function stamp(dateIso, minutes) {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 0, Math.round(minutes));
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
}
const esc = (s = '') => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// Les lignes d'un .ics ne doivent pas dépasser 75 caractères.
const fold = (line) => line.match(/.{1,73}/g).join('\r\n ');

export function buildIcs({ name, date, result }) {
  const now = new Date();
  const dtstamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
  const uid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const prefix = name ? `${name} · ` : '';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TrajectAI//Journee//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  result.plan.steps.forEach((s, i) => {
    const begin = s.startMin ?? s.arrivalMin;
    const end = Math.max(begin + 5, s.departMin);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}-${i}@trajectai`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${stamp(date, begin)}`,
      `DTEND:${stamp(date, end)}`,
      fold(`SUMMARY:${esc(`${prefix}${i + 1}. ${s.label}`)}`),
      fold(`LOCATION:${esc(s.label)}`),
      `GEO:${s.lat.toFixed(5)};${s.lon.toFixed(5)}`,
      fold(`DESCRIPTION:${esc(`Arrivée prévue ${s.arrival}, départ ${s.departure}. ${s.explanation || ''} (Organisé avec TrajectAI)`)}`),
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      fold(`DESCRIPTION:${esc(`Bientôt : ${s.label}`)}`),
      `TRIGGER:-PT${Math.max(5, (s.legMin || 0) + 5)}M`,
      'END:VALARM',
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcs(args) {
  const blob = new Blob([buildIcs(args)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `trajectai-${args.date}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
