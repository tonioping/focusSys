
import { GoogleGenAI, Type } from "@google/genai";
import { Item, ItemType } from "../types";

const GEMINI_MODEL = "gemini-3-flash-preview";

const getApiKey = () => {
    // 1. Env Var
    let apiKey = process.env.API_KEY;
    
    // 2. LocalStorage Fallback
    if (!apiKey) {
        try {
            const localConfig = localStorage.getItem('focus_config');
            if (localConfig) {
                apiKey = JSON.parse(localConfig).geminiKey;
            }
        } catch (e) {}
    }
    return apiKey;
};

export const refineItemWithGemini = async (item: Item): Promise<string> => {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    console.warn("Gemini API Key missing");
    return "Clé API manquante. Veuillez la configurer dans les paramètres.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    let prompt = "";
    if (item.type === ItemType.IDEA) {
        prompt = `
            Tu es un chef de produit senior expert. J'ai une idée brute : "${item.title}".
            Description : "${item.description}".
            Merci d'affiner cette idée pour en faire une description de tâche concrète et actionnable.
            Inclus 3 critères d'acceptation clairs. Sois concis et réponds en français.
        `;
    } else if (item.type === ItemType.BLOCKER) {
        prompt = `
            Tu es un ingénieur senior. Je suis bloqué par : "${item.title}".
            Contexte : "${item.description}".
            Suggère 3 stratégies potentielles pour débloquer la situation. Sois spécifique, tactique et réponds en français.
        `;
    } else {
        prompt = `
            Analyse cette tâche : "${item.title}".
            Description : "${item.description}".
            Suggère un meilleur titre, plus orienté vers l'action, et une description plus claire qui définit ce que signifie "Fait" (Done).
            Réponds en français.
        `;
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });

    return response.text || "Aucune suggestion générée.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Échec de la connexion au service IA.";
  }
};

export const generateProjectTasks = async (projectName: string, objective: string): Promise<string[]> => {
  const apiKey = getApiKey();
  if (!apiKey) return [];

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      Je lance un nouveau projet intitulé : "${projectName}".
      L'objectif est : "${objective}".
      
      Génère une liste de 5 à 7 tâches concrètes, chronologiques et essentielles pour démarrer ce projet.
      Les tâches doivent être courtes, actionnables et commencer par un verbe d'action.
    `;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.ARRAY,
           items: {
             type: Type.OBJECT,
             properties: {
               taskName: { type: Type.STRING }
             }
           }
        }
      }
    });

    if (response.text) {
        const data = JSON.parse(response.text);
        return data.map((item: any) => item.taskName);
    }
    return [];

  } catch (error) {
    console.error("Gemini Planning Error:", error);
    return [];
  }
};
