
import React, { useState } from 'react';
import { IconSettings, IconTrash, IconSparkles, IconCheckCircle } from '../components/ui/Icons';
import { resetConfig } from '../services/supabaseClient';
import { useData } from '../context/DataContext';
import PricingModal from '../components/PricingModal';
import { supabase } from '../services/supabaseClient';

const SettingsView: React.FC = () => {
    const { plan, setPlan, notify } = useData();
    const [showPricing, setShowPricing] = useState(false);
    const [isSimulating, setIsSimulating] = useState(false);

    const isPremium = plan === 'PRO';

    const handleResetSystem = () => {
        if (window.confirm("Réinitialiser TOUTE la configuration ? Cette action est irréversible (déconnexion et retour au setup).")) {
            resetConfig();
        }
    };

    const simulatePro = async () => {
        setIsSimulating(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                // On essaie de mettre à jour en base pour tester la synchro réelle
                const { error } = await supabase.from('profiles').upsert({ id: user.id, plan: isPremium ? 'FREE' : 'PRO' });
                if (error) throw error;
            } else {
                // Fallback local si pas de session
                setPlan(isPremium ? 'FREE' : 'PRO');
            }
            notify(isPremium ? "Retour au plan Free" : "Mode PRO activé (Simulé)", "success");
        } catch (e) {
            // Fallback forcé local
            setPlan(isPremium ? 'FREE' : 'PRO');
            notify("Passage PRO forcé localement", "info");
        } finally {
            setIsSimulating(false);
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-20 px-4">
            {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
            
            <header className="mb-12 flex items-center gap-4">
                <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg border border-white/10">
                    <IconSettings className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">Configuration</h2>
                    <p className="text-slate-500 text-sm">Contrôle global du système FocusSys.</p>
                </div>
            </header>

            {/* ABONNEMENT */}
            <div className={`relative overflow-hidden border p-8 rounded-[2rem] mb-8 shadow-sm transition-all duration-700 ${isPremium ? 'bg-primary/10 border-primary/40 shadow-xl shadow-primary/10' : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-white/5'}`}>
                {isPremium && <div className="absolute -top-10 -right-10 w-48 h-48 bg-primary/20 rounded-full blur-[80px]"></div>}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Votre Abonnement</span>
                            {isPremium && <IconCheckCircle className="w-4 h-4 text-emerald-500" />}
                        </div>
                        <h3 className="text-3xl font-black text-slate-800 dark:text-white">
                            {isPremium ? 'Maker ' : 'Focus '} 
                            <span className={isPremium ? 'text-primary italic' : 'text-slate-400 italic'}>
                                {isPremium ? 'Pro' : 'Free'}
                            </span>
                        </h3>
                        <p className="text-sm text-slate-500 mt-2 max-w-sm">
                            {isPremium 
                                ? 'Vous avez accès à l\'IA, aux Mind Maps illimitées et aux analyses avancées.' 
                                : 'Passez au niveau supérieur pour débloquer toute la puissance de FocusSys.'}
                        </p>
                    </div>
                    {isPremium ? (
                        <div className="flex flex-col gap-3">
                            <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase tracking-widest text-center">
                                Compte Premium
                            </div>
                            <button onClick={simulatePro} className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors">
                                Repasser en Free (Test)
                            </button>
                        </div>
                    ) : (
                        <button 
                            onClick={() => setShowPricing(true)}
                            className="bg-primary text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                        >
                            <IconSparkles className="w-4 h-4" /> Devenir Pro
                        </button>
                    )}
                </div>
            </div>

            {/* TEST ZONE */}
            {!isPremium && (
                <div className="bg-slate-100 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10 p-6 rounded-2xl mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Zone de Test</p>
                        <p className="text-[10px] text-slate-500 mt-1">Simulez l'activation du compte pour tester l'interface.</p>
                    </div>
                    <button 
                        onClick={simulatePro}
                        disabled={isSimulating}
                        className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all"
                    >
                        {isSimulating ? "Traitement..." : "Simuler Passage PRO"}
                    </button>
                </div>
            )}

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

            {/* DANGER ZONE */}
            <div className="bg-red-500/5 border border-red-500/10 p-8 rounded-3xl shadow-sm flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-red-500 mb-1">Zone de Danger</h3>
                    <p className="text-xs text-slate-500">Action irréversible sur les données.</p>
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
