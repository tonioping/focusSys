
import React, { useState, useEffect } from 'react';
import { IconSettings, IconTrash, IconSparkles, IconCheckCircle, IconX, IconAlertTriangle } from '../components/ui/Icons';
import { resetConfig, supabase } from '../services/supabaseClient';
import { useData } from '../context/DataContext';
import PricingModal from '../components/PricingModal';

const SettingsView: React.FC = () => {
    const { plan, setPlan, notify } = useData();
    const [showPricing, setShowPricing] = useState(false);
    const [isSimulating, setIsSimulating] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);

    const isPremium = plan === 'PRO';

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUserEmail(user?.email || null);
        });
    }, []);

    const handleResetSystem = () => {
        if (window.confirm("Réinitialiser TOUTE la configuration ? Cette action est irréversible (déconnexion et retour au setup).")) {
            resetConfig();
        }
    };

    const simulatePro = async () => {
        setIsSimulating(true);
        const newPlan = isPremium ? 'FREE' : 'PRO';
        
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                // Essayer de sauvegarder en DB, mais ne pas bloquer si ça échoue (cas tables non créées)
                await supabase.from('profiles').upsert({ id: user.id, plan: newPlan }).select();
            }
            setPlan(newPlan);
            notify(newPlan === 'PRO' ? "Mode PRO activé avec succès" : "Plan repassé en FREE", "success");
        } catch (e: any) {
            console.warn("Erreur DB simulation (ignorée):", e.message);
            setPlan(newPlan);
            notify(`Passage ${newPlan} forcé localement`, "info");
        } finally {
            setIsSimulating(false);
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto pb-20 px-4">
            {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
            
            <header className="mb-12 flex items-center gap-6">
                <div className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center shadow-2xl border transition-all duration-700 ${isPremium ? 'bg-gradient-to-br from-amber-400 to-orange-600 border-white/20' : 'bg-slate-900 border-white/10'}`}>
                    {isPremium ? <IconSparkles className="w-10 h-10 text-white animate-pulse" /> : <IconSettings className="w-10 h-10 text-slate-400" />}
                </div>
                <div>
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-1">Système Focus</h2>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{userEmail}</p>
                </div>
            </header>

            {/* ABONNEMENT PREMIUM UI */}
            <div className={`relative overflow-hidden border p-10 rounded-[3rem] mb-8 shadow-2xl transition-all duration-1000 ${isPremium ? 'bg-slate-900 border-amber-500/40 shadow-amber-500/10' : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-white/5'}`}>
                {isPremium && (
                    <div className="absolute top-0 right-0 p-6 pointer-events-none">
                        <div className="bg-amber-500 text-white text-[8px] font-black uppercase tracking-[0.3em] px-3 py-1.5 rounded-full shadow-lg border border-white/20">Active Pro Member</div>
                    </div>
                )}
                
                <div className="flex flex-col gap-8 relative z-10">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isPremium ? 'text-amber-500' : 'text-slate-400'}`}>Statut du compte</span>
                        </div>
                        <h3 className="text-4xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">
                            Maker <span className={isPremium ? 'text-amber-500 italic font-light' : 'text-slate-400 italic font-light'}>{isPremium ? 'Pro' : 'Free'}</span>
                        </h3>
                        <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                            {isPremium 
                                ? 'Félicitations. Vous utilisez la version la plus puissante de FocusSys.' 
                                : 'Accédez aux Mind Maps, à l\'IA et gérez vos projets sans aucune limite.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-4">
                        {isPremium ? (
                            <button 
                                onClick={simulatePro}
                                className="px-6 py-3 rounded-2xl bg-slate-800 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-red-500/20 hover:border-red-500/40 transition-all"
                            >
                                Revenir en FREE (Test)
                            </button>
                        ) : (
                            <button 
                                onClick={() => setShowPricing(true)}
                                className="bg-primary text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                            >
                                <IconSparkles className="w-4 h-4" /> Activer Maker Pro
                            </button>
                        )}
                        
                        {!isPremium && (
                            <button 
                                onClick={simulatePro}
                                disabled={isSimulating}
                                className="px-6 py-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all"
                            >
                                {isSimulating ? "Traitement..." : "Simulation Express PRO"}
                            </button>
                        )}
                    </div>
                </div>
                
                {isPremium && (
                    <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-2 md:grid-cols-3 gap-6 animate-slide-up">
                        <PremiumFeature label="IA Illimitée" />
                        <PremiumFeature label="Mind Maps HD" />
                        <PremiumFeature label="Projets ∞" />
                    </div>
                )}
            </div>

            {/* MESSAGE D'INFORMATION MVP */}
            <div className="bg-blue-500/5 border border-blue-500/10 p-6 rounded-2xl mb-8 flex items-start gap-4">
                <IconAlertTriangle className="w-5 h-5 text-blue-500 mt-1 shrink-0" />
                <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-blue-500 mb-1">Note de développement</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                        Le bouton "Passer Pro Maintenant" tente d'appeler une Edge Function Supabase. Si elle n'est pas configurée, utilisez le bouton "Simulation Express" ci-dessus pour débloquer l'interface.
                    </p>
                </div>
            </div>

            {/* DATABASE STATUS */}
            <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 p-8 rounded-3xl mb-8 flex items-center justify-between">
                <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Base de données</h3>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Connecté au Cloud</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>

            {/* DANGER ZONE */}
            <div className="bg-red-500/5 border border-red-500/10 p-8 rounded-3xl flex items-center justify-between">
                <div>
                    <h3 className="text-sm font-black text-red-500 uppercase tracking-widest">Zone de Danger</h3>
                    <p className="text-[10px] text-slate-500 mt-1">Réinitialisation complète du système.</p>
                </div>
                <button onClick={handleResetSystem} className="p-3 bg-red-500 text-white rounded-2xl hover:bg-red-600 transition-all shadow-lg shadow-red-500/20">
                    <IconTrash className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

const PremiumFeature = ({ label }: { label: string }) => (
    <div className="flex items-center gap-2">
        <IconCheckCircle className="w-4 h-4 text-amber-500" />
        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{label}</span>
    </div>
);

export default SettingsView;
