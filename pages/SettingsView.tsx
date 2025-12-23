
import React from 'react';
import { IconSettings, IconAlertTriangle, IconSparkles } from '../components/ui/Icons';

const SettingsView: React.FC = () => {
    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-12">
            <header className="mb-12 flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-white/10">
                    <IconSettings className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-white mb-1">Paramètres</h2>
                    <p className="text-slate-500 text-sm">Configurez vos préférences et connexions.</p>
                </div>
            </header>

            <div className="glass-panel border border-white/5 bg-slate-900/40 p-8 rounded-2xl mb-8">
                <div className="flex items-center gap-3 mb-6">
                    <IconSparkles className="w-5 h-5 text-fuchsia-400" />
                    <h3 className="text-xl font-bold text-white">Boost IA (Google Gemini)</h3>
                </div>
                
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                    L'intelligence artificielle est activée par défaut via la configuration système sécurisée.
                </p>

                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-start gap-3">
                    <div className="p-1 bg-emerald-500 rounded-full mt-0.5"></div>
                    <div>
                        <h4 className="text-sm font-bold text-emerald-400">Système opérationnel</h4>
                        <p className="text-xs text-slate-400 mt-1">
                            L'application utilise la clé API sécurisée définie dans l'environnement (process.env.API_KEY).
                            Aucune action n'est requise de votre part.
                        </p>
                    </div>
                </div>

                <div className="mt-6 pt-6 border-t border-white/5 flex items-start gap-3">
                    <IconAlertTriangle className="w-4 h-4 text-slate-600 mt-0.5" />
                    <p className="text-[10px] text-slate-600 leading-relaxed">
                        Pour des raisons de sécurité, la gestion manuelle des clés API a été désactivée dans cette version "Solid".
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SettingsView;
