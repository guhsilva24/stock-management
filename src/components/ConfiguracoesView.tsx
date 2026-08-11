import React, { useState } from 'react';
import { 
  Settings, 
  Store, 
  DollarSign, 
  Lock, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Sliders, 
  Tag, 
  BellRing,
  ShieldCheck
} from 'lucide-react';
import { useStoreData } from '../lib/dataStore';

export const ConfiguracoesView: React.FC = () => {
  const { data, updateSettings, addCategory, deleteCategory } = useStoreData();
  const settings = data.settings;

  // Local state for settings form
  const [storeName, setStoreName] = useState(settings.storeName || 'IMPERIAL STORE');
  const [currency, setCurrency] = useState(settings.currency || 'R$');
  const [defaultFeePercent, setDefaultFeePercent] = useState(settings.defaultFeePercent || 10);
  const [defaultFixedFee, setDefaultFixedFee] = useState(settings.defaultFixedFee || 0);
  const [defaultMinStock, setDefaultMinStock] = useState(settings.defaultMinStock || 5);
  const [warningDaysThreshold, setWarningDaysThreshold] = useState(settings.warningDaysThreshold || 7);
  const [urgentDaysThreshold, setUrgentDaysThreshold] = useState(settings.urgentDaysThreshold || 3);
  const [adminPin, setAdminPin] = useState(settings.adminPin || '1234');
  const [newCatName, setNewCatName] = useState('');

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      storeName: storeName.trim(),
      currency: currency.trim(),
      defaultFeePercent: Number(defaultFeePercent),
      defaultFixedFee: Number(defaultFixedFee),
      defaultMinStock: Number(defaultMinStock),
      warningDaysThreshold: Number(warningDaysThreshold),
      urgentDaysThreshold: Number(urgentDaysThreshold),
      adminPin: adminPin.trim(),
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    addCategory(newCatName.trim());
    setNewCatName('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-amber-400" />
            Configurações do Sistema Imperial
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Personalize parâmetros operacionais, moedas, taxas padrão e categorias
          </p>
        </div>

        {savedSuccess && (
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 animate-bounce">
            <CheckCircle2 className="w-4 h-4" /> Configurações Salvas!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Settings Form (7 cols) */}
        <form onSubmit={handleSaveSettings} className="lg:col-span-7 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
          <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800 flex items-center gap-2">
            <Store className="w-4 h-4 text-amber-400" /> Parâmetros Gerais
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Nome da Loja</label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Símbolo da Moeda</label>
              <input
                type="text"
                required
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 font-bold"
              />
            </div>
          </div>

          <h3 className="text-sm font-bold text-white pt-2 pb-2 border-b border-slate-800 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" /> Taxas & Estoque Padrão
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Taxa Padrão (%)</label>
              <input
                type="number"
                step="0.5"
                value={defaultFeePercent}
                onChange={(e) => setDefaultFeePercent(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Taxa Fixa Padrão ({currency})</label>
              <input
                type="number"
                step="0.1"
                value={defaultFixedFee}
                onChange={(e) => setDefaultFixedFee(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Estoque Mínimo Padrão</label>
              <input
                type="number"
                value={defaultMinStock}
                onChange={(e) => setDefaultMinStock(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 font-bold"
              />
            </div>
          </div>

          <h3 className="text-sm font-bold text-white pt-2 pb-2 border-b border-slate-800 flex items-center gap-2">
            <BellRing className="w-4 h-4 text-amber-400" /> Alertas de Vencimento
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Alerta de Atenção (Dias)</label>
              <input
                type="number"
                value={warningDaysThreshold}
                onChange={(e) => setWarningDaysThreshold(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-amber-400 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 font-bold"
              />
              <span className="text-[10px] text-slate-500 block mt-1">Ex: 7 dias para aviso prévio</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Alerta Urgente (Dias)</label>
              <input
                type="number"
                value={urgentDaysThreshold}
                onChange={(e) => setUrgentDaysThreshold(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-rose-400 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 font-bold"
              />
              <span className="text-[10px] text-slate-500 block mt-1">Ex: 3 dias para atenção crítica</span>
            </div>
          </div>

          <h3 className="text-sm font-bold text-white pt-2 pb-2 border-b border-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" /> Segurança do Painel
          </h3>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">PIN de Acesso (Senha do Painel)</label>
            <input
              type="text"
              required
              value={adminPin}
              onChange={(e) => setAdminPin(e.target.value)}
              className="w-full bg-slate-950 text-xs text-amber-400 font-black tracking-widest p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 max-w-xs"
            />
            <span className="text-[10px] text-slate-500 block mt-1">Usado para desbloquear a tela quando trancada</span>
          </div>

          <div className="pt-3 border-t border-slate-800 text-right">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition"
            >
              Salvar Alterações
            </button>
          </div>
        </form>

        {/* Category Manager (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
          <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800 flex items-center gap-2">
            <Tag className="w-4 h-4 text-amber-400" /> Gestão de Categorias
          </h3>

          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              placeholder="Nova categoria (ex: Antivírus)"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="flex-1 bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
            </button>
          </form>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {data.categories.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
              >
                <span className="text-xs font-bold text-slate-200">{c.name}</span>
                <button
                  onClick={() => {
                    if (confirm(`Excluir a categoria "${c.name}"?`)) {
                      deleteCategory(c.id);
                    }
                  }}
                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition"
                  title="Excluir Categoria"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
