import { GoogleGenAI, Type } from "@google/genai";
import { 
  AIFragment, 
  TimelineSection, 
  NarrativeStyle, 
  NarrativeDraft, 
  GenerationContext 
} from '../types';
import { AI_MODELS, NARRATIVE_PERSONAS, STYLE_GUIDELINES } from '../constants';
import { TimelineAnalyzer } from '../preprocessors/TimelineAnalyzer';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export class StoryOrchestrator {
  private context: GenerationContext;

  constructor(style: NarrativeStyle = 'editorial', language: string = 'English') {
    this.context = {
      style,
      language,
      audience: 'culturally curious, sophisticated travelers',
      persona: NARRATIVE_PERSONAS.JOLIE_EDITOR
    };
  }

  /**
   * Complete multi-stage generation pipeline
   */
  async generateStory(tourId: string, userId: string, fragments: AIFragment[], sections: any[]): Promise<Partial<NarrativeDraft>> {
    // STAGE 1: Preprocessing
    const analyzedTimeline = TimelineAnalyzer.analyze(fragments, sections);
    
    // STAGE 2: Structuring (Outline)
    const outline = await this.generateOutline(analyzedTimeline);
    
    // STAGE 3: Independent Section Generation
    const narrativeSections = await Promise.all(
      analyzedTimeline.map((section, index) => 
        this.generateSection(section, outline[index] || section.title)
      )
    );

    // STAGE 4: Final Refinement & Metadata
    const metadata = await this.generateMetadata(narrativeSections, analyzedTimeline);

    return {
      tourId,
      userId,
      version: Date.now(),
      style: this.context.style,
      language: this.context.language,
      outline,
      sections: narrativeSections.map((content, i) => ({
        title: outline[i] || analyzedTimeline[i].title,
        content,
        fragmentIds: analyzedTimeline[i].fragments.map(f => f.id)
      })),
      metadata,
      status: 'completed',
      createdAt: new Date()
    };
  }

  private async generateOutline(timeline: TimelineSection[]): Promise<string[]> {
    const timelineSummary = timeline.map(s => `${s.title}: ${s.fragments.length} fragments`).join('\n');
    
    const response = await ai.models.generateContent({
      model: AI_MODELS.curation,
      config: {
        systemInstruction: this.context.persona,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chapters: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      },
      contents: `Generate a evocative chapter outline (titles only) for a journey in ${this.context.language}.
      The style should be: ${STYLE_GUIDELINES[this.context.style]}
      
      Timeline Context:
      ${timelineSummary}`
    });

    const data = JSON.parse(response.text || '{"chapters": []}');
    return data.chapters;
  }

  private async generateSection(section: TimelineSection, chapterTitle: string): Promise<string> {
    const fragmentsContext = TimelineAnalyzer.stringify(section);
    
    const response = await ai.models.generateContent({
      model: AI_MODELS.narrative,
      config: {
        systemInstruction: `${this.context.persona}\n\nStyle Guide: ${STYLE_GUIDELINES[this.context.style]}\nLanguage: ${this.context.language}`
      },
      contents: `Write chapter "${chapterTitle}" based on these memories:
      
      ${fragmentsContext}
      
      Instructions:
      1. Use immersive, editorial language.
      2. Integrate the tags organically.
      3. Focus on emotional impact.
      4. DO NOT hallucinate facts; only use the content provided.
      5. Length: Approx 150-250 words.`
    });

    return response.text || '';
  }

  private async generateMetadata(sections: string[], rawTimeline: TimelineSection[]) {
    const fullText = sections.join('\n\n');
    
    const response = await ai.models.generateContent({
      model: AI_MODELS.curation,
      config: {
        systemInstruction: this.context.persona,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      },
      contents: `Based on this narrative, generate a premium cinematic title, subtitle, and Heritage tags.
      Narrative:
      ${fullText.substring(0, 2000)}`
    });

    return JSON.parse(response.text || '{}');
  }
}
