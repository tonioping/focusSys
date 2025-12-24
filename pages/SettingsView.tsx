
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
        console.log("🔍 Diagnostic IA lancé...");
        
        try {
            // @ts-ignore
            const studio = window.aistudio;
            
            // On vérifie process.env de manière sécurisée
            let envKeyExists = false;
            try {
                // @ts-ignore
                envKeyExists = !!(window.process?.env?.API_KEY || process?.env?.API_KEY);
            } catch (e) {
                envKeyExists = false;
            }

            console.log("Env Key Detectée:", envKeyExists);

            // Si le bridge aistudio est présent
            if (studio && typeof studio.hasSelectedApiKey === 'function') {
                setIsAiStudio(true);
                const selected = await studio.hasSelectedApiKey();
                console.log("Studio Key Selected:", selected);
                setHasAiKey(selected || envKeyExists);
            } else {
                setIsAiStudio(false);
                setHasAiKey(envKeyExists);
            }
        } catch (e) {
            console.warn("Erreur de diagnostic IA:", e);
        } finally {
            setTimeout(() => setIsChecking(false), 800);
        }
    }, []);

    useEffect(() => {
        checkAiStatus();
    }, [checkAiStatus]);

    const handleResetSystem = () => {
        if (window.confirm("Réinitialiser TOUTE la configuration ? Cette action est irréversible.")) {
            resetConfig();
        }
    };

    const handleOpenSelectKey = async () => {
        // @ts-ignore
        const studio = window.aistudio;
        
        if (studio && typeof studio.openSelectKey === 'function') {
            try {
                await studio.openSelectKey();
                // Directive : On assume le succès immédiatement après l'appel
                setHasAiKey(true);
                notify("Configuration de la clé lancée", "info");
            } catch (err) {
                notify("Action annulée", "info");
            }
        } else {
            // Si pas de bridge, on explique comment faire sur Vercel
            notify("Bridge non détecté. Vérifiez API_KEY sur Vercel.", "warning");
            checkAiStatus(); // Re-vérifie quand même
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
                    <p className="text-slate-500 text-sm">Contrôle du moteur Focus et de l'IA.</p>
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
                        <div className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${
                            hasAiKey 
                            ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' 
                            : 'text-orange-500 bg-orange-500/10 border-orange-500/20'
                        }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${hasAiKey ? 'bg-emerald-500 animate-pulse' : 'bg-orange-500'}`}></div>
                            {hasAiKey ? 'Moteur Gemini Actif' : 'IA Non Détectée'}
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
                                <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal space-y-2">
                                    <p>1. Assurez-vous d'avoir ajouté <strong className="text-primary">API_KEY</strong> dans vos variables d'environnement Vercel.</p>
                                    <p>2. Vous <strong>DEVEZ</strong> cliquer sur <strong className="underline">Redeploy</strong> dans votre dashboard Vercel après avoir ajouté la variable.</p>
                                    <p>3. Si vous voyez ce message, la variable n'est pas encore propagée au navigateur.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button 
                            onClick={handleOpenSelectKey}
                            className="flex-1 flex items-center justify-center gap-3 bg-primary text-white font-bold py-4 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
                        >
                            <IconSparkles className="w-5 h-5" />
                            {hasAiKey ? 'Changer la Clé' : 'Sélectionner une Clé'}
                        </button>
                        
                        <button 
                            onClick={checkAiStatus}
                            disabled={isChecking}
                            className={`p-4 bg-slate-100 dark:bg-white/5 rounded-2xl hover:bg-slate-200 dark:hover:bg-white/10 transition-all ${isChecking ? 'animate-spin' : ''}`}
                            title="Lancer un diagnostic"
                        >
                            <IconTarget className={`w-5 h-5 ${isChecking ? 'text-primary' : 'text-slate-500'}`} />
                        </button>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5 text-center">
                        <a 
                            href="https://ai.google.dev/gemini-api/docs/billing" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[9px] text-slate-400 hover:text-primary transition-colors underline uppercase tracking-[0.2em] font-black"
                        >
                            Directives de facturation Gemini API
                        </a>
                    </div>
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
