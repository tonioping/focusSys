
import React, { useState } from 'react';
import { getSupabase } from '../services/supabaseClient';
import { IconSparkles } from './ui/Icons';

const AuthView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMsg(null);

    const supabase = getSupabase();
    if (!supabase) {
        setError("Erreur de configuration Supabase.");
        setLoading(false);
        return;
    }

    try {
      if (isSignUp) {
        // Cast auth to any to bypass missing property error on SupabaseAuthClient type in this environment
        const { data, error } = await (supabase.auth as any).signUp({
          email,
          password,
        });
        if (error) throw error;

        if (data.session) {
            // Si la confirmation email est désactivée dans Supabase, on est connecté direct
            // Le composant App.tsx détectera le changement de session via onAuthStateChange
            setMsg("Connexion en cours...");
        } else {
            // Si la confirmation est activée (par défaut)
            setMsg("Inscription enregistrée ! Vérifiez vos emails.");
            setIsSignUp(false);
        }
      } else {
        // Cast auth to any to bypass missing property error on SupabaseAuthClient type in this environment
        const { error } = await (supabase.auth as any).signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10 animate-fade-in">
        <div className="text-center mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.3)] mb-4">
                <IconSparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Focus System</h1>
            <p className="text-slate-400 text-sm mt-2">Votre second cerveau pour accomplir plus.</p>
        </div>

        {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-200 text-xs rounded-lg">
                {error}
            </div>
        )}
        
        {msg && (
            <div className="mb-4 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs rounded-lg">
                <p className="font-bold mb-1">{msg}</p>
                {msg.includes("Vérifiez") && (
                    <p className="opacity-80 mt-2 border-t border-emerald-500/20 pt-2">
                        💡 <strong>Astuce Dev :</strong> Si vous ne recevez rien, allez dans votre Dashboard Supabase &gt; Authentication &gt; Providers &gt; Email et désactivez <em>"Confirm email"</em>.
                    </p>
                )}
            </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
            <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1">Email</label>
                <input 
                    type="email" 
                    required
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>
            <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1">Mot de passe</label>
                <input 
                    type="password" 
                    required
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-wait mt-2"
            >
                {loading ? 'Traitement...' : (isSignUp ? "Créer un compte" : "Se connecter")}
            </button>
        </form>

        <div className="mt-6 text-center">
            <p className="text-slate-500 text-xs">
                {isSignUp ? "Déjà un compte ?" : "Pas encore de compte ?"}
                <button 
                    onClick={() => { setIsSignUp(!isSignUp); setError(null); setMsg(null); }}
                    className="ml-2 text-primary hover:text-white underline font-medium transition-colors"
                >
                    {isSignUp ? "Se connecter" : "S'inscrire"}
                </button>
            </p>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
