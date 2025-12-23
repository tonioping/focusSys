
import { GoogleGenAI, Type } from "@google/genai";
import { Item, ItemType } from "../types.ts";

// Following @google/genai guidelines for model names
const GEMINI_FLASH = "gemini-3-flash-preview";
const GEMINI_PRO = "gemini-3-pro-preview";

export const USER_API_KEY_STORAGE_KEY = 'focus_user_gemini_key';

// Logic to get API Key: User preference > Environment Variable
const getAI = () => {
  const userKey = localStorage.getItem(USER_API_KEY_STORAGE_KEY);
  const envKey = process.env.API_KEY;
  
  const keyToUse = userKey || envKey;

  if (!keyToUse) {
    throw new Error("Clé API manquante. Veuillez la configurer dans les paramètres.");
  }

  return new GoogleGenAI({ apiKey: keyToUse });
};

export const refineItemWithGemini = async (item: Item): Promise<string> => {
  try {
    const ai = getAI();
    let prompt = item.type === ItemType.IDEA 
      ? `Affiner l'idée courte suivante pour en faire un concept clair et actionnable en 2 phrases max: "${item.title}". Contexte additionnel: "${item.description || 'Aucun'}".`
      : `Optimise ce titre de tâche pour qu'il soit plus orienté action et précis (max 10 mots): "${item.title}".`;

    const response = await ai.models.generateContent({ 
      model: GEMINI_FLASH, 
      contents: prompt 
    });

    return response.text || "Pas de suggestion.";
  } catch (error: any) {
    console.error("Gemini Refine Error:", error);
    if (error.message.includes("Clé API manquante")) {
        return "⚠️ Clé API manquante. Allez dans Paramètres.";
    }
    return "L'IA n'est pas disponible (Erreur technique).";
  }
};

export interface ResearchResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export const researchIdeaWithSearch = async (query: string): Promise<ResearchResult> => {
  try {
    const ai = getAI();
    // Using gemini-3-pro-preview for research as per guidelines for complex tasks
    const response = await ai.models.generateContent({
      model: GEMINI_PRO,
      contents: `Fais une recherche rapide sur : "${query}". Donne-moi 3 points clés essentiels et concrets.`,
      config: { tools: [{ googleSearch: {} }] },
    });
    
    // Extracting website URLs from groundingChunks as required by the search grounding guidelines
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Source Web",
      uri: chunk.web?.uri || ""
    })).filter((s: any) => s.uri) || [];
    
    return { text: response.text || "Pas de résultats.", sources };
  } catch (error: any) {
    console.error("Gemini Research Error:", error);
    if (error.message.includes("Clé API manquante")) {
        return { text: "⚠️ Configurez votre clé API Gemini dans les paramètres pour activer la recherche.", sources: [] };
    }
    return { text: "Erreur de recherche (Clé API invalide ou Quota dépassé).", sources: [] };
  }
};

export const generateProjectTasks = async (projectName: string, objective: string): Promise<string[]> => {
  try {
    const ai = getAI();
    // Requesting JSON response with a specific schema using Type enum
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: `Agis comme un Product Manager senior. Génère 5 tâches techniques concrètes pour démarrer le projet : "${projectName}". Objectif : "${objective}". Réponds uniquement avec un tableau JSON de chaînes de caractères.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.ARRAY,
           items: { 
             type: Type.OBJECT, 
             properties: { 
               taskName: { type: Type.STRING } 
             },
             required: ["taskName"],
             propertyOrdering: ["taskName"]
           }
        }
      }
    });
    
    if (response.text) {
      const data = JSON.parse(response.text);
      return Array.isArray(data) ? data.map((item: any) => item.taskName) : [];
    }
    return [];
  } catch (error) {
    console.error("Gemini Plan Error:", error);
    return [];
  }
};
