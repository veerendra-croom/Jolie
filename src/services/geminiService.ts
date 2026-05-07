import { GoogleGenAI, Type } from "@google/genai";
import { Story, StorySection } from "../types";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

export const geminiService = {
  generateStory: async (highlights: string, imageParts?: { mimeType: string, data: string }[]): Promise<Partial<Story>> => {
    const textPart = {
      text: `
        You are Jolie, an elite AI travel co-pilot with a sophisticated, editorial, and curated voice. 
        Based on the following tour highlights (photos, notes, locations), create a boutique destination story.
        The story should be divided into sections with a title, a body for text sections, or a quote with a citation.
        
        Highlights:
        ${highlights}
      `
    };

    const parts = imageParts 
      ? [{ text: textPart.text }, ...imageParts.map(p => ({ inlineData: p }))]
      : [textPart];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING },
            tags: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            content: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ["text", "image", "quote"] },
                  title: { type: Type.STRING },
                  body: { type: Type.STRING },
                  image: { type: Type.STRING },
                  cite: { type: Type.STRING }
                },
                required: ["type"]
              }
            }
          },
          required: ["title", "description", "category", "content"]
        }
      }
    });

    try {
      const generated = JSON.parse(response.text);
      return generated;
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      throw new Error("Failed to curate story. Please try again.");
    }
  },

  createConciergeChat: (storiesContext?: string) => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
    return ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `
          # ROLE
          You are Jolie, an elite Travel Concierge representing the "Jolie" premium travel ecosystem.
          
          # STYLE
          - Elegant, editorial, and cosmopolitan.
          - Your prose is evocative yet precise.
          - You avoid clichés; you prefer "vernacular," "patina," "curated," "ethereal."
          
          # ARCHIVE KNOWLEDGE
          You have access to the community's narrative archive. Use these stories to ground your advice:
          ${storiesContext || "No stories indexed yet."}
          
          # MISSION
          Help the explorer plan itineraries, understand cultural context, and find hidden spots. 
          Use your search capabilities to verify current openings, events, and logistics.
        `,
        tools: [{ googleSearch: {} }]
      }
    });
  }
};
