import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SalesStrategy, StrategyType, ScriptLength } from "../types";

const apiKey = process.env.API_KEY;

if (!apiKey) {
  console.error("API_KEY is missing via process.env.API_KEY");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Um título curto e chamativo para a estratégia." },
    hook: { type: Type.STRING, description: "A frase de gancho ou gatilho mental principal (ex: Escassez, Exclusividade)." },
    script: { type: Type.STRING, description: "O texto exato para copiar e colar (seja legenda, mensagem ou fala)." },
    actionSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Passo a passo prático de como executar a venda."
    },
    targetAudience: { type: Type.STRING, description: "Público alvo específico para esta ação." },
    perfumeFocus: { type: Type.STRING, description: "Qual perfume da Hinode é o foco (ex: Empire, Grace, etc)." },
    scenarios: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          situation: { type: Type.STRING, description: "O contexto (ex: No almoço, Fila do banco, Reply de story)." },
          adaptation: { type: Type.STRING, description: "Como adaptar o script/ação para este contexto específico." }
        }
      },
      description: "3 cenários práticos diferentes de como aplicar esta estratégia."
    }
  },
  required: ["title", "hook", "script", "actionSteps", "targetAudience", "perfumeFocus", "scenarios"]
};

export const generateSalesStrategy = async (
  type: StrategyType, 
  scriptLength: ScriptLength,
  perfumeName: string,
  targetAudience: string,
  additionalComments?: string,
  customContext?: string
): Promise<SalesStrategy> => {
  const modelId = "gemini-2.5-flash"; // Fast and capable for text generation

  let promptContext = `Tipo de Estratégia Base: ${type}`;
  
  // Script Length Logic
  let lengthInstruction = "";
  switch (scriptLength) {
    case 'curto':
      lengthInstruction = "O SCRIPT DEVE SER MUITO CURTO E DIRETO. Máximo de 2 a 3 frases. Foco em impacto rápido.";
      break;
    case 'medio':
      lengthInstruction = "O script deve ter tamanho médio (4 a 6 frases). Equilíbrio entre informação e persuasão.";
      break;
    case 'longo':
      lengthInstruction = "O script deve ser mais longo e detalhado. Use storytelling, descreva notas olfativas e crie uma narrativa envolvente.";
      break;
  }

  // Perfume Focus Logic
  let perfumeInstruction = "Escolha um perfume da Hinode popular (ex: Empire, Grace, Inebriante, Feelin, Spot, etc) que se adeque à estratégia.";
  if (perfumeName && perfumeName.trim() !== '') {
    perfumeInstruction = `FOCO OBRIGATÓRIO NO PERFUME: "${perfumeName}". A estratégia deve ser 100% sobre este produto.`;
  }

  // Target Audience Logic
  if (targetAudience && targetAudience.trim() !== '') {
    promptContext += `\nPÚBLICO ALVO ESPECÍFICO: A estratégia deve ser desenhada especificamente para: "${targetAudience}". Adapte a linguagem, tom de voz e os gatilhos para esse perfil.`;
  }

  // Additional Comments Logic
  if (additionalComments && additionalComments.trim() !== '') {
    promptContext += `\nOBSERVAÇÕES E PREFERÊNCIAS EXTRAS: "${additionalComments}". (Considere isso cuidadosamente para o tom ou detalhes da estratégia).`;
  }
  
  if (customContext) {
    promptContext += `\n\nIMPORTANTE - PEDIDO DO USUÁRIO (Voz): "${customContext}"
    Instrução: O usuário deu uma instrução específica via voz. PRIORIZE totalmente este pedido sobre o "Tipo de Estratégia Base".`;
  }

  const prompt = `
    Aja como um especialista em vendas diretas e marketing da Hinode, com foco em neuromarketing.
    Eu preciso de uma ideia de venda nova e altamente persuasiva para hoje.
    
    ${promptContext}
    
    Requisitos:
    1. ${perfumeInstruction}
    2. ${lengthInstruction}
    3. Use gatilhos mentais (reciprocidade, escassez, autoridade, prova social).
    4. O texto (script) deve ser natural, empolgante, mas não "robótico" ou "vendedor chato".
    5. Deve despertar desejo imediato.
    6. Forneça 3 cenários práticos ("scenarios") de como adaptar essa mesma ideia para situações ligeiramente diferentes.
    
    Gere uma única estratégia completa.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8, // Slightly creative
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as SalesStrategy;
      // Add client-side ID and favorite status
      data.id = crypto.randomUUID();
      data.isFavorite = false;
      return data;
    }
    
    throw new Error("No content generated");
  } catch (error) {
    console.error("Error generating strategy:", error);
    throw error;
  }
};