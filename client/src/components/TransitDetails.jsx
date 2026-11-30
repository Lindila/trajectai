import { useEffect, useState } from 'react';
import { Bus, ChevronDown, Loader2, TrainFront } from 'lucide-react';

const labels = { SUBWAY: 'Métro', SUBURBAN: 'RER / Transilien', BUS: 'Bus', TRAM: 'Tram', RAIL: 'Train', REGIONAL_RAIL: 'Train', WALK: 'Marche' };
const clock = (time) => time ? new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(new Date(time)) : '';

export default function TransitDetails({ from, to, date, departMin }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ loading: false, journey: null, error: '' });

  useEffect(() => {
    if (!open) return undefined;
    const controller = new AbortController();
    let cancelled = false;
    const timer = setTimeout(() => controller.abort(), 9000);
    setState({ loading: true, journey: null, error: '' });
    const day = new Date(`${date}T00:00:00`);
    day.setMinutes(departMin);
    if (Number.isNaN(day.getTime())) {
      setState({ loading: false, journey: null, error: 'Date ou heure invalide.' });
      clearTimeout(timer);
      return undefined;
    }
    const params = new URLSearchParams({ fromPlace: `${from.lat},${from.lon}`, toPlace: `${to.lat},${to.lon}`, time: day.toISOString(), numItineraries: '1', maxItineraries: '1' });
    fetch(`https://api.transitous.org/api/v6/plan?${params}`, { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => {
        if (cancelled) return;
        const journey = data.itineraries?.[0] || data.direct?.[0];
        setState({ loading: false, journey: journey?.legs?.length ? journey : null, error: journey?.legs?.length ? '' : 'Aucun itinéraire disponible pour cet horaire.' });
      })
      .catch(() => { if (!cancelled) setState({ loading: false, journey: null, error: 'Détails de transport indisponibles pour le moment. Réessayez ou consultez un service de transport.' }); })
      .finally(() => clearTimeout(timer));
    return () => { cancelled = true; clearTimeout(timer); controller.abort(); };
  }, [open, from.lat, from.lon, to.lat, to.lon, date, departMin]);

  return <div className="mt-3 rounded-xl border border-brand-100 bg-brand-50/50 p-3">
    <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-2 text-left text-xs font-bold text-brand-700"><TrainFront size={16} /> Voir les lignes et stations <ChevronDown size={14} className={`ml-auto transition ${open ? 'rotate-180' : ''}`} /></button>
    {open && <div className="mt-3 text-xs" aria-live="polite">
      {state.loading && <p className="flex items-center gap-2 text-muted"><Loader2 size={14} className="animate-spin" /> Recherche des transports…</p>}
      {state.error && <p className="text-muted">{state.error}</p>}
      {state.journey && <><ol className="space-y-2">{state.journey.legs.map((leg, index) => <li key={index} className="rounded-lg bg-white p-2.5">
        <p className="flex items-center gap-1.5 font-bold text-ink"><Bus size={14} className="text-brand-700" /> {labels[leg.mode] || leg.mode}{leg.displayName || leg.routeShortName ? ` ${leg.displayName || leg.routeShortName}` : ''}{leg.headsign ? ` · direction ${leg.headsign}` : ''}</p>
        <p className="mt-1 text-muted">{leg.mode === 'WALK' ? `À pied · ${Math.max(1, Math.round(leg.duration / 60))} min` : `${leg.from?.name || 'Départ'} → ${leg.to?.name || 'Arrivée'} · ${Math.max(1, Math.round(leg.duration / 60))} min`}</p>
        {leg.mode !== 'WALK' && <p className="mt-1 text-muted">{clock(leg.startTime)} → {clock(leg.endTime)} {leg.realTime ? '· temps réel disponible' : '· horaire théorique'}</p>}
      </li>)}</ol><p className="mt-2 text-muted">Trajet indicatif : {Math.round(state.journey.duration / 60)} min. Source : <a href="https://transitous.org/sources/" target="_blank" rel="noreferrer" className="font-semibold underline">Transitous et ses sources</a>. Horaires susceptibles de changer.</p></>}
    </div>}
  </div>;
}
