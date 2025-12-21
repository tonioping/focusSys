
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
  const [configError, setConfigError] = useState<string | null>(null);

  useEffect(() => {
    try {
      getSupabase();
    } catch (e: any) {
      setConfigError(e.message);
    }
  }, []);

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
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full glass-panel p-8 rounded-3xl border border-primary/20 shadow-2xl animate-fade-in">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4 tracking-tight">Configuration Requise</h1>
          <p className="text-slate-400 text-sm mb-6 leading-relaxed">
            Pour activer la synchronisation Cloud, vous devez configurer les variables d'environnement dans Vercel :
          </p>
          <div className="space-y-3 mb-8 text-left bg-slate-900/50 p-4 rounded-xl border border-white/5 font-mono text-[10px]">
            <div className="flex justify-between items-center text-slate-500">
              <span>SUPABASE_URL</span>
              <span className="text-red-400">Manquant</span>
            </div>
            <div className="flex justify-between items-center text-slate-500">
              <span>SUPABASE_ANON_KEY</span>
              <span className="text-red-400">Manquant</span>
            </div>
          </div>
          <a 
            href="https://supabase.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="block w-full py-3 bg-primary text-white rounded-xl font-bold text-sm hover:scale-105 transition-transform shadow-lg shadow-primary/20"
          >
            Aller sur Supabase
          </a>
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
