import React, { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Receipt, 
  PieChart as PieIcon, 
  Calendar, 
  Percent, 
  ArrowUpRight,
  Filter
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar 
} from 'recharts';
import { useStoreData } from '../lib/dataStore';
import { formatCurrency, formatDateBR } from '../lib/calcHelpers';

export const FinanceiroView: React.FC = () => {
  const { data } = useStoreData();
  const symbol = data.settings.currency || 'R$';

  const [periodFilter, setPeriodFilter] = useState<'today' | '7days' | '30days' | 'thisMonth' | 'lastMonth' | 'custom'>('thisMonth');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // Helper date ranges
  const todayStr = new Date().toISOString().substring(0, 10);
  const currentMonthStr = new Date().toISOString().substring(0, 7);

  const getFilteredSales = () => {
    const now = new Date();

    if (periodFilter === 'today') {
      return data.sales.filter(s => s.saleDate === todayStr);
    }
    
    if (periodFilter === '7days') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      const minDate = d.toISOString().substring(0, 10);
      return data.sales.filter(s => s.saleDate >= minDate);
    }

    if (periodFilter === '30days') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      const minDate = d.toISOString().substring(0, 10);
      return data.sales.filter(s => s.saleDate >= minDate);
    }

    if (periodFilter === 'thisMonth') {
      return data.sales.filter(s => s.saleDate.startsWith(currentMonthStr));
    }

    if (periodFilter === 'lastMonth') {
      const d = new Date();
      d.setMonth(d.getMonth() - 1);
      const lastMonthStr = d.toISOString().substring(0, 7);
      return data.sales.filter(s => s.saleDate.startsWith(lastMonthStr));
    }

    if (periodFilter === 'custom') {
      return data.sales.filter(s => {
        if (customStartDate && s.saleDate < customStartDate) return false;
        if (customEndDate && s.saleDate > customEndDate) return false;
        return true;
      });
    }

    return data.sales;
  };

  const filteredSales = getFilteredSales();

  // Metrics
  const totalRevenue = filteredSales.reduce((acc, s) => acc + s.totalRevenue, 0);
  const totalCosts = filteredSales.reduce((acc, s) => acc + s.totalCost, 0);
  const totalFees = filteredSales.reduce((acc, s) => acc + s.feeAmount, 0);
  const totalNetProfit = filteredSales.reduce((acc, s) => acc + s.netProfit, 0);
  const marginPercent = totalRevenue > 0 ? (totalNetProfit / totalRevenue) * 100 : 0;
  const roiPercent = totalCosts > 0 ? (totalNetProfit / totalCosts) * 100 : 0;

  // Chart data per day in filtered period
  const dailyMap: Record<string, { date: string; receita: number; custo: number; taxas: number; lucro: number }> = {};
  filteredSales.forEach(s => {
    if (!dailyMap[s.saleDate]) {
      dailyMap[s.saleDate] = { date: formatDateBR(s.saleDate), receita: 0, custo: 0, taxas: 0, lucro: 0 };
    }
    dailyMap[s.saleDate].receita += s.totalRevenue;
    dailyMap[s.saleDate].custo += s.totalCost;
    dailyMap[s.saleDate].taxas += s.feeAmount;
    dailyMap[s.saleDate].lucro += s.netProfit;
  });

  const dailyChartData = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Period Selector */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-amber-400" />
            Balanço e DRE Financeiro
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Análise detalhada de faturamento, margem operacional e lucratividade líquida
          </p>
        </div>

        {/* Period Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 w-full lg:w-auto">
          {[
            { id: 'today', label: 'Hoje' },
            { id: '7days', label: '7 Dias' },
            { id: '30days', label: '30 Dias' },
            { id: 'thisMonth', label: 'Este Mês' },
            { id: 'lastMonth', label: 'Mês Anterior' },
            { id: 'custom', label: 'Personalizado' },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setPeriodFilter(btn.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                periodFilter === btn.id
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Date Picker Range */}
      {periodFilter === 'custom' && (
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold">Data Inicial:</span>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="bg-slate-950 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold">Data Final:</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="bg-slate-950 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      )}

      {/* 5 Key DRE Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Receita Total */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">1. Receita Bruta</p>
          <p className="text-2xl font-black text-emerald-400 mt-2">{formatCurrency(totalRevenue, symbol)}</p>
          <p className="text-[11px] text-slate-500 mt-1">Total recebido em vendas</p>
        </div>

        {/* Custos */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">2. Custo do Estoque</p>
          <p className="text-2xl font-black text-slate-300 mt-2">{formatCurrency(totalCosts, symbol)}</p>
          <p className="text-[11px] text-slate-500 mt-1">Aquisição de fornecedores</p>
        </div>

        {/* Taxas */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">3. Taxas & Deduções</p>
          <p className="text-2xl font-black text-rose-400 mt-2">{formatCurrency(totalFees, symbol)}</p>
          <p className="text-[11px] text-slate-500 mt-1">Plataformas e intermediadores</p>
        </div>

        {/* Lucro Líquido */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/40 bg-amber-500/10">
          <p className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">4. Lucro Líquido</p>
          <p className="text-2xl font-black text-amber-300 mt-2">{formatCurrency(totalNetProfit, symbol)}</p>
          <p className="text-[11px] text-amber-200/80 mt-1">Receita &minus; Custos &minus; Taxas</p>
        </div>

        {/* Margem Operacional */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">5. Margem & ROI</p>
          <p className="text-2xl font-black text-sky-400 mt-2">{marginPercent.toFixed(1)}%</p>
          <p className="text-[11px] text-slate-400 mt-1">ROI sobre custo: {roiPercent.toFixed(1)}%</p>
        </div>

      </div>

      {/* Financial Evolution Chart */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          Evolução Diária de Receita vs Lucro Líquido
        </h3>
        <div className="h-72">
          {dailyChartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              Nenhum dado financeiro no período selecionado.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyChartData}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${symbol} ${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  formatter={(val: any) => [`${symbol} ${Number(val).toFixed(2)}`, '']}
                />
                <Area type="monotone" dataKey="receita" name="Receita Bruta" stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeWidth={2} />
                <Area type="monotone" dataKey="lucro" name="Lucro Líquido" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

    </div>
  );
};
