
import React, { useState, useEffect } from 'react';
import { IconSettings, IconTrash, IconSparkles, IconCheckCircle, IconX, IconAlertTriangle, IconSun, IconMoon, IconTarget } from '../components/ui/Icons';
import { supabase } from '../services/supabaseClient';
import { useData } from '../context/DataContext';
import PricingModal from '../components/PricingModal';
import { ThemeType } from '../types';

const SettingsView: React.FC = () => {
    const { plan, notify } = useData();
    const [showPricing, setShowPricing] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [theme, setTheme] = useState<ThemeType>(() => (localStorage.getItem('theme') as ThemeType) || 'light');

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
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">Paramètres</h2>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{userEmail}</p>
                </div>
            </header>

            {/* ABONNEMENT SECTION */}
            <div className={`relative overflow-hidden border p-10 rounded-[3rem] mb-8 shadow-2xl transition-all duration-1000 ${isPremium ? 'bg-slate-900 border-amber-500/40 shadow-amber-500/10' : 'bg-surface border-slate-200 dark:border-white/5'}`}>
                {isPremium && (
                    <div className="absolute top-0 right-0 p-6 pointer-events-none">
                        <div className="bg-amber-500 text-white text-[8px] font-black uppercase tracking-[0.3em] px-3 py-1.5 rounded-full shadow-lg border border-white/20">Active Pro Member</div>
                    </div>
                )}
                
                <div className="flex flex-col gap-8 relative z-10">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isPremium ? 'text-amber-500' : 'text-slate-400'}`}>Votre Plan</span>
                        </div>
                        <h3 className="text-4xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">
                            Maker <span className={isPremium ? 'text-amber-500 italic font-light' : 'text-slate-400 italic font-light'}>{isPremium ? 'Pro' : 'Free'}</span>
                        </h3>
                        <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                            {isPremium 
                                ? 'Félicitations. Vous utilisez la version la plus puissante de FocusSys.' 
                                : 'Accédez aux Mind Maps HD, à l\'IA et gérez vos projets sans aucune limite.'}
                        </p>
                    </div>

                    {!isPremium && (
                        <button 
                            onClick={() => setShowPricing(true)}
                            className="bg-primary text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 self-start"
                        >
                            <IconSparkles className="w-4 h-4" /> Passer à Maker Pro
                        </button>
                    )}
                </div>
                
                {isPremium && (
                    <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-2 md:grid-cols-3 gap-6 animate-slide-up">
                        <PremiumFeature label="IA Illimitée" />
                        <PremiumFeature label="Mind Maps HD" />
                        <PremiumFeature label="Projets ∞" />
                    </div>
                )}
            </div>

            {/* THEME SELECTOR */}
            <div className="bg-surface border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] mb-8">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                    <IconTarget className="w-4 h-4" /> Préférences Visuelles
                </h3>
                
                <div className="grid grid-cols-3 gap-4">
                    <ThemeButton 
                        active={theme === 'light'} 
                        onClick={() => changeTheme('light')} 
                        label="Clair" 
                        icon={<IconSun className="w-5 h-5" />}
                        className="bg-white border-slate-200 text-slate-600"
                    />
                    <ThemeButton 
                        active={theme === 'dark'} 
                        onClick={() => changeTheme('dark')} 
                        label="Sombre" 
                        icon={<IconMoon className="w-5 h-5" />}
                        className="bg-slate-900 border-white/10 text-white"
                    />
                    <ThemeButton 
                        active={theme === 'forest'} 
                        onClick={() => changeTheme('forest')} 
                        label="Forest" 
                        icon={<div className="w-5 h-5 rounded-full bg-emerald-500" />}
                        className="bg-[#0C1814] border-emerald-500/20 text-emerald-100"
                    />
                </div>
            </div>

            {/* ACCOUNT INFO */}
            <div className="bg-surface border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] flex items-center justify-between">
                <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Session</h3>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{userEmail}</p>
                </div>
                <button onClick={() => supabase.auth.signOut()} className="px-5 py-2.5 rounded-xl bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all">
                    Déconnexion
                </button>
            </div>
        </div>
    );
};

const ThemeButton = ({ active, onClick, label, icon, className }: any) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all ${className} ${active ? 'ring-2 ring-primary scale-105 shadow-xl' : 'opacity-60 hover:opacity-100'}`}
    >
        {icon}
        <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </button>
);

const PremiumFeature = ({ label }: { label: string }) => (
    <div className="flex items-center gap-2">
        <IconCheckCircle className="w-4 h-4 text-amber-500" />
        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{label}</span>
    </div>
);

export default SettingsView;
