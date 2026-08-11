import { useState, useEffect } from 'react';
import { AppData, Product, Supplier, Expense, Sale, Category, StoreSettings } from '../types';
import { initialAppData } from './initialData';
import { addDaysToDate, getDaysUntilExpiry } from './calcHelpers';

const STORAGE_KEY = 'imperial_store_data_v1';

let globalData: AppData = initialAppData;
let listeners: Array<(data: AppData) => void> = [];

function notifyListeners() {
  listeners.forEach(fn => fn(globalData));
}

// Recalculate status of products based on quantity & expiry date
function updateProductStatuses(products: Product[], warningDays: number = 7): Product[] {
  return products.map(prod => {
    // Keep manually canceled or reserved if explicit
    if (prod.status === 'Cancelado' || prod.status === 'Reservado') {
      return prod;
    }

    if (prod.quantity <= 0) {
      return { ...prod, status: 'Sem estoque' };
    }

    const daysLeft = getDaysUntilExpiry(prod.expiryDate);
    if (daysLeft <= 0) {
      return { ...prod, status: 'Vencido' };
    }

    if (prod.status === 'Vencido' && daysLeft > 0) {
      return { ...prod, status: 'Em estoque' };
    }

    if (prod.status === 'Sem estoque' && prod.quantity > 0) {
      return { ...prod, status: 'Em estoque' };
    }

    return prod;
  });
}

export function setGlobalData(newData: AppData, syncServer: boolean = true) {
  // Update statuses automatically
  const updatedProducts = updateProductStatuses(
    newData.products,
    newData.settings?.warningDaysThreshold || 7
  );

  globalData = {
    ...newData,
    products: updatedProducts,
  };

  // Local storage fallback
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(globalData));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }

  notifyListeners();

  // Sync to server API
  if (syncServer) {
    fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(globalData),
    }).catch(err => console.error('Failed to sync to server API:', err));
  }
}

// Hook for React components
export function useStoreData() {
  const [data, setData] = useState<AppData>(globalData);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Add listener
    const listener = (updated: AppData) => setData(updated);
    listeners.push(listener);

    // Initial load from server
    fetch('/api/data')
      .then(res => res.json())
      .then((serverData: AppData) => {
        if (serverData && Array.isArray(serverData.products)) {
          setGlobalData(serverData, false);
        }
      })
      .catch(err => {
        console.warn('Could not fetch from server API, checking local storage:', err);
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          try {
            setGlobalData(JSON.parse(cached), false);
          } catch (e) {
            console.error('Invalid cached data:', e);
          }
        }
      })
      .finally(() => setLoading(false));

    return () => {
      listeners = listeners.filter(l => l !== listener);
    };
  }, []);

  // CRUD Helper Methods
  const addProduct = (prodData: Omit<Product, 'id' | 'expiryDate' | 'totalCost'>) => {
    const expiryDate = addDaysToDate(prodData.purchaseDate, prodData.durationDays);
    const totalCost = prodData.quantity * prodData.costPerUnit;
    const newProduct: Product = {
      ...prodData,
      id: `prod-${Date.now()}`,
      expiryDate,
      totalCost,
      initialQuantity: prodData.initialQuantity || prodData.quantity,
    };

    const nextProducts = [newProduct, ...globalData.products];
    setGlobalData({ ...globalData, products: nextProducts });
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const nextProducts = globalData.products.map(p => {
      if (p.id !== id) return p;
      
      const merged = { ...p, ...updates };
      // Recalculate expiry if purchaseDate or durationDays changed
      if (updates.purchaseDate || updates.durationDays !== undefined) {
        merged.expiryDate = addDaysToDate(merged.purchaseDate, merged.durationDays);
      }
      merged.totalCost = merged.quantity * merged.costPerUnit;
      return merged;
    });

    setGlobalData({ ...globalData, products: nextProducts });
  };

  const deleteProduct = (id: string) => {
    const nextProducts = globalData.products.filter(p => p.id !== id);
    setGlobalData({ ...globalData, products: nextProducts });
  };

  const registerSale = (
    productId: string,
    quantitySold: number,
    unitSalePrice?: number,
    saleDate: string = new Date().toISOString().split('T')[0],
    notes?: string
  ) => {
    const product = globalData.products.find(p => p.id === productId);
    if (!product) return;

    const actualPrice = unitSalePrice !== undefined ? unitSalePrice : product.salePrice;
    const totalRevenue = actualPrice * quantitySold;
    const totalCost = product.costPerUnit * quantitySold;
    const feeAmount = (totalRevenue * (product.salesFeePercent / 100)) + (product.fixedFee * quantitySold);
    const netProfit = totalRevenue - totalCost - feeAmount;

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      supplierId: product.supplierId,
      category: product.category,
      saleDate,
      quantitySold,
      unitSalePrice: actualPrice,
      totalRevenue,
      unitCost: product.costPerUnit,
      totalCost,
      feeAmount,
      netProfit,
      notes,
    };

    // Update product quantity
    const newQuantity = Math.max(0, product.quantity - quantitySold);
    const updatedProducts = globalData.products.map(p => {
      if (p.id !== productId) return p;
      return {
        ...p,
        quantity: newQuantity,
        soldAt: newQuantity === 0 ? saleDate : p.soldAt,
      };
    });

    setGlobalData({
      ...globalData,
      products: updatedProducts,
      sales: [newSale, ...globalData.sales],
    });
  };

  const addSupplier = (sup: Omit<Supplier, 'id' | 'createdAt'>) => {
    const newSup: Supplier = {
      ...sup,
      id: `sup-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setGlobalData({
      ...globalData,
      suppliers: [...globalData.suppliers, newSup],
    });
  };

  const updateSupplier = (id: string, updates: Partial<Supplier>) => {
    const updated = globalData.suppliers.map(s => (s.id === id ? { ...s, ...updates } : s));
    setGlobalData({ ...globalData, suppliers: updated });
  };

  const deleteSupplier = (id: string) => {
    setGlobalData({
      ...globalData,
      suppliers: globalData.suppliers.filter(s => s.id !== id),
    });
  };

  const addExpense = (exp: Omit<Expense, 'id'>) => {
    const newExp: Expense = {
      ...exp,
      id: `exp-${Date.now()}`,
    };
    setGlobalData({
      ...globalData,
      expenses: [newExp, ...globalData.expenses],
    });
  };

  const addCategory = (name: string) => {
    if (!name.trim()) return;
    const exists = globalData.categories.some(c => c.name.toLowerCase() === name.trim().toLowerCase());
    if (exists) return;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
    };
    setGlobalData({
      ...globalData,
      categories: [...globalData.categories, newCat],
    });
  };

  const deleteCategory = (id: string) => {
    setGlobalData({
      ...globalData,
      categories: globalData.categories.filter(c => c.id !== id),
    });
  };

  const updateSettings = (updates: Partial<StoreSettings>) => {
    setGlobalData({
      ...globalData,
      settings: { ...globalData.settings, ...updates },
    });
  };

  const addSale = (saleData: Omit<Sale, 'id'>) => {
    const newSale: Sale = {
      ...saleData,
      id: `sale-${Date.now()}`,
    };

    const updatedProducts = globalData.products.map(p => {
      if (p.id !== saleData.productId) return p;
      const newQuantity = Math.max(0, p.quantity - saleData.quantitySold);
      return {
        ...p,
        quantity: newQuantity,
        soldAt: newQuantity === 0 ? saleData.saleDate : p.soldAt,
      };
    });

    setGlobalData({
      ...globalData,
      products: updatedProducts,
      sales: [newSale, ...globalData.sales],
    });
  };

  return {
    data,
    loading,
    addProduct,
    updateProduct,
    deleteProduct,
    registerSale,
    addSale,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addExpense,
    addCategory,
    deleteCategory,
    updateSettings,
  };
}
