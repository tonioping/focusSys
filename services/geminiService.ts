
import { GoogleGenAI, Type } from "@google/genai";

const getAIClient = () => {
    if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const refineItemWithGemini = async (title: string, description: string) => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Tu es un assistant ingénieur produit. Optimise ce titre et cette description pour qu'ils soient orientés action et clairs.
      Titre : ${title}
      Description : ${description}
      Réponds uniquement avec le titre optimisé suivi de la description, séparés par ---.`,
    });
    return response.text;
  } catch (e) {
    console.error("Gemini Refine Error:", e);
    return null;
  }
};

export const generatePerformanceInsight = async (stats: any) => {
  try {
    const ai = getAIClient();
    const prompt = `Analyse ces statistiques de productivité : 
      - Score Focus : ${stats.focusScore}/100
      - Tâches finies aujourd'hui : ${stats.doneToday}
      - Heures de focus : ${stats.totalFocusHours}h
      - WIP actuel : ${stats.wipCount} (Limite conseillée : 3)
      Donne un conseil ultra-court et percutant pour la session de demain. Pas de blabla.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (e) {
    return "Gardez le cap. La régularité est la clé du succès.";
  }
};

export const decomposeTaskWithGemini = async (taskTitle: string) => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Décompose cette tâche complexe en 3 à 5 étapes atomiques et techniques : "${taskTitle}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Le titre de la sous-tâche" },
            },
            required: ["title"]
          },
        },
      },
    });
    
    const text = response.text;
    return text ? JSON.parse(text) : [];
  } catch (e) {
    console.error("Decomposition Error:", e);
    return [];
  }
};
