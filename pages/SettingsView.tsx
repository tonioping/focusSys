
import React, { useState, useEffect } from 'react';
import { IconSettings, IconAlertTriangle, IconSparkles, IconCheckCircle } from '../components/ui/Icons';

const SettingsView: React.FC = () => {
    const [hasKey, setHasKey] = useState<boolean>(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkKey = () => {
            const key = process.env.API_KEY;
            setHasKey(!!key && key !== "");
            setIsChecking(false);
        };
        checkKey();
        
        // On vérifie régulièrement si la clé est injectée (cas du sélecteur externe)
        const interval = setInterval(checkKey, 2000);
        return () => clearInterval(interval);
    }, []);

    const handleActivateIA = async () => {
        try {
            // @ts-ignore
            if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
                // @ts-ignore
                await window.aistudio.openSelectKey();
                // On force une petite attente pour laisser le temps à l'environnement d'injecter la clé
                setTimeout(() => {
                    const key = process.env.API_KEY;
                    setHasKey(!!key);
                }, 500);
            } else {
                alert("Le gestionnaire de clés sécurisé n'est pas disponible dans ce contexte. Veuillez définir VITE_API_KEY dans votre environnement.");
            }
        } catch (err) {
            console.error("Erreur lors de l'ouverture du sélecteur de clé:", err);
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-12 px-4">
            <header className="mb-12 flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-white/10">
                    <IconSettings className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">Paramètres</h2>
                    <p className="text-slate-500 text-sm">Configurez vos préférences et connexions.</p>
                </div>
            </header>

            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-8 rounded-3xl mb-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <IconSparkles className="w-6 h-6 text-primary" />
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Boost IA (Google Gemini)</h3>
                    </div>
                    {!isChecking && (
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                            hasKey ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
                        }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${hasKey ? 'bg-emerald-500 animate-pulse' : 'bg-orange-500'}`}></div>
                            {hasKey ? 'Actif' : 'Configuration Requise'}
                        </div>
                    )}
                </div>
                
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 leading-relaxed">
                    L'intelligence artificielle permet d'affiner vos tâches, de générer des plans d'action et d'effectuer des recherches contextuelles directement depuis l'interface.
                </p>

                {hasKey ? (
                    <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl flex items-start gap-4 animate-fade-in">
                        <IconCheckCircle className="w-6 h-6 text-emerald-500 shrink-0" />
                        <div>
                            <h4 className="text-sm font-bold text-slate-800 dark:text-emerald-400">Système opérationnel</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                Une clé API valide a été détectée. Vous pouvez utiliser toutes les fonctionnalités IA (Boutons Sparkles et Recherche Inbox).
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="bg-orange-500/5 border border-orange-500/10 p-6 rounded-2xl flex flex-col items-center text-center animate-slide-up">
                        <div className="w-12 h-12 bg-orange-500/10 rounded-full flex items-center justify-center mb-4">
                            <IconAlertTriangle className="w-6 h-6 text-orange-500" />
                        </div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-orange-400">Clé API manquante</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 mb-6 max-w-xs mx-auto leading-relaxed">
                            Pour activer les fonctionnalités intelligentes, vous devez sélectionner une clé API Gemini (gratuite ou payante).
                        </p>
                        <button 
                            onClick={handleActivateIA}
                            className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-xl text-xs uppercase tracking-widest transition-all shadow-lg shadow-primary/20 flex items-center gap-2 active:scale-95"
                        >
                            <IconSparkles className="w-4 h-4" />
                            Activer l'IA
                        </button>
                        <p className="mt-4 text-[10px] text-slate-400">
                            La clé est gérée de manière sécurisée par l'environnement Focus System.
                        </p>
                    </div>
                )}

                <div className="mt-10 pt-6 border-t border-slate-100 dark:border-white/5 flex items-start gap-3">
                    <IconAlertTriangle className="w-4 h-4 text-slate-400 mt-0.5" />
                    <p className="text-[10px] text-slate-400 leading-relaxed uppercase tracking-tight">
                        Note : L'utilisation de l'IA peut être soumise à des limites de quota selon le type de votre clé Google Gemini.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SettingsView;
