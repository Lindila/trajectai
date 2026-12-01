import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Heart, Loader2, Lock, Mail, MapPin, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import Logo from '../components/Logo';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s);
}
const LEVELS = [
  ['Trop faible', 'bg-red-500'],
  ['Faible', 'bg-red-400'],
  ['Moyen', 'bg-cheap-500'],
  ['Bon', 'bg-brand-400'],
  ['Excellent', 'bg-brand-600'],
];

const translate = (msg) => {
  if (/invalid login/i.test(msg)) return 'Email ou mot de passe incorrect.';
  if (/already registered/i.test(msg)) return 'Un compte existe déjà avec cet email.';
  if (/email not confirmed/i.test(msg)) return 'Confirmez votre email via le lien reçu avant de vous connecter.';
  if (/rate limit/i.test(msg)) return 'Trop de tentatives, réessayez dans quelques minutes.';
  if (/failed to fetch|network|load failed/i.test(msg))
    return 'Le service de comptes est momentanément indisponible. Vous pouvez utiliser TrajectAI sans compte en attendant.';
  return msg;
};

export default function Auth() {
  const { enabled, user, startDemo } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const s = strength(password);

  useEffect(() => {
    if (user) navigate('/compte', { replace: true });
  }, [user, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (mode === 'signup' && s < 2) return setError('Choisissez un mot de passe plus robuste (8 caractères minimum, avec chiffres et majuscules).');
    if (mode === 'signup' && !consent) return setError('Veuillez accepter la politique de confidentialité.');
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      } else {
        const { data, error: err } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/compte` } });
        if (err) throw err;
        if (!data.session) setInfo('Compte créé ! Consultez votre boîte mail pour confirmer votre adresse.');
      }
    } catch (err) {
      setError(translate(err.message));
    } finally {
      setLoading(false);
    }
  };

  const reset = async () => {
    if (!email) return setError('Saisissez votre email pour recevoir un lien de réinitialisation.');
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/compte` });
    setInfo('Si un compte existe, un lien de réinitialisation vient d’être envoyé.');
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative overflow-hidden rounded-3xl bg-ink p-7 text-white sm:p-10">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-ink"><Sparkles size={23} /></span>
        <p className="mt-8 text-xs font-bold tracking-widest text-brand-400 uppercase">Votre espace personnel</p>
        <h1 className="mt-3 text-3xl leading-tight font-extrabold sm:text-4xl">Vos habitudes, à portée de main.</h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">Retrouvez les lieux qui comptent pour vous et préparez votre prochaine journée en quelques gestes.</p>
        <div className="mt-8 space-y-3">
          {[[MapPin, 'Vos lieux favoris', 'Maison, travail ou école, tout simplement.'], [Heart, 'Vos préférences', 'Vos choix de transport et de priorité.'], [ShieldCheck, 'Vous gardez le contrôle', 'Choisissez les informations à enregistrer.']].map(([Icon, title, text]) => <div key={title} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"><Icon size={19} className="mt-0.5 shrink-0 text-brand-400" /><div><p className="text-sm font-bold">{title}</p><p className="mt-1 text-xs leading-relaxed text-white/65">{text}</p></div></div>)}
        </div>
      </aside>
      <div className="card animate-fade-up p-6 sm:p-9">
        <Logo />
        <h2 className="mt-6 text-2xl font-extrabold">{mode === 'login' ? 'Content de vous revoir !' : 'Bienvenue chez TrajectAI'}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">Connectez-vous pour retrouver votre espace ou découvrez-le avec un profil de démonstration.</p>

        {!enabled ? (
          <div className="mt-6 rounded-xl bg-canvas p-4 text-sm text-muted">
            <p className="font-bold text-ink">La connexion n’est pas encore disponible</p>
            <p className="mt-1">En attendant, découvrez le profil avec notre compte de démonstration.</p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 rounded-xl bg-canvas p-1" role="tablist">
              {[
                ['login', 'Connexion'],
                ['signup', 'Inscription'],
              ].map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={mode === k}
                  onClick={() => {
                    setMode(k);
                    setError(null);
                    setInfo(null);
                  }}
                  className={`rounded-lg py-2 text-sm font-semibold ${mode === k ? 'bg-white text-ink shadow-card' : 'text-muted'}`}
                >
                  {l}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="mt-5 space-y-4">
              <label className="block">
                <span className="label">Email</span>
                <span className="relative block">
                  <Mail size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
                  <input type="email" required autoComplete="email" className="input !pl-10" value={email} onChange={(e) => setEmail(e.target.value)} />
                </span>
              </label>
              <label className="block">
                <span className="label">Mot de passe</span>
                <span className="relative block">
                  <Lock size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
                  <input
                    type={show ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="input !pr-11 !pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:text-ink"
                    aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {show ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
              </label>

              {mode === 'signup' && password && (
                <div>
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className={`h-1.5 flex-1 rounded-full ${i < s ? LEVELS[s][1] : 'bg-line'}`} />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted">Robustesse : {LEVELS[s][0]}</p>
                </div>
              )}

              {mode === 'signup' && (
                <label className="flex items-start gap-2 text-sm text-muted">
                  <input type="checkbox" className="mt-1 accent-[#1aa86c]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  <span>
                    J'ai lu la{' '}
                    <Link to="/confidentialite" className="font-semibold text-brand-700 underline">
                      politique de confidentialité
                    </Link>
                    . Seuls mon email, mon mot de passe haché et mes préférences seront conservés.
                  </span>
                </label>
              )}

              {error && (
                <p className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700" role="alert">
                  {error}
                </p>
              )}
              {info && <p className="rounded-xl bg-brand-50 px-3 py-2.5 text-sm text-brand-700">{info}</p>}

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading && <Loader2 size={18} className="animate-spin" />}
                {mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
              </button>
              {mode === 'login' && (
                <button type="button" onClick={reset} className="w-full text-center text-sm font-semibold text-muted hover:text-ink">
                  Mot de passe oublié ?
                </button>
              )}
            </form>
          </>
        )}
        <div className="mt-6 rounded-2xl border border-brand-50 bg-brand-50 p-4">
          <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700"><UserRound size={19} /></span><div><p className="font-bold">Découvrir le profil de Karim</p><p className="mt-1 text-xs leading-relaxed text-muted">Un compte fictif pour explorer l’application, sans inscription.</p></div></div>
          <button type="button" onClick={() => { startDemo(); navigate('/compte'); }} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-700">Essayer le profil de démonstration <ArrowRight size={16} /></button>
        </div>
        <p className="mt-5 flex items-center gap-2 text-xs text-muted"><ShieldCheck size={14} className="text-brand-600" /> Vous pouvez aussi planifier vos trajets sans compte.</p>
      </div>
    </div>
  );
}
