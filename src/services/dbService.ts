import Dexie, { Table } from 'dexie';

export interface LocalCapture {
  id?: number;
  userId: string;
  tourId: string;
  sectionId?: string; // Ref to local or remote section
  storyId?: string | null;
  type: 'photo' | 'note' | 'voice' | 'video';
  content: string | Blob; 
  status: 'pending' | 'syncing' | 'failed' | 'synced';
  timestamp: number;
  sequenceIndex: number;
  localSequence: number;
  size: number;
  tags?: string[];
  isImportant?: boolean;
  isSkipped?: boolean;
  version: number;
  errorMessage?: string;
  previewUrl?: string; 
  lastAttempt?: number;
}

export interface LocalSection {
  id?: number;
  remoteId?: string;
  userId: string;
  tourId: string;
  title: string;
  sequenceIndex: number;
  isCollapsed: boolean;
  status: 'pending' | 'synced';
  updatedAt: number;
}

export class JolieDatabase extends Dexie {
  captures!: Table<LocalCapture>;
  sections!: Table<LocalSection>;

  constructor() {
    super('JolieDatabase');
    this.version(3).stores({
      captures: '++id, userId, tourId, status, timestamp, sequenceIndex, sectionId',
      sections: '++id, remoteId, userId, tourId, sequenceIndex, status'
    });
  }
}

export const db = new JolieDatabase();
