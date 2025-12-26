
import React, { useState } from 'react';
import { IconSparkles, IconCheckCircle, IconX, IconAlertTriangle } from './ui/Icons';
import { useData } from '../context/DataContext';
import { supabase } from '../services/supabaseClient';

interface PricingModalProps {
    onClose: () => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ onClose }) => {
    const { plan, notify, setPlan } = useData();
    const [isLoading, setIsLoading] = useState(false);
    const [fallbackMode, setFallbackMode] = useState(false);

    const handleUpgrade = async () => {
        setIsLoading(true);
        try {
            // Tentative d'appel à la fonction réelle
            const { data, error } = await supabase.functions.invoke('stripe-checkout', {
                body: { 
                    priceId: 'price_1QxJkSIdY3XkSIdY3Xk...' 
                }
            });

            if (error) throw error;

            if (data?.url) {
                window.location.href = data.url;
            } else {
                throw new Error("URL de paiement manquante");
            }
        } catch (error: any) {
            console.error("Erreur Checkout:", error);
            
            // Si 401 (Unauthorized) ou 404 (Not Found), c'est que la fonction n'est pas configurée
            const isConfigError = error.message?.includes('401') || error.message?.includes('404') || error.status === 401;
            
            if (isConfigError || true) { // Pour le MVP, on propose toujours le fallback en cas d'erreur
                setFallbackMode(true);
                notify("Note : La passerelle Stripe réelle nécessite un déploiement Edge Function.", "info");
            } else {
                notify(`Erreur de connexion : ${error.message}`, "error");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleSimulateAction = () => {
        setPlan('PRO');
        notify("Compte Maker PRO activé avec succès (Mode Démo)", "success");
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-500" onClick={onClose}></div>
            
            <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-white/10 rounded-[3rem] shadow-2xl animate-scale-up overflow-hidden">
                <button onClick={onClose} className="absolute top-8 right-8 p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors z-30">
                    <IconX className="w-6 h-6" />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="p-12 border-r border-slate-100 dark:border-white/5">
                        <div className="mb-8">
                            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Plan Actuel</h3>
                            <h2 className="text-4xl font-black">Focus <span className="text-slate-400 italic font-light">Free</span></h2>
                        </div>
                        <ul className="space-y-4 mb-12">
                            <FeatureItem active={true} text="1 Projet unique" />
                            <FeatureItem active={true} text="Tableau de bord Focus" />
                            <FeatureItem active={true} text="Pomodoro Timer" />
                            <FeatureItem active={false} text="Atelier Mind Map" />
                            <FeatureItem active={false} text="Intelligence Artificielle" />
                        </ul>
                        <div className="text-2xl font-black mb-2">0€<span className="text-sm font-bold text-slate-400">/mois</span></div>
                        <button disabled className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 font-bold uppercase tracking-widest text-xs">Plan Actif</button>
                    </div>

                    <div className="p-12 bg-primary/[0.03] relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] -z-10"></div>
                        <div className="mb-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
                                <IconSparkles className="w-3 h-3 text-primary" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-primary">Recommandé</span>
                            </div>
                            <h2 className="text-4xl font-black">Maker <span className="text-primary italic font-light">Pro</span></h2>
                        </div>
                        
                        {fallbackMode ? (
                            <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-2xl mb-8 animate-slide-up">
                                <div className="flex items-center gap-2 text-amber-500 mb-2">
                                    <IconAlertTriangle className="w-4 h-4" />
                                    <span className="text-xs font-black uppercase tracking-widest">Mode Démo Actif</span>
                                </div>
                                <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
                                    La passerelle Stripe n'est pas encore déployée sur ton instance Supabase. Pour tester l'app, active le mode PRO instantanément ici.
                                </p>
                                <button 
                                    onClick={handleSimulateAction}
                                    className="w-full py-3 bg-amber-500 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-all"
                                >
                                    Activer PRO (Simulé)
                                </button>
                            </div>
                        ) : (
                            <>
                                <ul className="space-y-4 mb-12">
                                    <FeatureItem active={true} pro={true} text="Projets ILLIMITÉS" />
                                    <FeatureItem active={true} pro={true} text="Accès Mind Map HD" />
                                    <FeatureItem active={true} pro={true} text="IA (Gemini Flash)" />
                                    <FeatureItem active={true} pro={true} text="WIP Limit étendue (5)" />
                                    <FeatureItem active={true} pro={true} text="Analytics avancés" />
                                </ul>
                                <div className="text-2xl font-black mb-2">4,90€<span className="text-sm font-bold text-slate-400">/mois</span></div>
                                <button 
                                    onClick={handleUpgrade}
                                    disabled={isLoading || plan === 'PRO'}
                                    className="w-full py-4 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <IconSparkles className="w-4 h-4" />}
                                    {plan === 'PRO' ? 'Déjà Pro' : 'Passer Pro Maintenant'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const FeatureItem = ({ text, active, pro }: { text: string, active: boolean, pro?: boolean }) => (
    <li className={`flex items-center gap-3 text-sm ${active ? 'text-slate-900 dark:text-white' : 'text-slate-400 line-through opacity-50'}`}>
        <IconCheckCircle className={`w-4 h-4 ${pro ? 'text-primary' : active ? 'text-emerald-500' : 'text-slate-300'}`} />
        <span className="font-medium">{text}</span>
    </li>
);

export default PricingModal;
