import React, { useState } from 'react';
import { 
  Calculator, 
  Sparkles, 
  DollarSign, 
  CheckCircle2, 
  HelpCircle, 
  RefreshCw,
  Percent,
  TrendingUp,
  Sliders
} from 'lucide-react';
import { useStoreData } from '../lib/dataStore';
import { formatCurrency, calculateFinancials } from '../lib/calcHelpers';

export const CalculadoraView: React.FC = () => {
  const { data } = useStoreData();
  const symbol = data.settings.currency || 'R$';

  // State inputs
  const [useAI, setUseAI] = useState<boolean>(true);
  const [productName, setProductName] = useState<string>('Paramount+ 30 Dias');
  const [cost, setCost] = useState<number>(10.0);
  const [platformFeePercent, setPlatformFeePercent] = useState<number>(data.settings.defaultFeePercent || 10.0);
  const [fixedFee, setFixedFee] = useState<number>(data.settings.defaultFixedFee || 0.0);
  const [otherCosts, setOtherCosts] = useState<number>(0.0);
  const [desiredProfitPercent, setDesiredProfitPercent] = useState<number>(30.0);
  
  // Manual sale price state
  const [manualSalePrice, setManualSalePrice] = useState<number>(20.0);

  // AI Response state
  const [loadingAI, setLoadingAI] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<{
    suggestedPrice: number;
    netProfit: number;
    marginPercent: number;
    roiPercent: number;
    totalFees: number;
    reasoning: string;
  } | null>(null);

  // Calculate AI pricing via server call
  const handleCalculateAI = async () => {
    setLoadingAI(true);
    try {
      const res = await fetch('/api/gemini/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cost,
          feePercent: platformFeePercent,
          fixedFee,
          otherCosts,
          targetProfitPercent: desiredProfitPercent,
          productName,
        }),
      });
      const result = await res.json();
      setAiResult(result);
    } catch (err) {
      console.error('Error fetching AI pricing:', err);
    } finally {
      setLoadingAI(false);
    }
  };

  // Manual calculation live stats
  const totalCostManual = Number(cost || 0) + Number(otherCosts || 0);
  const manualFin = calculateFinancials(
    Number(manualSalePrice || 0),
    totalCostManual,
    Number(platformFeePercent || 0),
    Number(fixedFee || 0)
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Calculator className="w-6 h-6 text-amber-400" />
            Calculadora de Precificação & Margens
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Descubra por quanto vender para obter uma margem de lucro saudável
          </p>
        </div>

        {/* AI Toggle Checkbox */}
        <div className="flex items-center gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
          <input
            type="checkbox"
            id="checkbox-use-ai"
            checked={useAI}
            onChange={(e) => setUseAI(e.target.checked)}
            className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
          />
          <label htmlFor="checkbox-use-ai" className="text-xs font-bold text-slate-200 cursor-pointer flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Usar Sugestão da IA Imperial
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Form Inputs (5 columns) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            Parâmetros do Produto
          </h3>

          {/* Product Name */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Nome do Produto / Assinatura
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Custo do Produto */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Custo do Produto ({symbol})
            </label>
            <input
              type="number"
              step="0.01"
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500 font-bold"
            />
          </div>

          {/* Taxa da plataforma (%) & Taxa Fixa */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Taxa Plataforma (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={platformFeePercent}
                onChange={(e) => setPlatformFeePercent(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Taxa Fixa ({symbol})
              </label>
              <input
                type="number"
                step="0.01"
                value={fixedFee}
                onChange={(e) => setFixedFee(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Outros Custos */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Outros Custos Adicionais ({symbol})
            </label>
            <input
              type="number"
              step="0.01"
              value={otherCosts}
              onChange={(e) => setOtherCosts(Number(e.target.value))}
              className="w-full bg-slate-950 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* AI vs Manual specific input */}
          {useAI ? (
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Lucro Desejado sobre Custo (%)
              </label>
              <input
                type="number"
                step="1"
                value={desiredProfitPercent}
                onChange={(e) => setDesiredProfitPercent(Number(e.target.value))}
                className="w-full bg-slate-950 text-xs text-amber-400 font-bold p-2.5 rounded-xl border border-slate-800 focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={handleCalculateAI}
                disabled={loadingAI}
                className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition flex items-center justify-center gap-2"
              >
                {loadingAI ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Analisando e Calculando com IA...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 fill-slate-950" />
                    Calcular Preço Ideal com IA
                  </>
                )}
              </button>
            </div>
          ) : (
            <div>
              <label className="text-xs font-bold text-emerald-400 block mb-1">
                Quero Vender Por ({symbol})
              </label>
              <input
                type="number"
                step="0.50"
                value={manualSalePrice}
                onChange={(e) => setManualSalePrice(Number(e.target.value))}
                className="w-full bg-slate-950 text-sm text-emerald-400 font-black p-3 rounded-xl border border-emerald-500/40 focus:outline-none focus:border-emerald-400"
              />
            </div>
          )}

        </div>

        {/* Results Panel (7 columns) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
          <h3 className="text-sm font-bold text-white pb-2 border-b border-slate-800 flex items-center justify-between">
            <span>Resultado do Cálculo</span>
            {useAI ? (
              <span className="text-xs text-amber-400 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Modo IA Ativo
              </span>
            ) : (
              <span className="text-xs text-emerald-400 font-medium">Modo Manual</span>
            )}
          </h3>

          {/* AI Mode Results */}
          {useAI ? (
            aiResult ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      Preço de Venda Sugerido pela IA
                    </span>
                    <p className="text-3xl font-black text-amber-300 mt-1">
                      {formatCurrency(aiResult.suggestedPrice, symbol)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Lucro Líquido:</span>
                    <span className="text-lg font-bold text-emerald-400">
                      {formatCurrency(aiResult.netProfit, symbol)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[11px] font-semibold text-slate-400">Custo Total</span>
                    <p className="text-sm font-bold text-slate-200 mt-0.5">
                      {formatCurrency(cost + otherCosts, symbol)}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[11px] font-semibold text-slate-400">Taxas Totais</span>
                    <p className="text-sm font-bold text-rose-400 mt-0.5">
                      {formatCurrency(aiResult.totalFees, symbol)}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[11px] font-semibold text-slate-400">Margem Lucro</span>
                    <p className="text-sm font-bold text-amber-400 mt-0.5">
                      {aiResult.marginPercent.toFixed(1)}%
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[11px] font-semibold text-slate-400">ROI (%)</span>
                    <p className="text-sm font-bold text-emerald-400 mt-0.5">
                      {aiResult.roiPercent.toFixed(1)}%
                    </p>
                  </div>
                </div>

                {/* AI Reasoning Text */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Explicação e Lógica da Sugestão:
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {aiResult.reasoning}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-500 space-y-3">
                <Sparkles className="w-10 h-10 text-amber-500/40 mx-auto animate-pulse" />
                <p className="text-xs">
                  Preencha os custos acima e clique em <b>"Calcular Preço Ideal com IA"</b> para gerar a sugestão recomendada.
                </p>
              </div>
            )
          ) : (
            /* Manual Mode Results */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Preço de Venda Definido
                  </span>
                  <p className="text-3xl font-black text-emerald-300 mt-1">
                    {formatCurrency(manualFin.salePrice, symbol)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Lucro Líquido Real:</span>
                  <span className={`text-lg font-bold ${manualFin.netProfit >= 0 ? 'text-amber-400' : 'text-rose-400'}`}>
                    {formatCurrency(manualFin.netProfit, symbol)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400">Custo Total</span>
                  <p className="text-sm font-bold text-slate-200 mt-0.5">
                    {formatCurrency(manualFin.cost, symbol)}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400">Taxas Estimadas</span>
                  <p className="text-sm font-bold text-rose-400 mt-0.5">
                    {formatCurrency(manualFin.totalFee, symbol)}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400">Margem (%)</span>
                  <p className={`text-sm font-bold ${manualFin.marginPercent >= 0 ? 'text-amber-400' : 'text-rose-400'} mt-0.5`}>
                    {manualFin.marginPercent.toFixed(1)}%
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400">ROI (%)</span>
                  <p className={`text-sm font-bold ${manualFin.roiPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'} mt-0.5`}>
                    {manualFin.roiPercent.toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <p className="text-xs font-bold text-slate-300 mb-1">Detalhamento Financeiro:</p>
                <ul className="text-xs text-slate-400 space-y-1">
                  <li>&bull; Preço Bruto: {formatCurrency(manualFin.salePrice, symbol)}</li>
                  <li>&bull; (-) Custo: {formatCurrency(manualFin.cost, symbol)}</li>
                  <li>&bull; (-) Taxas ({platformFeePercent}% + {formatCurrency(fixedFee, symbol)}): {formatCurrency(manualFin.totalFee, symbol)}</li>
                  <li className="font-bold text-slate-200 pt-1">&bull; (=) Sobra Líquida: {formatCurrency(manualFin.netProfit, symbol)}</li>
                </ul>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
