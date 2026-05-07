export type FragmentType = 'photo' | 'note' | 'voice' | 'video';

export interface Fragment {
  id: string;
  userId: string;
  tourId: string;
  sectionId?: string;
  type: FragmentType;
  content: string;
  timestamp: number;
  sequenceIndex: number;
  localSequence?: number;
  tags: string[];
  isImportant: boolean;
  isSkipped: boolean;
  version: number;
  lastEditedBy: string;
  updatedAt: number;
  location?: { lat: number; lng: number };
}

export interface TimelineSection {
  id: string;
  userId: string;
  tourId: string;
  title: string;
  sequenceIndex: number;
  isCollapsed: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ProcessedTimeline {
  sections: (TimelineSection & { fragments: Fragment[] })[];
  unsectionedFragments: Fragment[];
}
