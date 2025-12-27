
import React, { useState, useEffect } from 'react';
import { IconCheckCircle, IconX } from './ui/Icons.tsx';

const CookieBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('focus_cookie_consent');
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('focus_cookie_consent', 'accepted');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-24 md:bottom-8 left-6 right-6 md:left-auto md:right-8 md:w-96 z-[2500] animate-slide-up">
      <div className="bg-surface/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
            <IconCheckCircle className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Respect de la vie privée</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
              Nous utilisons des cookies pour améliorer votre expérience et sécuriser vos transactions avec Stripe.
            </p>
            <div className="flex gap-2">
              <button 
                onClick={handleAccept}
                className="flex-1 py-2.5 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
              >
                Accepter
              </button>
              <button 
                onClick={() => setIsVisible(false)}
                className="px-4 py-2.5 bg-white/5 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-xl hover:text-white transition-colors"
              >
                Refuser
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
