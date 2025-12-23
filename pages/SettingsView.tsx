
import React, { useState, useEffect } from 'react';
import { IconSettings, IconCheckCircle, IconAlertTriangle, IconSparkles } from '../components/ui/Icons';
import { USER_API_KEY_STORAGE_KEY } from '../services/geminiService';

const SettingsView: React.FC = () => {
    const [apiKey, setApiKey] = useState('');
    const [saved, setSaved] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem(USER_API_KEY_STORAGE_KEY);
        if (stored) setApiKey(stored);
    }, []);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        localStorage.setItem(USER_API_KEY_STORAGE_KEY, apiKey.trim());
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleClear = () => {
        if(window.confirm('Voulez-vous vraiment supprimer votre clé API ?')) {
            localStorage.removeItem(USER_API_KEY_STORAGE_KEY);
            setApiKey('');
            setSaved(false);
        }
    };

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
                    Pour utiliser les fonctionnalités d'intelligence artificielle (génération de tâches, affinage d'idées, recherche web), 
                    vous devez fournir votre propre clé API Google Gemini.
                </p>

                <div className="bg-slate-950/50 p-4 rounded-xl border border-white/5 mb-6">
                    <p className="text-xs text-slate-500 mb-2">Comment obtenir une clé ?</p>
                    <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1 ml-1">
                        <li>Rendez-vous sur <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-primary hover:underline">Google AI Studio</a>.</li>
                        <li>Créez une clé API dans un projet (c'est gratuit).</li>
                        <li>Copiez la clé (commençant par <span className="font-mono text-slate-500">AIza...</span>) ci-dessous.</li>
                    </ol>
                </div>

                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Votre Clé API</label>
                        <div className="relative">
                            <input 
                                type={isVisible ? "text" : "password"} 
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="AIzaSy..."
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all pr-20"
                            />
                            <button 
                                type="button"
                                onClick={() => setIsVisible(!isVisible)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-white px-2 py-1"
                            >
                                {isVisible ? 'Masquer' : 'Voir'}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        {apiKey && (
                            <button 
                                type="button" 
                                onClick={handleClear}
                                className="text-xs text-red-400 hover:text-red-300 transition-colors"
                            >
                                Supprimer la clé
                            </button>
                        )}
                        <button 
                            type="submit" 
                            className="bg-primary hover:bg-primary/90 text-white font-bold py-2.5 px-6 rounded-xl transition-all active:scale-95 flex items-center gap-2 ml-auto shadow-lg shadow-primary/20"
                        >
                            {saved ? <IconCheckCircle className="w-4 h-4" /> : null}
                            {saved ? 'Enregistré' : 'Sauvegarder'}
                        </button>
                    </div>
                </form>

                <div className="mt-6 pt-6 border-t border-white/5 flex items-start gap-3">
                    <IconAlertTriangle className="w-4 h-4 text-slate-600 mt-0.5" />
                    <p className="text-[10px] text-slate-600 leading-relaxed">
                        Votre clé est stockée uniquement dans le LocalStorage de votre navigateur. 
                        Elle n'est jamais envoyée à nos serveurs, seulement directement à l'API Google.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SettingsView;
