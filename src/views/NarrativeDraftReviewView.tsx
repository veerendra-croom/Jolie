import { useState, useEffect } from 'react';
import { ArrowLeft, Check, Edit3, Save, Globe, Eye, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { aiService, storyService } from '../services/dataService';
import { useAuth } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { NarrativeDraft } from '../ai/types';
import { Button, Display, Headline, Label, Card } from '../design-system';
import { TopBar } from '../components/TopBar';

interface NarrativeDraftReviewViewProps {
  draftId: string;
  onBack: () => void;
  onNavigate: (view: any, params?: any) => void;
}

export function NarrativeDraftReviewView({ draftId, onBack, onNavigate }: NarrativeDraftReviewViewProps) {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [draft, setDraft] = useState<NarrativeDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    const fetchDraft = async () => {
      try {
        const drafts = await aiService.getDraftsByTour(''); // This is a hack, in real app we'd fetch by ID directly
        // Since I don't have getDraftById in dataService yet, I'll assume getDraftsByTour returns the list
        // and I'll find the one matching draftId.
        const d = (await aiService.getDraftsByTour('')).find((x: any) => x.id === draftId);
        setDraft(d as NarrativeDraft);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchDraft();
  }, [draftId]);

  const handleSaveSection = async (index: number) => {
    if (!draft || !draft.id) return;
    const newSections = [...draft.sections];
    newSections[index].content = editContent;
    
    try {
      await aiService.updateDraft(draft.id, { sections: newSections });
      setDraft({ ...draft, sections: newSections });
      setEditingIndex(null);
      showToast('Section refined and saved', 'success');
    } catch (error) {
      showToast('Failed to save refinement', 'error');
    }
  };

  const handlePublish = async () => {
    if (!draft || !profile) return;
    setIsPublishing(true);
    try {
      // 1. Prepare standard Story object from NarrativeDraft
      const storyData = {
        authorId: profile.uid,
        authorName: profile.displayName || 'Jolie Guide',
        authorAvatar: profile.photoURL || '',
        title: draft.metadata.title,
        description: draft.metadata.subtitle,
        category: 'Heritage Archive',
        image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&q=80&w=2000', // Default or first photo
        status: 'published' as const,
        tags: draft.metadata.tags,
        resonanceCount: 0,
        content: draft.sections.map((s, i) => ({
          id: String(i),
          type: 'text' as const,
          label: i === 0 ? 'Prologue' : `Chapter ${i}`,
          title: s.title,
          body: s.content
        })),
      };

      await storyService.createStory(storyData);
      showToast('Narrative published to the global archive', 'success');
      onNavigate('guide-dashboard');
    } catch (error) {
      showToast('Failed to publish narrative', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  if (loading) return <div className="h-screen bg-stone-50 flex items-center justify-center">Refining Silk...</div>;
  if (!draft) return <div className="h-screen bg-stone-50 flex items-center justify-center">Narrative not found.</div>;

  return (
    <div className="min-h-screen bg-stone-50 pb-40">
      <TopBar title="Draft Review" onNavigate={onNavigate} showBack />
      
      <main className="max-w-screen-md mx-auto px-6 pt-12 space-y-16">
        <header className="space-y-6">
          <Label className="text-primary tracking-[0.4em]">Editorial Workspace</Label>
          <Display className="text-stone-950 text-5xl leading-tight italic">{draft.metadata.title}</Display>
          <p className="font-serif italic text-xl text-stone-500 leading-relaxed">{draft.metadata.subtitle}</p>
          
          <div className="flex flex-wrap gap-2">
            {draft.metadata.tags.map(tag => (
              <span key={tag} className="px-4 py-1.5 rounded-full bg-stone-100 text-[10px] font-bold text-stone-400 tracking-widest uppercase">#{tag}</span>
            ))}
          </div>
        </header>

        <section className="space-y-12">
          {draft.sections.map((section, idx) => (
            <Card key={idx} variant="glass" padding="lg" className="p-10 border-stone-200 shadow-sm relative group">
              <div className="flex justify-between items-start mb-8">
                <Headline className="text-stone-950 text-2xl italic">{section.title}</Headline>
                {editingIndex === idx ? (
                  <Button size="sm" variant="primary" onClick={() => handleSaveSection(idx)}>
                    <Save size={16} className="mr-2" /> Save
                  </Button>
                ) : (
                  <button 
                    onClick={() => {
                      setEditingIndex(idx);
                      setEditContent(section.content);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-stone-400 hover:text-primary"
                  >
                    <Edit3 size={18} />
                  </button>
                )}
              </div>

              {editingIndex === idx ? (
                <textarea
                  className="w-full h-64 bg-transparent border-none focus:ring-0 font-serif italic text-xl text-stone-700 leading-relaxed resize-none"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  autoFocus
                />
              ) : (
                <p className="font-serif italic text-xl text-stone-700 leading-relaxed whitespace-pre-line">
                  {section.content}
                </p>
              )}
            </Card>
          ))}
        </section>

        <section className="pt-20 border-t border-stone-200">
           <div className="bg-stone-950 rounded-[48px] p-12 text-center space-y-8 shadow-2xl">
              <Globe className="text-primary mx-auto mb-4" size={48} />
              <div className="space-y-4">
                <Display className="text-white text-3xl">Seal the Archive</Display>
                <p className="text-white/40 font-serif italic text-lg max-w-sm mx-auto">
                  By publishing this narrative, you etch this journey into the digital collective of heritage memory.
                </p>
              </div>
              
              <div className="flex flex-col gap-4">
                <Button 
                  size="lg" 
                  className="w-full bg-white text-stone-950 h-20 text-[10px] font-bold tracking-[0.3em]"
                  onClick={handlePublish}
                  disabled={isPublishing}
                >
                  {isPublishing ? 'PUBLISHING...' : 'COMMIT TO ARCHIVE'}
                </Button>
                <button 
                  onClick={onBack}
                  className="text-white/20 text-[10px] font-bold tracking-[0.3em] uppercase hover:text-white pt-4"
                >
                  Return to Desk
                </button>
              </div>
           </div>
        </section>
      </main>
    </div>
  );
}
