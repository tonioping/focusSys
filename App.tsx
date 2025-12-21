
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import AuthView from './components/AuthView';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase, getSupabaseConfig, resetSupabaseConfig } from './services/supabaseClient';
import { Session } from '@supabase/supabase-js';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [showConfig, setShowConfig] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fullError, setFullError] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [showSql, setShowSql] = useState(false);
  const [connectionSuccess, setConnectionSuccess] = useState(false);
  const [showSensitive, setShowSensitive] = useState(false);
  
  const [session, setSession] = useState<Session | null>(null);
  
  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');

  // Initialisation des champs manuels
  useEffect(() => {
    if (showConfig) {
        const config = getSupabaseConfig();
        if (config.source.includes('Manuel')) {
            setManualUrl(config.url);
            setManualKey(config.key);
        }
    }
  }, [showConfig]);

  // SÉCURITÉ : Timeout pour ne jamais bloquer l'utilisateur
  useEffect(() => {
    let timer: any;
    if (isInitializing) {
        timer = setTimeout(() => {
            if (isInitializing) {
                console.warn("Timeout de sécurité déclenché");
                setIsInitializing(false);
                setShowConfig(true);
                setErrorMsg("Le serveur ne répond pas (Timeout). Vérifiez votre URL.");
                setIsTesting(false);
            }
        }, 7000); // 7 secondes max avant de rendre la main
    }
    return () => clearTimeout(timer);
  }, [isInitializing]);

  const maskStr = (str: string) => {
    if (showSensitive) return str;
    if (!str || str.length < 10) return str;
    if (str.startsWith('https://')) {
        return `https://...${str.substring(str.length - 15)}`;
    }
    return `${str.substring(0, 6)}...${str.substring(str.length - 6)}`;
  };

  const getProjectIdFromUrl = (url: string) => {
      try {
          const urlObj = new URL(url);
          const parts = urlObj.hostname.split('.');
          if (parts.length >= 2) return parts[0];
          return null;
      } catch (e) {
          return null;
      }
  };

  const config = getSupabaseConfig();
  const projectId = getProjectIdFromUrl(config.url);

  const verifyConnection = async (forceEntry = false) => {
    if (localStorage.getItem('supabase_bypass') === 'true' && !forceEntry) {
        setShowConfig(false);
        setIsInitializing(false);
        return;
    }

    if (forceEntry) {
      localStorage.setItem('supabase_bypass', 'true');
      setShowConfig(false);
      return;
    }

    if (!showConfig) setIsInitializing(true);
    setErrorMsg(null);
    setFullError(null);
    setIsTesting(true);
    
    try {
      const supabase = getSupabase();
      
      if (!supabase) {
        setErrorMsg("Impossible d'initialiser le client Supabase. Vérifiez le format de l'URL.");
        setShowConfig(true);
        setIsInitializing(false);
        setIsTesting(false);
        return;
      }

      // On limite le temps d'attente de la promesse Supabase elle-même
      const checkPromise = supabase.from('projects').select('id').limit(1);
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout réseau')), 5000));

      const { error } = await Promise.race([checkPromise, timeoutPromise]) as any;
      
      if (error) {
        console.error("Supabase Connection Check Error:", error);
        setFullError(error);
        
        const isAuthError = ['401', 'PGRST301', '403'].includes(error.code) || 
                          error.message?.toLowerCase().includes('invalid api key') || 
                          error.message?.toLowerCase().includes('jwt');

        if (isAuthError) {
          setErrorMsg(`Supabase rejette la clé : "${error.message}" (Code: ${error.code})`);
        } else {
             setErrorMsg(`Erreur technique : "${error.message}"`);
        }
        setShowConfig(true);
        setIsInitializing(false); // CRITIQUE: Toujours arrêter le chargement ici
        setIsTesting(false);
        return;
      }
      
      setConnectionSuccess(true);

      // Récupération de la session
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      setSession(currentSession);

      // Écoute des changements de session (connexion/déconnexion)
      supabase.auth.onAuthStateChange((_event, session) => {
          setSession(session);
      });

      setTimeout(() => {
          localStorage.removeItem('supabase_bypass');
          setShowConfig(false);
          setIsInitializing(false);
          setIsTesting(false);
      }, 1000);
      
    } catch (e: any) {
      setErrorMsg(`Erreur inattendue : ${e.message}`);
      setFullError(e);
      setShowConfig(true);
      setIsInitializing(false);
      setIsTesting(false);
    }
  };

  useEffect(() => {
    verifyConnection();
    const onFocus = () => verifyConnection();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const saveManualConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setErrorMsg(null);
    setConnectionSuccess(false);

    let url = manualUrl.trim();
    const key = manualKey.trim();

    if (url && !url.startsWith('http')) {
        url = `https://${url}`;
    }
    if (url && !url.includes('.') && !url.includes('localhost')) {
         url = `${url}.supabase.co`;
    }

    if (url && key) {
      localStorage.setItem('supabase_url', url);
      localStorage.setItem('supabase_key', key);
      localStorage.removeItem('supabase_bypass'); 
      window.location.reload();
    }
  };

  const handleReset = () => {
    if (confirm("Voulez-vous vraiment effacer les clés configurées ?")) {
      resetSupabaseConfig();
      localStorage.removeItem('supabase_bypass');
      window.location.reload();
    }
  };

  const handleNavigate = (view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  };

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  };

  // SQL avec Row Level Security (RLS) pour les utilisateurs
  // Version MIGRATION-SAFE : utilise ALTER TABLE ... ADD COLUMN IF NOT EXISTS
  const sqlSchema = `
-- 1. MISE À JOUR DES TABLES (Migration)
-- Ajoute les colonnes user_id si elles manquent (pour ne pas perdre vos données existantes)
alter table public.projects add column if not exists user_id uuid references auth.users(id) default auth.uid();
alter table public.items add column if not exists user_id uuid references auth.users(id) default auth.uid();
alter table public.links add column if not exists user_id uuid references auth.users(id) default auth.uid();

-- 2. CRÉATION DES TABLES (Si c'est une nouvelle installation)
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) default auth.uid(),
  name text not null,
  objective text,
  type text,
  status text,
  "createdAt" bigint
);

create table if not exists public.items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) default auth.uid(),
  title text not null,
  description text,
  type text,
  state text,
  "projectId" uuid references public.projects(id),
  priority text,
  "dueDate" bigint,
  "createdAt" bigint,
  "updatedAt" bigint,
  position jsonb
);

create table if not exists public.links (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) default auth.uid(),
  "sourceId" uuid references public.items(id),
  "targetId" uuid references public.items(id)
);

-- 3. SÉCURITÉ (RLS)
alter table public.projects enable row level security;
alter table public.items enable row level security;
alter table public.links enable row level security;

-- 4. POLITIQUES D'ACCÈS
-- On nettoie les anciennes politiques pour éviter les doublons
drop policy if exists "Users can all" on public.projects;
drop policy if exists "Users can all" on public.items;
drop policy if exists "Users can all" on public.links;
drop policy if exists "Enable all for anon" on public.projects;
drop policy if exists "Enable all for anon" on public.items;
drop policy if exists "Enable all for anon" on public.links;

-- On autorise les utilisateurs à gérer UNIQUEMENT leurs propres données
create policy "Users can all" on public.projects for all using (auth.uid() = user_id);
create policy "Users can all" on public.items for all using (auth.uid() = user_id);
create policy "Users can all" on public.links for all using (auth.uid() = user_id);
  `.trim();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-slate-800 border-t-primary rounded-full animate-spin"></div>
        <p className="text-slate-500 font-mono text-[10px] tracking-[0.3em] uppercase animate-pulse">
            Vérification de la connexion...
        </p>
        <button 
            onClick={() => { setIsInitializing(false); setShowConfig(true); }}
            className="mt-4 text-[10px] text-red-400 hover:text-red-300 underline"
        >
            C'est trop long ? Annuler
        </button>
      </div>
    );
  }

  if (showConfig) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl animate-fade-in relative max-h-[90vh] overflow-y-auto custom-scrollbar">
          
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
               <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${connectionSuccess ? 'bg-emerald-500/20' : 'bg-primary/20'}`}>
                 {connectionSuccess ? (
                    <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                 ) : (
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                 )}
               </div>
               <h1 className="text-xl font-bold text-white tracking-tight">Configuration Supabase</h1>
            </div>
            <button 
                onClick={() => setShowSensitive(!showSensitive)}
                className="text-[10px] px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-lg font-mono uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              {showSensitive ? 'Masquer' : 'Voir'} les clés
            </button>
          </div>

          <div className={`rounded-2xl p-4 border mb-6 transition-all duration-500 ${connectionSuccess ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-slate-900/50 border-white/5'}`}>
            <h2 className={`text-[10px] font-bold uppercase mb-3 tracking-widest flex items-center gap-2 ${connectionSuccess ? 'text-emerald-400' : 'text-slate-500'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${connectionSuccess ? 'bg-emerald-500' : 'bg-blue-500'}`}></span>
              État actuel (LocalStorage)
            </h2>
            <div className="space-y-2 mb-3">
                <div className="flex justify-between items-center bg-black/20 p-2 rounded">
                    <span className="text-xs text-slate-500">URL :</span>
                    <span className={`text-xs font-mono select-all ${errorMsg ? 'text-red-300' : 'text-slate-300'}`}>{maskStr(config.url)}</span>
                </div>
                <div className="flex justify-between items-center bg-black/20 p-2 rounded">
                    <span className="text-xs text-slate-500">Clé API :</span>
                    <span className={`text-xs font-mono select-all break-all text-right pl-4 ${errorMsg ? 'text-red-300' : 'text-slate-300'}`}>{maskStr(config.key)}</span>
                </div>
            </div>
            
            <div className="flex items-center justify-between border-t border-white/5 pt-3">
                 {connectionSuccess ? (
                    <span className="text-xs text-black font-bold px-3 py-1 bg-emerald-400 rounded-full animate-pulse">CONNECTÉ !</span>
                ) : (
                    <>
                        {fullError ? (
                             <div className="flex flex-col">
                                <span className="text-xs text-red-400 font-bold px-2 py-1 bg-red-400/10 rounded self-start mb-1">ERREUR DÉTECTÉE</span>
                                <span className="text-[10px] text-red-400 opacity-80">{errorMsg}</span>
                             </div>
                        ) : (
                            <span className="text-xs text-blue-400 font-bold px-2 py-1 bg-blue-400/10 rounded flex items-center gap-2">
                                {isTesting && <span className="w-2 h-2 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></span>}
                                VÉRIFICATION...
                            </span>
                        )}
                    </>
                )}
            </div>
          </div>

          <div className="space-y-4 border-b border-white/5 pb-8 mb-6">
            <div className="pt-2">
                <p className="text-slate-400 text-xs mb-4">
                Copiez les valeurs depuis votre dashboard Supabase :
                </p>
                <div className="grid grid-cols-1 gap-4 mb-4">
                <div>
                    <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
                        URL du Projet (Project URL)
                    </label>
                    <input 
                        type="text" 
                        placeholder="https://yvlwep....supabase.co"
                        className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all font-mono"
                        value={manualUrl}
                        onChange={(e) => setManualUrl(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">
                        Clé "anon" / "public" (commence par eyJh...)
                    </label>
                    <input 
                        type="text" 
                        placeholder="eyJh..."
                        className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all font-mono text-xs"
                        value={manualKey}
                        onChange={(e) => setManualKey(e.target.value)}
                    />
                </div>
                </div>
                <button 
                    onClick={saveManualConfig}
                    className="w-full py-3 bg-white text-black border border-white rounded-xl font-bold text-sm hover:bg-slate-200 transition-all shadow-lg shadow-white/10"
                >
                    Enregistrer et Connecter
                </button>
            </div>
            
            <div className="flex justify-center pt-2">
                 <button 
                    type="button"
                    onClick={() => verifyConnection(true)}
                    className="text-xs text-slate-500 hover:text-white underline decoration-slate-700 hover:decoration-white underline-offset-4"
                >
                    Ignorer et accéder à l'app (Mode dégradé)
                </button>
            </div>
          </div>

          <div className="mt-4">
             <button 
                onClick={() => setShowSql(!showSql)}
                className="w-full flex items-center justify-between text-left text-slate-400 hover:text-white text-xs font-bold uppercase tracking-widest py-2"
             >
                 <span>Voir le Script SQL (Migration & Sécurité)</span>
                 <span>{showSql ? '−' : '+'}</span>
             </button>
             
             {showSql && (
                 <div className="mt-4 bg-slate-900 rounded-xl p-4 border border-white/10">
                     <p className="text-[10px] text-emerald-400 mb-2 font-bold">👉 ACTION REQUISE : Copiez ce script et exécutez-le dans le "SQL Editor" de Supabase pour activer l'authentification.</p>
                     <div className="relative group">
                        <pre className="text-[10px] text-slate-300 font-mono bg-black/50 p-4 rounded-lg overflow-x-auto h-48 custom-scrollbar">
                            {sqlSchema}
                        </pre>
                        <button 
                            onClick={() => navigator.clipboard.writeText(sqlSchema)}
                            className="absolute top-2 right-2 bg-white/10 hover:bg-white/20 text-white text-[10px] px-2 py-1 rounded transition-colors"
                        >
                            COPIER
                        </button>
                     </div>
                 </div>
             )}
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 flex justify-center">
             <button onClick={handleReset} className="text-[10px] text-slate-600 hover:text-red-400 uppercase font-bold tracking-widest transition-colors">
               Réinitialiser la configuration locale
             </button>
          </div>
        </div>
      </div>
    );
  }

  // Si connecté à la DB mais pas de session utilisateur
  if (!session) {
      return <AuthView />;
  }

  const layoutView = currentView === 'PROJECT_DETAIL' ? 'PROJECTS' : currentView;

  return (
    <Layout currentView={layoutView as any} onNavigate={handleNavigate}>
      {currentView === 'TODAY' && <TodayView onSelectProject={handleSelectProject} />}
      {currentView === 'PROJECTS' && <ProjectsView onSelectProject={handleSelectProject} />}
      {currentView === 'PROJECT_DETAIL' && selectedProjectId && (
          <ProjectDetailView projectId={selectedProjectId} onBack={() => handleNavigate('PROJECTS')} />
      )}
      {currentView === 'INBOX' && <InboxView />}
      {currentView === 'MINDMAP' && <MindMapView />}
    </Layout>
  );
};

export default App;
