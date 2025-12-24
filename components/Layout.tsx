
import React, { ReactNode, useState, useEffect, useRef } from 'react';
import { IconLayout, IconTarget, IconLightbulb, IconMap, IconSettings, IconSun, IconMoon, IconListCheck, IconX } from './ui/Icons.tsx';
import { supabase } from '../services/supabaseClient.ts';
import { useData } from '../context/DataContext.tsx';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'MINDMAP' | 'PERSONAL_TASKS' | 'SETTINGS';

interface LayoutProps {
  children: ReactNode;
  currentView: View;
  onNavigate: (view: View) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { isConnected } = useData();
  const lastScrollY = useRef(0);
  const mainContentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
        setUserEmail(user?.email || null);
    });

    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = saved === 'dark' || (!saved && prefersDark);
    
    setIsDark(shouldBeDark);
    if (shouldBeDark) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  }, []);

  // Gestion du scroll pour rétracter les menus automatiquement
  useEffect(() => {
    const handleScroll = () => {
      if (!mainContentRef.current) return;
      const currentScrollY = mainContentRef.current.scrollTop;
      
      if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
        setIsNavVisible(false); // On descend -> on cache
      } else {
        setIsNavVisible(true);  // On monte -> on montre
      }
      lastScrollY.current = currentScrollY;
    };

    const scrollContainer = mainContentRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
    }
    return () => scrollContainer?.removeEventListener('scroll', handleScroll);
  }, [currentView]);

  const toggleTheme = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
    if (newMode) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  };

  const handleSignOut = async () => {
      await supabase.auth.signOut();
  };

  const navigateAndClose = (view: View) => {
    onNavigate(view);
    setIsMenuOpen(false); // Retrait automatique du menu mobile
  };

  // On ne montre pas les menus globaux en mode MindMap pour laisser place aux contrôles spécifiques
  const isMindMap = currentView === 'MINDMAP';

  return (
    <div className="h-screen flex flex-col md:flex-row bg-background text-slate-900 dark:text-white transition-colors duration-300 overflow-hidden">
      
      {/* --- MOBILE TOP BAR --- */}
      {!isMindMap && (
        <header className={`md:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-4 z-[100] transition-transform duration-500 ${isNavVisible ? 'translate-y-0' : '-translate-y-full'}`}>
           <div 
              onClick={() => navigateAndClose('TODAY')}
              className="flex items-center space-x-2 cursor-pointer"
           >
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-primary/20">
                FS
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">Focus</span>
           </div>
           <div className="flex items-center gap-2">
               <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-500 hover:text-primary transition-colors bg-slate-100 dark:bg-white/5 rounded-xl">
                  {isMenuOpen ? <IconX className="w-6 h-6" /> : <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>}
               </button>
           </div>
        </header>
      )}

      {/* --- MOBILE DRAWER --- */}
      <div className={`fixed inset-0 z-[150] md:hidden transition-all duration-500 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
          <div className={`absolute right-0 top-0 bottom-0 w-4/5 max-w-sm bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-500 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} p-6 flex flex-col`}>
              <div className="flex items-center justify-between mb-8">
                  <span className="text-xs font-black uppercase tracking-widest text-primary">Menu Navigation</span>
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 text-slate-400"><IconX className="w-6 h-6" /></button>
              </div>
              
              <nav className="flex-1 space-y-2">
                  <MobileDrawerButton active={currentView === 'TODAY'} onClick={() => navigateAndClose('TODAY')} icon={<IconTarget className="w-5 h-5" />} label="Focus Quotidien" />
                  <MobileDrawerButton active={currentView === 'PROJECTS'} onClick={() => navigateAndClose('PROJECTS')} icon={<IconLayout className="w-5 h-5" />} label="Mes Missions" />
                  <MobileDrawerButton active={currentView === 'INBOX'} onClick={() => navigateAndClose('INBOX')} icon={<IconLightbulb className="w-5 h-5" />} label="Boîte à Idées" />
                  <MobileDrawerButton active={currentView === 'MINDMAP'} onClick={() => navigateAndClose('MINDMAP')} icon={<IconMap className="w-5 h-5" />} label="Atelier Visuel" />
                  <MobileDrawerButton active={currentView === 'PERSONAL_TASKS'} onClick={() => navigateAndClose('PERSONAL_TASKS')} icon={<IconListCheck className="w-5 h-5" />} label="Checklist Perso" />
              </nav>

              <div className="mt-auto pt-6 border-t border-slate-100 dark:border-white/5 space-y-4">
                  <button onClick={toggleTheme} className="w-full flex items-center justify-between p-4 bg-slate-100 dark:bg-white/5 rounded-2xl">
                      <span className="text-sm font-bold">{isDark ? 'Mode Clair' : 'Mode Sombre'}</span>
                      {isDark ? <IconSun className="w-5 h-5" /> : <IconMoon className="w-5 h-5" />}
                  </button>
                  <button onClick={() => navigateAndClose('SETTINGS')} className="w-full flex items-center gap-3 p-4 text-slate-500">
                      <IconSettings className="w-5 h-5" />
                      <span className="text-sm font-bold">Paramètres</span>
                  </button>
                  <button onClick={handleSignOut} className="w-full p-4 bg-red-500/10 text-red-500 rounded-2xl font-black uppercase tracking-widest text-[10px]">Déconnexion</button>
              </div>
          </div>
      </div>

      {/* --- DESKTOP SIDEBAR --- */}
      <aside className={`hidden md:flex border-r border-slate-200 dark:border-white/5 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-4 flex-col items-center lg:items-stretch z-20 sticky top-0 h-full transition-all duration-500 ${isSidebarCollapsed ? 'w-20' : 'w-20 lg:w-64'} ${isMindMap ? 'hidden' : ''}`}>
        <div 
            onClick={() => onNavigate('TODAY')}
            className={`mb-10 px-2 flex items-center mt-2 cursor-pointer group ${isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start space-x-3'}`}
        >
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg shadow-lg shadow-primary/20 flex items-center justify-center text-white font-bold text-xs group-hover:scale-110 transition-transform">
              FS
            </div>
            {!isSidebarCollapsed && <h1 className="hidden lg:block text-xl font-bold tracking-tight">FocusSys</h1>}
        </div>

        <nav className="flex-1 space-y-2 w-full">
          <NavButton active={currentView === 'TODAY'} onClick={() => onNavigate('TODAY')} icon={<IconTarget className="w-5 h-5" />} label="Focus" collapsed={isSidebarCollapsed} />
          <NavButton active={currentView === 'PROJECTS'} onClick={() => onNavigate('PROJECTS')} icon={<IconLayout className="w-5 h-5" />} label="Projets" collapsed={isSidebarCollapsed} />
          <NavButton active={currentView === 'INBOX'} onClick={() => onNavigate('INBOX')} icon={<IconLightbulb className="w-5 h-5" />} label="Idées" collapsed={isSidebarCollapsed} />
          <NavButton active={currentView === 'MINDMAP'} onClick={() => onNavigate('MINDMAP')} icon={<IconMap className="w-5 h-5" />} label="Mind Map" collapsed={isSidebarCollapsed} />
          <NavButton active={currentView === 'PERSONAL_TASKS'} onClick={() => onNavigate('PERSONAL_TASKS')} icon={<IconListCheck className="w-5 h-5" />} label="Tâches" collapsed={isSidebarCollapsed} />
        </nav>
        
        <div className={`mt-auto pt-6 border-t border-slate-200 dark:border-white/5 space-y-2 ${isSidebarCollapsed ? 'items-center' : ''}`}>
            <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-primary transition-colors">
                <svg className={`w-5 h-5 transition-transform duration-500 ${isSidebarCollapsed ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
            </button>
            {!isSidebarCollapsed && (
                <div className="hidden lg:block">
                     <NavButton active={currentView === 'SETTINGS'} onClick={() => onNavigate('SETTINGS')} icon={<IconSettings className="w-5 h-5" />} label="Paramètres" collapsed={false} />
                     <button onClick={handleSignOut} className="w-full flex items-center space-x-3 p-3 rounded-xl text-slate-500 hover:text-red-500 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                        <span className="text-sm font-medium">Quitter</span>
                     </button>
                </div>
            )}
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main ref={mainContentRef} className={`flex-1 overflow-y-auto relative ${currentView === 'MINDMAP' ? 'p-0' : 'p-4 md:p-8 lg:p-12 pt-20 pb-24 md:pt-8 md:pb-8'}`}>
        <div className={currentView === 'MINDMAP' ? "h-full w-full" : "max-w-5xl mx-auto z-10 relative"}>
            {children}
        </div>
      </main>

      {/* --- MOBILE BOTTOM NAV --- */}
      {!isMindMap && (
        <nav className={`md:hidden fixed bottom-6 left-6 right-6 bg-slate-900/90 backdrop-blur-xl border border-white/10 px-2 py-2 flex justify-around items-center z-[100] rounded-2xl shadow-2xl transition-all duration-500 ${isNavVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}>
            <MobileNavButton active={currentView === 'TODAY'} onClick={() => navigateAndClose('TODAY')} icon={<IconTarget className="w-6 h-6" />} label="Focus" />
            <MobileNavButton active={currentView === 'PROJECTS'} onClick={() => navigateAndClose('PROJECTS')} icon={<IconLayout className="w-6 h-6" />} label="Missions" />
            <div className="w-[1px] h-6 bg-white/10" />
            <MobileNavButton active={currentView === 'MINDMAP'} onClick={() => navigateAndClose('MINDMAP')} icon={<IconMap className="w-6 h-6" />} label="Map" />
            <MobileNavButton active={currentView === 'SETTINGS'} onClick={() => navigateAndClose('SETTINGS')} icon={<IconSettings className="w-6 h-6" />} label="Plus" />
        </nav>
      )}

    </div>
  );
};

interface NavButtonProps {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
    collapsed?: boolean;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label, collapsed }) => (
  <button
    onClick={onClick}
    className={`group w-full flex items-center p-3 rounded-xl transition-all duration-300 relative overflow-hidden ${
      active
        ? 'text-primary dark:text-white shadow-[0_0_20px_rgba(139,92,246,0.15)] bg-primary/5'
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
    } ${collapsed ? 'justify-center' : 'lg:space-x-3'}`}
  >
    {active && <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent border-l-2 border-primary" />}
    <span className={`relative z-10 transition-transform duration-300 ${active ? 'scale-110' : ''}`}>{icon}</span>
    {!collapsed && <span className="hidden lg:block relative z-10 font-medium text-sm">{label}</span>}
  </button>
);

const MobileDrawerButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
    <button onClick={onClick} className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${active ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'}`}>
        {icon}
        <span className="font-bold text-sm tracking-tight">{label}</span>
    </button>
);

const MobileNavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 ${active ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}`}>
        <div className={`transition-all duration-300 ${active ? 'transform -translate-y-1' : ''}`}>{icon}</div>
        <span className={`text-[8px] font-black uppercase tracking-widest mt-1 transition-opacity ${active ? 'opacity-100' : 'opacity-40'}`}>{label}</span>
    </button>
);

export default Layout;
