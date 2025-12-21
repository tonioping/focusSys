
import React, { useState } from 'react';
import { IconSparkles, IconLayout } from './ui/Icons';

const SetupView: React.FC = () => {
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseKey, setSupabaseKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');

  const handleSave = () => {
    if (!supabaseUrl || !supabaseKey) return;
    
    const config = {
        supabaseUrl,
        supabaseKey,
        geminiKey
    };
    
    localStorage.setItem('focus_config', JSON.stringify(config));
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-lg bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10 animate-fade-in">
        <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
                <IconLayout className="w-5 h-5 text-white" />
            </div>
            <div>
                <h1 className="text-xl font-bold text-white">Configuration Initiale</h1>
                <p className="text-slate-400 text-xs">Connexion aux services Cloud</p>
            </div>
        </div>

        <p className="text-slate-300 text-sm mb-6 leading-relaxed bg-slate-800/50 p-4 rounded-xl border border-white/5">
            Le fichier <code className="text-primary font-mono">.env</code> semble inaccessible ou vide. 
            Veuillez entrer vos clés manuellement ci-dessous. Elles seront sauvegardées dans votre navigateur.
        </p>

        <div className="space-y-5">
            <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1">Supabase URL</label>
                <input 
                    type="text" 
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-secondary transition-colors font-mono"
                    placeholder="https://xyz.supabase.co"
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                />
            </div>
            
            <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1">Supabase Anon Key</label>
                <input 
                    type="password" 
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-secondary transition-colors font-mono"
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6Ik..."
                    value={supabaseKey}
                    onChange={(e) => setSupabaseKey(e.target.value)}
                />
            </div>

            <div className="pt-4 border-t border-white/5">
                <label className="flex items-center gap-2 text-[10px] uppercase font-bold text-fuchsia-400 mb-1 ml-1">
                    <IconSparkles className="w-3 h-3" />
                    Gemini API Key (Optionnel mais recommandé)
                </label>
                <input 
                    type="password" 
                    className="w-full bg-slate-950/80 border border-fuchsia-500/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-fuchsia-500 transition-colors font-mono"
                    placeholder="AIzaSy..."
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                />
            </div>

            <button 
                onClick={handleSave}
                disabled={!supabaseUrl || !supabaseKey}
                className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
                Sauvegarder et Démarrer
            </button>
        </div>
      </div>
    </div>
  );
};

export default SetupView;
