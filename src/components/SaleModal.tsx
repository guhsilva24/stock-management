import React, { useState } from 'react';
import { X, ShoppingCart, DollarSign, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStoreData } from '../lib/dataStore';
import { Product } from '../types';
import { formatCurrency, calculateFinancials } from '../lib/calcHelpers';

interface SaleModalProps {
  initialProduct?: Product | null;
  onClose: () => void;
}

export const SaleModal: React.FC<SaleModalProps> = ({ initialProduct, onClose }) => {
  const { data, addSale } = useStoreData();
  const symbol = data.settings.currency || 'R$';

  const availableProducts = data.products.filter(p => p.quantity > 0 && p.status !== 'Cancelado');

  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialProduct?.id || availableProducts[0]?.id || ''
  );

  const selectedProduct = data.products.find(p => p.id === selectedProductId) || availableProducts[0];

  const [quantitySold, setQuantitySold] = useState<number>(1);
  const [unitSalePrice, setUnitSalePrice] = useState<number>(selectedProduct?.salePrice || 18.0);
  const [saleDate, setSaleDate] = useState<string>(new Date().toISOString().substring(0, 10));

  // Update unit sale price when product selection changes
  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = data.products.find(p => p.id === prodId);
    if (prod) {
      setUnitSalePrice(prod.salePrice);
      setQuantitySold(1);
    }
  };

  // Financial calculations for the sale
  const cost = selectedProduct ? selectedProduct.costPerUnit : 0;
  const feePercent = selectedProduct ? selectedProduct.salesFeePercent : 10;
  const fixedFee = selectedProduct ? selectedProduct.fixedFee : 0;

  const finUnit = calculateFinancials(unitSalePrice, cost, feePercent, fixedFee);

  const totalRevenue = quantitySold * unitSalePrice;
  const totalCost = quantitySold * cost;
  const totalFeeAmount = quantitySold * finUnit.totalFee;
  const totalNetProfit = quantitySold * finUnit.netProfit;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    if (quantitySold > selectedProduct.quantity) {
      alert(`Quantidade indisponível! Estoque atual: ${selectedProduct.quantity} unidades.`);
      return;
    }

    addSale({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      category: selectedProduct.category,
      supplierId: selectedProduct.supplierId,
      saleDate,
      quantitySold,
      unitSalePrice,
      totalRevenue,
      unitCost: cost,
      totalCost,
      feeAmount: totalFeeAmount,
      netProfit: totalNetProfit,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Registrar Nova Venda</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {availableProducts.length === 0 ? (
          <div className="p-8 text-center text-slate-400 space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
            <p className="text-xs">Não há produtos com estoque disponível para venda.</p>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs"
            >
              Fechar
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Select Product */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Selecione o Produto *</label>
              <select
                value={selectedProductId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full bg-slate-950 text-xs text-white p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500 font-bold"
              >
                {availableProducts.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.quantity} un disponíveis) &mdash; {formatCurrency(p.salePrice, symbol)}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity & Price */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Qtd Vendida</label>
                <input
                  type="number"
                  min="1"
                  max={selectedProduct?.quantity || 1}
                  required
                  value={quantitySold}
                  onChange={(e) => setQuantitySold(Number(e.target.value))}
                  className="w-full bg-slate-950 text-xs text-emerald-400 font-black p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Preço Unitário ({symbol})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={unitSalePrice}
                  onChange={(e) => setUnitSalePrice(Number(e.target.value))}
                  className="w-full bg-slate-950 text-xs text-emerald-400 font-black p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Data da Venda</label>
              <input
                type="date"
                required
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Live Financial Balance */}
            <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Receita Bruta Total:</span>
                <span className="font-bold text-emerald-400">{formatCurrency(totalRevenue, symbol)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>(-) Custo Total Estoque:</span>
                <span>{formatCurrency(totalCost, symbol)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>(-) Taxas de Venda Estimadas:</span>
                <span className="text-rose-400">{formatCurrency(totalFeeAmount, symbol)}</span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between font-black text-sm">
                <span className="text-amber-400">Lucro Líquido em Caixa:</span>
                <span className="text-amber-300">{formatCurrency(totalNetProfit, symbol)}</span>
              </div>
            </div>

            {/* Actions */}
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
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
              >
                Confirmar Venda
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
