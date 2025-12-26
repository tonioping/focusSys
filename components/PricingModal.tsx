
import React from 'react';
import { IconSparkles, IconCheckCircle, IconX, IconTarget, IconMap, IconClock } from './ui/Icons';
import { useData } from '../context/DataContext';

interface PricingModalProps {
    onClose: () => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ onClose }) => {
    const { setPremium } = useData();

    const handleUpgrade = () => {
        // Simulation de paiement
        setPremium(true);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-500" onClick={onClose}></div>
            
            <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-white/10 rounded-[3rem] p-10 shadow-2xl animate-scale-up overflow-hidden">
                {/* Glow effect */}
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-[80px]"></div>
                
                <button onClick={onClose} className="absolute top-8 right-8 p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                    <IconX className="w-6 h-6" />
                </button>

                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-6">
                        <IconSparkles className="w-4 h-4 text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">Offre Maker Pro</span>
                    </div>
                    <h2 className="text-4xl font-black tracking-tight mb-3">Libérez votre <span className="italic font-light">Focus.</span></h2>
                    <p className="text-slate-500 text-sm">Le système ultime pour les bâtisseurs solitaires.</p>
                </div>

                <div className="space-y-5 mb-10">
                    <FeatureItem icon={<IconSparkles className="text-primary" />} title="Intelligence Artificielle" desc="Décomposition automatique des tâches complexes." />
                    <FeatureItem icon={<IconTarget className="text-emerald-500" />} title="WIP Limit Étendue" desc="Gérez jusqu'à 5 tâches prioritaires simultanément." />
                    <FeatureItem icon={<IconMap className="text-blue-500" />} title="Export Mind Map HD" desc="Exportez vos schémas en PDF pour vos clients/équipes." />
                    <FeatureItem icon={<IconClock className="text-orange-500" />} title="Analytics Avancés" desc="Historique illimité et heatmap de performance." />
                </div>

                <div className="bg-slate-50 dark:bg-white/5 rounded-3xl p-6 mb-8 flex items-center justify-between">
                    <div>
                        <div className="text-3xl font-black">4,90€<span className="text-sm font-bold text-slate-400">/mois</span></div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sans engagement</div>
                    </div>
                    <button 
                        onClick={handleUpgrade}
                        className="bg-primary text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all"
                    >
                        Devenir Pro
                    </button>
                </div>

                <p className="text-center text-[10px] text-slate-500">Paiement sécurisé via Stripe. Facturation mensuelle.</p>
            </div>
        </div>
    );
};

const FeatureItem = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
    <div className="flex gap-4 items-start">
        <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center shrink-0">
            {icon}
        </div>
        <div>
            <h4 className="text-sm font-bold">{title}</h4>
            <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
        </div>
    </div>
);

export default PricingModal;
