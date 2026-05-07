import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../services/dbService';
import { tourService } from '../../services/dataService';
import { Fragment, TimelineSection, ProcessedTimeline } from '../types';
import { AIPreprocessor } from '../services/aiPreprocessor';

export function useTimelineData(userId: string | undefined, tourId: string) {
  const [remoteFragments, setRemoteFragments] = useState<Fragment[]>([]);
  const [remoteSections, setRemoteSections] = useState<TimelineSection[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. Fetch Remote Data
  const fetchRemote = useCallback(async () => {
    if (!userId) return;
    try {
      const [moments, sections] = await Promise.all([
        tourService.getMoments(userId, tourId),
        tourService.getSections(userId, tourId)
      ]);
      setRemoteFragments(moments as any);
      setRemoteSections(sections as any);
    } catch (err) {
      console.error('Failed to fetch remote timeline data', err);
    } finally {
      setLoading(false);
    }
  }, [userId, tourId]);

  useEffect(() => {
    fetchRemote();
  }, [fetchRemote]);

  // 2. Fetch Local (Offline) Data
  const localCaptures = useLiveQuery(
    () => db.captures
      .where('tourId').equals(tourId)
      .and(c => c.status !== 'synced')
      .toArray(),
    [tourId]
  ) || [];

  const localSections = useLiveQuery(
    () => db.sections
      .where('tourId').equals(tourId)
      .and(s => s.status !== 'synced')
      .toArray(),
    [tourId]
  ) || [];

  // 3. Merge and Preprocess
  const mergedTimeline = useMemo(() => {
    // Map local captures to Fragment type
    const localFragmentsMapped: Fragment[] = localCaptures.map(c => ({
      id: `local-${c.id}`,
      userId: c.userId,
      tourId: c.tourId,
      sectionId: c.sectionId,
      type: c.type as any,
      content: typeof c.content === 'string' ? c.content : '', // Media uses placeholder url during sync
      timestamp: c.timestamp,
      sequenceIndex: c.sequenceIndex,
      localSequence: c.localSequence,
      tags: c.tags || [],
      isImportant: c.isImportant || false,
      isSkipped: c.isSkipped || false,
      version: c.version || 0,
      lastEditedBy: c.userId,
      updatedAt: c.timestamp
    }));

    const allFragments = [...remoteFragments, ...localFragmentsMapped];
    const allSections = [...remoteSections]; // For now, we only reorder existing sections or create new ones remotely

    return AIPreprocessor.preprocess(allFragments, allSections);
  }, [remoteFragments, remoteSections, localCaptures]);

  return {
    timeline: mergedTimeline,
    loading,
    refresh: fetchRemote
  };
}
