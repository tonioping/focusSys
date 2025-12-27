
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
        setMessage("Vérifiez vos emails pour confirmer votre inscription.");
        setIsSignUp(false);
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      let msg = err.message;
      if (msg.includes("Invalid login credentials")) msg = "Identifiants incorrects.";
      if (msg.includes("User already registered")) msg = "Cet email est déjà utilisé.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060912] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-violet-600/10 rounded-full blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-emerald-600/10 rounded-full blur-[120px] animate-pulse-slow"></div>
      
      {/* Noise Texture */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <div className="text-center mb-10">
            <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-600 rounded-2xl mx-auto flex items-center justify-center shadow-[0_0_30px_rgba(139,92,246,0.4)] mb-6 transform hover:rotate-6 transition-transform">
                <IconSparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Focus <span className="text-violet-500 italic">Sys</span></h1>
            <p className="text-slate-400 text-sm font-medium tracking-wide">Moteur de performance pour Makers</p>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-[2.5rem] p-10 shadow-3xl">
            {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-200 text-xs rounded-2xl flex items-center gap-3 animate-slide-up">
                    <IconAlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                    <p className="font-bold leading-relaxed">{error}</p>
                </div>
            )}

            {message && (
                <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 text-xs rounded-2xl flex items-center gap-3 animate-slide-up">
                    <IconCheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <p className="font-bold leading-relaxed">{message}</p>
                </div>
            )}
            
            <form onSubmit={handleAuth} className="space-y-6">
                <div className="space-y-2">
                    <label className="block text-[10px] uppercase font-black text-slate-500 tracking-[0.2em] ml-1">Email professionnel</label>
                    <input 
                        type="email" 
                        required
                        className="w-full bg-black/40 border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-violet-500 transition-all placeholder-slate-700"
                        placeholder="nom@entreprise.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="block text-[10px] uppercase font-black text-slate-500 tracking-[0.2em] ml-1">Mot de passe</label>
                    <input 
                        type="password" 
                        required
                        minLength={6}
                        className="w-full bg-black/40 border border-white/5 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-violet-500 transition-all placeholder-slate-700"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-white text-black font-black py-4 rounded-2xl hover:bg-violet-500 hover:text-white transition-all active:scale-95 disabled:opacity-50 mt-4 shadow-xl shadow-white/5 text-xs uppercase tracking-widest"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"/>
                            Traitement...
                        </span>
                    ) : (isSignUp ? "Créer mon accès" : "Entrer dans le système")}
                </button>
            </form>

            <div className="mt-8 text-center">
                <button 
                    onClick={() => { setIsSignUp(!isSignUp); setError(null); setMessage(null); }}
                    className="text-slate-500 hover:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-colors"
                >
                    {isSignUp ? "Déjà membre ? Se connecter" : "Nouveau ? Créer un compte"}
                </button>
            </div>
        </div>

        <p className="mt-10 text-center text-slate-600 text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">
            Design & Engine by Focus Team
        </p>
      </div>
    </div>
  );
};

export default AuthView;
