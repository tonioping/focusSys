
import React, { useState, useEffect } from 'react';
import { IconSettings, IconAlertTriangle, IconTrash, IconSparkles, IconCheckCircle, IconTarget } from '../components/ui/Icons';
import { resetConfig } from '../services/supabaseClient';
import { useData } from '../context/DataContext';

const SettingsView: React.FC = () => {
    const { notify } = useData();
    const [hasAiKey, setHasAiKey] = useState<boolean>(false);
    const [isAiSupported, setIsAiSupported] = useState<boolean>(true);

    useEffect(() => {
        const checkKey = async () => {
            // @ts-ignore
            const aiStudio = window.aistudio;
            
            if (aiStudio && typeof aiStudio.hasSelectedApiKey === 'function') {
                try {
                    const selected = await aiStudio.hasSelectedApiKey();
                    setHasAiKey(selected || !!process.env.API_KEY);
                } catch (e) {
                    setHasAiKey(!!process.env.API_KEY);
                }
            } else {
                // Si l'objet n'existe pas, on vérifie simplement la variable d'env
                setHasAiKey(!!process.env.API_KEY);
                // On garde une trace que le sélecteur natif n'est pas là
                if (!aiStudio) setIsAiSupported(false);
            }
        };
        checkKey();
    }, []);

    const handleResetSystem = () => {
        if (window.confirm("Réinitialiser TOUTE la configuration ?")) {
            resetConfig();
        }
    };

    const handleConnectAI = async () => {
        // @ts-ignore
        const aiStudio = window.aistudio;

        if (!aiStudio || typeof aiStudio.openSelectKey !== 'function') {
            notify("Le sélecteur de clé n'est pas supporté dans cet environnement. Vérifiez vos variables d'environnement.", "error");
            return;
        }

        try {
            await aiStudio.openSelectKey();
            setHasAiKey(true);
            notify("Sélecteur de clé ouvert.", "info");
        } catch (err) {
            console.error("Erreur sélecteur:", err);
            notify("Impossible d'ouvrir le sélecteur.", "error");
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
                    <p className="text-slate-500 text-sm">Gestion du système Focus.</p>
                </div>
            </header>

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
                            {hasAiKey ? 'Gemini Actif' : 'Non configuré'}
                        </div>
                    </div>
                    
                    <div className="bg-slate-50 dark:bg-white/5 rounded-2xl p-6 mb-8 border border-slate-100 dark:border-white/5">
                        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-4">
                            L'IA permet de découper vos tâches et d'affiner vos idées automatiquement.
                        </p>
                        {!isAiSupported && !hasAiKey && (
                            <div className="flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                                <IconAlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                <p className="text-[11px] text-amber-600 dark:text-amber-400 leading-tight">
                                    Attention : L'environnement actuel ne supporte pas la sélection manuelle de clé. 
                                    Veuillez vous assurer qu'une <strong>API_KEY</strong> est présente dans vos secrets/env.
                                </p>
                            </div>
                        )}
                    </div>

                    <button 
                        onClick={handleConnectAI}
                        disabled={!isAiSupported && !hasAiKey}
                        className={`w-full flex items-center justify-center gap-3 font-bold py-4 rounded-2xl transition-all shadow-lg ${
                            !isAiSupported && !hasAiKey
                            ? 'bg-slate-200 dark:bg-white/5 text-slate-400 cursor-not-allowed shadow-none'
                            : 'bg-primary text-white hover:scale-[1.02] active:scale-95 shadow-primary/20'
                        }`}
                    >
                        <IconSparkles className="w-5 h-5" />
                        {hasAiKey ? 'Gérer ma connexion Gemini' : 'Activer Gemini'}
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-8 rounded-3xl mb-8 shadow-sm">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4">Base de données</h3>
                <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1.5 rounded-lg w-fit border border-emerald-500/20">
                    Cloud Sync Active
                </div>
            </div>

            <div className="bg-red-500/5 border border-red-500/10 p-8 rounded-3xl shadow-sm">
                <button 
                    onClick={handleResetSystem}
                    className="flex items-center gap-2 text-red-500 hover:text-red-600 font-bold text-xs uppercase tracking-widest"
                >
                    <IconTrash className="w-4 h-4" />
                    Réinitialiser Focus
                </button>
            </div>
        </div>
    );
};

export default SettingsView;
