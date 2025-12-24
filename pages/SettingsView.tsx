
import React, { useState, useEffect, useCallback } from 'react';
import { IconSettings, IconAlertTriangle, IconTrash, IconSparkles, IconTarget } from '../components/ui/Icons';
import { resetConfig } from '../services/supabaseClient';
import { useData } from '../context/DataContext';

const SettingsView: React.FC = () => {
    const { notify } = useData();
    const [hasAiKey, setHasAiKey] = useState<boolean>(false);
    const [isAiStudio, setIsAiStudio] = useState<boolean>(false);
    const [isChecking, setIsChecking] = useState<boolean>(false);

    const checkAiStatus = useCallback(async () => {
        setIsChecking(true);
        console.log("🔍 Vérification du statut de l'IA...");
        
        try {
            // @ts-ignore
            const studio = window.aistudio;
            
            // On vérifie de manière exhaustive
            let foundKey = "";
            
            // Fix: Access process.env.API_KEY directly instead of window.process to avoid TypeScript errors
            try {
                // @ts-ignore
                if (process.env?.API_KEY) foundKey = process.env.API_KEY;
            } catch(e) {}

            console.log(foundKey ? "✅ Clé API trouvée dans l'environnement." : "❌ Aucune clé API trouvée dans l'environnement.");

            if (studio && typeof studio.hasSelectedApiKey === 'function') {
                setIsAiStudio(true);
                const selected = await studio.hasSelectedApiKey();
                setHasAiKey(!!(selected || foundKey));
            } else {
                setIsAiStudio(false);
                setHasAiKey(!!foundKey);
            }
        } catch (e) {
            console.warn("Échec de la vérification du statut IA:", e);
        } finally {
            setTimeout(() => setIsChecking(false), 800);
        }
    }, []);

    useEffect(() => {
        checkAiStatus();
    }, [checkAiStatus]);

    const handleResetSystem = () => {
        if (window.confirm("Réinitialiser TOUTE la configuration ?")) {
            resetConfig();
        }
    };

    const handleConnectAI = async () => {
        // @ts-ignore
        const studio = window.aistudio;

        if (!studio || typeof studio.openSelectKey !== 'function') {
            notify("Sélecteur non disponible. Utilisez les variables d'environnement Vercel.", "info");
            return;
        }

        try {
            await studio.openSelectKey();
            await checkAiStatus();
            notify("Vérification en cours...", "info");
        } catch (err) {
            notify("Action annulée.", "info");
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-20 px-4">
            <header className="mb-12 flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg border border-white/10">
                    <IconSettings className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">Configuration</h2>
                    <p className="text-slate-500 text-sm">Contrôle du moteur Focus.</p>
                </div>
            </header>

            {/* AI CONFIGURATION CARD */}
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
                            {hasAiKey ? 'Gemini Actif' : 'IA Désactivée'}
                        </div>
                    </div>
                    
                    <div className="bg-slate-50 dark:bg-white/5 rounded-2xl p-6 mb-8 border border-slate-100 dark:border-white/5">
                        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-4">
                            L'IA Gemini permet le découpage intelligent des tâches et l'affinement automatique des idées.
                        </p>
                        
                        {!hasAiKey && (
                            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-3">
                                <div className="flex items-center gap-2 text-amber-500 font-bold text-[10px] uppercase tracking-wider">
                                    <IconAlertTriangle className="w-3 h-3" />
                                    Diagnostic Vercel
                                </div>
                                <ul className="text-[11px] text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-4">
                                    <li>Vérifiez que le nom est exactement <strong className="text-primary font-mono">API_KEY</strong>.</li>
                                    <li>Assurez-vous d'avoir cliqué sur <strong>Redeploy</strong> après avoir ajouté la variable.</li>
                                    <li>Si vous utilisez une version gratuite, Gemini 1.5 Flash est recommandé.</li>
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3">
                        {isAiStudio ? (
                            <button 
                                onClick={handleConnectAI}
                                className="flex-1 flex items-center justify-center gap-3 bg-primary text-white font-bold py-4 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
                            >
                                <IconSparkles className="w-5 h-5" />
                                {hasAiKey ? 'Changer de Clé' : 'Sélectionner une Clé'}
                            </button>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center p-4 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl bg-slate-50/50 dark:bg-black/20">
                                 <p className="text-[10px] text-slate-400 uppercase font-bold tracking-[0.2em]">Mode Production (Vercel)</p>
                                 <p className="text-[9px] text-slate-500 mt-1 italic">La détection est automatique au déploiement.</p>
                            </div>
                        )}
                        
                        <button 
                            onClick={checkAiStatus}
                            disabled={isChecking}
                            className={`p-4 bg-slate-100 dark:bg-white/5 rounded-2xl hover:bg-slate-200 dark:hover:bg-white/10 transition-all ${isChecking ? 'animate-spin' : ''}`}
                            title="Re-vérifier maintenant"
                        >
                            <IconTarget className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>
                </div>
            </div>

            {/* DATABASE STATUS */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-8 rounded-3xl mb-8 shadow-sm">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">Base de données</h3>
                        <p className="text-xs text-slate-500">Supabase Cloud Sync est actif.</p>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                        Connecté
                    </div>
                </div>
            </div>

            {/* DANGER ZONE */}
            <div className="bg-red-500/5 border border-red-500/10 p-8 rounded-3xl shadow-sm flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-red-500 mb-1">Zone de Danger</h3>
                    <p className="text-xs text-slate-500">Action irréversible sur les données locales.</p>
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
