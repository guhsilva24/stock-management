import React, { useState } from 'react';
import { 
  Building2, 
  Plus, 
  ExternalLink, 
  Package, 
  PhoneCall, 
  Search, 
  Edit3, 
  Trash2, 
  Eye, 
  X,
  DollarSign,
  History
} from 'lucide-react';
import { useStoreData } from '../lib/dataStore';
import { Supplier } from '../types';
import { formatCurrency, formatDateBR } from '../lib/calcHelpers';

export const FornecedoresView: React.FC = () => {
  const { data, addSupplier, updateSupplier, deleteSupplier } = useStoreData();
  const symbol = data.settings.currency || 'R$';

  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [selectedDetailSupplier, setSelectedDetailSupplier] = useState<Supplier | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formPlatform, setFormPlatform] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const openNewModal = () => {
    setEditingSupplier(null);
    setFormName('');
    setFormContact('');
    setFormPlatform('');
    setFormNotes('');
    setShowAddModal(true);
  };

  const openEditModal = (sup: Supplier) => {
    setEditingSupplier(sup);
    setFormName(sup.name);
    setFormContact(sup.contact);
    setFormPlatform(sup.platform);
    setFormNotes(sup.notes || '');
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingSupplier) {
      updateSupplier(editingSupplier.id, {
        name: formName.trim(),
        contact: formContact.trim(),
        platform: formPlatform.trim(),
        notes: formNotes.trim(),
      });
    } else {
      addSupplier({
        name: formName.trim(),
        contact: formContact.trim(),
        platform: formPlatform.trim(),
        notes: formNotes.trim(),
      });
    }

    setShowAddModal(false);
  };

  // Filter suppliers
  const filteredSuppliers = data.suppliers.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.platform.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.contact.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-amber-400" />
            Gestão de Fornecedores & Parceiros
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Cadastro de fornecedores, plataformas B2B e histórico de aquisições
          </p>
        </div>

        <button
          onClick={openNewModal}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          Cadastrar Fornecedor
        </button>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar fornecedor, contato ou site..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 text-xs text-slate-200 placeholder-slate-500 pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 transition"
          />
        </div>
      </div>

      {/* Supplier Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSuppliers.map((sup) => {
          // Calculate supplier stats
          const supProducts = data.products.filter(p => p.supplierId === sup.id);
          const totalProductsCount = supProducts.length;
          const totalUnitsBought = supProducts.reduce((acc, p) => acc + (p.initialQuantity || p.quantity), 0);
          const totalSpent = supProducts.reduce((acc, p) => acc + p.totalCost, 0);

          return (
            <div key={sup.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-4">
              
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-black text-white">{sup.name}</h3>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(sup)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      title="Editar"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Excluir o fornecedor "${sup.name}"?`)) {
                          deleteSupplier(sup.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-400">
                  <p className="flex items-center gap-1.5">
                    <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
                    {sup.contact || 'Sem contato cadastrado'}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                    {sup.platform || 'Sem plataforma informada'}
                  </p>
                  {sup.notes && (
                    <p className="text-[11px] text-slate-500 italic pt-1">"{sup.notes}"</p>
                  )}
                </div>
              </div>

              {/* Stats & Details Action */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 block">Produtos</span>
                    <span className="font-bold text-white">{totalProductsCount}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 block">Unidades</span>
                    <span className="font-bold text-amber-400">{totalUnitsBought} un</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 block">Total Gasto</span>
                    <span className="font-bold text-emerald-400 text-[11px]">{formatCurrency(totalSpent, symbol)}</span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedDetailSupplier(sup)}
                  className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Ver Histórico de Compras
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">
                {editingSupplier ? 'Editar Fornecedor' : 'Cadastrar Novo Fornecedor'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Nome do Fornecedor *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ex: Digital Master Tech"
                  className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Contato (WhatsApp / Telegram / E-mail)</label>
                <input
                  type="text"
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  placeholder="Ex: (11) 98877-6655 / suporte@digital.com"
                  className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Plataforma / Site / Painel B2B</label>
                <input
                  type="text"
                  value={formPlatform}
                  onChange={(e) => setFormPlatform(e.target.value)}
                  placeholder="Ex: https://digitalmaster.com.br"
                  className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Observações</label>
                <textarea
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Informações adicionais, prazos de entrega, chaves de API..."
                  className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20"
                >
                  Salvar Fornecedor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Purchase Details Modal */}
      {selectedDetailSupplier && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-amber-400" />
                  {selectedDetailSupplier.name}
                </h3>
                <p className="text-xs text-slate-400">Histórico de compras e catálogo do fornecedor</p>
              </div>
              <button onClick={() => setSelectedDetailSupplier(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Products bought list */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Package className="w-4 h-4 text-amber-400" /> Produtos Adquiridos Deste Fornecedor
              </h4>

              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {data.products
                  .filter(p => p.supplierId === selectedDetailSupplier.id)
                  .map(p => (
                    <div key={p.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">{p.name}</p>
                        <p className="text-[11px] text-slate-400">
                          Data Compra: {formatDateBR(p.purchaseDate)} | Duração: {p.durationDays} dias
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-black text-amber-400">{p.quantity} un em estoque</p>
                        <p className="text-[11px] text-slate-400">Custo: {formatCurrency(p.costPerUnit, symbol)}</p>
                      </div>
                    </div>
                  ))}

                {data.products.filter(p => p.supplierId === selectedDetailSupplier.id).length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-6">
                    Nenhum produto associado a este fornecedor.
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 text-right">
              <button
                onClick={() => setSelectedDetailSupplier(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
