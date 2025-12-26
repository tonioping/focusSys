
import React, { ReactNode, useState, useEffect, useRef } from 'react';
import { IconLayout, IconTarget, IconLightbulb, IconMap, IconSettings, IconSun, IconMoon, IconListCheck, IconX, IconSparkles } from './ui/Icons.tsx';
import { supabase } from '../services/supabaseClient.ts';
import { useData } from '../context/DataContext.tsx';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'MINDMAP' | 'PERSONAL_TASKS' | 'SETTINGS' | 'ANALYTICS';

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
  const { isConnected, isImmersive, plan } = useData();
  const lastScrollY = useRef(0);
  const mainContentRef = useRef<HTMLElement>(null);

  const isPro = plan === 'PRO';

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

  useEffect(() => {
    const handleScroll = () => {
      if (!mainContentRef.current) return;
      const currentScrollY = mainContentRef.current.scrollTop;
      if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
        setIsNavVisible(false);
      } else {
        setIsNavVisible(true);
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
    setIsMenuOpen(false);
  };

  return (
    <div className={`h-screen flex flex-col md:flex-row bg-background text-slate-900 dark:text-white transition-colors duration-300 overflow-hidden ${isPro ? 'border-t-2 border-amber-500/30' : ''}`}>
      {!isImmersive && (
        <header className={`md:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-4 z-[100] transition-transform duration-500 ${isNavVisible ? 'translate-y-0' : '-translate-y-full'}`}>
           <div onClick={() => navigateAndClose('TODAY')} className="flex items-center space-x-2 cursor-pointer">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-lg ${isPro ? 'bg-gradient-to-br from-amber-400 to-orange-600 shadow-orange-500/20' : 'bg-gradient-to-br from-primary to-secondary shadow-primary/20'}`}>FS</div>
              <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">Focus</span>
              {isPro && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-[7px] font-black text-white uppercase ml-1 animate-pulse tracking-widest border border-white/20 shadow-sm">Maker PRO</span>
              )}
           </div>
           <div className="flex items-center gap-2">
               <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-500 hover:text-primary transition-colors bg-slate-100 dark:bg-white/5 rounded-xl">
                  {isMenuOpen ? <IconX className="w-6 h-6" /> : <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>}
               </button>
           </div>
        </header>
      )}

      {/* Drawer Mobile */}
      <div className={`fixed inset-0 z-[150] md:hidden transition-all duration-500 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)} />
          <div className={`absolute right-0 top-0 bottom-0 w-4/5 max-sm:w-full bg-white dark:bg-slate-900 shadow-2xl transition-transform duration-500 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'} p-6 flex flex-col`}>
              <div className="flex items-center justify-between mb-8">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${isPro ? 'text-amber-500' : 'text-primary'}`}>
                      {isPro ? '⭐ Maker Pro Edition' : 'Menu Navigation'}
                  </span>
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 text-slate-400"><IconX className="w-6 h-6" /></button>
              </div>
              <nav className="flex-1 space-y-2">
                  <MobileDrawerButton active={currentView === 'TODAY'} onClick={() => navigateAndClose('TODAY')} icon={<IconTarget className="w-5 h-5" />} label="Focus" />
                  <MobileDrawerButton active={currentView === 'PROJECTS'} onClick={() => navigateAndClose('PROJECTS')} icon={<IconLayout className="w-5 h-5" />} label="Projets" />
                  <MobileDrawerButton active={currentView === 'INBOX'} onClick={() => navigateAndClose('INBOX')} icon={<IconLightbulb className="w-5 h-5" />} label="Idées" />
                  <MobileDrawerButton active={currentView === 'MINDMAP'} onClick={() => navigateAndClose('MINDMAP')} icon={<IconMap className="w-5 h-5" />} label="Mind Map" isPro={!isPro} />
                  <MobileDrawerButton active={currentView === 'PERSONAL_TASKS'} onClick={() => navigateAndClose('PERSONAL_TASKS')} icon={<IconListCheck className="w-5 h-5" />} label="Tâches Perso" />
                  <MobileDrawerButton active={currentView === 'ANALYTICS'} onClick={() => navigateAndClose('ANALYTICS')} icon={<IconSparkles className="w-5 h-5" />} label="Analyse" isPro={!isPro} />
                  <MobileDrawerButton active={currentView === 'SETTINGS'} onClick={() => navigateAndClose('SETTINGS')} icon={<IconSettings className="w-5 h-5" />} label="Paramètres" />
              </nav>
              {/* Footer Drawer */}
              <div className="mt-auto pt-6 border-t border-slate-100 dark:border-white/5 space-y-4 text-center">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">{userEmail}</p>
                  <button onClick={handleSignOut} className="w-full p-4 bg-red-500/10 text-red-500 rounded-2xl font-black uppercase tracking-widest text-[10px]">Déconnexion</button>
              </div>
          </div>
      </div>

      {/* Sidebar Desktop */}
      <aside className={`hidden md:flex border-r border-slate-200 dark:border-white/5 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-4 flex-col items-center lg:items-stretch z-20 sticky top-0 h-full transition-all duration-500 ${isSidebarCollapsed ? 'w-20' : 'w-20 lg:w-64'} ${isImmersive ? 'hidden' : ''}`}>
        <div onClick={() => onNavigate('TODAY')} className={`mb-10 px-2 flex items-center mt-2 cursor-pointer group ${isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start space-x-3'}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs group-hover:scale-110 transition-transform shadow-lg ${isPro ? 'bg-gradient-to-br from-amber-400 to-orange-600 shadow-amber-500/20 ring-2 ring-amber-500/20' : 'bg-gradient-to-br from-primary to-secondary shadow-primary/20'}`}>
                FS
            </div>
            {!isSidebarCollapsed && (
                <div className="hidden lg:block animate-fade-in">
                    <h1 className="text-xl font-bold tracking-tight">FocusSys</h1>
                    <div className={`text-[9px] font-black uppercase tracking-[0.2em] -mt-1 ${isPro ? 'text-amber-500' : 'text-primary'}`}>
                        {isPro ? '✨ MAKER PRO EDITION' : 'Standard Edition'}
                    </div>
                </div>
            )}
        </div>

        <nav className="flex-1 space-y-2 w-full">
          <NavButton active={currentView === 'TODAY'} onClick={() => onNavigate('TODAY')} icon={<IconTarget className="w-5 h-5" />} label="Focus" collapsed={isSidebarCollapsed} />
          <NavButton active={currentView === 'PROJECTS'} onClick={() => onNavigate('PROJECTS')} icon={<IconLayout className="w-5 h-5" />} label="Projets" collapsed={isSidebarCollapsed} />
          <NavButton active={currentView === 'INBOX'} onClick={() => onNavigate('INBOX')} icon={<IconLightbulb className="w-5 h-5" />} label="Idées" collapsed={isSidebarCollapsed} />
          <NavButton active={currentView === 'MINDMAP'} onClick={() => onNavigate('MINDMAP')} icon={<IconMap className="w-5 h-5" />} label="Mind Map" collapsed={isSidebarCollapsed} isPro={!isPro} />
          <NavButton active={currentView === 'PERSONAL_TASKS'} onClick={() => onNavigate('PERSONAL_TASKS')} icon={<IconListCheck className="w-5 h-5" />} label="Tâches Perso" collapsed={isSidebarCollapsed} />
          <NavButton active={currentView === 'ANALYTICS'} onClick={() => onNavigate('ANALYTICS')} icon={<IconSparkles className="w-5 h-5" />} label="Analyse" collapsed={isSidebarCollapsed} isPro={!isPro} />
        </nav>

        <div className={`mt-auto pt-6 border-t border-slate-200 dark:border-white/5 space-y-2 w-full ${isSidebarCollapsed ? 'items-center' : ''}`}>
            {isPro && !isSidebarCollapsed && (
                <div className="px-4 py-3 mb-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/20 hidden lg:block overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-2 h-full bg-amber-500/20 group-hover:translate-x-full transition-transform duration-1000"></div>
                    <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1 flex items-center gap-1">
                        <IconSparkles className="w-3 h-3" /> Premium
                    </p>
                    <p className="text-[8px] text-slate-500 leading-tight">Accès illimité aux fonctions IA & Map.</p>
                </div>
            )}
            
            <NavButton active={currentView === 'SETTINGS'} onClick={() => onNavigate('SETTINGS')} icon={<IconSettings className="w-5 h-5" />} label="Paramètres" collapsed={isSidebarCollapsed} />

            <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-primary transition-colors">
                <svg className={`w-5 h-5 transition-transform duration-500 ${isSidebarCollapsed ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg>
            </button>
            
            {!isSidebarCollapsed && (
                <div className="hidden lg:block">
                     <button onClick={handleSignOut} className="w-full flex items-center space-x-3 p-3 rounded-xl text-slate-500 hover:text-red-500 transition-colors text-[10px] font-black uppercase tracking-widest">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                        <span>Quitter</span>
                     </button>
                </div>
            )}
        </div>
      </aside>

      {/* Main Content */}
      <main ref={mainContentRef} className={`flex-1 overflow-y-auto relative ${isImmersive ? 'p-0' : 'p-4 md:p-8 lg:p-12 pt-20 pb-24 md:pt-8 md:pb-8'}`}>
        <div className={isImmersive ? "h-full w-full" : "max-w-5xl mx-auto z-10 relative"}>
            {children}
        </div>
      </main>

      {/* Nav Mobile Bottom */}
      {!isImmersive && (
        <nav className={`md:hidden fixed bottom-6 left-6 right-6 bg-slate-900/90 backdrop-blur-xl border border-white/10 px-2 py-2 flex justify-around items-center z-[100] rounded-2xl shadow-2xl transition-all duration-500 ${isNavVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}`}>
            <MobileNavButton active={currentView === 'TODAY'} onClick={() => navigateAndClose('TODAY')} icon={<IconTarget className="w-6 h-6" />} label="Focus" />
            <MobileNavButton active={currentView === 'PROJECTS'} onClick={() => navigateAndClose('PROJECTS')} icon={<IconLayout className="w-6 h-6" />} label="Projets" />
            <div className={`w-[1px] h-6 ${isPro ? 'bg-amber-500/30' : 'bg-white/10'}`} />
            <MobileNavButton active={currentView === 'MINDMAP'} onClick={() => navigateAndClose('MINDMAP')} icon={<IconMap className="w-6 h-6" />} label="Map" isPro={!isPro} />
            <MobileNavButton active={currentView === 'SETTINGS'} onClick={() => navigateAndClose('SETTINGS')} icon={<IconSettings className="w-6 h-6" />} label="Param" />
        </nav>
      )}
    </div>
  );
};

// Sub-components
const NavButton: React.FC<any> = ({ active, onClick, icon, label, collapsed, isPro }) => {
  const { plan } = useData();
  const actualPro = plan === 'PRO';
  
  return (
    <button onClick={onClick} className={`group w-full flex items-center p-3 rounded-xl transition-all duration-300 relative overflow-hidden ${active ? (actualPro ? 'text-amber-500 bg-amber-500/5' : 'text-primary bg-primary/5 shadow-[0_0_20px_rgba(139,92,246,0.15)]') : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'} ${collapsed ? 'justify-center' : 'lg:space-x-3'}`}>
        {active && <div className={`absolute inset-0 bg-gradient-to-r from-transparent to-transparent border-l-2 ${actualPro ? 'border-amber-500' : 'border-primary'}`} />}
        <span className={`relative z-10 transition-transform duration-300 ${active ? 'scale-110' : ''}`}>{icon}</span>
        {!collapsed && <span className="hidden lg:block relative z-10 font-medium text-sm">{label}</span>}
        {isPro && !collapsed && <div className="ml-auto w-1.5 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full"></div>}
    </button>
  );
};

const MobileDrawerButton: React.FC<any> = ({ active, onClick, icon, label, isPro }) => (
    <button onClick={onClick} className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${active ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'}`}>
        {icon}
        <span className="font-bold text-sm tracking-tight">{label}</span>
        {isPro && <IconSparkles className="w-4 h-4 text-slate-300 ml-auto" />}
    </button>
);

const MobileNavButton: React.FC<any> = ({ active, onClick, icon, label, isPro }) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 ${active ? 'text-primary' : 'text-slate-500 hover:text-slate-300'} relative`}>
        <div className={`transition-all duration-300 ${active ? 'transform -translate-y-1' : ''}`}>{icon}</div>
        <span className={`text-[8px] font-black uppercase tracking-widest mt-1 transition-opacity ${active ? 'opacity-100' : 'opacity-40'}`}>{label}</span>
        {isPro && <div className="absolute top-1 right-1 w-1 h-1 bg-slate-500 rounded-full" />}
    </button>
);

export default Layout;
