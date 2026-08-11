import React, { useState } from 'react';
import { useStoreData } from './lib/dataStore';
import { ActiveTab, Product } from './types';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { EstoqueView } from './components/EstoqueView';
import { VendasView } from './components/VendasView';
import { FinanceiroView } from './components/FinanceiroView';
import { CalculadoraView } from './components/CalculadoraView';
import { FornecedoresView } from './components/FornecedoresView';
import { GastosView } from './components/GastosView';
import { AssistenteView } from './components/AssistenteView';
import { ConfiguracoesView } from './components/ConfiguracoesView';
import { ProductFormModal } from './components/ProductFormModal';
import { SaleModal } from './components/SaleModal';
import { LockScreen } from './components/LockScreen';

export function App() {
  const { data } = useStoreData();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  
  // Search query state shared between Header and Estoque
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [showProductModal, setShowProductModal] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [showSaleModal, setShowSaleModal] = useState<boolean>(false);
  const [saleProduct, setSaleProduct] = useState<Product | null>(null);

  // Handlers for product modal
  const handleOpenNewProduct = () => {
    setEditingProduct(null);
    setShowProductModal(true);
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setShowProductModal(true);
  };

  // Handlers for sale modal
  const handleOpenSaleModal = (prod?: Product) => {
    setSaleProduct(prod || null);
    setShowSaleModal(true);
  };

  if (isLocked) {
    return <LockScreen onUnlock={() => setIsLocked(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onLockScreen={() => setIsLocked(true)}
        onOpenNewProduct={handleOpenNewProduct}
        onOpenNewSale={() => handleOpenSaleModal()}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full space-y-6">
          
          {activeTab === 'dashboard' && (
            <DashboardView
              setActiveTab={setActiveTab}
              onOpenNewProduct={handleOpenNewProduct}
              onOpenSaleModal={handleOpenSaleModal}
            />
          )}

          {activeTab === 'estoque' && (
            <EstoqueView
              onOpenNewProduct={handleOpenNewProduct}
              onEditProduct={handleEditProduct}
              onOpenSaleModal={handleOpenSaleModal}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          )}

          {activeTab === 'vendas' && (
            <VendasView onOpenSaleModal={() => handleOpenSaleModal()} />
          )}

          {activeTab === 'financeiro' && <FinanceiroView />}

          {activeTab === 'calculadora' && <CalculadoraView />}

          {activeTab === 'fornecedores' && <FornecedoresView />}

          {activeTab === 'gastos' && <GastosView />}

          {activeTab === 'assistente' && <AssistenteView />}

          {activeTab === 'configuracoes' && <ConfiguracoesView />}

        </main>
      </div>

      {/* Product Add / Edit Modal */}
      {showProductModal && (
        <ProductFormModal
          productToEdit={editingProduct}
          onClose={() => setShowProductModal(false)}
        />
      )}

      {/* Sale Modal */}
      {showSaleModal && (
        <SaleModal
          initialProduct={saleProduct}
          onClose={() => setShowSaleModal(false)}
        />
      )}

    </div>
  );
}

export default App;
