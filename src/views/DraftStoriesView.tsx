import { useState, useEffect } from 'react';
import { useAuth } from '../services/authService';
import { storyService, aiService } from '../services/dataService';
import { Story } from '../types';
import { MaterialIcon } from '../components/MaterialIcon';
import { Button } from '../components/Button';
import { TopBar } from '../components/TopBar';
import { cn } from '../lib/utils';
import { NarrativeDraft } from '../ai/types';

interface DraftStoriesViewProps {
  onNavigate: (view: any, params?: any) => void;
}

export function DraftStoriesView({ onNavigate }: DraftStoriesViewProps) {
  const { profile } = useAuth();
  const [drafts, setDrafts] = useState<Story[]>([]);
  const [aiDrafts, setAiDrafts] = useState<NarrativeDraft[]>([]);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    if (!profile) return;
    // Standard drafts
    return storyService.subscribeToGuideDrafts(profile.uid, setDrafts);
  }, [profile]);

  useEffect(() => {
    if (!profile) return;
    // AI Narrative drafts
    return aiService.subscribeToUserDrafts(profile.uid, setAiDrafts);
  }, [profile]);

  const filteredDrafts = drafts.filter(d => {
    if (filter === 'ALL') return true;
    if (filter === 'IN_PROGRESS') return d.status === 'draft';
    if (filter === 'AWAITING_AI') return d.status === 'awaiting_ai';
    return true;
  });

  return (
    <div className="min-h-screen bg-stone-50">
      <TopBar title="Editorial Office" avatar={profile?.photoURL} onNavigate={onNavigate} showBack backView="guide-dashboard" />
      
      <main className="px- margin-screen pt-8 pb-48 max-w-screen-md mx-auto">
        <div className="mb-10 px-6">
          <p className="font-label-caps text-primary mb-2 tracking-[0.2em] text-[10px]">EDITORIAL DESK</p>
          <h2 className="font-serif italic text-4xl text-stone-950">Narrative Drafts</h2>
          <p className="font-body-md text-stone-500 mt-2 italic">Refining heritage stories for the digital collective.</p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-6 px-6 no-scrollbar">
          {['ALL', 'IN_PROGRESS', 'AWAITING_AI'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-6 py-2 rounded-full font-label-caps text-[10px] whitespace-nowrap transition-all uppercase tracking-widest",
                filter === f ? "bg-stone-950 text-white shadow-lg" : "bg-white text-stone-950 border border-stone-200"
              )}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-6 px-6">
          {filteredDrafts.length === 0 && aiDrafts.length === 0 && (
             <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-300">
                   <MaterialIcon icon="drafts" size={32} />
                </div>
                <p className="font-serif italic text-stone-400">Your archive is empty.</p>
             </div>
          )}

          {/* AI Generated Drafts First */}
          {aiDrafts.map((draft) => (
            <div key={draft.id} className="group relative bg-white rounded-[40px] overflow-hidden shadow-sm border-2 border-stone-100 transition-all hover:shadow-xl hover:-translate-y-1 ring-1 ring-primary/5">
              <div className="h-44 w-full relative overflow-hidden bg-stone-100">
                <div className="absolute inset-0 flex items-center justify-center opacity-10">
                   <MaterialIcon icon="auto_awesome" size={120} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 to-transparent" />
                <div className="absolute top-6 right-6 bg-primary text-white px-4 py-2 rounded-full text-[9px] font-bold tracking-widest shadow-xl flex items-center gap-2">
                   <MaterialIcon icon="auto_awesome" size={12} />
                   AI SYHTHESIS
                </div>
              </div>
              <div className="p-8">
                <h3 className="font-serif italic text-3xl mb-3 text-stone-950">{draft.metadata.title}</h3>
                <p className="font-body-md text-stone-500 mb-8 line-clamp-2 italic leading-relaxed">{draft.metadata.subtitle}</p>
                <div className="flex items-center justify-between pt-4 border-t border-stone-50">
                  <div className="flex flex-col">
                    <span className="font-label-caps text-[8px] text-stone-300 tracking-widest uppercase">Generation Style</span>
                    <span className="text-xs font-bold text-stone-950 uppercase tracking-tighter">{draft.style}</span>
                  </div>
                  <Button size="sm" variant="primary" onClick={() => onNavigate('review-draft', { draftId: draft.id })}>
                    Refine Draft
                  </Button>
                </div>
              </div>
            </div>
          ))}

          {/* Manual Drafts */}
          {filteredDrafts.map((story) => (
            <div key={story.id} className="group relative bg-white rounded-[40px] overflow-hidden shadow-sm border border-stone-100 transition-all hover:shadow-xl hover:-translate-y-1">
              <div className="h-44 w-full relative overflow-hidden">
                <img src={story.image} className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-1000" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full text-[9px] font-bold tracking-widest text-stone-950 shadow-xl">
                  {story.status === 'draft' ? `DRAFT` : 'AI CURATING'}
                </div>
              </div>
              <div className="p-8">
                <h3 className="font-serif italic text-3xl mb-3 text-stone-950">{story.title}</h3>
                <p className="font-body-md text-stone-500 mb-8 line-clamp-2 italic leading-relaxed">{story.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-stone-50">
                  <div className="flex flex-col">
                    <span className="font-label-caps text-[8px] text-stone-300 tracking-widest uppercase">Memory Capture</span>
                    <span className="text-xs font-bold text-stone-950 truncate">Manual Archive</span>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => onNavigate('story', { storyId: story.id })}>
                    Review
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mx-6 mt-16 p-12 border border-dashed border-stone-200 rounded-[48px] flex flex-col items-center justify-center text-center space-y-6 bg-white/50">
          <div className="w-16 h-16 rounded-3xl bg-stone-100 flex items-center justify-center text-stone-400">
             <MaterialIcon icon="history_edu" size={32} />
          </div>
          <div className="space-y-2">
            <h4 className="font-serif italic text-2xl text-stone-950">New Narrative Idea?</h4>
            <p className="text-sm text-stone-400 italic">Capture a moment while the soul of the experience is fresh.</p>
          </div>
          <Button variant="outline" onClick={() => onNavigate('timeline-setup')}>
            Begin New Journey
          </Button>
        </div>
      </main>
    </div>
  );
}
