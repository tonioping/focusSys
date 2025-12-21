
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

    setIsInitializing(true);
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
        
        // On détecte si c'est une erreur fatale de clé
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
      
      // Si on arrive ici, soit c'est OK, soit c'est une erreur mineure (ex: table manquante)
      // On reset le bypass au cas où c'était activé avant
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
      localStorage.removeItem('supabase_bypass'); // On veut retester vraiment
      // On force le rechargement pour réinstancier le client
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
-- Utilisation de IF NOT EXISTS pour ne pas planter si les tables sont déjà là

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
-- On active la sécurité row-level
alter table public.projects enable row level security;
alter table public.items enable row level security;
alter table public.links enable row level security;

-- 3. POLITIQUES D'ACCÈS (CLEAN & RECREATE)
-- On supprime les anciennes politiques pour éviter les erreurs de doublons
drop policy if exists "Enable all for anon" on public.projects;
drop policy if exists "Enable all for anon" on public.items;
drop policy if exists "Enable all for anon" on public.links;

-- On recrée les politiques pour autoriser l'accès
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

          {/* Diagnostic Panel */}
          <div className="bg-slate-900/50 rounded-2xl p-4 border border-white/5 mb-6">
            <h2 className="text-[10px] font-bold text-slate-500 uppercase mb-3 tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              Diagnostic des clés actuelles
            </h2>
            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">URL détectée :</span>
                <span className="text-blue-300">{config.url ? maskStr(config.url) : '---'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Clé détectée :</span>
                <span className="text-blue-300">{config.key ? maskStr(config.key) : '---'}</span>
              </div>
            </div>
            {fullError && (
                <div className="mt-4 pt-4 border-t border-white/5">
                    <p className="text-[10px] text-red-400 font-bold mb-1">DÉTAIL TECHNIQUE :</p>
                    <pre className="text-[10px] text-red-300/70 overflow-x-auto whitespace-pre-wrap font-mono">
                        {JSON.stringify(fullError, null, 2)}
                    </pre>
                </div>
            )}
          </div>
          
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-[11px] mb-6 leading-relaxed flex gap-3">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <div>
                <p className="font-bold mb-1 uppercase tracking-wider">Erreur de Connexion</p>
                {errorMsg}
              </div>
            </div>
          )}
          
          <form onSubmit={saveManualConfig} className="space-y-4 border-b border-white/5 pb-8 mb-6">
            <p className="text-slate-400 text-xs mb-4">
              Si les clés ci-dessus sont incorrectes, saisissez-les manuellement ici.
            </p>
            <div className="grid grid-cols-1 gap-4">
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
            
            <div className="flex gap-3 pt-2">
              <button 
                type="submit"
                disabled={isTesting}
                className="flex-1 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all shadow-lg"
              >
                {isTesting ? "Test en cours..." : "Enregistrer et Re-tester"}
              </button>
              
              <button 
                type="button"
                onClick={() => verifyConnection(true)}
                className="px-6 py-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl font-bold text-sm hover:bg-emerald-500/20 transition-all"
              >
                Forcer l'entrée
              </button>
            </div>
          </form>

          {/* Section Base de données */}
          <div className="mt-4">
             <button 
                onClick={() => setShowSql(!showSql)}
                className="w-full flex items-center justify-between text-left text-slate-400 hover:text-white text-xs font-bold uppercase tracking-widest py-2"
             >
                 <span>Initialiser la Base de Données (SQL)</span>
                 <span>{showSql ? '−' : '+'}</span>
             </button>
             
             {showSql && (
                 <div className="mt-4 bg-slate-900 rounded-xl p-4 border border-white/10">
                     <p className="text-slate-500 text-xs mb-3 leading-relaxed">
                         Le script ci-dessous est <strong>sécurisé</strong>. Il ne plantera pas si les tables existent déjà et il s'assurera que les permissions (Policies) sont correctes.
                     </p>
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

          <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center">
             <button onClick={() => window.location.reload()} className="text-[10px] text-primary hover:underline uppercase font-bold tracking-widest">
                Re-détecter Auto
             </button>
             <button onClick={handleReset} className="text-[10px] text-slate-600 hover:text-red-400 uppercase font-bold tracking-widest transition-colors">
               Réinitialiser tout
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
