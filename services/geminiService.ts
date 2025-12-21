import { GoogleGenAI } from "@google/genai";
import { Item, ItemType } from "../types";

const GEMINI_MODEL = "gemini-3-flash-preview";

export const refineItemWithGemini = async (item: Item): Promise<string> => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    console.warn("Gemini API Key missing");
    return "Clé API manquante dans les variables d'environnement. Impossible de générer une suggestion.";
  }

  try {
    // Initialisation au moment de l'appel pour garantir l'accès aux variables d'env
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