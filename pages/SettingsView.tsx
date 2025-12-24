
import React, { useState, useEffect } from 'react';
import { IconSettings, IconAlertTriangle, IconTrash, IconSparkles, IconCheckCircle } from '../components/ui/Icons';
import { resetConfig } from '../services/supabaseClient';
import { useData } from '../context/DataContext';

const SettingsView: React.FC = () => {
    const { notify } = useData();
    const [hasAiKey, setHasAiKey] = useState<boolean>(false);

    useEffect(() => {
        const checkKey = async () => {
            // @ts-ignore
            if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
                // @ts-ignore
                const selected = await window.aistudio.hasSelectedApiKey();
                setHasAiKey(selected || !!process.env.API_KEY);
            } else {
                setHasAiKey(!!process.env.API_KEY);
            }
        };
        checkKey();
    }, []);

    const handleResetSystem = () => {
        if (window.confirm("Êtes-vous sûr de vouloir réinitialiser TOUTE la configuration ? Cela effacera vos accès Supabase et rechargera l'application.")) {
            resetConfig();
        }
    };

    const handleConnectAI = async () => {
        try {
            // @ts-ignore
            if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
                // @ts-ignore
                await window.aistudio.openSelectKey();
                setHasAiKey(true);
                notify("IA Gemini activée avec succès.", "success");
            } else {
                notify("Le sélecteur de clé n'est pas disponible dans cet environnement.", "error");
            }
        } catch (err) {
            notify("Erreur lors de la sélection de la clé.", "error");
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-20 px-4">
            <header className="mb-12 flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-white/10">
                    <IconSettings className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">Paramètres</h2>
                    <p className="text-slate-500 text-sm">Configurez vos préférences système.</p>
                </div>
            </header>

            {/* AI CONFIGURATION SECTION */}
            <div className="relative group mb-8">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary rounded-3xl opacity-20 blur group-hover:opacity-40 transition duration-500"></div>
                <div className="relative bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/5 p-8 rounded-3xl shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <IconSparkles className="w-6 h-6 text-primary" />
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Intelligence Artificielle</h3>
                        </div>
                        <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border ${
                            hasAiKey 
                            ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' 
                            : 'text-orange-500 bg-orange-500/10 border-orange-500/20'
                        }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${hasAiKey ? 'bg-emerald-500 animate-pulse' : 'bg-orange-500'}`}></div>
                            {hasAiKey ? 'Gemini Actif' : 'Gemini Inactif'}
                        </div>
                    </div>
                    
                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
                        Activez Gemini pour décomposer vos tâches complexes, affiner vos idées et générer des plans de projet haute performance.
                        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="ml-1 text-primary hover:underline italic">En savoir plus sur la facturation.</a>
                    </p>

                    {!hasAiKey ? (
                        <button 
                            onClick={handleConnectAI}
                            className="w-full flex items-center justify-center gap-3 bg-primary text-white font-bold py-4 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
                        >
                            <IconSparkles className="w-5 h-5" />
                            Connecter ma clé Google AI
                        </button>
                    ) : (
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button 
                                onClick={handleConnectAI}
                                className="flex-1 flex items-center justify-center gap-2 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 font-bold py-3 rounded-xl hover:bg-slate-200 dark:hover:bg-white/10 transition-all text-xs uppercase tracking-widest"
                            >
                                Changer la clé
                            </button>
                            <div className="flex-[2] flex items-center gap-3 px-4 py-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                                <IconCheckCircle className="w-5 h-5 text-emerald-500" />
                                <span className="text-xs font-medium text-emerald-600/80 dark:text-emerald-400/80 tracking-tight">Le système est prêt pour le découpage intelligent.</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-8 rounded-3xl mb-8 shadow-sm">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4">Base de données</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-4">
                    Le système Focus est actuellement synchronisé avec votre instance Supabase.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1.5 rounded-lg w-fit border border-emerald-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    Cloud Sync Active
                </div>
            </div>

            {/* DANGER ZONE */}
            <div className="bg-red-500/5 border border-red-500/10 p-8 rounded-3xl shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <IconAlertTriangle className="w-6 h-6 text-red-500" />
                    <h3 className="text-xl font-bold text-red-600 dark:text-red-500">Zone de Danger</h3>
                </div>
                
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed">
                    Si vous souhaitez changer de base de données ou déconnecter votre session actuelle, vous pouvez réinitialiser la configuration locale.
                </p>

                <button 
                    onClick={handleResetSystem}
                    className="flex items-center gap-2 text-red-500 hover:text-red-600 font-bold text-xs uppercase tracking-widest border border-red-500/20 hover:border-red-500/50 bg-red-500/5 py-3 px-6 rounded-xl transition-all"
                >
                    <IconTrash className="w-4 h-4" />
                    Réinitialiser la session
                </button>
            </div>

            <p className="mt-12 text-center text-[10px] text-slate-400 uppercase tracking-[0.2em]">
                Focus System v1.0.0-MVP
            </p>
        </div>
    );
};

export default SettingsView;
