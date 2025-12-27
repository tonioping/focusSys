
import React, { useState, useEffect } from 'react';
import { IconSettings, IconTrash, IconSparkles, IconCheckCircle, IconX, IconAlertTriangle, IconSun, IconMoon, IconTarget, IconGithub, IconVercel } from '../components/ui/Icons';
import { supabase } from '../services/supabaseClient';
import { useData } from '../context/DataContext';
import PricingModal from '../components/PricingModal';
import { ThemeType } from '../types';

const SettingsView: React.FC = () => {
    const { plan, notify } = useData();
    const [showPricing, setShowPricing] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [theme, setTheme] = useState<ThemeType>(() => (localStorage.getItem('theme') as ThemeType) || 'dark');

    const isPremium = plan === 'PRO';

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUserEmail(user?.email || null);
        });
    }, []);

    const changeTheme = (newTheme: ThemeType) => {
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.classList.remove('dark', 'forest');
        if (newTheme !== 'light') {
            document.documentElement.classList.add(newTheme);
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-20 px-4">
            {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
            
            <header className="mb-12 flex items-center gap-6">
                <div className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center shadow-2xl border transition-all duration-700 ${isPremium ? 'bg-gradient-to-br from-amber-400 to-orange-600 border-white/20' : 'bg-surface border-slate-200 dark:border-white/10'}`}>
                    {isPremium ? <IconSparkles className="w-10 h-10 text-white animate-pulse" /> : <IconSettings className="w-10 h-10 text-slate-400" />}
                </div>
                <div>
                    <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">Paramètres</h2>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">{userEmail}</p>
                </div>
            </header>

            {/* ABONNEMENT SECTION */}
            <div className={`relative overflow-hidden border p-12 rounded-[3.5rem] mb-10 shadow-3xl transition-all duration-1000 ${isPremium ? 'bg-slate-900 border-amber-500/40 shadow-amber-500/10' : 'bg-surface border-slate-200 dark:border-white/5'}`}>
                {isPremium && (
                    <div className="absolute top-0 right-0 p-8 pointer-events-none">
                        <div className="bg-amber-500 text-white text-[8px] font-black uppercase tracking-[0.3em] px-4 py-2 rounded-full shadow-lg border border-white/20">Active Pro Member</div>
                    </div>
                )}
                
                <div className="flex flex-col gap-8 relative z-10">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isPremium ? 'text-amber-500' : 'text-slate-400'}`}>Votre Plan Actuel</span>
                        </div>
                        <h3 className="text-5xl font-black text-slate-800 dark:text-white mb-4 tracking-tighter">
                            Maker <span className={isPremium ? 'text-amber-500 italic font-light' : 'text-slate-400 italic font-light'}>{isPremium ? 'Pro' : 'Free'}</span>
                        </h3>
                        <p className="text-sm text-slate-500 max-w-sm leading-relaxed font-medium">
                            {isPremium 
                                ? 'Moteur de performance débloqué. Vous avez un accès complet à l\'IA et aux Mind Maps HD.' 
                                : 'Passez au niveau supérieur. Accédez aux Mind Maps HD, à l\'IA et gérez vos projets sans limites.'}
                        </p>
                    </div>

                    {!isPremium && (
                        <button 
                            onClick={() => setShowPricing(true)}
                            className="bg-primary text-white px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 self-start"
                        >
                            <IconSparkles className="w-5 h-5" /> Devenir Maker Pro
                        </button>
                    )}
                </div>
            </div>

            {/* THEME SELECTOR */}
            <div className="bg-surface border border-slate-200 dark:border-white/5 p-10 rounded-[3rem] mb-10 shadow-sm">
                <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-8 flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary"></div> Personnalisation Visuelle
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <ThemeButton 
                        active={theme === 'light'} 
                        onClick={() => changeTheme('light')} 
                        label="Clair" 
                        icon={<IconSun className="w-6 h-6" />}
                        className="bg-slate-50 border-slate-200 text-slate-600"
                    />
                    <ThemeButton 
                        active={theme === 'dark'} 
                        onClick={() => changeTheme('dark')} 
                        label="Sombre" 
                        icon={<IconMoon className="w-6 h-6" />}
                        className="bg-slate-900 border-white/5 text-white"
                    />
                    <ThemeButton 
                        active={theme === 'forest'} 
                        onClick={() => changeTheme('forest')} 
                        label="Botanical" 
                        icon={<div className="w-6 h-6 rounded-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.8)]" />}
                        className="bg-[#020C0A] border-emerald-500/20 text-emerald-100"
                    />
                </div>
            </div>

            {/* INFRASTRUCTURE SECTION */}
            <div className="bg-surface border border-slate-200 dark:border-white/5 p-10 rounded-[3rem] mb-10 shadow-sm">
                <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-8 flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> Infrastructure DevOps
                </h3>
                
                <div className="flex items-center justify-around">
                    <div className="flex flex-col items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
                        <IconGithub className="w-8 h-8 text-emerald-500" />
                        <span className="text-[9px] font-black uppercase tracking-widest">GitHub Core</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
                        <IconVercel className="w-8 h-8 text-emerald-500" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Vercel Edge</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
                        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-lg">SB</div>
                        <span className="text-[9px] font-black uppercase tracking-widest">Supabase DB</span>
                    </div>
                </div>
            </div>

            {/* SESSION INFO */}
            <div className="bg-surface border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] flex items-center justify-between shadow-sm">
                <div>
                    <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Identité</h3>
                    <p className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">{userEmail}</p>
                </div>
                <button onClick={() => supabase.auth.signOut()} className="px-6 py-3 rounded-2xl bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-sm">
                    Déconnexion
                </button>
            </div>
        </div>
    );
};

const ThemeButton = ({ active, onClick, label, icon, className }: any) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center gap-4 p-6 rounded-[2rem] border transition-all duration-300 ${className} ${active ? 'ring-2 ring-primary scale-105 shadow-2xl z-10' : 'opacity-40 hover:opacity-100'}`}
    >
        <div className={`p-3 rounded-2xl ${active ? 'bg-primary/10' : 'bg-transparent'}`}>{icon}</div>
        <span className="text-[10px] font-black uppercase tracking-[0.2em]">{label}</span>
    </button>
);

export default SettingsView;
