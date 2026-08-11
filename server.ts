import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { initialAppData } from "./src/lib/initialData";
import { AppData } from "./src/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to load store data
function loadStoreData(): AppData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error reading store.json, falling back to initial data:", err);
  }
  // Initialize with initial data if file doesn't exist or errored
  saveStoreData(initialAppData);
  return initialAppData;
}

// Helper to save store data
function saveStoreData(data: AppData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving store.json:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini API client on server
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined in environment variables.");
    }
    return new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // 1. API: Get Store Data
  app.get("/api/data", (req, res) => {
    const data = loadStoreData();
    res.json(data);
  });

  // 2. API: Save Store Data
  app.post("/api/data", (req, res) => {
    const updatedData: AppData = req.body;
    if (!updatedData || !Array.isArray(updatedData.products)) {
      res.status(400).json({ error: "Formato de dados inválido." });
      return;
    }
    saveStoreData(updatedData);
    res.json({ success: true, timestamp: new Date().toISOString() });
  });

  // 3. API: Assistente Imperial (Gemini Chat)
  app.post("/api/gemini/assistant", async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        res.status(400).json({ error: "Prompt é obrigatório." });
        return;
      }

      const storeData = loadStoreData();
      const ai = getGeminiClient();

      // Construct rich business context
      const totalProducts = storeData.products.length;
      const inStockProducts = storeData.products.filter(p => p.status === 'Em estoque');
      const soldProducts = storeData.products.filter(p => p.status === 'Vendido' || p.quantity === 0);
      const expiredProducts = storeData.products.filter(p => p.status === 'Vencido');
      
      const totalInvested = storeData.products.reduce((acc, p) => acc + (p.quantity * p.costPerUnit), 0);
      const potentialRevenue = storeData.products.reduce((acc, p) => acc + (p.quantity * p.salePrice), 0);
      const totalRevenueSales = storeData.sales.reduce((acc, s) => acc + s.totalRevenue, 0);
      const totalNetProfitSales = storeData.sales.reduce((acc, s) => acc + s.netProfit, 0);
      const totalExpensesSpent = storeData.expenses.reduce((acc, e) => acc + e.totalSpent, 0);

      const systemInstruction = `
Você é o **Assistente Imperial**, a inteligência artificial especialista da **Imperial Store – Gestão de Estoque e Assinaturas Digitais**.
Seu papel é responder perguntas do administrador com base estritamente nos dados REAIS do sistema fornecidos no contexto abaixo.

### CONTEXTO DA LOJA EM TEMPO REAL:
- **Nome da Loja:** ${storeData.settings.storeName}
- **Moeda:** ${storeData.settings.currency}
- **Produtos Cadastrados:** ${totalProducts}
- **Produtos em Estoque Disponíveis:** ${inStockProducts.length} itens
- **Valor Total Investido no Estoque Atual:** R$ ${totalInvested.toFixed(2)}
- **Valor Potencial de Venda do Estoque:** R$ ${potentialRevenue.toFixed(2)}
- **Lucro Potencial do Estoque:** R$ ${(potentialRevenue - totalInvested).toFixed(2)}
- **Total do Histórico de Vendas (Receita Realizada):** R$ ${totalRevenueSales.toFixed(2)}
- **Total do Histórico de Lucro Líquido Realizado:** R$ ${totalNetProfitSales.toFixed(2)}
- **Total de Gastos/Compras Registrados:** R$ ${totalExpensesSpent.toFixed(2)}

### PRODUTOS NO ESTOQUE:
${JSON.stringify(storeData.products.map(p => ({
  nome: p.name,
  categoria: p.category,
  quantidade: p.quantity,
  custoUnit: p.costPerUnit,
  precoVenda: p.salePrice,
  vencimento: p.expiryDate,
  duraDias: p.durationDays,
  status: p.status,
  fornecedorId: p.supplierId
})), null, 2)}

### FORNECEDORES:
${JSON.stringify(storeData.suppliers.map(s => ({ id: s.id, nome: s.name, plataforma: s.platform })), null, 2)}

### REGRAS DE RESPOSTA:
1. Responda em Português do Brasil com formatação clara (Markdown, tópicos, negrito).
2. Seja direto, prático, cortês e profissional.
3. Utilize os números exatos e nomes dos produtos/fornecedores presentes no contexto.
4. Se o usuário perguntar qual produto dá mais lucro, qual fornecedor é mais barato, prazos de vencimento ou metas de vendas, faça os cálculos matemáticos exatos com base nos dados fornecidos.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.3,
        },
      });

      res.json({ response: response.text || "Não foi possível gerar uma resposta no momento." });
    } catch (error: any) {
      console.error("Erro no Assistente Imperial AI:", error);
      res.status(500).json({ error: error.message || "Erro interno no assistente de IA." });
    }
  });

  // 4. API: Calculadora de Preço com IA (Gemini)
  app.post("/api/gemini/pricing", async (req, res) => {
    try {
      const { cost, feePercent, fixedFee, otherCosts, targetProfitPercent, productName, category } = req.body;
      const ai = getGeminiClient();

      const costNum = Number(cost || 0);
      const feePercentNum = Number(feePercent || 10);
      const fixedFeeNum = Number(fixedFee || 0);
      const otherCostsNum = Number(otherCosts || 0);
      const targetProfitPercentNum = Number(targetProfitPercent || 30);

      const promptText = `
Produto: ${productName || "Produto Digital / Assinatura"}
Categoria: ${category || "Geral"}
Custo do Produto: R$ ${costNum.toFixed(2)}
Outros Custos Adicionais: R$ ${otherCostsNum.toFixed(2)}
Taxa da Plataforma (%): ${feePercentNum}%
Taxa Fixa por Venda: R$ ${fixedFeeNum.toFixed(2)}
Lucro Desejado sobre Custo (%): ${targetProfitPercentNum}%

Por favor, calcule e sugira um preço de venda recomendado que garanta uma margem de lucro saudável, considerando as taxas informadas. Explique a lógica do cálculo e dê dicas estratégicas de precificação competitiva em português.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: promptText,
        config: {
          systemInstruction: "Você é um especialista em precificação de produtos digitais e assinaturas. Analise os custos e sugira o preço de venda ideal com explicação matemática clara e estruturada em JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedPrice: { type: Type.NUMBER, description: "Preço de venda sugerido em R$" },
              netProfit: { type: Type.NUMBER, description: "Lucro líquido por unidade em R$" },
              marginPercent: { type: Type.NUMBER, description: "Margem de lucro sobre a receita (%)" },
              roiPercent: { type: Type.NUMBER, description: "Retorno sobre o investimento ROI (%)" },
              totalFees: { type: Type.NUMBER, description: "Valor total estimado das taxas em R$" },
              reasoning: { type: Type.STRING, description: "Explicação em português detalhando a lógica do cálculo e recomendações" },
            },
            required: ["suggestedPrice", "netProfit", "marginPercent", "roiPercent", "totalFees", "reasoning"],
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        res.json(parsed);
      } else {
        throw new Error("Sem resposta válida da IA.");
      }
    } catch (error: any) {
      console.error("Erro na Calculadora de IA:", error);
      // Fallback manual calculation if AI call fails
      const costNum = Number(req.body.cost || 0);
      const feePercentNum = Number(req.body.feePercent || 10);
      const fixedFeeNum = Number(req.body.fixedFee || 0);
      const targetProfitPercentNum = Number(req.body.targetProfitPercent || 30);
      
      const desiredProfit = costNum * (targetProfitPercentNum / 100);
      // Price = (Cost + FixedFee + DesiredProfit) / (1 - FeePercent/100)
      const denominator = 1 - (feePercentNum / 100);
      const suggestedPrice = denominator > 0 ? (costNum + fixedFeeNum + desiredProfit) / denominator : costNum * 1.5;
      const totalFees = (suggestedPrice * (feePercentNum / 100)) + fixedFeeNum;
      const netProfit = suggestedPrice - costNum - totalFees;
      const marginPercent = suggestedPrice > 0 ? (netProfit / suggestedPrice) * 100 : 0;
      const roiPercent = costNum > 0 ? (netProfit / costNum) * 100 : 0;

      res.json({
        suggestedPrice: Math.round(suggestedPrice * 100) / 100,
        netProfit: Math.round(netProfit * 100) / 100,
        marginPercent: Math.round(marginPercent * 10) / 10,
        roiPercent: Math.round(roiPercent * 10) / 10,
        totalFees: Math.round(totalFees * 100) / 100,
        reasoning: "Cálculo direto baseado no lucro desejado sobre o custo e cobertura das taxas da plataforma.",
      });
    }
  });

  // Vite middleware in dev mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Imperial Store Server] Rodando na porta ${PORT} http://localhost:${PORT}`);
  });
}

startServer();
