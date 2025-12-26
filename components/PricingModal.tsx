
import React, { useState } from 'react';
import { IconSparkles, IconCheckCircle, IconX } from './ui/Icons';
import { useData } from '../context/DataContext';
import { supabase } from '../services/supabaseClient';

interface PricingModalProps {
    onClose: () => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ onClose }) => {
    const { plan, notify, setPlan } = useData();
    const [isLoading, setIsLoading] = useState(false);

    const handleUpgrade = async () => {
        setIsLoading(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                notify("Veuillez vous connecter pour continuer", "error");
                return;
            }

            // On utilise l'URL de ton projet Supabase
            const response = await fetch(
                'https://qoxktlnpwywgxsaetjqx.supabase.co/functions/v1/stripe-checkout',
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${session?.access_token}`,
                        // Utilisation de la clé d'API anonyme du projet
                        'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFveGt0bG5wd3l3Z3hzYWV0anF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0Mjc0NTMsImV4cCI6MjA4MjAwMzQ1M30.r7VrYFA0tbjPSLfdvsPUGGq6yCRC1zxxXmnb4W4pGYA',
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        // ID de prix Stripe (à remplacer par ton vrai ID de ton dashboard Stripe)
                        priceId: 'price_1QxJkSIdY3XkSIdY3Xk...' 
                    })
                }
            );
            
            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error || `Erreur serveur (${response.status})`);
            }

            const { url } = await response.json();
            if (url) {
                window.location.href = url;
            } else {
                throw new Error("L'URL de paiement n'a pas été générée.");
            }
        } catch (error: any) {
            console.error("Erreur Checkout:", error);
            notify("Erreur lors de la création de la session. Vérifiez vos identifiants Supabase.", "error");
            
            // Simulation pour la démo si l'Edge Function n'est pas encore déployée
            if (error.message.includes('fetch') || error.message.includes('Load failed')) {
                setPlan('PRO');
                onClose();
            }
        } finally {
            setIsLoading(false);
        }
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
