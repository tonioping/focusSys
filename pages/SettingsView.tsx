
import React from 'react';
import { IconSettings, IconTrash } from '../components/ui/Icons';
import { resetConfig } from '../services/supabaseClient';

const SettingsView: React.FC = () => {
    const handleResetSystem = () => {
        if (window.confirm("Réinitialiser TOUTE la configuration ? Cette action est irréversible (déconnexion et retour au setup).")) {
            resetConfig();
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
                    <p className="text-slate-500 text-sm">Contrôle global du système FocusSys.</p>
                </div>
            </header>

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
