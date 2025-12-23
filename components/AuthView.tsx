
import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient.ts';
import { IconSparkles, IconAlertTriangle, IconCheckCircle } from './ui/Icons.tsx';

const AuthView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
          }
        });
        if (signUpError) throw signUpError;
        setMessage("Compte créé ! Veuillez vérifier vos emails pour confirmer votre inscription.");
        setIsSignUp(false); // Switch back to login for UX
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      // Traduction basique des erreurs courantes Supabase
      let msg = err.message;
      if (msg.includes("Invalid login credentials")) msg = "Email ou mot de passe incorrect.";
      if (msg.includes("User already registered")) msg = "Cet email est déjà utilisé.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Effets de fond */}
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
            <p className="text-slate-400 text-sm mt-2">Accédez à votre espace haute performance</p>
        </div>

        {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-200 text-xs rounded-xl flex items-center gap-3 animate-slide-up">
                <IconAlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                <p className="opacity-80 leading-relaxed">{error}</p>
            </div>
        )}

        {message && (
             <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs rounded-xl flex items-center gap-3 animate-slide-up">
                <IconCheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <p className="opacity-80 leading-relaxed">{message}</p>
            </div>
        )}
        
        <form onSubmit={handleAuth} className="space-y-4">
            <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1 tracking-widest">Email</label>
                <input 
                    type="email" 
                    required
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors placeholder-slate-600"
                    placeholder="dev@focus.sys"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>
            <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1 tracking-widest">Mot de passe</label>
                <input 
                    type="password" 
                    required
                    minLength={6}
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors placeholder-slate-600"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50 mt-2 shadow-lg shadow-white/5"
            >
                {loading ? (
                    <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"/>
                        Chargement...
                    </span>
                ) : (isSignUp ? "Créer un compte" : "Entrer dans le système")}
            </button>
        </form>

        <div className="mt-6 text-center">
            <p className="text-slate-500 text-xs">
                {isSignUp ? "Déjà membre ?" : "Nouveau venu ?"}
                <button 
                    onClick={() => { setIsSignUp(!isSignUp); setError(null); setMessage(null); }}
                    className="ml-2 text-primary hover:text-white underline font-medium transition-colors"
                >
                    {isSignUp ? "Se connecter" : "S'inscrire gratuitement"}
                </button>
            </p>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
