import React, { useState } from 'react';
import { Lock, Crown, KeyRound, AlertCircle, ShieldCheck } from 'lucide-react';
import { useStoreData } from '../lib/dataStore';

interface LockScreenProps {
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const { data } = useStoreData();
  const [enteredPin, setEnteredPin] = useState('');
  const [errorMsg, setErrorMsg] = useState(false);

  const correctPin = data.settings.adminPin || '1234';

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPin === correctPin) {
      onUnlock();
    } else {
      setErrorMsg(true);
      setEnteredPin('');
      setTimeout(() => setErrorMsg(false), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6 text-center">
        
        {/* Brand Icon */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-slate-950 font-black shadow-xl shadow-amber-500/20">
          <Crown className="w-10 h-10 fill-slate-950" />
        </div>

        <div>
          <h2 className="text-xl font-black text-white">{data.settings.storeName || 'IMPERIAL STORE'}</h2>
          <p className="text-xs text-slate-400 mt-1">Gestão de Estoque & Produtos Digitais</p>
        </div>

        {/* Lock Form */}
        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-400 block">
              Digite o PIN de Segurança
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                maxLength={6}
                autoFocus
                required
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value)}
                placeholder="****"
                className="w-full bg-slate-950 text-center font-black tracking-[0.5em] text-lg text-amber-400 p-3 pl-9 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 transition"
              />
            </div>
            {errorMsg && (
              <p className="text-xs text-rose-400 font-bold mt-1.5 flex items-center justify-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> PIN incorreto! Tente novamente.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            Desbloquear Painel
          </button>
        </form>

        <p className="text-[11px] text-slate-600">
          PIN Padrão Inicial: <strong className="text-slate-400">1234</strong>
        </p>

      </div>
    </div>
  );
};
