
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase } from './services/supabaseClient';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [configError, setConfigError] = useState<boolean>(false);
  
  // States pour la config manuelle
  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');

  const checkConfig = () => {
    try {
      getSupabase();
      setConfigError(false);
    } catch (e: any) {
      setConfigError(true);
    }
  };

  useEffect(() => {
    checkConfig();
  }, []);

  const saveManualConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualUrl && manualKey) {
      localStorage.setItem('supabase_url', manualUrl.trim());
      localStorage.setItem('supabase_key', manualKey.trim());
      checkConfig();
      window.location.reload(); // Recharger pour réinitialiser le client Supabase
    }
  };

  const handleNavigate = (view: 'TODAY' | 'PROJECTS' | 'INBOX' | 'MINDMAP') => {
    setCurrentView(view);
    setSelectedProjectId(null);
  };

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  };

  const handleProjectBack = () => {
      setSelectedProjectId(null);
      setCurrentView('PROJECTS');
  };

  if (configError) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-panel p-8 rounded-3xl border border-primary/20 shadow-2xl animate-fade-in">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2 text-center tracking-tight">Configuration Requise</h1>
          <p className="text-slate-400 text-sm mb-6 text-center leading-relaxed">
            Les clés Supabase ne sont pas détectées. Entrez-les manuellement pour continuer :
          </p>
          
          <form onSubmit={saveManualConfig} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 ml-1">Project URL</label>
              <input 
                type="text" 
                placeholder="https://xyz.supabase.co"
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-colors"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 ml-1">Anon Public Key</label>
              <input 
                type="password" 
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-colors"
                value={manualKey}
                onChange={(e) => setManualKey(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit"
              className="w-full py-3 bg-primary text-white rounded-xl font-bold text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
            >
              Enregistrer et Lancer
            </button>
          </form>

          <p className="mt-6 text-[10px] text-slate-500 text-center">
            Vos clés seront stockées localement dans votre navigateur.<br/>
            Trouvez-les dans <span className="text-slate-300 font-bold">Supabase &gt; Settings &gt; API</span>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Layout currentView={currentView === 'PROJECT_DETAIL' ? 'PROJECTS' : (currentView as any)} onNavigate={handleNavigate}>
      {currentView === 'TODAY' && <TodayView onSelectProject={handleSelectProject} />}
      {currentView === 'PROJECTS' && <ProjectsView onSelectProject={handleSelectProject} />}
      {currentView === 'PROJECT_DETAIL' && selectedProjectId && (
          <ProjectDetailView projectId={selectedProjectId} onBack={handleProjectBack} />
      )}
      {currentView === 'INBOX' && <InboxView />}
      {currentView === 'MINDMAP' && <MindMapView />}
    </Layout>
  );
};

export default App;
