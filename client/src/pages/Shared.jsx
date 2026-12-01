import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, House, Link2Off, Loader2, Pencil, ShieldCheck, Star } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { CATEGORIES, MODES } from '../lib/constants';
import { decodeTrip } from '../lib/share';

// Journée reçue par lien : elle est lue depuis l'adresse (après le « # »), jamais depuis nos serveurs.
export default function Shared() {
  const trip = useTrip();
  const navigate = useNavigate();
  const day = useMemo(() => decodeTrip(window.location.hash), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!day) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <Link2Off size={30} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold">Lien de partage invalide</h1>
        <p className="mt-2 text-muted">Ce lien est incomplet ou a été modifié. Demandez à la personne de vous le renvoyer.</p>
        <Link to="/planifier" className="btn-primary mt-6">
          Planifier ma journée
        </Link>
      </div>
    );
  }

  const ModeIcon = MODES[day.mode]?.icon;
  const when = day.date ? new Date(`${day.date}T12:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : null;

  const compute = async () => {
    setBusy(true);
    setError(null);
    trip.loadDay(day);
    try {
      await trip.optimize();
      navigate('/trajet');
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-8 sm:px-6">
      <header>
        <p className="text-sm font-bold tracking-wider text-brand-700 uppercase">Journée partagée avec vous</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{day.name || 'Une journée organisée avec TrajectAI'}</h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-muted">
          {when && <span className="capitalize">{when}</span>}
          {day.time && <span>· départ {day.time.replace(':', 'h')}</span>}
          {ModeIcon && (
            <span className="inline-flex items-center gap-1">
              · <ModeIcon size={15} /> {MODES[day.mode].label}
            </span>
          )}
        </p>
      </header>

      <ol className="card space-y-3 p-5">
        <li className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
            <House size={17} />
          </span>
          <span className="font-semibold">Départ · {day.start.label}</span>
        </li>
        {day.stops.map((s, i) => {
          const cat = CATEGORIES[s.category] || CATEGORIES.autre;
          const Icon = cat.icon;
          return (
            <li key={`${s.label}-${i}`} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: cat.color }}>
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Icon size={15} style={{ color: cat.color }} className="shrink-0" /> <span className="truncate">{s.label}</span>
                </span>
                <span className="flex flex-wrap gap-1.5 text-xs text-muted">
                  {cat.label}
                  {s.important && (
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
                      · <Star size={11} fill="currentColor" /> prioritaire
                    </span>
                  )}
                  {s.constraint?.type !== 'none' && (
                    <span>
                      · {s.constraint.type === 'before' ? 'avant' : 'pas avant'} {s.constraint.time.replace(':', 'h')}
                    </span>
                  )}
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={compute} disabled={busy} className="btn-primary !py-3.5">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />} Calculer cette journée
        </button>
        <button
          type="button"
          onClick={() => {
            trip.loadDay(day);
            navigate('/planifier');
          }}
          className="btn-ghost !py-3.5"
        >
          <Pencil size={17} /> Modifier avant de calculer
        </button>
      </div>

      <p className="flex items-start gap-2 text-xs text-muted">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-brand-600" />
        Cette journée est contenue dans le lien lui-même : elle n'a jamais été enregistrée sur nos serveurs.
      </p>
    </div>
  );
}
