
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
    <div className="min-h-screen bg-[#040D0B] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Orbs - Deep Green & Violet */}
      <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-emerald-900/20 rounded-full blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-violet-900/10 rounded-full blur-[120px] animate-pulse-slow"></div>
      
      {/* Noise Texture */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <div className="text-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-700 rounded-3xl mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.3)] mb-6 transform hover:rotate-3 transition-transform">
                <IconSparkles className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Focus <span className="text-emerald-400 italic">Sys</span></h1>
            <p className="text-emerald-500/60 text-[10px] font-black uppercase tracking-[0.4em]">Advanced Performance Engine</p>
        </div>

        <div className="bg-[#0A1D1A]/80 backdrop-blur-3xl border border-emerald-500/10 rounded-[3rem] p-10 shadow-2xl">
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
                    <label className="block text-[10px] uppercase font-black text-emerald-500/50 tracking-[0.2em] ml-1">Email</label>
                    <input 
                        type="email" 
                        required
                        className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-emerald-500 transition-all placeholder-emerald-900"
                        placeholder="votre@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="block text-[10px] uppercase font-black text-emerald-500/50 tracking-[0.2em] ml-1">Mot de passe</label>
                    <input 
                        type="password" 
                        required
                        minLength={6}
                        className="w-full bg-black/40 border border-white/5 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-emerald-500 transition-all placeholder-emerald-900"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-emerald-500 text-white font-black py-5 rounded-2xl hover:bg-emerald-400 transition-all active:scale-95 disabled:opacity-50 mt-4 shadow-xl shadow-emerald-500/20 text-xs uppercase tracking-widest"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                            Accès...
                        </span>
                    ) : (isSignUp ? "Créer mon compte" : "Entrer dans le système")}
                </button>
            </form>

            <div className="mt-8 text-center">
                <button 
                    onClick={() => { setIsSignUp(!isSignUp); setError(null); setMessage(null); }}
                    className="text-emerald-500/40 hover:text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] transition-colors"
                >
                    {isSignUp ? "Déjà membre ? Connexion" : "Nouveau ? S'inscrire gratuitement"}
                </button>
            </div>
        </div>

        <p className="mt-10 text-center text-emerald-900 text-[10px] font-black uppercase tracking-[0.4em]">
            Precision Tooling • 2025
        </p>
      </div>
    </div>
  );
};

export default AuthView;
