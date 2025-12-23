import React, { ReactNode, useState, useEffect } from 'react';
import { IconLayout, IconTarget, IconLightbulb, IconMap } from './ui/Icons.tsx';
import { supabase, resetConfig } from '../services/supabaseClient.ts';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'MINDMAP';

interface LayoutProps {
  children: ReactNode;
  currentView: View;
  onNavigate: (view: View) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
        setUserEmail(user?.email || null);
    });
  }, []);

  const handleSignOut = async () => {
      await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-transparent">
      
      {/* --- MOBILE TOP BAR --- */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-4 z-50">
         <div 
            onClick={() => onNavigate('TODAY')}
            className="flex items-center space-x-2 cursor-pointer"
         >
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center text-white font-bold text-xs">
              FS
            </div>
            <span className="font-bold text-lg tracking-tight text-white">FocusSys</span>
         </div>
         <button onClick={handleSignOut} className="text-slate-500 p-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
         </button>
      </header>

      {/* --- DESKTOP SIDEBAR --- */}
      <aside className="hidden md:flex w-20 lg:w-64 border-r border-white/5 bg-slate-900/50 backdrop-blur-xl p-4 flex-col items-center lg:items-stretch z-20 sticky top-0 h-screen">
        <div 
            onClick={() => onNavigate('TODAY')}
            className="mb-10 px-2 flex items-center justify-center lg:justify-start space-x-3 mt-2 cursor-pointer group"
        >
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg shadow-[0_0_15px_rgba(139,92,246,0.5)] flex items-center justify-center text-white font-bold text-xs group-hover:scale-110 transition-transform duration-300">
              FS
            </div>
            <h1 className="hidden lg:block text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">FocusSys</h1>
        </div>

        <nav className="flex-1 space-y-2 w-full">
          <NavButton 
            active={currentView === 'TODAY'} 
            onClick={() => onNavigate('TODAY')}
            icon={<IconTarget className="w-5 h-5" />}
            label="Focus"
          />
          <NavButton 
            active={currentView === 'PROJECTS'} 
            onClick={() => onNavigate('PROJECTS')}
            icon={<IconLayout className="w-5 h-5" />}
            label="Projets"
          />
          <NavButton 
            active={currentView === 'INBOX'} 
            onClick={() => onNavigate('INBOX')}
            icon={<IconLightbulb className="w-5 h-5" />}
            label="Idées"
          />
          <NavButton 
            active={currentView === 'MINDMAP'} 
            onClick={() => onNavigate('MINDMAP')}
            icon={<IconMap className="w-5 h-5" />}
            label="Mind Map"
          />
        </nav>
        
        <div className="hidden lg:block mt-auto pt-6 border-t border-white/5 space-y-4">
            {userEmail && (
                <div className="px-2 mb-2">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Session active</p>
                    <p className="text-xs text-slate-300 truncate font-mono">{userEmail}</p>
                </div>
            )}
            <button 
                onClick={handleSignOut}
                className="w-full flex items-center space-x-3 p-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                <span className="text-sm font-medium">Déconnexion</span>
            </button>
             <button 
                onClick={resetConfig}
                className="w-full text-[9px] text-slate-700 hover:text-red-400 transition-colors uppercase tracking-tighter text-left pl-3"
             >
                 Réinitialiser Instance Cloud
             </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className={`flex-1 overflow-y-auto relative ${currentView === 'MINDMAP' ? 'p-0 overflow-x-auto overflow-y-auto' : 'p-4 md:p-8 lg:p-12 pt-20 pb-24 md:pt-8 md:pb-8 overflow-x-hidden'}`}>
        {currentView !== 'MINDMAP' && (
             <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none -z-10" />
        )}
        
        <div className={currentView === 'MINDMAP' ? "h-full w-full" : "max-w-5xl mx-auto z-10 relative"}>
            {children}
        </div>
      </main>

      {/* --- MOBILE BOTTOM NAV --- */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-lg border-t border-white/10 px-4 py-2 flex justify-between items-center z-50 pb-safe">
          <MobileNavButton 
            active={currentView === 'TODAY'}
            onClick={() => onNavigate('TODAY')}
            icon={<IconTarget className="w-6 h-6" />}
            label="Focus"
          />
          <MobileNavButton 
            active={currentView === 'PROJECTS'}
            onClick={() => onNavigate('PROJECTS')}
            icon={<IconLayout className="w-6 h-6" />}
            label="Projets"
          />
          <MobileNavButton 
            active={currentView === 'INBOX'}
            onClick={() => onNavigate('INBOX')}
            icon={<IconLightbulb className="w-6 h-6" />}
            label="Idées"
          />
          <MobileNavButton 
            active={currentView === 'MINDMAP'}
            onClick={() => onNavigate('MINDMAP')}
            icon={<IconMap className="w-6 h-6" />}
            label="Map"
          />
      </nav>

    </div>
  );
};

interface NavButtonProps {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
    <button
    onClick={onClick}
    className={`group w-full flex items-center lg:space-x-3 p-3 rounded-xl transition-all duration-300 relative overflow-hidden ${
      active
        ? 'text-white shadow-[0_0_20px_rgba(139,92,246,0.15)]'
        : 'text-slate-400 hover:text-white hover:bg-white/5'
    }`}
  >
    {active && (
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent border-l-2 border-primary opacity-100" />
    )}
    
    <span className={`relative z-10 transition-transform duration-300 ${active ? 'text-primary scale-110' : 'group-hover:text-slate-200'}`}>
        {icon}
    </span>
    <span className="hidden lg:block relative z-10 font-medium text-sm">{label}</span>
  </button>
);

const MobileNavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 ${active ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}
    >
        <div className={`transition-all duration-300 ${active ? 'transform -translate-y-1 drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]' : ''}`}>
            {icon}
        </div>
        <span className={`text-[10px] font-medium mt-1 transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}>
            {label}
        </span>
    </button>
);

export default Layout;