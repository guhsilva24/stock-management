export type ProductStatus = 'Em estoque' | 'Vendido' | 'Reservado' | 'Vencido' | 'Cancelado' | 'Sem estoque';

export interface Product {
  id: string;
  name: string;
  category: string;
  supplierId: string;
  purchaseDate: string; // YYYY-MM-DD
  durationDays: number; // custom number of days (e.g. 7, 30, 45, 60, 90, 180, or any)
  expiryDate: string; // YYYY-MM-DD (calculated automatically)
  quantity: number; // remaining available quantity
  initialQuantity: number;
  costPerUnit: number;
  totalCost: number;
  salePrice: number;
  salesFeePercent: number; // e.g. 10
  fixedFee: number; // e.g. 1.00
  status: ProductStatus;
  notes?: string;
  minStockAlert?: number;
  soldAt?: string; // YYYY-MM-DD
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  platform: string;
  notes?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  productId?: string;
  productName: string;
  supplierId: string;
  date: string; // YYYY-MM-DD
  quantity: number;
  unitCost: number;
  totalSpent: number;
  plannedSalePrice: number;
  estimatedFeePercent: number;
  estimatedFixedFee: number;
  estimatedFeeAmount: number;
  estimatedProfit: number;
  notes?: string;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  supplierId: string;
  category: string;
  saleDate: string; // YYYY-MM-DD
  quantitySold: number;
  unitSalePrice: number;
  totalRevenue: number;
  unitCost: number;
  totalCost: number;
  feeAmount: number;
  netProfit: number;
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface StoreSettings {
  storeName: string;
  currency: string;
  defaultFeePercent: number;
  defaultFixedFee: number;
  defaultMinStock: number;
  warningDaysThreshold: number; // <= 7 days
  urgentDaysThreshold: number; // <= 3 days
  aiPreference?: 'balanced' | 'aggressive' | 'conservative';
  adminPin?: string;
}

export interface AppData {
  products: Product[];
  suppliers: Supplier[];
  expenses: Expense[];
  sales: Sale[];
  categories: Category[];
  settings: StoreSettings;
}

export type ActiveTab = 
  | 'dashboard' 
  | 'estoque' 
  | 'vendas' 
  | 'financeiro' 
  | 'calculadora' 
  | 'fornecedores' 
  | 'gastos' 
  | 'assistente' 
  | 'configuracoes';
