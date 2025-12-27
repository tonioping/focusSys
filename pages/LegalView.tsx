
import React, { useState } from 'react';
import { IconX, IconCheckCircle, IconAlertTriangle } from '../components/ui/Icons.tsx';

const LegalView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'CGU' | 'PRIVACY'>('CGU');

  return (
    <div className="animate-fade-in max-w-3xl mx-auto pb-20 px-4 pt-10">
      <button onClick={onBack} className="mb-8 flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">
        <IconX className="w-4 h-4" /> Fermer
      </button>

      <div className="flex gap-4 mb-10 p-1.5 bg-surface border border-white/5 rounded-2xl w-fit">
        <button 
          onClick={() => setActiveTab('CGU')}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'CGU' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-500 hover:text-white'}`}
        >
          Conditions Générales (CGU)
        </button>
        <button 
          onClick={() => setActiveTab('PRIVACY')}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'PRIVACY' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-500 hover:text-white'}`}
        >
          Confidentialité (RGPD)
        </button>
      </div>

      <div className="bg-surface border border-white/5 rounded-[2.5rem] p-8 md:p-12 shadow-sm prose prose-invert prose-slate max-w-none">
        {activeTab === 'CGU' ? (
          <div className="space-y-6">
            <h2 className="text-3xl font-black tracking-tight text-white mb-2">Conditions Générales d'Utilisation</h2>
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-8">Édité par clahshop33</p>
            
            <p className="text-sm text-slate-400">Dernière mise à jour : 24 Mai 2024</p>
            
            <section>
              <h3 className="text-lg font-bold text-white mb-3">1. Mentions Légales</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Le service Focus System est édité par l'entreprise <strong>clahshop33</strong>. 
                L'utilisation de l'application implique l'acceptation pleine et entière des présentes conditions générales d'utilisation.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-white mb-3">2. Description du Service</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Focus System est une plateforme SaaS de productivité permettant la gestion de projets, la création de mind maps et l'analyse de performance via IA.</p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-white mb-3">3. Abonnements Maker Pro</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                L'abonnement Maker Pro est facturé par clahshop33 via le prestataire sécurisé Stripe. 
                L'abonnement est sans engagement et peut être résilié à tout moment via le portail de gestion disponible dans les paramètres.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-white mb-3">4. Responsabilité</h3>
              <p className="text-sm text-slate-400 leading-relaxed">clahshop33 s'efforce d'assurer une disponibilité maximale du service mais ne saurait être tenu responsable des interruptions liées à la maintenance ou aux pannes de réseaux tiers.</p>
            </section>
          </div>
        ) : (
          <div className="space-y-6">
            <h2 className="text-3xl font-black tracking-tight text-white mb-2">Politique de Confidentialité</h2>
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-8">Responsable de traitement : clahshop33</p>

            <p className="text-sm text-slate-400">Conforme au RGPD (UE) 2016/679</p>

            <section>
              <h3 className="text-lg font-bold text-white mb-3">1. Collecte des données personnelles</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                clahshop33 collecte uniquement l'adresse email des utilisateurs pour la gestion des comptes et les identifiants techniques Stripe pour la gestion des abonnements. 
                Aucune donnée n'est revendue à des tiers.
              </p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-white mb-3">2. Finalité du traitement</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Les données sont utilisées exclusivement pour :
                <ul className="list-disc ml-5 mt-2 space-y-1">
                  <li>L'accès sécurisé à votre espace de travail.</li>
                  <li>Le traitement des paiements et la facturation.</li>
                  <li>Le support technique et les notifications de service.</li>
                </ul>
              </p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-white mb-3">3. Durée de conservation</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Vos données sont conservées tant que votre compte est actif. En cas de suppression de compte, vos données sont immédiatement et définitivement effacées de nos serveurs de production.</p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-white mb-3">4. Vos droits (RGPD)</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Vous disposez d'un droit d'accès, de rectification et d'effacement de vos données. Pour toute demande, contactez le délégué à la protection des données de clahshop33 via l'interface de support.</p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default LegalView;
