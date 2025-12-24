
import React, { useState, useEffect } from 'react';
import { IconSettings, IconAlertTriangle, IconTrash, IconSparkles, IconCheckCircle, IconTarget } from '../components/ui/Icons';
import { resetConfig } from '../services/supabaseClient';
import { useData } from '../context/DataContext';

const SettingsView: React.FC = () => {
    const { notify } = useData();
    const [hasAiKey, setHasAiKey] = useState<boolean>(false);

    useEffect(() => {
        const checkKey = async () => {
            try {
                // @ts-ignore - On suppose que la fonction est accessible selon les specs
                const selected = await window.aistudio.hasSelectedApiKey();
                setHasAiKey(selected);
            } catch (e) {
                // Fallback si la vérification échoue mais qu'on a une clé en env
                setHasAiKey(!!process.env.API_KEY);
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
        try {
            // @ts-ignore - Appel direct selon les specs : Assume accessible.
            await window.aistudio.openSelectKey();
            
            // Race condition : on assume le succès après l'ouverture
            setHasAiKey(true);
            notify("Accès au sélecteur ouvert.", "info");
        } catch (err) {
            console.error("Erreur sélecteur:", err);
            notify("Erreur lors de l'accès au sélecteur.", "error");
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
                    <p className="text-slate-500 text-sm">Configurez l'intelligence de votre système.</p>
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
                            {hasAiKey ? 'Gemini Prêt' : 'Configuration requise'}
                        </div>
                    </div>
                    
                    <div className="bg-slate-50 dark:bg-white/5 rounded-2xl p-6 mb-8 border border-slate-100 dark:border-white/5">
                        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                            Focus utilise <strong>Gemini 3 Flash</strong> pour décomposer vos tâches. 
                            Vous devez sélectionner une clé API liée à un projet GCP avec facturation activée (même si vous restez dans le palier gratuit).
                        </p>
                    </div>

                    <button 
                        onClick={handleConnectAI}
                        className="w-full flex items-center justify-center gap-3 bg-primary text-white font-bold py-4 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
                    >
                        <IconSparkles className="w-5 h-5" />
                        {hasAiKey ? 'Gérer ma clé Gemini' : 'Activer Gemini (via Google)'}
                    </button>
                    
                    <p className="mt-6 text-[10px] text-center text-slate-400">
                        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors underline">Documentation sur la facturation et le palier gratuit</a>
                    </p>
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
