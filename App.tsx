import React, { useState, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import AuthView from './components/AuthView.tsx';
import TodayView from './pages/TodayView.tsx';
import ProjectsView from './pages/ProjectsView.tsx';
import InboxView from './pages/InboxView.tsx';
import ProjectDetailView from './pages/ProjectDetailView.tsx';
import MindMapView from './pages/MindMapView.tsx';
import { auth, getFirebaseConfig, saveFirebaseConfig, clearFirebaseConfig } from './services/firebaseClient.ts';
import { onAuthStateChanged, User } from 'firebase/auth';
import { IconSparkles } from './components/ui/Icons.tsx';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [needsConfig, setNeedsConfig] = useState(!getFirebaseConfig());
  const [jsonConfig, setJsonConfig] = useState('');

  useEffect(() => {
    // Si pas de config ou si Auth est nul alors qu'on pense avoir une config
    if (needsConfig || !auth) {
      if (!needsConfig && !auth) {
          console.error("La configuration semble invalide (auth est null). Retour au setup.");
          setNeedsConfig(true);
      }
      setIsInitializing(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsInitializing(false);
    });

    return () => unsubscribe();
  }, [needsConfig]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest">Initialisation...</p>
      </div>
    );
  }

  if (needsConfig) {
    return (
      <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-6">
        <div className="max-w-xl w-full bg-slate-900 border border-white/10 rounded-[2.5rem] p-10 shadow-2xl animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl mx-auto flex items-center justify-center shadow-[0_0_30px_rgba(139,92,246,0.3)] mb-6">
                <IconSparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-3 tracking-tight">Focus System</h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Configuration requise. Collez votre objet <code className="text-primary">firebaseConfig</code> de la console Firebase.
            </p>
          </div>

          <div className="space-y-6">
            <textarea 
              className="w-full h-56 bg-black/50 border border-white/10 rounded-2xl px-5 py-4 text-xs font-mono outline-none focus:border-primary transition-all placeholder:text-slate-700"
              placeholder={`{\n  "apiKey": "...",\n  "authDomain": "...",\n  ...\n}`}
              value={jsonConfig}
              onChange={(e) => setJsonConfig(e.target.value)}
            />
            
            <button 
              onClick={() => {
                try {
                  let cleanJson = jsonConfig.trim();
                  if (cleanJson.includes('{')) {
                      cleanJson = cleanJson.substring(cleanJson.indexOf('{'), cleanJson.lastIndexOf('}') + 1);
                  }
                  const config = JSON.parse(cleanJson);
                  if (!config.apiKey) throw new Error("La clé API (apiKey) est manquante dans le JSON.");
                  
                  saveFirebaseConfig(config);
                  window.location.reload();
                } catch (e: any) {
                  alert("Erreur : " + e.message + "\nAssurez-vous de copier TOUT l'objet entre les accolades { }.");
                }
              }}
              className="w-full py-5 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:bg-slate-200 active:scale-[0.98] transition-all"
            >
              Démarrer le Système
            </button>
            
            <button 
                onClick={clearFirebaseConfig}
                className="w-full text-slate-600 text-[10px] uppercase tracking-widest hover:text-slate-400 transition-colors"
            >
                Vider le cache local
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return <AuthView />;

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