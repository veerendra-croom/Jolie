import { AIFragment, TimelineSection } from '../types';

export class TimelineAnalyzer {
  /**
   * Cleans and organizes the timeline for AI processing.
   * 1. Filters out skipped fragments.
   * 2. Groups fragments by section.
   * 3. Prioritizes important moments.
   */
  static analyze(fragments: AIFragment[], sections: any[]): TimelineSection[] {
    // Filter skipped
    const activeFragments = fragments.filter(f => !f.isSkipped);

    // Create lookup for sections
    const sectionMap = new Map<string, AIFragment[]>();
    const unsectioned: AIFragment[] = [];

    activeFragments.forEach(f => {
      if (f.sectionId) {
        const existing = sectionMap.get(f.sectionId) || [];
        sectionMap.set(f.sectionId, [...existing, f]);
      } else {
        unsectioned.push(f);
      }
    });

    // Map back to TimelineSection structure
    const result: TimelineSection[] = sections
      .sort((a, b) => (a.sequenceIndex || 0) - (b.sequenceIndex || 0))
      .map(s => ({
        id: s.id,
        title: s.title,
        fragments: sectionMap.get(s.id) || []
      }))
      .filter(s => s.fragments.length > 0);

    // Handle fragments without sections as one final "Epilogue" or similar if needed
    if (unsectioned.length > 0) {
      result.push({
        id: 'loose-fragments',
        title: 'Loose Impressions',
        fragments: unsectioned
      });
    }

    return result;
  }

  /**
   * Compresses fragments into a summary string for prompt context.
   */
  static stringify(section: TimelineSection): string {
    return section.fragments
      .map(f => {
        const priority = f.isImportant ? '[HIGH PRIORITY]' : '';
        const tags = f.tags.length > 0 ? `Tags: ${f.tags.join(', ')}` : '';
        return `- [${f.type}] ${priority} ${f.content} (${tags})`;
      })
      .join('\n');
  }
}
