
import { GoogleGenAI, Type } from "@google/genai";
import { Item, ItemType } from "../types.ts";

// Models constants
const GEMINI_FLASH = "gemini-3-flash-preview";
const GEMINI_PRO = "gemini-3-pro-preview";

/**
 * Initialise le client GenAI de manière sécurisée avant chaque appel.
 */
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    throw new Error("API_KEY_MISSING");
  }
  return new GoogleGenAI({ apiKey });
};

export const refineItemWithGemini = async (item: Item): Promise<string> => {
  try {
    const ai = getAiClient();
    let prompt = item.type === ItemType.IDEA 
      ? `Affiner l'idée courte suivante pour en faire un concept clair et actionnable en 2 phrases max: "${item.title}". Contexte additionnel: "${item.description || 'Aucun'}".`
      : `Optimise ce titre de tâche pour qu'il soit plus orienté action et précis (max 10 mots) : "${item.title}".`;

    const response = await ai.models.generateContent({ 
      model: GEMINI_FLASH, 
      contents: prompt 
    });

    return response.text || "Pas de suggestion.";
  } catch (error: any) {
    console.error("Gemini Refine Error:", error);
    if (error.message === "API_KEY_MISSING") return "IA désactivée : Configurez votre clé dans les Paramètres.";
    if (error.message?.includes("quota") || error.message?.includes("429")) return "Quota IA atteint. Réessayez plus tard.";
    return "IA temporairement indisponible.";
  }
};

export const decomposeTaskWithGemini = async (title: string, description: string): Promise<{title: string, description: string}[]> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: `Agis comme un expert en productivité. Décompose cette tâche ou idée complexe en 3 à 5 sous-tâches concrètes, atomiques et immédiatement réalisables : "${title}". Contexte additionnel : "${description || 'Aucun'}". Réponds uniquement avec un tableau JSON d'objets contenant 'title' (string court) et 'description' (string courte).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.ARRAY,
           items: {
             type: Type.OBJECT,
             properties: {
               title: { type: Type.STRING },
               description: { type: Type.STRING }
             },
             required: ["title", "description"]
           }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Gemini Decompose Error:", error);
    throw error;
  }
};

export interface ResearchResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export const researchIdeaWithSearch = async (query: string): Promise<ResearchResult> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_PRO,
      contents: `Effectue une recherche experte sur : "${query}". Synthétise 3 points clés stratégiques et actionnables.`,
      config: { tools: [{ googleSearch: {} }] },
    });
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Référence Web",
      uri: chunk.web?.uri || ""
    })).filter((s: any) => s.uri) || [];
    
    return { text: response.text || "Résultats non disponibles.", sources };
  } catch (error: any) {
    console.error("Gemini Research Error:", error);
    const msg = error.message === "API_KEY_MISSING" 
        ? "Activez l'IA dans les Paramètres pour utiliser la recherche." 
        : "Erreur lors de la recherche (Quota ou Clé).";
    return { text: msg, sources: [] };
  }
};

export const generateProjectTasks = async (projectName: string, objective: string): Promise<string[]> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: `Agis comme un expert en gestion de projet. Génère une liste de 5 tâches prioritaires pour initier : "${projectName}". Objectif : "${objective}". Réponds avec un JSON array de strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.ARRAY,
           items: { 
             type: Type.OBJECT, 
             properties: { 
               taskName: { type: Type.STRING } 
             },
             required: ["taskName"]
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
