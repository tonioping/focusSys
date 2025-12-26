
import React, { useState } from 'react';
import { IconSettings, IconTrash, IconSparkles, IconCheckCircle } from '../components/ui/Icons';
import { resetConfig } from '../services/supabaseClient';
import { useData } from '../context/DataContext';
import PricingModal from '../components/PricingModal';

const SettingsView: React.FC = () => {
    const { isPremium, setPremium } = useData();
    const [showPricing, setShowPricing] = useState(false);

    const handleResetSystem = () => {
        if (window.confirm("Réinitialiser TOUTE la configuration ? Cette action est irréversible (déconnexion et retour au setup).")) {
            resetConfig();
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-20 px-4">
            {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
            
            <header className="mb-12 flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg border border-white/10">
                    <IconSettings className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">Configuration</h2>
                    <p className="text-slate-500 text-sm">Contrôle global du système FocusSys.</p>
                </div>
            </header>

            {/* ABONNEMENT */}
            <div className={`relative overflow-hidden border p-8 rounded-3xl mb-8 shadow-sm transition-all duration-500 ${isPremium ? 'bg-primary/10 border-primary/30' : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-white/5'}`}>
                {isPremium && <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl"></div>}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-black uppercase tracking-widest">Plan de Service</h3>
                            {isPremium && <span className="text-[8px] font-black bg-primary text-white px-2 py-0.5 rounded-full uppercase">Actif</span>}
                        </div>
                        <p className="text-xl font-black text-slate-800 dark:text-white">{isPremium ? 'Maker Pro Edition' : 'Focus Free'}</p>
                        <p className="text-xs text-slate-500 mt-1">{isPremium ? 'Vous profitez de toutes les fonctionnalités avancées.' : 'Le plan standard pour débuter.'}</p>
                    </div>
                    {isPremium ? (
                        <button onClick={() => setPremium(false)} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-colors">Annuler l'abonnement</button>
                    ) : (
                        <button 
                            onClick={() => setShowPricing(true)}
                            className="bg-primary text-white px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                        >
                            <IconSparkles className="w-4 h-4" /> Devenir Pro
                        </button>
                    )}
                </div>
            </div>

            {/* DATABASE STATUS */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-8 rounded-3xl mb-8 shadow-sm">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1 text-sm uppercase tracking-widest">Base de données</h3>
                        <p className="text-xs text-slate-500 italic">Synchronisation Cloud Supabase active.</p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                        Connecté
                    </div>
                </div>
            </div>

            {/* SYSTEM INFO */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-8 rounded-3xl mb-12 shadow-sm">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Informations Système</h3>
                <div className="space-y-3">
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Moteur de rendu</span>
                        <span className="text-slate-900 dark:text-white font-mono">React v19.0</span>
                    </div>
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Stockage</span>
                        <span className="text-slate-900 dark:text-white font-mono">Supabase Realtime</span>
                    </div>
                </div>
            </div>

            {/* DANGER ZONE */}
            <div className="bg-red-500/5 border border-red-500/10 p-8 rounded-3xl shadow-sm flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-red-500 mb-1">Zone de Danger</h3>
                    <p className="text-xs text-slate-500">Action irréversible sur les données et la session.</p>
                </div>
                <button 
                    onClick={handleResetSystem}
                    className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-red-500/20"
                >
                    <IconTrash className="w-4 h-4" />
                    Réinitialiser
                </button>
            </div>
        </div>
    );
};

export default SettingsView;
