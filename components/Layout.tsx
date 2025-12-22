
import React, { ReactNode } from 'react';
import { IconLayout, IconTarget, IconLightbulb, IconMap } from './ui/Icons';
import { getSupabase } from '../services/supabaseClient';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'MINDMAP';

interface LayoutProps {
  children: ReactNode;
  currentView: View;
  onNavigate: (view: View) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const handleLogout = async () => {
    const supabase = getSupabase();
    if (supabase) {
        // Use any casting to handle missing property error on SupabaseAuthClient
        await (supabase.auth as any).signOut();
        // Le changement d'état sera détecté dans App.tsx
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-transparent">
      
      {/* --- MOBILE TOP BAR (Logo) --- */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-center z-50">
         <div 
            onClick={() => onNavigate('TODAY')}
            className="flex items-center space-x-2 cursor-pointer active:scale-95 transition-transform"
         >
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg shadow-[0_0_15px_rgba(139,92,246,0.3)] flex items-center justify-center text-white font-bold text-xs">
              FS
            </div>
            <span className="font-bold text-lg tracking-tight text-white">FocusSys</span>
         </div>
         <button 
            onClick={handleLogout}
            className="absolute right-4 text-xs text-slate-500 hover:text-white"
         >
            Sortir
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
            <h1 className="hidden lg:block text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight group-hover:text-white transition-colors">FocusSys</h1>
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
             <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center lg:justify-start space-x-3 text-slate-500 hover:text-red-400 transition-colors px-2"
             >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                 <span className="hidden lg:inline text-xs font-bold uppercase tracking-wider">Déconnexion</span>
             </button>
            <p className="text-[10px] text-slate-600 text-center lg:text-left pl-2">v1.1 • User Auth</p>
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

// --- Desktop Nav Component ---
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
        {active && (
            <div className="absolute bottom-1 w-1 h-1 bg-primary rounded-full shadow-[0_0_5px_#8b5cf6]"></div>
        )}
    </button>
);

export default Layout;
