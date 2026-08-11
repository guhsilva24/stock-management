import React, { useState } from 'react';
import { 
  Store, 
  Search, 
  Bell, 
  Lock, 
  Unlock, 
  PlusCircle, 
  TrendingUp, 
  AlertTriangle,
  Menu
} from 'lucide-react';
import { useStoreData } from '../lib/dataStore';
import { ActiveTab } from '../types';
import { getDaysUntilExpiry, formatCurrency } from '../lib/calcHelpers';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onLockScreen: () => void;
  onOpenNewProduct?: () => void;
  onOpenNewSale?: () => void;
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onLockScreen,
  onOpenNewProduct,
  onOpenNewSale,
  onToggleMobileSidebar,
}) => {
  const { data, updateSettings } = useStoreData();
  const [showAlertsPopover, setShowAlertsPopover] = useState(false);

  // Compute urgent alerts
  const urgentAlerts = data.products.filter(p => {
    if (p.status === 'Cancelado' || p.status === 'Vendido') return false;
    const days = getDaysUntilExpiry(p.expiryDate);
    return days <= (data.settings.warningDaysThreshold || 7) || p.quantity <= (p.minStockAlert || data.settings.defaultMinStock);
  });

  const tabTitles: Record<ActiveTab, { title: string; subtitle: string }> = {
    dashboard: { title: 'Dashboard Geral', subtitle: 'Resumo completo das operações e métricas em tempo real' },
    estoque: { title: 'Controle de Estoque', subtitle: 'Gestão de produtos, validades e disponibilidades' },
    vendas: { title: 'Registro de Vendas', subtitle: 'Histórico de transações, receitas e lucros realizados' },
    financeiro: { title: 'Análise Financeira', subtitle: 'Balanço de receitas, custos, taxas e margens de lucro' },
    calculadora: { title: 'Calculadora de Precificação', subtitle: 'Simulação manual e sugestão inteligente de preços com IA' },
    fornecedores: { title: 'Gestão de Fornecedores', subtitle: 'Controle de fornecedores, compras e histórico' },
    gastos: { title: 'Controle de Gastos', subtitle: 'Registro de compras, aportes e potencial de vendas' },
    assistente: { title: 'Assistente Imperial IA', subtitle: 'Inteligência artificial analisando seus dados reais do negócio' },
    configuracoes: { title: 'Configurações do Sistema', subtitle: 'Personalização da loja, taxas, categorias e alertas' },
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        
        {/* Left Section: Mobile Menu Toggle & Title */}
        <div className="flex items-center gap-3">
          <button
            id="btn-toggle-mobile-sidebar"
            onClick={onToggleMobileSidebar}
            className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
            title="Abrir Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold shadow-sm">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                {tabTitles[activeTab]?.title}
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">
                {tabTitles[activeTab]?.subtitle}
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar & Fast Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Quick Search */}
          <div className="relative hidden md:block w-48 lg:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              id="header-search-input"
              type="text"
              placeholder="Pesquisar no sistema..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800/80 text-xs text-slate-200 placeholder-slate-500 pl-9 pr-3 py-2 rounded-lg border border-slate-700/60 focus:outline-none focus:border-amber-500 transition"
            />
          </div>

          {/* New Product Button */}
          <button
            id="btn-header-add-product"
            onClick={onOpenNewProduct}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs sm:text-sm transition shadow-sm shadow-amber-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Novo Produto</span>
          </button>

          {/* New Sale Button */}
          <button
            id="btn-header-add-sale"
            onClick={onOpenNewSale}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs sm:text-sm transition shadow-sm shadow-emerald-500/20"
          >
            <TrendingUp className="w-4 h-4" />
            <span className="hidden sm:inline">Nova Venda</span>
          </button>

          {/* Alerts Bell Popover */}
          <div className="relative">
            <button
              id="btn-header-alerts"
              onClick={() => setShowAlertsPopover(!showAlertsPopover)}
              className="relative p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
              title="Alertas"
            >
              <Bell className="w-5 h-5" />
              {urgentAlerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center animate-pulse">
                  {urgentAlerts.length}
                </span>
              )}
            </button>

            {/* Alerts Dropdown */}
            {showAlertsPopover && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 p-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    Alertas do Estoque ({urgentAlerts.length})
                  </h3>
                  <button
                    onClick={() => setShowAlertsPopover(false)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Fechar
                  </button>
                </div>

                <div className="mt-3 max-h-64 overflow-y-auto space-y-2 pr-1">
                  {urgentAlerts.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">
                      Nenhum alerta crítico no momento!
                    </p>
                  ) : (
                    urgentAlerts.map(p => {
                      const days = getDaysUntilExpiry(p.expiryDate);
                      const isExpired = days <= 0;
                      const isLowStock = p.quantity <= (p.minStockAlert || data.settings.defaultMinStock);

                      return (
                        <div
                          key={p.id}
                          className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-start justify-between gap-2"
                        >
                          <div>
                            <p className="text-xs font-semibold text-slate-200">{p.name}</p>
                            <p className="text-[11px] text-slate-400">
                              Qtd: <span className="font-bold text-white">{p.quantity}</span> | Vence: {p.expiryDate}
                            </p>
                          </div>
                          <div className="text-right">
                            {isExpired && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                                Vencido
                              </span>
                            )}
                            {!isExpired && days <= 3 && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                                {days} dias restantes
                              </span>
                            )}
                            {isLowStock && (
                              <span className="block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">
                                Estoque Baixo
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800 text-center">
                  <button
                    onClick={() => {
                      setActiveTab('estoque');
                      setShowAlertsPopover(false);
                    }}
                    className="text-xs text-amber-400 hover:underline font-medium"
                  >
                    Ver Estoque Completo &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Lock Screen Toggle */}
          <button
            id="btn-header-lock"
            onClick={onLockScreen}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition"
            title="Bloquear Painel com PIN"
          >
            <Lock className="w-5 h-5" />
          </button>

        </div>
      </div>
    </header>
  );
};
