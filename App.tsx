import React, { useState, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import AuthView from './components/AuthView.tsx';
import TodayView from './pages/TodayView.tsx';
import ProjectsView from './pages/ProjectsView.tsx';
import InboxView from './pages/InboxView.tsx';
import ProjectDetailView from './pages/ProjectDetailView.tsx';
import MindMapView from './pages/MindMapView.tsx';
import { getSupabase, getSupabaseConfig, saveManualConfig, clearConfig } from './services/supabaseClient.ts';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [needsConfig, setNeedsConfig] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const config = getSupabaseConfig();
        const supabase = getSupabase();
        
        if (!supabase) {
          if (mounted) {
            setNeedsConfig(true);
            setIsInitializing(false);
          }
          return;
        }

        const { data, error: sessionError } = await (supabase.auth as any).getSession();
        if (sessionError) throw sessionError;
        
        if (mounted) {
          setSession(data.session);
          setIsInitializing(false);
        }

        const { data: { subscription } } = (supabase.auth as any).onAuthStateChange((_event: any, newSession: any) => {
          if (mounted) setSession(newSession);
        });

        return () => subscription.unsubscribe();
      } catch (e: any) {
        if (mounted) {
          setErrorMsg(e.message || "Erreur Supabase");
          setNeedsConfig(true);
          setIsInitializing(false);
        }
      }
    };

    init();
    return () => { mounted = false; };
  }, []);

  if (isInitializing) return null;

  if (needsConfig) {
    const config = getSupabaseConfig();
    return (
      <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl">
          <h1 className="text-xl font-bold mb-6">Configuration Requise</h1>
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Supabase URL"
              className="w-full bg-black/50 border border-white/5 rounded-xl px-4 py-3 text-sm outline-none"
              value={manualUrl || config.url}
              onChange={(e) => setManualUrl(e.target.value)}
            />
            <input 
              type="password" 
              placeholder="Anon Key"
              className="w-full bg-black/50 border border-white/5 rounded-xl px-4 py-3 text-sm outline-none"
              value={manualKey || config.key}
              onChange={(e) => setManualKey(e.target.value)}
            />
            <button 
              onClick={() => {
                if (manualUrl && manualKey) {
                  saveManualConfig(manualUrl, manualKey);
                  window.location.reload();
                }
              }}
              className="w-full py-4 bg-white text-black font-bold rounded-2xl"
            >
              Démarrer le Système
            </button>
            <button onClick={clearConfig} className="w-full text-xs text-slate-500 uppercase tracking-widest">Réinitialiser</button>
          </div>
        </div>
      </div>
    );
  }

  if (!session) return <AuthView />;

  const handleNavigate = (view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  };

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  };

  return (
    <Layout currentView={(currentView === 'PROJECT_DETAIL' ? 'PROJECTS' : currentView) as any} onNavigate={handleNavigate}>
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