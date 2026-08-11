import React, { useState } from 'react';
import { 
  Receipt, 
  Plus, 
  DollarSign, 
  Building2, 
  Calendar, 
  TrendingUp, 
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { useStoreData } from '../lib/dataStore';
import { formatCurrency, formatDateBR, calculateFinancials } from '../lib/calcHelpers';

export const GastosView: React.FC = () => {
  const { data, addExpense } = useStoreData();
  const symbol = data.settings.currency || 'R$';

  const [showForm, setShowForm] = useState(false);

  // Form State
  const [productName, setProductName] = useState('');
  const [supplierId, setSupplierId] = useState(data.suppliers[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().substring(0, 10));
  const [quantity, setQuantity] = useState(10);
  const [unitCost, setUnitCost] = useState(8.0);
  const [plannedSalePrice, setPlannedSalePrice] = useState(15.0);
  const [estimatedFeePercent, setEstimatedFeePercent] = useState(data.settings.defaultFeePercent || 10);
  const [estimatedFixedFee, setEstimatedFixedFee] = useState(data.settings.defaultFixedFee || 0);
  const [notes, setNotes] = useState('');

  // Live Calculations for new expense
  const totalSpent = quantity * unitCost;
  const potentialRevenue = quantity * plannedSalePrice;
  const estimatedFeeAmount = (potentialRevenue * (estimatedFeePercent / 100)) + (estimatedFixedFee * quantity);
  const estimatedProfit = potentialRevenue - totalSpent - estimatedFeeAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim()) return;

    addExpense({
      productName: productName.trim(),
      supplierId,
      date,
      quantity,
      unitCost,
      totalSpent,
      plannedSalePrice,
      estimatedFeePercent,
      estimatedFixedFee,
      estimatedFeeAmount,
      estimatedProfit,
      notes,
    });

    setShowForm(false);
    // Reset
    setProductName('');
  };

  const totalSpentAll = data.expenses.reduce((acc, e) => acc + e.totalSpent, 0);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Receipt className="w-6 h-6 text-rose-400" />
            Controle de Gastos e Aportes
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Registro detalhado de aquisições, investimentos e projeção de retorno
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm transition shadow-lg shadow-rose-500/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          Registrar Novo Gasto
        </button>
      </div>

      {/* Register Expense Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-5 rounded-2xl bg-slate-900 border border-rose-500/30 space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">
            Formulário de Registro de Aporte / Compra
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Produto / Lote *</label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Ex: Paramount+ 30 Dias (Lote 10 un)"
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Fornecedor</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-rose-500"
              >
                {data.suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Data da Compra</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Quantidade</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Valor Unitário ({symbol})</label>
              <input
                type="number"
                step="0.01"
                value={unitCost}
                onChange={(e) => setUnitCost(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-rose-500 font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Preço Venda Planejado ({symbol})</label>
              <input
                type="number"
                step="0.01"
                value={plannedSalePrice}
                onChange={(e) => setPlannedSalePrice(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-emerald-400 font-bold p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Taxa Est. (%)</label>
              <input
                type="number"
                step="0.5"
                value={estimatedFeePercent}
                onChange={(e) => setEstimatedFeePercent(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* Live Potential Summary Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block">Total Investido:</span>
              <span className="text-base font-bold text-rose-400">{formatCurrency(totalSpent, symbol)}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Receita Potencial:</span>
              <span className="text-base font-bold text-emerald-400">{formatCurrency(potentialRevenue, symbol)}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Taxas Estimadas:</span>
              <span className="text-base font-bold text-slate-300">{formatCurrency(estimatedFeeAmount, symbol)}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Lucro Potencial:</span>
              <span className="text-base font-bold text-amber-400">{formatCurrency(estimatedProfit, symbol)}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs shadow-lg shadow-rose-500/20"
            >
              Salvar Registro de Gasto
            </button>
          </div>
        </form>
      )}

      {/* Expenses History Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Receipt className="w-4 h-4 text-rose-400" /> Histórico de Gastos Registrados
          </h3>
          <span className="text-xs text-slate-400">Total Acumulado: <strong className="text-rose-400">{formatCurrency(totalSpentAll, symbol)}</strong></span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-bold">
                <th className="p-3.5 pl-4">Data</th>
                <th className="p-3.5">Produto / Lote</th>
                <th className="p-3.5 text-center">Quantidade</th>
                <th className="p-3.5">Valor Unit</th>
                <th className="p-3.5">Investimento</th>
                <th className="p-3.5">Receita Potencial</th>
                <th className="p-3.5 pr-4 text-right">Lucro Estimado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {data.expenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    Nenhum gasto registrado.
                  </td>
                </tr>
              ) : (
                data.expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-800/40 transition">
                    <td className="p-3.5 pl-4 font-semibold text-slate-300">{formatDateBR(exp.date)}</td>
                    <td className="p-3.5 font-bold text-white">{exp.productName}</td>
                    <td className="p-3.5 text-center font-bold text-amber-400">{exp.quantity} un</td>
                    <td className="p-3.5 text-slate-300">{formatCurrency(exp.unitCost, symbol)}</td>
                    <td className="p-3.5 font-bold text-rose-400">{formatCurrency(exp.totalSpent, symbol)}</td>
                    <td className="p-3.5 font-bold text-emerald-400">{formatCurrency(exp.quantity * exp.plannedSalePrice, symbol)}</td>
                    <td className="p-3.5 pr-4 text-right font-black text-amber-300 text-sm">
                      {formatCurrency(exp.estimatedProfit, symbol)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
