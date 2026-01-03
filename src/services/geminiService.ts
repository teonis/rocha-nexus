import { GoogleGenerativeAI } from "@google/generative-ai";
import { DocumentAnalysis, UrgencyLevel, Invoice } from "../types";

// Use Vite environment variable
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

// Helper to encode file to Base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};

export const analyzeDocument = async (file: File | string): Promise<DocumentAnalysis> => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    let prompt = "Você é um consultor empresarial sênior. Analise este documento e retorne um JSON com: category (Contrato/Jurídico/Financeiro/RH/Técnico), summary (resumo executivo), urgency (Baixa/Média/Alta/Crítica), recommendations (array de strings), sentiment (tom do documento), actionRequired (boolean), risks (array), opportunities (array).";
    
    let result;
    
    if (typeof file === 'string') {
      result = await model.generateContent([prompt, file]);
    } else {
      const base64Data = await fileToBase64(file);
      result = await model.generateContent([
        prompt,
        {
          inlineData: {
            mimeType: file.type,
            data: base64Data
          }
        }
      ]);
    }

    const responseText = result.response.text();
    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const data = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    
    // Normalizing urgency enum match
    let urgency = UrgencyLevel.LOW;
    if (data.urgency === "Média") urgency = UrgencyLevel.MEDIUM;
    if (data.urgency === "Alta") urgency = UrgencyLevel.HIGH;
    if (data.urgency === "Crítica") urgency = UrgencyLevel.CRITICAL;

    return { ...data, urgency };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Falha na análise inteligente do documento.");
  }
};

export const extractInvoiceData = async (file: File): Promise<Partial<Invoice>> => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const base64Data = await fileToBase64(file);
    
    const prompt = "Extraia os dados desta nota fiscal/fatura e retorne um JSON com: invoice_number, supplier, due_date (formato YYYY-MM-DD), amount (número), items (array com description, quantity, unit_price, total), risk_analysis. Se a data não for encontrada, use a data de hoje.";
    
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: file.type,
          data: base64Data
        }
      }
    ]);

    const responseText = result.response.text();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const data = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    
    // Ensure defaults
    return {
      invoice_number: data.invoice_number || "S/N",
      supplier: data.supplier || "Fornecedor Desconhecido",
      due_date: data.due_date || new Date().toISOString().split('T')[0],
      amount: data.amount || 0,
      items: data.items || [],
      risk_analysis: data.risk_analysis || "Nenhum risco detectado."
    };

  } catch (error) {
    console.error("Invoice Extraction Error:", error);
    throw new Error("Falha ao extrair dados da Nota Fiscal.");
  }
};
