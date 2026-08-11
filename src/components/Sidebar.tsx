import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  Calculator, 
  Building2, 
  Receipt, 
  Bot, 
  Settings, 
  Crown,
  X
} from 'lucide-react';
import { ActiveTab } from '../types';
import { useStoreData } from '../lib/dataStore';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const { data } = useStoreData();

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'estoque', label: 'Estoque', icon: <Package className="w-5 h-5" />, badge: data.products.length },
    { id: 'vendas', label: 'Vendas', icon: <ShoppingCart className="w-5 h-5" />, badge: data.sales.length },
    { id: 'financeiro', label: 'Financeiro', icon: <DollarSign className="w-5 h-5" /> },
    { id: 'calculadora', label: 'Calculadora', icon: <Calculator className="w-5 h-5" /> },
    { id: 'fornecedores', label: 'Fornecedores', icon: <Building2 className="w-5 h-5" />, badge: data.suppliers.length },
    { id: 'gastos', label: 'Gastos', icon: <Receipt className="w-5 h-5" /> },
    { id: 'assistente', label: 'Assistente IA', icon: <Bot className="w-5 h-5 text-amber-400" /> },
    { id: 'configuracoes', label: 'Configurações', icon: <Settings className="w-5 h-5" /> },
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    onCloseMobile?.();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => onCloseMobile?.()}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:static'
        }`}
      >
        {/* Brand Header */}
        <div>
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/20">
                <Crown className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white tracking-wider uppercase">
                  IMPERIAL STORE
                </h2>
                <span className="text-[11px] font-medium text-amber-400/90 block">
                  Gestão & Inteligência
                </span>
              </div>
            </div>

            <button
              onClick={() => onCloseMobile?.()}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 font-semibold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={isActive ? 'text-amber-400' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                        isActive
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info card */}
        <div className="p-4 border-t border-slate-800/80">
          <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xs">
              OK
            </div>
            <div className="text-xs">
              <p className="font-semibold text-slate-200">Sistema Conectado</p>
              <p className="text-[11px] text-slate-400">Dados em tempo real</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
