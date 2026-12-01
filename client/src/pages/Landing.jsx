import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bike,
  Bot,
  Bus,
  Car,
  EyeOff,
  Footprints,
  Mic,
  CloudSun,
  ScanSearch,
  ShoppingBasket,
  Lock,
  MessageSquareText,
  Trash2,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import LivingStreet from '../components/LivingStreet';

const STEPS = [
  { title: 'Lister', text: "Saisissez vos démarches de la journée, dans n'importe quel ordre." },
  { title: 'Optimiser', text: 'Milo compare les trajets et tient compte de vos horaires.' },
  { title: 'Informer', text: '« Mairie placée à 15h : 20 min de file évitées. » Chaque choix est expliqué.' },
  { title: 'Contrôler', text: 'Changez votre priorité ou l’ordre à tout moment. Rien n’est conservé.' },
];

const PREVIEW = [
  { n: 1, label: 'Mairie du 11e', note: 'Place Léon Blum, Clairval', color: '#0f1b3d' },
  { n: 2, label: 'Monoprix Voltaire', note: 'Boulevard Voltaire, Clairval', color: '#0f1b3d' },
  { n: 3, label: 'Point relais Oberkampf', note: 'Rue Oberkampf, Clairval', color: '#0f1b3d' },
  { n: 4, label: 'École Keller', note: 'Sortie des enfants, pas avant 16h30', color: '#0f1b3d' },
];

export default function Landing() {
  const { loadDemo } = useTrip();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 pb-14 sm:px-6 lg:grid-cols-2 lg:pt-20 lg:pb-24">
          <div className="animate-fade-up">
            <p className="text-sm font-bold tracking-wider text-brand-700 uppercase">Clairval · Mobilité du quotidien</p>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Milo organise vos trajets,
              <br />
              <span className="text-brand-500">vous choisissez</span> votre priorité.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              École, travail, mairie, courses, colis… Listez vos étapes : TrajectAI trouve l'ordre qui vous fait gagner du temps, de l'argent ou du CO₂, et vous
              explique pourquoi. <strong className="text-ink">Sans historique sur nos serveurs.</strong>
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/planifier" className="btn-primary !px-7 !py-4 text-base">
                Planifier ma journée <ArrowRight size={19} />
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('traject:voice-open'))}
                className="btn-ghost !border-brand-50 !bg-brand-50 !px-7 !py-4 text-base !text-brand-700 hover:!border-brand-500 hover:!bg-brand-100"
              >
                <Mic size={19} className="text-brand-700" /> Dicter ma journée
              </button>
            </div>
            <div className="mt-3">
              <Link to="/planifier" onClick={loadDemo} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
                ou voir un exemple <ArrowRight size={15} />
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-5 text-brand-700">
              {[Car, Bus, Bike, Footprints].map((I, i) => (
                <I key={i} size={22} />
              ))}
              <span className="text-sm text-muted">4 modes comparés · données ouvertes de Clairval</span>
            </div>
          </div>

          <div className="rounded-3xl bg-brand-50 p-4 animate-fade-up [animation-delay:120ms] sm:p-6">
            <div className="card w-full p-5 sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div><p className="text-xs font-bold tracking-wider text-brand-700 uppercase">Une journée avec Milo</p><p className="mt-1 text-xl font-extrabold">La journée de Karim</p></div>
                <span className="chip bg-brand-50 text-brand-700">Exemple</span>
              </div>
              <ol className="space-y-3">
                {PREVIEW.map((p) => (
                  <li key={p.n} className="flex items-center gap-3 rounded-xl bg-canvas p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: p.color }}>
                      {p.n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{p.label}</span>
                      <span className="block text-xs text-muted">{p.note}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-xs text-muted">Lieux réels · Exemple de journée</p>
            </div>
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-bold tracking-wider text-brand-600 uppercase">Notre principe</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Vous listez, Milo organise, vous choisissez.</h2>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {STEPS.map(({ title, text }, i) => (
            <div key={title} className={`rounded-2xl border p-4 sm:p-5 ${i % 2 ? 'border-brand-50 bg-brand-50' : 'border-brand-100 bg-brand-50/60'}`}>
              <span className={`text-sm font-bold ${i % 2 ? 'text-brand-700' : 'text-brand-700'}`}>0{i + 1}</span>
              <h3 className="mt-1 text-lg font-extrabold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Photos : la ville réelle */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="grid gap-4 md:grid-cols-5">
          <div className="flex flex-col justify-center md:col-span-2 md:pr-6">
            <p className="text-sm font-bold tracking-wider text-brand-600 uppercase">Pensé pour Clairval</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Métro, Vélib', bus ou à pied : on compare pour vous.</h2>
            <p className="mt-4 text-muted">
              TrajectAI s'appuie sur les données ouvertes de la Ville de Clairval : capteurs de trafic, stations Vélib' en temps réel et émissions de CO₂ de
              l'ADEME. Le bon mode dépend de l'heure, de la météo et de vos étapes.
            </p>
          </div>
          <img src="/photos/metro.webp" alt="Entrée de la station de métro Nationale, ligne 6, à Clairval" loading="lazy" width="800" height="1115" className="aspect-[4/5] w-full rounded-3xl object-cover md:col-span-1 md:aspect-auto md:h-full" />
          <img src="/photos/velib.webp" alt="Station Vélib' avec une rangée de vélos en libre-service" loading="lazy" width="800" height="1200" className="aspect-[4/5] w-full rounded-3xl object-cover md:col-span-2 md:aspect-auto md:h-96" />
        </div>
      </section>

      {/* IA vocale + dashboard */}
      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-16 sm:px-6 lg:grid-cols-2">
        <div className="card flex flex-col !border-brand-50 !bg-brand-50 p-7">
          <Bot size={28} className="text-brand-700" />
          <h3 className="mt-5 text-2xl font-extrabold">Milo, votre copilote IA</h3>
          <p className="mt-2 text-muted">
            Dites simplement « mairie avant 17h, pharmacie et courses » : Milo crée les étapes, trouve les lieux les plus proches et calcule le meilleur ordre.
            Il répond à voix haute et vous annonce chaque arrivée.
          </p>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <li className="flex items-center gap-2"><ScanSearch size={16} className="text-brand-600" /> Filmez la rue : Milo vous aide à vous repérer</li>
            <li className="flex items-center gap-2"><CloudSun size={16} className="text-brand-600" /> Conseil selon la météo de la journée</li>
            <li className="flex items-center gap-2"><ShoppingBasket size={16} className="text-brand-600" /> Temps de courses estimé selon votre liste</li>
            <li className="flex items-center gap-2"><Mic size={16} className="text-brand-600" /> Questions et guidage à la voix</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {['« Quelle est la prochaine étape ? »', '« C’est parti ! »', '« Je suis arrivé »'].map((q) => (
              <span key={q} className="chip bg-canvas !py-2 text-ink">
                <MessageSquareText size={13} /> {q}
              </span>
            ))}
          </div>
        </div>
        <div className="card flex flex-col !border-brand-50 !bg-brand-50 p-7">
          <BarChart3 size={28} className="text-brand-700" />
          <h3 className="mt-5 text-2xl font-extrabold">La mobilité de ma ville, en clair</h3>
          <p className="mt-2 text-muted">
            Trafic heure par heure mesuré par les capteurs de la Ville de Clairval, Vélib' disponibles en temps réel, émissions de CO₂ par mode selon l'ADEME.
          </p>
          <Link to="/ville" className="btn-ghost mt-auto w-fit !mt-6">
            Explorer le dashboard <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Confiance */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold tracking-wider text-brand-600 uppercase">Confiance</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Milo vous aide, vous gardez le contrôle.</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: Trash2, t: 'Zéro historique', d: 'Vos trajets sont calculés puis effacés. Aucune base de données ne contient vos déplacements.' },
              { icon: EyeOff, t: 'Pas de suivi en continu', d: 'La position n’est lue que si vous activez la détection d’arrivée, et reste sur votre téléphone.' },
              { icon: Lock, t: 'Compte minimal', d: 'Email, mot de passe haché et préférences. Rien d’autre. Suppression en un clic.' },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="flex gap-4">
                <Icon size={22} className="mt-0.5 shrink-0 text-brand-700" />
                <div>
                  <h3 className="font-extrabold">{t}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <LivingStreet />
      </div>

      {/* Slogan */}
      <section className="bg-ink py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <svg viewBox="0 0 300 40" className="mx-auto mb-8 h-8 w-64" aria-hidden="true">
            <path d="M10 30 H290" stroke="#1aa86c" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
            <circle cx="10" cy="30" r="7" fill="#1aa86c" />
            <circle cx="110" cy="30" r="5" fill="#fff" />
            <circle cx="190" cy="30" r="5" fill="#fff" />
            <path d="M290 6c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" fill="#fff" />
          </svg>
          <p className="text-3xl leading-tight font-extrabold sm:text-5xl">
            Une ville qui pense vos trajets pour vous faire <span className="text-brand-400">gagner du temps</span>, pas pour vous en faire perdre.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/planifier" className="btn-brand !px-8 !py-4 text-base">
              Commencer
            </Link>
            <Link to="/connexion" className="btn border border-white/25 !px-8 !py-4 text-base text-white hover:bg-white/10">
              Se connecter
            </Link>
          </div>
          <p className="mt-12 text-xs text-white/50">Photos : Unsplash (Frédéric Barriol, Jimmy Woo et contributeurs), licence Unsplash.</p>
        </div>
      </section>
    </div>
  );
}
