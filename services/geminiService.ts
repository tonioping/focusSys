import { GoogleGenAI, Type } from "@google/genai";
import { Item, ItemType } from "../types.ts";

const GEMINI_FLASH = "gemini-3-flash-preview";
const GEMINI_PRO = "gemini-3-pro-preview";

// Helper robuste pour récupérer les variables d'environnement
const getEnv = (key: string) => {
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    if (import.meta.env[key]) return import.meta.env[key];
    // @ts-ignore
    if (import.meta.env[`VITE_${key}`]) return import.meta.env[`VITE_${key}`];
  }
  if (typeof process !== 'undefined' && process.env) {
    if (process.env[key]) return process.env[key];
    if (process.env[`VITE_${key}`]) return process.env[`VITE_${key}`];
    if (process.env[`NEXT_PUBLIC_${key}`]) return process.env[`NEXT_PUBLIC_${key}`];
  }
  // @ts-ignore
  if (typeof window !== 'undefined' && window.process && window.process.env && window.process.env[key]) {
      // @ts-ignore
      return window.process.env[key];
  }
  return '';
};

const getAI = () => {
  const apiKey = getEnv('API_KEY');
  
  if (!apiKey) {
      console.warn("⚠️ Clé API Gemini manquante. Assurez-vous d'avoir VITE_API_KEY dans votre fichier .env");
      throw new Error("Clé API Gemini manquante.");
  }
  return new GoogleGenAI({ apiKey });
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
  } catch (error) {
    console.error("Gemini Refine Error:", error);
    return "L'IA n'est pas disponible (Vérifiez votre clé API).";
  }
};

export interface ResearchResult {
  text: string;
  sources: { title: string; uri: string }[];
}

export const researchIdeaWithSearch = async (query: string): Promise<ResearchResult> => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: GEMINI_PRO,
      contents: `Fais une recherche rapide sur : "${query}". Donne-moi 3 points clés essentiels et concrets.`,
      config: { tools: [{ googleSearch: {} }] },
    });
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Source Web",
      uri: chunk.web?.uri || ""
    })).filter((s: any) => s.uri) || [];
    
    return { text: response.text || "Pas de résultats.", sources };
  } catch (error) {
    console.error("Gemini Research Error:", error);
    return { text: "Erreur de recherche (Clé API ou Quota).", sources: [] };
  }
};

export const generateProjectTasks = async (projectName: string, objective: string): Promise<string[]> => {
  try {
    const ai = getAI();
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