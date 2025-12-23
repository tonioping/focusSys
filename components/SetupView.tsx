
import React, { useState } from 'react';
import { configureSupabase } from '../services/supabaseClient.ts';
import { IconSparkles, IconAlertTriangle } from './ui/Icons.tsx';

interface SetupViewProps {
    onConfigured?: () => void;
}

export default function SetupView({ onConfigured }: SetupViewProps) {
    const [url, setUrl] = useState('');
    const [key, setKey] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (!url.startsWith('http')) throw new Error("L'URL doit commencer par http ou https");
            
            const success = configureSupabase(url.trim(), key.trim());
            
            if (success) {
                if (onConfigured) {
                    onConfigured();
                } else {
                    window.location.reload();
                }
            } else {
                throw new Error("Échec de l'initialisation du client Supabase.");
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
             {/* Background Effects */}
             <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[100px]"></div>
            </div>

             <div className="max-w-md w-full bg-slate-900/50 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl relative z-10">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.3)] mb-4">
                        <IconSparkles className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">Connexion Supabase</h1>
                    <p className="text-slate-400 text-sm">Entrez vos identifiants pour connecter l'application à votre base de données.</p>
                </div>

                {error && (
                    <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-200 text-xs rounded-lg flex items-center gap-2">
                        <IconAlertTriangle className="w-4 h-4 text-red-500" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Project URL</label>
                        <input 
                            type="text" 
                            value={url}
                            onChange={e => setUrl(e.target.value)}
                            placeholder="https://your-project.supabase.co"
                            className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-primary focus:outline-none transition-colors placeholder-slate-600"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Anon Key (Public)</label>
                        <input 
                            type="password" 
                            value={key}
                            onChange={e => setKey(e.target.value)}
                            placeholder="eyJxh..."
                            className="w-full bg-slate-950/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-primary focus:outline-none transition-colors placeholder-slate-600"
                            required
                        />
                    </div>
                    <button type="submit" className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-slate-200 transition-all active:scale-95 mt-4 shadow-lg shadow-white/5">
                        Connecter
                    </button>
                </form>
                
                 <div className="mt-8 pt-6 border-t border-white/5 text-center">
                    <p className="text-[10px] text-slate-500 mb-2">
                        Ces informations sont stockées uniquement dans votre navigateur via LocalStorage.
                    </p>
                 </div>
             </div>
        </div>
    );
}
