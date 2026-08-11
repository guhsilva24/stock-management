import React from 'react';
import { 
  Package, 
  ShoppingCart, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  DollarSign, 
  TrendingUp, 
  PiggyBank, 
  Receipt, 
  AlertTriangle,
  ArrowUpRight,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useStoreData } from '../lib/dataStore';
import { ActiveTab } from '../types';
import { formatCurrency, getDaysUntilExpiry, formatDateBR } from '../lib/calcHelpers';

interface DashboardViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onOpenNewProduct: () => void;
  onOpenNewSale: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  setActiveTab,
  onOpenNewProduct,
  onOpenNewSale,
}) => {
  const { data } = useStoreData();
  const symbol = data.settings.currency || 'R$';

  // Metrics calculation
  const totalProducts = data.products.length;
  const availableProducts = data.products.filter(p => p.status === 'Em estoque' && p.quantity > 0);
  const availableProductsCount = availableProducts.reduce((acc, p) => acc + p.quantity, 0);
  
  const soldProducts = data.products.filter(p => p.status === 'Vendido' || p.quantity === 0);
  const soldProductsCount = data.sales.reduce((acc, s) => acc + s.quantitySold, 0);

  const nearExpiryProducts = data.products.filter(p => {
    if (p.status === 'Cancelado' || p.status === 'Vendido') return false;
    const days = getDaysUntilExpiry(p.expiryDate);
    return days > 0 && days <= (data.settings.warningDaysThreshold || 7);
  });

  const expiredProducts = data.products.filter(p => {
    if (p.status === 'Cancelado') return false;
    const days = getDaysUntilExpiry(p.expiryDate);
    return days <= 0 || p.status === 'Vencido';
  });

  const lowStockProducts = data.products.filter(p => {
    if (p.status === 'Cancelado' || p.status === 'Vendido') return false;
    return p.quantity > 0 && p.quantity <= (p.minStockAlert || data.settings.defaultMinStock);
  });

  // Financial Stock Valuation
  const totalInvested = data.products.reduce((acc, p) => acc + (p.quantity * p.costPerUnit), 0);
  const potentialRevenue = data.products.reduce((acc, p) => acc + (p.quantity * p.salePrice), 0);
  
  // Calculate potential profit considering fees
  const potentialProfit = data.products.reduce((acc, p) => {
    const rev = p.quantity * p.salePrice;
    const cost = p.quantity * p.costPerUnit;
    const fee = (rev * (p.salesFeePercent / 100)) + (p.fixedFee * p.quantity);
    return acc + (rev - cost - fee);
  }, 0);

  // Current Month Expenses, Sales & Net Profit Realized
  const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
  
  const expensesThisMonth = data.expenses
    .filter(e => e.date.startsWith(currentMonth))
    .reduce((acc, e) => acc + e.totalSpent, 0);

  const salesThisMonthEntries = data.sales.filter(s => s.saleDate.startsWith(currentMonth));
  const salesThisMonth = salesThisMonthEntries.reduce((acc, s) => acc + s.totalRevenue, 0);
  const profitRealizedThisMonth = salesThisMonthEntries.reduce((acc, s) => acc + s.netProfit, 0);

  // Group chart data by last 6 months
  const monthlyDataMap: Record<string, { month: string; vendas: number; gastos: number; lucro: number }> = {};
  
  // Seed last 4 months
  const now = new Date();
  for (let i = 3; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toISOString().substring(0, 7);
    const monthLabel = d.toLocaleString('pt-BR', { month: 'short' }).toUpperCase();
    monthlyDataMap[key] = { month: monthLabel, vendas: 0, gastos: 0, lucro: 0 };
  }

  // Populate from sales
  data.sales.forEach(s => {
    const monthKey = s.saleDate.substring(0, 7);
    if (monthlyDataMap[monthKey]) {
      monthlyDataMap[monthKey].vendas += s.totalRevenue;
      monthlyDataMap[monthKey].lucro += s.netProfit;
    }
  });

  // Populate from expenses
  data.expenses.forEach(e => {
    const monthKey = e.date.substring(0, 7);
    if (monthlyDataMap[monthKey]) {
      monthlyDataMap[monthKey].gastos += e.totalSpent;
    }
  });

  const monthlyChartData = Object.values(monthlyDataMap);

  // Top Selling Products Chart Data
  const productSalesMap: Record<string, { name: string; quantity: number; profit: number }> = {};
  data.sales.forEach(s => {
    if (!productSalesMap[s.productName]) {
      productSalesMap[s.productName] = { name: s.productName, quantity: 0, profit: 0 };
    }
    productSalesMap[s.productName].quantity += s.quantitySold;
    productSalesMap[s.productName].profit += s.netProfit;
  });

  const topSellingProducts = Object.values(productSalesMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const PIE_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Fast Actions */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border border-amber-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wider">
            Imperial Store Operating Panel
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-2">
            Visão Geral do Negócio
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Controle de estoque, fluxo de caixa, alertas de validade e rentabilidade.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto">
          <button
            onClick={onOpenNewProduct}
            className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm transition shadow-lg shadow-amber-500/20 text-center"
          >
            + Adicionar Produto
          </button>
          <button
            onClick={onOpenNewSale}
            className="flex-1 md:flex-none px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-500/20 text-center"
          >
            + Registrar Venda
          </button>
        </div>
      </div>

      {/* Grid of 11 Operational Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
        
        {/* Card 1: Total de produtos em estoque */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Cadastrado</span>
            <Package className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-white">{totalProducts}</p>
            <p className="text-[11px] text-slate-400">Produtos no catálogo</p>
          </div>
        </div>

        {/* Card 2: Produtos disponíveis */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Disponíveis</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-emerald-400">{availableProductsCount}</p>
            <p className="text-[11px] text-slate-400">Unidades em estoque</p>
          </div>
        </div>

        {/* Card 3: Produtos vendidos */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Vendidos</span>
            <ShoppingCart className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-sky-400">{soldProductsCount}</p>
            <p className="text-[11px] text-slate-400">Unidades comercializadas</p>
          </div>
        </div>

        {/* Card 4: Próximos do vencimento */}
        <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30 bg-amber-500/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-semibold">Próx. Vencimento</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-amber-400">{nearExpiryProducts.length}</p>
            <p className="text-[11px] text-slate-400">Vencem em até {data.settings.warningDaysThreshold || 7} dias</p>
          </div>
        </div>

        {/* Card 5: Produtos vencidos */}
        <div className="p-4 rounded-xl bg-slate-900 border border-rose-500/30 bg-rose-500/5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-xs font-semibold">Vencidos</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-rose-400">{expiredProducts.length}</p>
            <p className="text-[11px] text-slate-400">Requerem atenção</p>
          </div>
        </div>

        {/* Card 6: Valor investido no estoque */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Investido no Estoque</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-3">
            <p className="text-lg font-extrabold text-slate-100">{formatCurrency(totalInvested, symbol)}</p>
            <p className="text-[11px] text-slate-400">Custo total dos ativos</p>
          </div>
        </div>

        {/* Card 7: Valor potencial de venda */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Potencial de Venda</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3">
            <p className="text-lg font-extrabold text-emerald-400">{formatCurrency(potentialRevenue, symbol)}</p>
            <p className="text-[11px] text-slate-400">Receita bruta projetada</p>
          </div>
        </div>

        {/* Card 8: Lucro potencial */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Lucro Potencial</span>
            <PiggyBank className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3">
            <p className="text-lg font-extrabold text-amber-400">{formatCurrency(potentialProfit, symbol)}</p>
            <p className="text-[11px] text-slate-400">Após deduções e taxas</p>
          </div>
        </div>

        {/* Card 9: Gastos do Mês */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Gastos Mês</span>
            <Receipt className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-3">
            <p className="text-lg font-extrabold text-rose-400">{formatCurrency(expensesThisMonth, symbol)}</p>
            <p className="text-[11px] text-slate-400">Aportes realizados</p>
          </div>
        </div>

        {/* Card 10: Vendas do Mês */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Vendas Mês</span>
            <ShoppingCart className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3">
            <p className="text-lg font-extrabold text-emerald-400">{formatCurrency(salesThisMonth, symbol)}</p>
            <p className="text-[11px] text-slate-400">Faturamento do mês</p>
          </div>
        </div>

        {/* Card 11: Lucro Realizado Mês */}
        <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/40 bg-amber-500/10 flex flex-col justify-between col-span-2 sm:col-span-1 lg:col-span-2 xl:col-span-2">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-bold uppercase tracking-wider">Lucro Realizado no Mês</span>
            <ArrowUpRight className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-amber-300">{formatCurrency(profitRealizedThisMonth, symbol)}</p>
            <p className="text-xs text-amber-200/80 mt-1">Lucro líquido livre no caixa de vendas efetuadas</p>
          </div>
        </div>

      </div>

      {/* Alert Lists Panel (3 e 7 dias, Vencidos, Estoque Baixo) */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            Central de Alertas & Validades do Estoque
          </h3>
          <button
            onClick={() => setActiveTab('estoque')}
            className="text-xs text-amber-400 hover:underline flex items-center gap-1 font-semibold"
          >
            Gerenciar Estoque <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Urgent Expiry <= 3 Days */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-rose-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Vencendo &le; 3 dias
              </span>
              <span className="text-xs font-black text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded-full">
                {data.products.filter(p => {
                  const d = getDaysUntilExpiry(p.expiryDate);
                  return d > 0 && d <= 3 && p.status !== 'Cancelado' && p.status !== 'Vendido';
                }).length}
              </span>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {data.products
                .filter(p => {
                  const d = getDaysUntilExpiry(p.expiryDate);
                  return d > 0 && d <= 3 && p.status !== 'Cancelado' && p.status !== 'Vendido';
                })
                .map(p => (
                  <div key={p.id} className="p-2 rounded-lg bg-slate-900 text-xs border border-slate-800">
                    <p className="font-semibold text-slate-200">{p.name}</p>
                    <p className="text-[11px] text-rose-400 font-bold mt-0.5">
                      Vence em {getDaysUntilExpiry(p.expiryDate)} dia(s) ({formatDateBR(p.expiryDate)})
                    </p>
                  </div>
                ))}
              {data.products.filter(p => {
                const d = getDaysUntilExpiry(p.expiryDate);
                return d > 0 && d <= 3 && p.status !== 'Cancelado' && p.status !== 'Vendido';
              }).length === 0 && (
                <p className="text-xs text-slate-500 text-center py-3">Nenhum produto urgente!</p>
              )}
            </div>
          </div>

          {/* Attention Expiry <= 7 Days */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Vencendo em 7 dias
              </span>
              <span className="text-xs font-black text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">
                {nearExpiryProducts.length}
              </span>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {nearExpiryProducts.map(p => (
                <div key={p.id} className="p-2 rounded-lg bg-slate-900 text-xs border border-slate-800">
                  <p className="font-semibold text-slate-200">{p.name}</p>
                  <p className="text-[11px] text-amber-400 font-bold mt-0.5">
                    Vence em {getDaysUntilExpiry(p.expiryDate)} dia(s) ({formatDateBR(p.expiryDate)})
                  </p>
                </div>
              ))}
              {nearExpiryProducts.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-3">Sem alertas de 7 dias!</p>
              )}
            </div>
          </div>

          {/* Expired Products */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Já Vencidos
              </span>
              <span className="text-xs font-black text-rose-400 bg-slate-800 px-2 py-0.5 rounded-full">
                {expiredProducts.length}
              </span>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {expiredProducts.map(p => (
                <div key={p.id} className="p-2 rounded-lg bg-slate-900 text-xs border border-rose-500/20">
                  <p className="font-semibold text-slate-200">{p.name}</p>
                  <p className="text-[11px] text-rose-400 font-bold mt-0.5">
                    Venceu em {formatDateBR(p.expiryDate)}
                  </p>
                </div>
              ))}
              {expiredProducts.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-3">Nenhum produto vencido!</p>
              )}
            </div>
          </div>

          {/* Low Stock Products */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-sky-500/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1">
                <Package className="w-3.5 h-3.5" /> Estoque Baixo (&le; {data.settings.defaultMinStock})
              </span>
              <span className="text-xs font-black text-sky-400 bg-sky-500/20 px-2 py-0.5 rounded-full">
                {lowStockProducts.length}
              </span>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {lowStockProducts.map(p => (
                <div key={p.id} className="p-2 rounded-lg bg-slate-900 text-xs border border-slate-800 flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-slate-200">{p.name}</p>
                    <p className="text-[11px] text-slate-400">Resta(m): <span className="text-sky-400 font-bold">{p.quantity} un</span></p>
                  </div>
                  <button
                    onClick={() => setActiveTab('gastos')}
                    className="px-2 py-1 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 text-[10px] font-bold rounded"
                  >
                    Repor
                  </button>
                </div>
              ))}
              {lowStockProducts.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-3">Estoque saudável!</p>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Vendas e Gastos por Mês */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Evolução de Vendas e Gastos (Mês a Mês)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${symbol} ${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  formatter={(value: any) => [`${symbol} ${Number(value).toFixed(2)}`, '']}
                />
                <Bar dataKey="vendas" name="Vendas (Bruto)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="gastos" name="Gastos (Aportes)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Lucro por Mês */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-amber-400" />
            Lucro Realizado por Mês
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyChartData}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${symbol} ${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  formatter={(value: any) => [`${symbol} ${Number(value).toFixed(2)}`, 'Lucro Líquido']}
                />
                <Area type="monotone" dataKey="lucro" name="Lucro Líquido" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Produtos mais vendidos */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-amber-400" />
            Produtos Mais Vendidos (Top Unidades)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topSellingProducts}
                    dataKey="quantity"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, quantity }) => `${name} (${quantity})`}
                  >
                    {topSellingProducts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    formatter={(val: any) => [`${val} unidades vendidas`, 'Qtd']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {topSellingProducts.map((p, idx) => (
                <div key={p.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <span 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} 
                    />
                    <span className="text-xs font-bold text-slate-200">{p.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-amber-400">{p.quantity} un</span>
                    <span className="text-[11px] text-slate-400 block">Lucro: {formatCurrency(p.profit, symbol)}</span>
                  </div>
                </div>
              ))}
              {topSellingProducts.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-4">Nenhuma venda registrada ainda.</p>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
