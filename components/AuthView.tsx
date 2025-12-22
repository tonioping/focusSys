import React, { useState } from 'react';
import { auth, clearFirebaseConfig } from '../services/firebaseClient.ts';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { IconSparkles, IconAlertTriangle } from './ui/Icons.tsx';

const AuthView: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
        setError("Erreur critique : Firebase non initialisé.");
        return;
    }
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      if (err.code === 'auth/api-key-not-valid') {
          setError("La clé API Firebase est invalide. Veuillez vérifier votre configuration.");
      } else {
          setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="text-center mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.3)] mb-4">
                <IconSparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Focus System</h1>
            <p className="text-slate-400 text-sm mt-2">Authentification</p>
        </div>

        {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-200 text-xs rounded-xl flex flex-col gap-3">
                <div className="flex items-center gap-2">
                    <IconAlertTriangle className="w-4 h-4 text-red-500" />
                    <span className="font-semibold">Erreur détectée</span>
                </div>
                <p className="opacity-80 leading-relaxed">{error}</p>
                {error.includes("clé API") && (
                    <button 
                        onClick={clearFirebaseConfig}
                        className="mt-2 w-full py-2 bg-red-500/20 hover:bg-red-500/30 text-red-200 font-bold rounded-lg transition-colors border border-red-500/30"
                    >
                        RÉINITIALISER LA CONFIGURATION
                    </button>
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
                className="w-full bg-white text-black font-bold py-3.5 rounded-xl hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50 mt-2"
            >
                {loading ? 'Traitement...' : (isSignUp ? "Créer un compte" : "Se connecter")}
            </button>
        </form>

        <div className="mt-6 text-center space-y-4">
            <p className="text-slate-500 text-xs">
                {isSignUp ? "Déjà un compte ?" : "Pas encore de compte ?"}
                <button 
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="ml-2 text-primary hover:text-white underline font-medium"
                >
                    {isSignUp ? "Se connecter" : "S'inscrire"}
                </button>
            </p>
            
            <button 
                onClick={clearFirebaseConfig}
                className="text-[9px] text-slate-700 hover:text-slate-400 uppercase tracking-widest transition-colors"
            >
                Changer de projet Firebase
            </button>
        </div>
      </div>
    </div>
  );
};

export default AuthView;