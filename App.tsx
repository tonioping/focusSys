
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase, getSupabaseConfig, resetSupabaseConfig } from './services/supabaseClient';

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
  
  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');

  const maskStr = (str: string) => {
    if (!str || str.length < 10) return str;
    return `${str.substring(0, 6)}...${str.substring(str.length - 4)}`;
  };

  const config = getSupabaseConfig();

  const verifyConnection = async (forceEntry = false) => {
    // Si on a déjà décidé de bypasser ou qu'on force maintenant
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

    // Ne pas remettre isInitializing à true si on est déjà chargé pour éviter le flash
    if (!showConfig) setIsInitializing(true);
    setErrorMsg(null);
    setFullError(null);
    
    try {
      const supabase = getSupabase();
      
      if (!supabase) {
        setShowConfig(true);
        setIsInitializing(false);
        return;
      }

      // Test de lecture simple
      const { error } = await supabase.from('projects').select('id').limit(1);
      
      if (error) {
        console.error("Supabase Connection Check Error:", error);
        setFullError(error);
        
        const isAuthError = ['401', 'PGRST301', '403'].includes(error.code) || 
                          error.message?.toLowerCase().includes('invalid api key') || 
                          error.message?.toLowerCase().includes('jwt');

        if (isAuthError) {
          setErrorMsg(`Supabase rejette la clé : "${error.message}" (Code: ${error.code})`);
          setShowConfig(true);
          setIsInitializing(false);
          return;
        }
      }
      
      // SUCCÈS : On nettoie et on ferme
      localStorage.removeItem('supabase_bypass');
      setShowConfig(false);
    } catch (e: any) {
      setErrorMsg(`Erreur inattendue : ${e.message}`);
      setFullError(e);
      setShowConfig(true);
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    verifyConnection();

    // Re-vérifier quand l'utilisateur revient sur l'onglet (Magic fix)
    const onFocus = () => verifyConnection();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const saveManualConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setErrorMsg(null);

    const url = manualUrl.trim();
    const key = manualKey.trim();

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

  const sqlSchema = `
-- 1. CRÉATION DES TABLES (SAFE MODE)
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  objective text,
  type text,
  status text,
  "createdAt" bigint
);

create table if not exists public.items (
  id uuid default gen_random_uuid() primary key,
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
  "sourceId" uuid references public.items(id),
  "targetId" uuid references public.items(id)
);

-- 2. SÉCURITÉ (RLS)
alter table public.projects enable row level security;
alter table public.items enable row level security;
alter table public.links enable row level security;

-- 3. POLITIQUES D'ACCÈS
drop policy if exists "Enable all for anon" on public.projects;
drop policy if exists "Enable all for anon" on public.items;
drop policy if exists "Enable all for anon" on public.links;

create policy "Enable all for anon" on public.projects for all using (true) with check (true);
create policy "Enable all for anon" on public.items for all using (true) with check (true);
create policy "Enable all for anon" on public.links for all using (true) with check (true);
  `.trim();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-slate-800 border-t-primary rounded-full animate-spin"></div>
        <p className="text-slate-500 font-mono text-[10px] tracking-[0.3em] uppercase">Vérification de la connexion...</p>
      </div>
    );
  }

  if (showConfig) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl animate-fade-in relative max-h-[90vh] overflow-y-auto custom-scrollbar">
          
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                 <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
               </div>
               <h1 className="text-xl font-bold text-white tracking-tight">Configuration Supabase</h1>
            </div>
            <span className="text-[9px] px-2 py-1 bg-white/5 text-slate-500 rounded-full font-mono uppercase tracking-widest">
              Source: {config.source}
            </span>
          </div>

          <div className="bg-slate-900/50 rounded-2xl p-4 border border-white/5 mb-6">
            <h2 className="text-[10px] font-bold text-slate-500 uppercase mb-3 tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              État de la connexion
            </h2>
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <p className="text-xs text-slate-400">URL: <span className="text-white font-mono">{maskStr(config.url)}</span></p>
                </div>
                {fullError ? (
                    <span className="text-xs text-red-400 font-bold px-2 py-1 bg-red-400/10 rounded">ERREUR DÉTECTÉE</span>
                ) : (
                    <span className="text-xs text-emerald-400 font-bold px-2 py-1 bg-emerald-400/10 rounded">VÉRIFICATION...</span>
                )}
            </div>
             {fullError && (
                <div className="mt-3 pt-3 border-t border-white/5">
                    <pre className="text-[10px] text-red-300/70 overflow-x-auto whitespace-pre-wrap font-mono">
                        {errorMsg || JSON.stringify(fullError?.message || fullError, null, 2)}
                    </pre>
                </div>
            )}
          </div>
          
          <div className="space-y-4 border-b border-white/5 pb-8 mb-6">
             <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl text-center">
                <p className="text-emerald-200 text-sm font-medium mb-3">
                   Le SQL est passé ? Vous devriez être prêt !
                </p>
                <div className="flex gap-3 justify-center">
                    <button 
                        type="button"
                        onClick={() => verifyConnection(false)}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-lg text-xs transition-colors"
                    >
                        RE-TESTER MAINTENANT
                    </button>
                    <button 
                        type="button"
                        onClick={() => verifyConnection(true)}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg text-xs transition-colors"
                    >
                        FORCER L'ENTRÉE (BYPASS)
                    </button>
                </div>
             </div>

            <div className="pt-4">
                <p className="text-slate-400 text-xs mb-4">
                Modifier les clés manuellement (si nécessaire) :
                </p>
                <div className="grid grid-cols-1 gap-4 mb-4">
                <input 
                    type="text" 
                    placeholder="Nouvelle URL Supabase"
                    className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                    value={manualUrl}
                    onChange={(e) => setManualUrl(e.target.value)}
                />
                <input 
                    type="password" 
                    placeholder="Nouvelle Clé Anon"
                    className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                    value={manualKey}
                    onChange={(e) => setManualKey(e.target.value)}
                />
                </div>
                <button 
                    onClick={saveManualConfig}
                    className="w-full py-3 bg-primary/20 text-primary border border-primary/50 rounded-xl font-bold text-sm hover:bg-primary hover:text-white transition-all"
                >
                    Enregistrer les nouvelles clés
                </button>
            </div>
          </div>

          <div className="mt-4">
             <button 
                onClick={() => setShowSql(!showSql)}
                className="w-full flex items-center justify-between text-left text-slate-400 hover:text-white text-xs font-bold uppercase tracking-widest py-2"
             >
                 <span>Voir le Script SQL (Initialisation)</span>
                 <span>{showSql ? '−' : '+'}</span>
             </button>
             
             {showSql && (
                 <div className="mt-4 bg-slate-900 rounded-xl p-4 border border-white/10">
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
