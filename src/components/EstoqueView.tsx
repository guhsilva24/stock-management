import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  ShoppingCart, 
  Filter, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Calendar,
  X,
  ChevronDown
} from 'lucide-react';
import { useStoreData } from '../lib/dataStore';
import { Product, ProductStatus } from '../types';
import { formatCurrency, getDaysUntilExpiry, formatDateBR, calculateFinancials } from '../lib/calcHelpers';

interface EstoqueViewProps {
  onOpenNewProduct: () => void;
  onEditProduct: (p: Product) => void;
  onOpenSaleModal: (product: Product) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const EstoqueView: React.FC<EstoqueViewProps> = ({
  onOpenNewProduct,
  onEditProduct,
  onOpenSaleModal,
  searchQuery,
  setSearchQuery,
}) => {
  const { data, deleteProduct } = useStoreData();
  const symbol = data.settings.currency || 'R$';

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSupplier, setSelectedSupplier] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // Supplier Lookup Map
  const supplierMap = new Map(data.suppliers.map(s => [s.id, s.name]));

  // Filter products
  const filteredProducts = data.products.filter(p => {
    // Search matching
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.notes && p.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    // Category matching
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;

    // Supplier matching
    const matchesSupplier = selectedSupplier === 'all' || p.supplierId === selectedSupplier;

    // Status filter matching
    let matchesStatus = true;
    const daysLeft = getDaysUntilExpiry(p.expiryDate);

    if (selectedStatusFilter === 'disponiveis') {
      matchesStatus = (p.status === 'Em estoque' || p.status === 'Reservado') && p.quantity > 0;
    } else if (selectedStatusFilter === 'vendidos') {
      matchesStatus = p.status === 'Vendido' || p.quantity === 0;
    } else if (selectedStatusFilter === 'vencendo') {
      matchesStatus = daysLeft > 0 && daysLeft <= (data.settings.warningDaysThreshold || 7) && p.quantity > 0;
    } else if (selectedStatusFilter === 'vencidos') {
      matchesStatus = daysLeft <= 0 || p.status === 'Vencido';
    }

    return matchesSearch && matchesCategory && matchesSupplier && matchesStatus;
  });

  const getStatusBadge = (product: Product) => {
    const days = getDaysUntilExpiry(product.expiryDate);
    
    if (product.status === 'Cancelado') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">Cancelado</span>;
    }
    if (product.quantity <= 0 || product.status === 'Sem estoque') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">Sem Estoque</span>;
    }
    if (product.status === 'Vendido') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">Vendido</span>;
    }
    if (days <= 0 || product.status === 'Vencido') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Vencido</span>;
    }
    if (days <= 3) {
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse flex items-center gap-1"><Clock className="w-3 h-3" /> {days}d (Urgente)</span>;
    }
    if (days <= (data.settings.warningDaysThreshold || 7)) {
      return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1"><Clock className="w-3 h-3" /> {days}d (Atenção)</span>;
    }

    return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Em Estoque</span>;
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-amber-400" />
            Gerenciamento de Produtos e Estoque
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Exibindo {filteredProducts.length} de {data.products.length} produtos cadastrados
          </p>
        </div>

        <button
          id="btn-add-product-estoque"
          onClick={onOpenNewProduct}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          Adicionar Produto
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Search Bar Input */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar por nome, categoria..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 placeholder-slate-500 pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 transition"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'disponiveis', label: 'Disponíveis' },
              { id: 'vencendo', label: 'Vencendo' },
              { id: 'vencidos', label: 'Vencidos' },
              { id: 'vendidos', label: 'Vendidos' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedStatusFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  selectedStatusFilter === f.id
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

        </div>

        {/* Category & Supplier Selectors */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Categoria:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-950 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todas as Categorias</option>
              {data.categories.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Fornecedor:</span>
            <select
              value={selectedSupplier}
              onChange={(e) => setSelectedSupplier(e.target.value)}
              className="bg-slate-950 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todos os Fornecedores</option>
              {data.suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {(selectedCategory !== 'all' || selectedSupplier !== 'all' || selectedStatusFilter !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedSupplier('all');
                setSelectedStatusFilter('all');
                setSearchQuery('');
              }}
              className="text-amber-400 hover:underline font-semibold ml-auto text-xs"
            >
              Limpar Filtros
            </button>
          )}
        </div>
      </div>

      {/* Product List Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-bold">
                <th className="p-3.5 pl-4">Produto</th>
                <th className="p-3.5">Categoria</th>
                <th className="p-3.5">Fornecedor</th>
                <th className="p-3.5">Validade & Duração</th>
                <th className="p-3.5 text-center">Estoque (Qtd)</th>
                <th className="p-3.5">Custo Unit</th>
                <th className="p-3.5">Preço Venda</th>
                <th className="p-3.5">Lucro Estim.</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 pr-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-500">
                    Nenhum produto encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const fin = calculateFinancials(p.salePrice, p.costPerUnit, p.salesFeePercent, p.fixedFee);
                  const supplierName = supplierMap.get(p.supplierId) || 'Não especificado';

                  return (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition">
                      
                      {/* Name */}
                      <td className="p-3.5 pl-4 font-bold text-white">
                        <p className="text-xs sm:text-sm">{p.name}</p>
                        {p.notes && <p className="text-[11px] font-normal text-slate-400 truncate max-w-xs">{p.notes}</p>}
                      </td>

                      {/* Category */}
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/80 font-medium text-[11px]">
                          {p.category}
                        </span>
                      </td>

                      {/* Supplier */}
                      <td className="p-3.5 text-slate-300 font-medium">
                        {supplierName}
                      </td>

                      {/* Validity & Custom Duration Days */}
                      <td className="p-3.5">
                        <p className="font-semibold text-slate-200">{formatDateBR(p.expiryDate)}</p>
                        <p className="text-[11px] text-amber-400/90 font-medium">
                          {p.durationDays} dias de duração (compra: {formatDateBR(p.purchaseDate)})
                        </p>
                      </td>

                      {/* Quantity */}
                      <td className="p-3.5 text-center">
                        <span className={`text-sm font-black px-2.5 py-1 rounded-lg ${
                          p.quantity <= (p.minStockAlert || 5)
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-slate-800 text-amber-400'
                        }`}>
                          {p.quantity} un
                        </span>
                      </td>

                      {/* Cost */}
                      <td className="p-3.5 font-medium text-slate-400">
                        {formatCurrency(p.costPerUnit, symbol)}
                      </td>

                      {/* Sale Price */}
                      <td className="p-3.5 font-bold text-emerald-400">
                        {formatCurrency(p.salePrice, symbol)}
                      </td>

                      {/* Net Profit */}
                      <td className="p-3.5 font-bold text-amber-400">
                        {formatCurrency(fin.netProfit, symbol)}
                        <span className="text-[10px] block text-slate-400 font-normal">
                          Margem: {fin.marginPercent.toFixed(1)}%
                        </span>
                      </td>

                      {/* Status */}
                      <td className="p-3.5">
                        {getStatusBadge(p)}
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 pr-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          {/* Quick Sale Button */}
                          <button
                            onClick={() => onOpenSaleModal(p)}
                            disabled={p.quantity <= 0 || p.status === 'Cancelado'}
                            className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 transition disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Registrar Venda Deste Produto"
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </button>

                          {/* Edit Button */}
                          <button
                            onClick={() => onEditProduct(p)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                            title="Editar Produto"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() => {
                              if (confirm(`Tem certeza que deseja excluir "${p.name}"?`)) {
                                deleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"
                            title="Excluir Produto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                        </div>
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
