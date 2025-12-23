
import React from 'react';
import { IconSettings, IconAlertTriangle, IconTrash } from '../components/ui/Icons';
import { resetConfig } from '../services/supabaseClient';

const SettingsView: React.FC = () => {
    const handleResetSystem = () => {
        if (window.confirm("Êtes-vous sûr de vouloir réinitialiser TOUTE la configuration ? Cela effacera vos accès Supabase et rechargera l'application.")) {
            resetConfig();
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

            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-8 rounded-3xl mb-8 shadow-sm">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4">Préférences Générales</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-4">
                    Le système Focus est actuellement configuré pour fonctionner de manière autonome avec votre instance Supabase.
                </p>
                <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1.5 rounded-lg w-fit border border-emerald-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    Connexion Cloud Active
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
