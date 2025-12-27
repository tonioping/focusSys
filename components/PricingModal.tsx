
import React, { useState } from 'react';
import { IconSparkles, IconCheckCircle, IconX, IconAlertTriangle } from './ui/Icons';
import { useData } from '../context/DataContext';
import { supabase } from '../services/supabaseClient';

interface PricingModalProps {
    onClose: () => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ onClose }) => {
    const { plan, notify } = useData();
    const [isLoading, setIsLoading] = useState(false);

    /** 
     * NOTE POUR LE DÉVELOPPEUR :
     * Si vous obtenez l'erreur "No such price... a similar object exists in live mode",
     * cela signifie que vous utilisez une clé API de TEST avec un ID de prix de PRODUCTION.
     * Assurez-vous que l'ID ci-dessous correspond au mode (Test ou Live) de votre clé Stripe dans Supabase.
     */
    const STRIPE_PRICE_ID = 'price_1SiaH3IrnpQPLsRPW4mfqnSu'; 

    const handleUpgrade = async () => {
        if (isLoading) return;
        setIsLoading(true);
        
        try {
            console.log("🚀 Tentative de paiement avec l'ID:", STRIPE_PRICE_ID);
            
            const { data, error } = await supabase.functions.invoke('stripe-checkout', {
                body: { priceId: STRIPE_PRICE_ID }
            });

            if (error) {
                // Tentative d'extraction du message d'erreur détaillé renvoyé par le serveur
                let errorDetails = "Erreur de configuration Stripe.";
                try {
                    const errorJson = await error.context.json();
                    if (errorJson.error) {
                        errorDetails = errorJson.error;
                        // Traduction amicale de l'erreur mode test / live
                        if (errorDetails.includes("test mode key")) {
                            errorDetails = "Configuration mixte : Vous utilisez une clé de TEST avec un prix de PRODUCTION. Vérifiez vos secrets Supabase.";
                        }
                    }
                } catch (e) {
                    errorDetails = error.message || errorDetails;
                }
                throw new Error(errorDetails);
            }

            if (data?.url) {
                window.location.href = data.url;
            } else {
                throw new Error("Réponse invalide du serveur.");
            }
        } catch (error: any) {
            console.error("Stripe Checkout Error:", error);
            notify(error.message, "error");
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
                    {/* Colonne Free */}
                    <div className="p-12 border-r border-slate-100 dark:border-white/5 bg-slate-50/30 dark:bg-transparent">
                        <div className="mb-8">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Statut Actuel</h3>
                            <h2 className="text-4xl font-black text-slate-900 dark:text-white">Focus <span className="text-slate-400 italic font-light">Free</span></h2>
                        </div>
                        <ul className="space-y-4 mb-12">
                            <FeatureItem active={true} text="1 Projet unique" />
                            <FeatureItem active={true} text="3 Idées maximum" />
                            <FeatureItem active={true} text="3 Tâches perso" />
                            <FeatureItem active={false} text="Atelier Mind Map HD" />
                            <FeatureItem active={false} text="Coach IA Performance" />
                        </ul>
                        <div className="text-2xl font-black mb-2 text-slate-900 dark:text-white">0€<span className="text-sm font-bold text-slate-400">/mois</span></div>
                        <div className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-400 font-bold uppercase tracking-widest text-center text-[10px]">Plan Actif</div>
                    </div>

                    {/* Colonne Pro */}
                    <div className="p-12 bg-primary/[0.03] relative overflow-hidden flex flex-col">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] -z-10"></div>
                        
                        <div className="mb-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 mb-4">
                                <IconSparkles className="w-3 h-3 text-amber-500" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Recommandé</span>
                            </div>
                            <h2 className="text-4xl font-black text-slate-900 dark:text-white">Maker <span className="text-primary italic font-light">Pro</span></h2>
                        </div>
                        
                        <ul className="space-y-4 mb-12 flex-1">
                            <FeatureItem active={true} pro={true} text="Projets ILLIMITÉS" />
                            <FeatureItem active={true} pro={true} text="Atelier Mind Map HD" />
                            <FeatureItem active={true} pro={true} text="Coach IA (Gemini 3)" />
                            <FeatureItem active={true} pro={true} text="Analytics haute précision" />
                        </ul>
                        <div className="text-2xl font-black mb-4 text-slate-900 dark:text-white">4,90€<span className="text-sm font-bold text-slate-400">/mois</span></div>
                        
                        <button 
                            onClick={handleUpgrade}
                            disabled={isLoading || plan === 'PRO'}
                            className="w-full py-5 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {isLoading ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <IconSparkles className="w-4 h-4" />
                                    <span>{plan === 'PRO' ? 'Compte Pro Actif' : 'Activer Maker Pro'}</span>
                                </>
                            )}
                        </button>
                        <p className="text-[9px] text-slate-500 text-center mt-4 uppercase tracking-widest opacity-50 italic">Paiement sécurisé par Stripe</p>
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
