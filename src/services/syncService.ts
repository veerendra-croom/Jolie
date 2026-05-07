import { db, LocalCapture } from './dbService';
import { mediaService, tourService, captureService } from './dataService';

const MAX_STORAGE_MB = 200;
const AUTO_DELETE_DAYS = 1;

class SyncManager {
  private processing = false;

  async startSync(userId: string) {
    if (this.processing) return;
    this.processing = true;
    
    try {
      await this.cleanupStorage();
      await this.processQueue(userId);
    } finally {
      this.processing = false;
    }
  }

  private async cleanupStorage() {
    // 1. Auto-delete old synced items
    const expirationTime = Date.now() - (AUTO_DELETE_DAYS * 24 * 60 * 60 * 1000);
    await db.captures
      .where('timestamp')
      .below(expirationTime)
      .and(c => c.status === 'synced')
      .delete();

    // 2. Enforce storage cap (delete oldest synced if over limit)
    let totalSize = 0;
    const all = await db.captures.toArray();
    totalSize = all.reduce((sum, c) => sum + (c.size || 0), 0);
    
    const maxBytes = MAX_STORAGE_MB * 1024 * 1024;
    if (totalSize > maxBytes) {
      const synced = all
        .filter(c => c.status === 'synced')
        .sort((a, b) => a.timestamp - b.timestamp);
      
      let toDelete: number[] = [];
      let currentSize = totalSize;
      
      for (const item of synced) {
        if (currentSize <= maxBytes) break;
        toDelete.push(item.id!);
        currentSize -= item.size;
      }
      
      if (toDelete.length > 0) {
        await db.captures.bulkDelete(toDelete);
      }
    }
  }

  private async processQueue(userId: string) {
    // FIFO: sort by sequenceIndex then timestamp
    const next = await db.captures
      .where('status')
      .anyOf(['pending', 'failed'])
      .sortBy('sequenceIndex');

    for (const item of next) {
      if (item.userId !== userId) continue;
      
      // Simple Duplicate Check: size + type + timestamp closeness
      const isDuplicate = await db.captures
        .where('status').equals('synced')
        .and(c => c.size === item.size && c.type === item.type && Math.abs(c.timestamp - item.timestamp) < 2000)
        .first();

      if (isDuplicate) {
        await db.captures.delete(item.id!);
        continue;
      }
      
      try {
        await db.captures.update(item.id!, { 
          status: 'syncing', 
          lastAttempt: Date.now() 
        });

        let contentUrl = '';
        
        if (item.type === 'photo' || item.type === 'voice') {
          const blob = item.content as Blob;
          const fileName = `${item.type}-${item.timestamp}.${item.type === 'photo' ? 'jpg' : 'webm'}`;
          const file = new File([blob], fileName, { type: blob.type });
          const media = await mediaService.uploadMedia(item.userId, file, item.type === 'photo' ? 'photo' : 'audio');
          contentUrl = media.url;
        } else {
          contentUrl = item.content as string;
        }

        // Relational sync
        await tourService.addMoment({
           userId: item.userId,
           tourId: item.tourId,
           type: item.type === 'voice' ? 'note' : item.type as any,
           content: contentUrl,
        });

        if (item.storyId) {
          await captureService.addCapture({
             userId: item.userId,
             userName: 'Traveler', // Fallback, could be fetched
             userAvatar: '',
             storyId: item.storyId,
             type: item.type === 'voice' ? 'note' : item.type as any,
             content: contentUrl,
          });
        }

        await db.captures.update(item.id!, { status: 'synced', previewUrl: undefined });
      } catch (err) {
        console.error('Sync failed for item', item.id, err);
        await db.captures.update(item.id!, { 
          status: 'failed', 
          errorMessage: err instanceof Error ? err.message : 'Sync failed'
        });
        // Break on failure to maintain FIFO order for dependencies if any
        break; 
      }
    }
  }
}

export const syncManager = new SyncManager();
