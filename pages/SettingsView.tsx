
import React, { useState, useEffect } from 'react';
import { IconSettings, IconTrash, IconSparkles, IconCheckCircle, IconX, IconAlertTriangle, IconSun, IconMoon, IconTarget, IconGithub, IconVercel } from '../components/ui/Icons.tsx';
import { supabase } from '../services/supabaseClient.ts';
import { useData } from '../context/DataContext.tsx';
import PricingModal from '../components/PricingModal.tsx';
import { ThemeType } from '../types.ts';

const SettingsView: React.FC<{ onNavigateLegal: () => void }> = ({ onNavigateLegal }) => {
    const { plan, notify } = useData();
    const [showPricing, setShowPricing] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [isPortalLoading, setIsPortalLoading] = useState(false);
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

    const handleOpenPortal = async () => {
        setIsPortalLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`${process.env.SUPABASE_URL}/functions/v1/stripe-portal`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`,
                    'apikey': process.env.SUPABASE_ANON_KEY || ''
                }
            });
            const result = await response.json();
            if (result.url) {
                window.location.href = result.url;
            } else {
                throw new Error(result.error || "Portail indisponible");
            }
        } catch (e: any) {
            notify(e.message || "Impossible d'ouvrir le portail de gestion.", "error");
        } finally {
            setIsPortalLoading(false);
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
                                ? 'Moteur de performance débloqué par clahshop33. Vous avez un accès complet à l\'IA et aux Mind Maps HD.' 
                                : 'Passez au niveau supérieur. Accédez aux Mind Maps HD, à l\'IA et gérez vos projets sans limites.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-4">
                        {!isPremium ? (
                            <button 
                                onClick={() => setShowPricing(true)}
                                className="bg-primary text-white px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                            >
                                <IconSparkles className="w-5 h-5" /> Devenir Maker Pro
                            </button>
                        ) : (
                            <button 
                                onClick={handleOpenPortal}
                                disabled={isPortalLoading}
                                className="bg-slate-800 text-white px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-2xl hover:bg-slate-700 transition-all flex items-center gap-3 disabled:opacity-50"
                            >
                                {isPortalLoading ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <IconSettings className="w-5 h-5" />}
                                Gérer mon abonnement
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* THEME SELECTOR */}
            <div className="bg-surface border border-slate-200 dark:border-white/5 p-10 rounded-[3rem] mb-10 shadow-sm">
                <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-8 flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary"></div> Personnalisation Visuelle
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <ThemeButton active={theme === 'light'} onClick={() => changeTheme('light')} label="Clair" icon={<IconSun className="w-6 h-6" />} className="bg-slate-50 border-slate-200 text-slate-600" />
                    <ThemeButton active={theme === 'dark'} onClick={() => changeTheme('dark')} label="Sombre" icon={<IconMoon className="w-6 h-6" />} className="bg-slate-900 border-white/5 text-white" />
                    <ThemeButton active={theme === 'forest'} onClick={() => changeTheme('forest')} label="Botanical" icon={<div className="w-6 h-6 rounded-full bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.8)]" />} className="bg-[#020C0A] border-emerald-500/20 text-emerald-100" />
                </div>
            </div>

            {/* LEGAL LINKS & COMPANY INFO */}
            <div className="bg-surface border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] mb-10 shadow-sm">
                <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-6 flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div> Informations de l'Éditeur
                </h3>
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/5">
                        <span className="text-xs text-slate-500 font-bold uppercase">Éditeur du service</span>
                        <span className="text-xs font-black text-slate-900 dark:text-white">clahshop33</span>
                    </div>
                    <button onClick={onNavigateLegal} className="text-left text-sm font-bold text-slate-500 hover:text-primary transition-colors flex items-center justify-between group">
                        Politique de confidentialité & CGU
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                    </button>
                </div>
            </div>

            <div className="bg-surface border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] flex items-center justify-between shadow-sm">
                <div>
                    <h3 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Identité Connectée</h3>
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
    <button onClick={onClick} className={`flex flex-col items-center gap-4 p-6 rounded-[2rem] border transition-all duration-300 ${className} ${active ? 'ring-2 ring-primary scale-105 shadow-2xl z-10' : 'opacity-40 hover:opacity-100'}`}>
        <div className={`p-3 rounded-2xl ${active ? 'bg-primary/10' : 'bg-transparent'}`}>{icon}</div>
        <span className="text-[10px] font-black uppercase tracking-[0.2em]">{label}</span>
    </button>
);

export default SettingsView;
