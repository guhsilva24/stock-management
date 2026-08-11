import React, { useState, useEffect } from 'react';
import { X, Calendar, Calculator, Package, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStoreData } from '../lib/dataStore';
import { Product, ProductStatus } from '../types';
import { addDaysToDate, formatDateBR, calculateFinancials } from '../lib/calcHelpers';

interface ProductFormModalProps {
  productToEdit?: Product | null;
  onClose: () => void;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  productToEdit,
  onClose,
}) => {
  const { data, addProduct, updateProduct } = useStoreData();
  const symbol = data.settings.currency || 'R$';

  const todayStr = new Date().toISOString().substring(0, 10);

  // Form States
  const [name, setName] = useState(productToEdit?.name || '');
  const [category, setCategory] = useState(productToEdit?.category || data.categories[0]?.name || 'Streaming');
  const [supplierId, setSupplierId] = useState(productToEdit?.supplierId || data.suppliers[0]?.id || '');
  const [purchaseDate, setPurchaseDate] = useState(productToEdit?.purchaseDate || todayStr);
  const [durationDays, setDurationDays] = useState<number>(productToEdit?.durationDays || 30);
  
  const [quantity, setQuantity] = useState<number>(productToEdit?.quantity || 10);
  const [costPerUnit, setCostPerUnit] = useState<number>(productToEdit?.costPerUnit || 8.0);
  const [salePrice, setSalePrice] = useState<number>(productToEdit?.salePrice || 18.0);
  const [salesFeePercent, setSalesFeePercent] = useState<number>(productToEdit?.salesFeePercent || data.settings.defaultFeePercent || 10);
  const [fixedFee, setFixedFee] = useState<number>(productToEdit?.fixedFee || data.settings.defaultFixedFee || 0);
  const [status, setStatus] = useState<ProductStatus>(productToEdit?.status || 'Em estoque');
  const [notes, setNotes] = useState(productToEdit?.notes || '');
  const [minStockAlert, setMinStockAlert] = useState<number>(productToEdit?.minStockAlert || data.settings.defaultMinStock || 5);

  // Live calculated Expiry Date
  const calculatedExpiryDate = addDaysToDate(purchaseDate, durationDays);
  const totalCostPaid = quantity * costPerUnit;

  // Financial preview
  const fin = calculateFinancials(salePrice, costPerUnit, salesFeePercent, fixedFee);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (productToEdit) {
      updateProduct(productToEdit.id, {
        name: name.trim(),
        category,
        supplierId,
        purchaseDate,
        durationDays: Number(durationDays),
        quantity: Number(quantity),
        costPerUnit: Number(costPerUnit),
        salePrice: Number(salePrice),
        salesFeePercent: Number(salesFeePercent),
        fixedFee: Number(fixedFee),
        status,
        notes: notes.trim(),
        minStockAlert: Number(minStockAlert),
      });
    } else {
      addProduct({
        name: name.trim(),
        category,
        supplierId,
        purchaseDate,
        durationDays: Number(durationDays),
        quantity: Number(quantity),
        initialQuantity: Number(quantity),
        costPerUnit: Number(costPerUnit),
        salePrice: Number(salePrice),
        salesFeePercent: Number(salesFeePercent),
        fixedFee: Number(fixedFee),
        status,
        notes: notes.trim(),
        minStockAlert: Number(minStockAlert),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
              <Package className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              {productToEdit ? 'Editar Produto / Assinatura' : 'Cadastrar Novo Produto no Estoque'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Nome & Categoria */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-300 block mb-1">Nome do Produto / Assinatura *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Paramount+ 30 Dias ou Canva Pro"
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              >
                {data.categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Fornecedor */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">Fornecedor Associado</label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
            >
              {data.suppliers.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.platform})</option>
              ))}
            </select>
          </div>

          {/* Custom Duration & Automatic Expiry Calculation */}
          <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> Controle de Validade Personalizado
              </span>
              <span className="text-xs font-extrabold text-amber-300 bg-amber-500/20 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                Vencimento: {formatDateBR(calculatedExpiryDate)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Data da Compra</label>
                <input
                  type="date"
                  required
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full bg-slate-900 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Duração em Dias (Qualquer Número)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  placeholder="Ex: 7, 30, 45, 60, 90, 180..."
                  className="w-full bg-slate-900 text-xs text-amber-400 font-extrabold p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Duration Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
              <span className="text-slate-400">Atalhos rápidos:</span>
              {[7, 30, 45, 60, 90, 180, 365].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDurationDays(d)}
                  className={`px-2.5 py-1 rounded-lg font-bold border transition ${
                    durationDays === d
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>

          {/* Quantidade & Preços */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Qtd Comprada</label>
              <input
                type="number"
                min="0"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Custo por Unidade ({symbol})</label>
              <input
                type="number"
                step="0.01"
                required
                value={costPerUnit}
                onChange={(e) => setCostPerUnit(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Preço de Venda ({symbol})</label>
              <input
                type="number"
                step="0.01"
                required
                value={salePrice}
                onChange={(e) => setSalePrice(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-emerald-400 font-bold p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Taxa Venda (%)</label>
              <input
                type="number"
                step="0.5"
                value={salesFeePercent}
                onChange={(e) => setSalesFeePercent(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Status & Observações */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Status do Produto</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 font-semibold"
              >
                <option value="Em estoque">Em estoque</option>
                <option value="Vendido">Vendido</option>
                <option value="Reservado">Reservado</option>
                <option value="Vencido">Vencido</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-300 block mb-1">Observações (E-mail, telas, PINs)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Tela 2 PIN 8899 / Ativação no e-mail do cliente"
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Financial Preview Bar */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-slate-400">Total Pago no Lote:</span>
              <span className="font-bold text-white ml-1">{symbol} {totalCostPaid.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-slate-400">Lucro Unitário Líquido:</span>
              <span className="font-bold text-amber-400 ml-1">{symbol} {fin.netProfit.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-slate-400">Margem:</span>
              <span className="font-bold text-emerald-400 ml-1">{fin.marginPercent.toFixed(1)}%</span>
            </div>
          </div>

          {/* Submit buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20"
            >
              {productToEdit ? 'Salvar Alterações' : 'Salvar Produto no Estoque'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
