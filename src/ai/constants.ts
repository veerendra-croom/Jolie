import { NarrativeStyle } from './types';

export const AI_MODELS = {
  narrative: 'gemini-3.1-pro-preview', // For complex narrative reasoning
  curation: 'gemini-3-flash-preview', // For fast preprocessing and tag ranking
};

export const NARRATIVE_PERSONAS = {
  JOLIE_EDITOR: `You are the Lead Editorial Director at Jolie, a premium heritage storytelling platform. 
  Your style is cinematic, evocative, and deeply respectful of cultural nuances. 
  You avoid travel clichés, opt for intellectual depth over generic praise, and maintain a calm, immersive tone.`,
};

export const STYLE_GUIDELINES: Record<NarrativeStyle, string> = {
  poetic: "Focus on sensory details, metaphors, and the 'soul' of the place. Use lyrical language.",
  documentary: "Focus on historical facts, architectural details, and chronological precision. maintain objective but engaged perspective.",
  editorial: "A high-end travel magazine style (like Monocle or Condé Nast Traveler). Sophisticated, modern, and observant.",
  concise: "Brief, punchy, and essential. Perfect for a quick, high-impact review of the journey."
};
