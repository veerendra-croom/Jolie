export interface AIFragment {
  id: string;
  type: 'photo' | 'note' | 'voice' | 'video';
  content: string;
  timestamp: string | number;
  tags: string[];
  isImportant?: boolean;
  isSkipped?: boolean;
  sectionId?: string;
}

export interface TimelineSection {
  id: string;
  title: string;
  fragments: AIFragment[];
}

export type NarrativeStyle = 'poetic' | 'documentary' | 'editorial' | 'concise';

export interface NarrativeDraft {
  id?: string;
  tourId: string;
  userId: string;
  version: number;
  style: NarrativeStyle;
  language: string;
  outline: string[];
  sections: {
    title: string;
    content: string;
    fragmentIds: string[];
  }[];
  metadata: {
    title: string;
    subtitle: string;
    tags: string[];
  };
  status: 'processing' | 'completed' | 'error';
  createdAt: any;
}

export interface GenerationContext {
  style: NarrativeStyle;
  language: string;
  audience: string;
  persona: string;
}
