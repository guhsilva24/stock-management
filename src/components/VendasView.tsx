import React, { useState } from 'react';
import { 
  ShoppingCart, 
  TrendingUp, 
  PlusCircle, 
  Calendar, 
  DollarSign, 
  Search, 
  Tag, 
  Building2,
  Trash2
} from 'lucide-react';
import { useStoreData } from '../lib/dataStore';
import { formatCurrency, formatDateBR } from '../lib/calcHelpers';

interface VendasViewProps {
  onOpenSaleModal: () => void;
}

export const VendasView: React.FC<VendasViewProps> = ({ onOpenSaleModal }) => {
  const { data } = useStoreData();
  const symbol = data.settings.currency || 'R$';
  const [searchQuery, setSearchQuery] = useState('');

  // Date helpers
  const todayStr = new Date().toISOString().substring(0, 10);
  const currentMonthStr = new Date().toISOString().substring(0, 7);

  // Calculate 7 days ago
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().substring(0, 10);

  // Totals
  const salesToday = data.sales.filter(s => s.saleDate === todayStr);
  const revenueToday = salesToday.reduce((acc, s) => acc + s.totalRevenue, 0);

  const salesWeek = data.sales.filter(s => s.saleDate >= sevenDaysAgoStr);
  const revenueWeek = salesWeek.reduce((acc, s) => acc + s.totalRevenue, 0);

  const salesMonth = data.sales.filter(s => s.saleDate.startsWith(currentMonthStr));
  const revenueMonth = salesMonth.reduce((acc, s) => acc + s.totalRevenue, 0);

  const totalRevenue = data.sales.reduce((acc, s) => acc + s.totalRevenue, 0);
  const totalCost = data.sales.reduce((acc, s) => acc + s.totalCost, 0);
  const totalFees = data.sales.reduce((acc, s) => acc + s.feeAmount, 0);
  const totalNetProfit = data.sales.reduce((acc, s) => acc + s.netProfit, 0);

  const supplierMap = new Map(data.suppliers.map(sup => [sup.id, sup.name]));

  // Filter sales
  const filteredSales = data.sales.filter(s => {
    return (
      s.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.saleDate.includes(searchQuery)
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-emerald-400" />
            Controle e Registro de Vendas
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Histórico completo de transações, faturamento e lucro realizado
          </p>
        </div>

        <button
          onClick={onOpenSaleModal}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-sm transition shadow-lg shadow-emerald-500/20 flex items-center gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Registrar Venda
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        
        {/* Vendas Hoje */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Vendas Hoje</p>
          <p className="text-base sm:text-lg font-black text-emerald-400 mt-1">{formatCurrency(revenueToday, symbol)}</p>
          <p className="text-[10px] text-slate-500">{salesToday.length} transação(ões)</p>
        </div>

        {/* Vendas Semana */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Últimos 7 Dias</p>
          <p className="text-base sm:text-lg font-black text-emerald-400 mt-1">{formatCurrency(revenueWeek, symbol)}</p>
          <p className="text-[10px] text-slate-500">{salesWeek.length} transação(ões)</p>
        </div>

        {/* Vendas Mês */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Vendas Mês</p>
          <p className="text-base sm:text-lg font-black text-emerald-400 mt-1">{formatCurrency(revenueMonth, symbol)}</p>
          <p className="text-[10px] text-slate-500">{salesMonth.length} transação(ões)</p>
        </div>

        {/* Receita Total */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Receita Total</p>
          <p className="text-base sm:text-lg font-black text-white mt-1">{formatCurrency(totalRevenue, symbol)}</p>
          <p className="text-[10px] text-slate-500">Faturamento acumulado</p>
        </div>

        {/* Custos Totais */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Custos Totais</p>
          <p className="text-base sm:text-lg font-black text-slate-300 mt-1">{formatCurrency(totalCost, symbol)}</p>
          <p className="text-[10px] text-slate-500">Aquisitivo de produtos</p>
        </div>

        {/* Taxas Totais */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] font-bold text-slate-400 uppercase">Taxas Pagas</p>
          <p className="text-base sm:text-lg font-black text-rose-400 mt-1">{formatCurrency(totalFees, symbol)}</p>
          <p className="text-[10px] text-slate-500">Taxas e impostos</p>
        </div>

        {/* Lucro Líquido Realizado */}
        <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/30 bg-amber-500/10 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-extrabold text-amber-400 uppercase">Lucro Líquido</p>
          <p className="text-base sm:text-lg font-black text-amber-300 mt-1">{formatCurrency(totalNetProfit, symbol)}</p>
          <p className="text-[10px] text-amber-200/80">Lucro livre em caixa</p>
        </div>

      </div>

      {/* Filter & Search */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar venda por produto, categoria, data..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 text-xs text-slate-200 placeholder-slate-500 pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        <p className="text-xs text-slate-400 hidden sm:block">
          Mostrando {filteredSales.length} de {data.sales.length} vendas
        </p>
      </div>

      {/* Sales Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-bold">
                <th className="p-3.5 pl-4">Data</th>
                <th className="p-3.5">Produto</th>
                <th className="p-3.5">Categoria</th>
                <th className="p-3.5 text-center">Qtd Vendida</th>
                <th className="p-3.5">Preço Unit</th>
                <th className="p-3.5">Receita Total</th>
                <th className="p-3.5">Custo Total</th>
                <th className="p-3.5">Taxas</th>
                <th className="p-3.5 pr-4 text-right">Lucro Líquido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-500">
                    Nenhuma venda registrada ainda.
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => {
                  const supplierName = supplierMap.get(s.supplierId) || 'Não informado';

                  return (
                    <tr key={s.id} className="hover:bg-slate-800/40 transition">
                      
                      {/* Date */}
                      <td className="p-3.5 pl-4 font-semibold text-slate-300 whitespace-nowrap">
                        {formatDateBR(s.saleDate)}
                      </td>

                      {/* Product */}
                      <td className="p-3.5 font-bold text-white">
                        <p className="text-xs sm:text-sm">{s.productName}</p>
                        <p className="text-[11px] font-normal text-slate-400">Fornecedor: {supplierName}</p>
                      </td>

                      {/* Category */}
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-medium text-[11px]">
                          {s.category}
                        </span>
                      </td>

                      {/* Qtd */}
                      <td className="p-3.5 text-center font-bold text-amber-400">
                        {s.quantitySold} un
                      </td>

                      {/* Price */}
                      <td className="p-3.5 font-medium text-slate-300">
                        {formatCurrency(s.unitSalePrice, symbol)}
                      </td>

                      {/* Revenue */}
                      <td className="p-3.5 font-bold text-emerald-400">
                        {formatCurrency(s.totalRevenue, symbol)}
                      </td>

                      {/* Cost */}
                      <td className="p-3.5 text-slate-400 font-medium">
                        {formatCurrency(s.totalCost, symbol)}
                      </td>

                      {/* Fees */}
                      <td className="p-3.5 text-rose-400 font-medium">
                        {formatCurrency(s.feeAmount, symbol)}
                      </td>

                      {/* Net Profit */}
                      <td className="p-3.5 pr-4 text-right font-black text-amber-300 text-sm">
                        {formatCurrency(s.netProfit, symbol)}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
