import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { setVoiceOn } from '../lib/speech';

const AuthContext = createContext(null);

export const DEFAULT_PREFS = {
  default_priority: 'time',
  default_mode: 'transit',
  voice_enabled: true,
  save_favorites: false,
  favorites: [],
};

const DEMO_USER = { id: 'demo-local', email: 'karim@exemple.fr', user_metadata: { full_name: 'Karim' } };
const DEMO_PREFS = {
  ...DEFAULT_PREFS,
  default_priority: 'cost',
  default_mode: 'car',
  save_favorites: true,
  favorites: [
    { name: 'Domicile', label: '8 rue du Général Renault, Clairval', lat: 48.8612538, lon: 2.378449, category: 'autre' },
    { name: 'École des enfants', label: 'École Keller, rue Keller, Clairval', lat: 48.8555, lon: 2.376, category: 'ecole' },
    { name: 'Salle de sport', label: 'Salle de sport Nation, boulevard de Charonne, Clairval', lat: 48.848, lon: 2.395, category: 'sport' },
  ],
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [prefs, setPrefs] = useState(null);
  const [ready, setReady] = useState(!supabase);
  const [isDemo, setIsDemo] = useState(() => {
    try { return sessionStorage.getItem('trajectai-demo') === '1'; } catch { return false; }
  });

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        setIsDemo(false);
        try { sessionStorage.removeItem('trajectai-demo'); } catch { /* stockage indisponible */ }
      }
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s?.user) {
        setIsDemo(false);
        try { sessionStorage.removeItem('trajectai-demo'); } catch { /* stockage indisponible */ }
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isDemo) {
      setPrefs(DEMO_PREFS);
      return;
    }
    if (!supabase || !session?.user) {
      setPrefs(null);
      return;
    }
    supabase
      .from('preferences')
      .select('default_priority, default_mode, voice_enabled, save_favorites, favorites')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        const p = data || DEFAULT_PREFS;
        setPrefs(p);
        setVoiceOn(p.voice_enabled);
      });
  }, [session, isDemo]);

  const savePrefs = useCallback(
    async (patch) => {
      if (isDemo) {
        const next = { ...(prefs || DEMO_PREFS), ...patch };
        if (!next.save_favorites) next.favorites = [];
        setPrefs(next);
        setVoiceOn(next.voice_enabled);
        return next;
      }
      if (!supabase || !session?.user) throw new Error('Connectez-vous pour enregistrer vos préférences.');
      const next = { ...(prefs || DEFAULT_PREFS), ...patch };
      if (!next.save_favorites) next.favorites = [];
      const { error } = await supabase.from('preferences').upsert({ user_id: session.user.id, ...next });
      if (error) throw new Error(error.message);
      setPrefs(next);
      setVoiceOn(next.voice_enabled);
      return next;
    },
    [prefs, session, isDemo],
  );

  const startDemo = useCallback(() => {
    if (session?.user) return;
    try { sessionStorage.setItem('trajectai-demo', '1'); } catch { /* mode démo en mémoire */ }
    setPrefs(DEMO_PREFS);
    setIsDemo(true);
  }, [session]);

  const signOut = useCallback(async () => {
    if (isDemo) {
      try { sessionStorage.removeItem('trajectai-demo'); } catch { /* stockage indisponible */ }
      setIsDemo(false);
      setPrefs(null);
      return;
    }
    await supabase?.auth.signOut();
  }, [isDemo]);

  const deleteAccount = useCallback(async () => {
    const { error } = await supabase.rpc('delete_my_account');
    if (error) throw new Error(error.message);
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider
      value={{ enabled: Boolean(supabase), ready, session, user: session?.user || (isDemo ? DEMO_USER : null), isDemo, startDemo, prefs, savePrefs, signOut, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
