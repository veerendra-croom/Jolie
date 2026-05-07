import { Fragment, TimelineSection, ProcessedTimeline } from '../types';

export class AIPreprocessor {
  /**
   * Prepares the timeline for AI ingestion by filtering, grouping, and prioritizing.
   */
  static preprocess(fragments: Fragment[], sections: TimelineSection[]): ProcessedTimeline {
    // 1. Filter out skipped fragments
    const activeFragments = fragments.filter(f => !f.isSkipped);

    // 2. Sort by sequenceIndex
    const sortedSections = [...sections].sort((a, b) => a.sequenceIndex - b.sequenceIndex);
    const sortedFragments = [...activeFragments].sort((a, b) => a.sequenceIndex - b.sequenceIndex);

    // 3. Group fragments by sectionId
    const sectionMap = new Map<string, Fragment[]>();
    const unsectioned: Fragment[] = [];

    sortedFragments.forEach(f => {
      if (f.sectionId) {
        if (!sectionMap.has(f.sectionId)) {
          sectionMap.set(f.sectionId, []);
        }
        sectionMap.get(f.sectionId)!.push(f);
      } else {
        unsectioned.push(f);
      }
    });

    // 4. Create the processed result
    const result: ProcessedTimeline = {
      sections: sortedSections.map(s => ({
        ...s,
        fragments: sectionMap.get(s.id) || []
      })),
      unsectionedFragments: unsectioned
    };

    return result;
  }

  /**
   * Generates a "Focus Context" string for the AI, highlighting important bits.
   */
  static getAIPromptContext(processed: ProcessedTimeline): string {
    let context = "TRAVEL TIMELINE CONTEXT:\n\n";

    processed.sections.forEach(section => {
      if (section.fragments.length === 0) return;
      
      context += `## SECTION: ${section.title}\n`;
      section.fragments.forEach(f => {
        const priority = f.isImportant ? "[CRITICAL] " : "";
        const tags = f.tags.length > 0 ? `(${f.tags.join(", ")}) ` : "";
        
        if (f.type === 'note') {
          context += `- ${priority}${tags}REFECTION: ${f.content}\n`;
        } else if (f.type === 'photo') {
          context += `- ${priority}${tags}IMAGE: Visual evidence captured at this point.\n`;
        } else if (f.type === 'voice') {
          context += `- ${priority}${tags}VOICE: Audio resonance recorded.\n`;
        }
      });
      context += "\n";
    });

    if (processed.unsectionedFragments.length > 0) {
      context += "## MISCELLANEOUS FRAGMENTS:\n";
      processed.unsectionedFragments.forEach(f => {
        const priority = f.isImportant ? "[CRITICAL] " : "";
        context += `- ${priority}[${f.type}] ${f.type === 'note' ? f.content : 'Media asset'}\n`;
      });
    }

    return context;
  }
}
