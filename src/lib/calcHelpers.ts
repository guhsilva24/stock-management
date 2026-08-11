// Helper functions for date calculations, expiry checks, and financial metrics

export function addDaysToDate(dateString: string, days: number): string {
  if (!dateString) return new Date().toISOString().split('T')[0];
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + Number(days || 0));
  
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getDaysUntilExpiry(expiryDateString: string): number {
  if (!expiryDateString) return 999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = expiryDateString.split('-').map(Number);
  const expiry = new Date(year, month - 1, day);
  expiry.setHours(0, 0, 0, 0);

  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function formatCurrency(amount: number, symbol: string = 'R$'): string {
  const safeVal = isNaN(amount) ? 0 : amount;
  const formatted = safeVal.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${symbol} ${formatted}`;
}

export function formatDateBR(dateString?: string): string {
  if (!dateString) return '-';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function calculateFinancials(
  salePrice: number,
  cost: number,
  feePercent: number,
  fixedFee: number
) {
  const totalFee = (salePrice * (feePercent / 100)) + fixedFee;
  const netProfit = salePrice - cost - totalFee;
  const marginPercent = salePrice > 0 ? (netProfit / salePrice) * 100 : 0;
  const roiPercent = cost > 0 ? (netProfit / cost) * 100 : 0;

  return {
    salePrice,
    cost,
    feePercent,
    fixedFee,
    totalFee,
    netProfit,
    marginPercent,
    roiPercent,
  };
}
