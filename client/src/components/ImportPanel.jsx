import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, FileSpreadsheet, RefreshCw, X } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { api } from '../lib/api';
import { parseImport, parseSheet } from '../lib/imports';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const uid = () => Math.random().toString(36).slice(2, 10);

function loadGoogle() {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Impossible de charger la connexion Google.'));
    document.head.appendChild(script);
  });
}

export default function ImportPanel({ visible }) {
  const trip = useTrip();
  const ref = useRef(trip);
  ref.current = trip;
  const cache = useRef(new Map());
  const lock = useRef(false);
  const sheetGeneration = useRef(0);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [watchedFile, setWatchedFile] = useState(null);
  const fileVersion = useRef('');
  const [token, setToken] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetConnection, setSheetConnection] = useState(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const apply = useCallback(async (items, source, shouldApply = () => true) => {
    const current = ref.current;
    const previous = current.form.stops;
    const linked = source === 'google' || source === 'file-live' || source === 'sheet';
    const manual = linked ? previous.filter((s) => s.importSource !== source) : previous;
    const places = [];
    const errors = [];
    const room = Math.max(0, 8 - manual.length);
    for (const item of items.slice(0, room)) {
      try {
        const key = `${item.location}|${current.form.start?.lat || ''}|${current.form.start?.lon || ''}`;
        let place = cache.current.get(key);
        if (!place) {
          const found = await api.geocode(item.location, undefined, current.form.start || undefined);
          place = found.results?.[0];
          if (place) cache.current.set(key, place);
        }
        if (!place) throw new Error('Adresse introuvable');
        const old = linked && previous.find((s) => s.importSource === source && s.importId === item.id);
        places.push({ id: old?.id || uid(), label: place.label, sub: place.sub || '', lat: place.lat, lon: place.lon, category: place.category || 'autre', constraint: item.time ? { type: 'before', time: item.time } : { type: 'none' }, ...(linked ? { importSource: source, importId: item.id } : {}) });
      } catch {
        errors.push(item.location);
        const old = linked && previous.find((s) => s.importSource === source && s.importId === item.id);
        if (old) places.push(old);
      }
    }
    // Une recherche lente ne doit pas écraser des modifications faites entre-temps.
    if (!shouldApply()) return 'Synchronisation arrêtée.';
    if (ref.current.form !== current.form) throw new Error('Le trajet a changé pendant l’import. Relancez la synchronisation.');
    const stops = [...manual, ...places];
    const changed = JSON.stringify(stops) !== JSON.stringify(previous);
    if (changed) {
      if (current.result && current.form.start && stops.length >= 2) await current.optimize({ stops });
      else {
        current.setForm({ stops });
        if (current.result) current.invalidateResult();
      }
    }
    const extra = Math.max(0, items.length - room);
    return `${places.length} étape(s) importée(s). Vérifiez les adresses et horaires.${extra ? ` ${extra} étape(s) dépassent la limite de 8.` : ''}${errors.length ? ` Lieux introuvables : ${errors.join(', ')}.` : ''}`;
  }, []);

  const sync = useCallback(async () => {
    if (!token || lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const date = ref.current.form.date;
      const start = new Date(`${date}T00:00:00`);
      const end = new Date(start); end.setDate(end.getDate() + 1);
      let pageToken = '';
      const events = [];
      do {
        const q = new URLSearchParams({ timeMin: start.toISOString(), timeMax: end.toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '250' });
        if (pageToken) q.set('pageToken', pageToken);
        const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${q}`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401) { setToken(''); throw new Error('Connexion Google expirée : reconnectez-vous.'); }
        if (!res.ok) throw new Error('Impossible de lire le calendrier Google.');
        const data = await res.json();
        events.push(...(data.items || [])); pageToken = data.nextPageToken || '';
      } while (pageToken);
      const items = events.filter((e) => e.location && e.status !== 'cancelled').map((e) => {
        const d = e.start?.dateTime ? new Date(e.start.dateTime) : null;
        return { id: e.id, location: e.location, time: d && !Number.isNaN(d.getTime()) ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : null };
      });
      setStatus(`${await apply(items, 'google')} Synchronisation active toutes les 2 minutes dans cet onglet.`);
    } catch (e) { setStatus(e.message); }
    finally { lock.current = false; setBusy(false); }
  }, [token, apply]);

  useEffect(() => {
    if (!token) return undefined;
    sync();
    const timer = setInterval(sync, 120000);
    return () => clearInterval(timer);
  }, [token, sync, trip.form.date]);

  const syncSheet = useCallback(async () => {
    if (!sheetConnection || lock.current) return;
    lock.current = true;
    const generation = sheetGeneration.current;
    setBusy(true);
    try {
      const { accessToken, id, gid } = sheetConnection;
      const request = async (url) => {
        const response = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
        if (response.status === 401) { setSheetConnection(null); throw new Error('Connexion Google Sheets expirée : reconnectez-vous.'); }
        if (!response.ok) throw new Error('Impossible de lire ce tableau. Vérifiez vos droits et que l’API Google Sheets est activée.');
        return response.json();
      };
      const meta = await request(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}?fields=sheets(properties(sheetId,title))`);
      const sheets = meta.sheets || [];
      const target = gid === null ? sheets[0] : sheets.find((s) => String(s.properties?.sheetId) === gid);
      if (!target?.properties?.title) throw new Error('Onglet introuvable. Vérifiez le lien Google Sheets.');
      const range = `'${target.properties.title.replaceAll("'", "''")}'!A1:Z1001`;
      const data = await request(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}/values/${encodeURIComponent(range)}`);
      const rows = data.values || [];
      if (rows.length > 1000) throw new Error('Le tableau dépasse 999 lignes de données. Réduisez-le pour le synchroniser.');
      const items = parseSheet(rows, ref.current.form.date);
      const message = await apply(items, 'sheet', () => sheetGeneration.current === generation);
      if (sheetGeneration.current === generation) setStatus(`${message} Google Sheets actualisé toutes les 2 minutes dans cet onglet.`);
    } catch (e) { setStatus(e.message); }
    finally { lock.current = false; setBusy(false); }
  }, [sheetConnection, apply]);

  useEffect(() => {
    if (!sheetConnection) return undefined;
    syncSheet();
    const timer = setInterval(syncSheet, 120000);
    return () => clearInterval(timer);
  }, [sheetConnection, syncSheet, trip.form.date]);

  useEffect(() => {
    if (!watchedFile) return undefined;
    let stopped = false;
    const update = async () => {
      if (lock.current) return;
      lock.current = true;
      try {
        if (await watchedFile.queryPermission({ mode: 'read' }) !== 'granted') throw new Error('Autorisez de nouveau la lecture du fichier pour le synchroniser.');
        const file = await watchedFile.getFile();
        if (file.size > 1000000) throw new Error('Fichier trop volumineux (1 Mo maximum).');
        const version = `${file.lastModified}:${file.size}:${ref.current.form.date}`;
        if (version === fileVersion.current) return;
        const parsed = parseImport(await file.text(), ref.current.form.date, /\.ics$/i.test(file.name));
        const items = parsed.items.map((item, index) => ({ ...item, id: String(index) }));
        const message = await apply(items, 'file-live');
        if (!stopped) { fileVersion.current = version; setStatus(`${message} Fichier synchronisé pendant que cet onglet reste ouvert.${parsed.skippedRecurring ? ' Événements récurrents du fichier ignorés.' : ''}`); }
      } catch (e) { if (!stopped) setStatus(e.message); }
      finally { lock.current = false; }
    };
    update();
    const timer = setInterval(update, 15000);
    return () => { stopped = true; clearInterval(timer); };
  }, [watchedFile, trip.form.date, apply]);

  useEffect(() => {
    const disconnect = () => { sheetGeneration.current++; setToken(''); setSheetConnection(null); setWatchedFile(null); fileVersion.current = ''; setStatus('Synchronisations arrêtées.'); };
    window.addEventListener('traject:clear', disconnect);
    return () => window.removeEventListener('traject:clear', disconnect);
  }, []);

  const connect = async () => {
    if (!clientId) { setStatus('La connexion Google Agenda n’est pas encore disponible.'); return; }
    try {
      await loadGoogle();
      window.google.accounts.oauth2.initTokenClient({ client_id: clientId, scope: 'https://www.googleapis.com/auth/calendar.events.readonly', callback: (response) => {
        if (response.access_token) { cache.current.clear(); setToken(response.access_token); }
        else setStatus('Connexion Google annulée ou refusée.');
      }, error_callback: () => setStatus('Connexion Google annulée ou indisponible.') }).requestAccessToken();
    } catch (e) { setStatus(e.message); }
  };

  const connectSheet = async () => {
    if (!clientId) { setStatus('La connexion Google Sheets n’est pas encore disponible.'); return; }
    let id;
    let gid = null;
    try {
      const url = new URL(sheetUrl.trim());
      const match = url.pathname.match(/^\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
      if (url.protocol !== 'https:' || url.hostname !== 'docs.google.com' || !match) throw new Error();
      id = match[1];
      const rawGid = new URLSearchParams(url.hash.replace(/^#/, '')).get('gid') || url.searchParams.get('gid');
      if (rawGid !== null && !/^\d+$/.test(rawGid)) throw new Error();
      gid = rawGid;
    } catch { setStatus('Collez un lien Google Sheets valide.'); return; }
    try {
      await loadGoogle();
      window.google.accounts.oauth2.initTokenClient({ client_id: clientId, scope: 'https://www.googleapis.com/auth/spreadsheets.readonly', callback: (response) => {
        if (response.access_token) { sheetGeneration.current++; cache.current.clear(); setSheetConnection({ accessToken: response.access_token, id, gid }); }
        else setStatus('Connexion Google Sheets annulée ou refusée.');
      }, error_callback: () => setStatus('Connexion Google Sheets annulée ou indisponible.') }).requestAccessToken();
    } catch (e) { setStatus(e.message); }
  };

  const importFile = async () => {
    setBusy(true);
    try {
      const parsed = parseImport(text, ref.current.form.date, false);
      if (!parsed.items.length) throw new Error('Aucun lieu trouvé pour la date choisie. Indiquez une adresse par ligne ou des événements avec un lieu.');
      const message = await apply(parsed.items, 'file');
      setStatus(message);
      setText('');
    } catch (e) { setStatus(e.message); }
    finally { setBusy(false); }
  };

  return <div className={visible ? 'mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6' : 'hidden'}>
    <div className="rounded-2xl border border-brand-50 bg-brand-50 p-4">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 text-left font-bold text-brand-700"><CalendarDays size={20} /> Importer mon calendrier, Google Sheets ou mes notes <span className="ml-auto text-sm">{open ? '−' : '+'}</span></button>
      {open && <div className="mt-4 space-y-3 text-sm">
        <p>Importez les lieux de la date choisie. Milo cherche les adresses : vérifiez-les avant de partir. Une heure d’événement devient une heure d’arrivée limite.</p>
        <div className="flex flex-wrap gap-2">
          {!token ? <button type="button" onClick={connect} className="btn-ghost !py-2"><CalendarDays size={16} /> Connecter Google Agenda</button> : <><button type="button" onClick={sync} disabled={busy} className="btn-ghost !py-2"><RefreshCw size={16} /> Actualiser</button><button type="button" onClick={() => { setToken(''); setStatus('Calendrier déconnecté. Les étapes déjà importées restent dans le trajet.'); }} className="btn-ghost !py-2"><X size={16} /> Déconnecter</button></>}
          {window.showOpenFilePicker && (!watchedFile ? <button type="button" className="btn-ghost !py-2" onClick={async () => { try { const [handle] = await window.showOpenFilePicker({ multiple: false, types: [{ description: 'Calendrier ou notes', accept: { 'text/plain': ['.txt'], 'text/calendar': ['.ics'] } }] }); fileVersion.current = ''; setWatchedFile(handle); } catch (e) { if (e.name !== 'AbortError') setStatus('Impossible de suivre ce fichier.'); } }}><RefreshCw size={16} /> Suivre un fichier</button> : <button type="button" className="btn-ghost !py-2" onClick={() => { setWatchedFile(null); fileVersion.current = ''; setStatus('Suivi du fichier arrêté.'); }}><X size={16} /> Arrêter le suivi du fichier</button>)}
        </div>
        <div className="rounded-xl border border-brand-100 bg-white p-4">
          <p className="flex items-center gap-2 font-bold"><FileSpreadsheet size={17} className="text-brand-700" /> Mon planning Google Sheets</p>
          <p className="mt-1 text-xs text-muted">Ajoutez en première ligne les colonnes <strong>Date</strong>, <strong>Adresse</strong> et, si besoin, <strong>Heure</strong>. Exemple : 30/11/2026 · 10 rue de Rivoli, Clairval · 09:30.</p>
          <label className="mt-3 block"><span className="label">Lien Google Sheets</span><input type="url" className="input" placeholder="https://docs.google.com/spreadsheets/d/…" value={sheetUrl} disabled={Boolean(sheetConnection)} onChange={(e) => setSheetUrl(e.target.value)} /></label>
          <div className="mt-3 flex flex-wrap gap-2">{!sheetConnection ? <button type="button" onClick={connectSheet} disabled={busy || !sheetUrl.trim()} className="btn-ghost !py-2"><FileSpreadsheet size={16} /> Connecter Google Sheets</button> : <><button type="button" onClick={syncSheet} disabled={busy} className="btn-ghost !py-2"><RefreshCw size={16} /> Actualiser le tableau</button><button type="button" onClick={() => { sheetGeneration.current++; setSheetConnection(null); setStatus('Google Sheets déconnecté. Les étapes déjà importées restent dans le trajet.'); }} className="btn-ghost !py-2"><X size={16} /> Déconnecter le tableau</button></>}</div>
          <p className="mt-2 text-xs text-muted">Accès Google Sheets en lecture seule, avec votre accord. Seul le tableau dont vous collez le lien est consulté ; l’autorisation Google permet la lecture de vos feuilles. Synchronisation tant que l’onglet reste ouvert et le jeton valide.</p>
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Ou collez une adresse par ligne…" className="input min-h-20 w-full" aria-label="Adresses à importer" />
        <button type="button" disabled={busy || !text.trim()} onClick={importFile} className="btn-primary !py-2">Importer les étapes</button>
        {status && <p role="status" className="rounded-xl bg-white px-3 py-2 text-xs text-ink">{status}</p>}
      </div>}
    </div>
  </div>;
}
