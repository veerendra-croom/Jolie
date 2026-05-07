import { useState, useEffect } from 'react';
import { useAuth } from '../services/authService';
import { itineraryService, storyService, journalService, tourService } from '../services/dataService';
import { Story, ItineraryItem } from '../types';
import { ChevronLeft, Plus, Trash2, Calendar, MapPin, GripVertical } from 'lucide-react';
import { Button } from '../components/Button';
import { motion, Reorder, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface ItineraryViewProps {
  onBack: () => void;
  onNavigate: (view: any, params?: any) => void;
  onNavigateStory: (id: string) => void;
}

export function ItineraryView({ onBack, onNavigate, onNavigateStory }: ItineraryViewProps) {
  const { profile } = useAuth();
  const [items, setItems] = useState<any[]>([]); // Joined itinerary items with story data
  const [savedStories, setSavedStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTourId, setActiveTourId] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;

    // Subscribe to itinerary
    const unsubItinerary = itineraryService.subscribeToItinerary(profile.uid, async (itineraryItems) => {
      const itemsWithStories = await Promise.all(
        itineraryItems.map(async (item) => {
          const story = await storyService.getStory(item.storyId);
          return { ...item, story };
        })
      );
      setItems(itemsWithStories.filter(i => i.story));
      setLoading(false);
    });

    // Subscribe to journal to know what can be added
    const unsubJournal = journalService.subscribeToJournal(profile.uid, async (ids) => {
      const stories = await Promise.all(ids.map(id => storyService.getStory(id)));
      setSavedStories(stories.filter(s => s !== null) as Story[]);
    });

    const unsubTour = tourService.subscribeToActiveTour(profile.uid, setActiveTourId);

    return () => {
      unsubItinerary();
      unsubJournal();
      unsubTour();
    };
  }, [profile]);

  const handleAddItem = async (storyId: string) => {
    if (!profile) return;
    await itineraryService.addToItinerary(profile.uid, storyId);
    setShowAddModal(false);
  };

  const handleReorder = async (newOrder: any[]) => {
    setItems(newOrder);
    try {
      await itineraryService.updateItineraryOrder(newOrder.map(i => i.id));
    } catch (error) {
      console.error("Failed to save order", error);
    }
  };

  const handleRemove = async (id: string) => {
    await itineraryService.removeFromItinerary(id);
  };

  const handleStartTour = async () => {
    if (!profile || items.length === 0) return;
    try {
      if (!activeTourId) {
        const id = await tourService.startTour(profile.uid, "Private Exploration: " + items[0].story.title);
        // Usually, setActiveTourId would be handled in App.tsx via subscription
      }
      onNavigate('experience');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] pb-40">
      <header className="px-6 py-8 flex items-center justify-between sticky top-0 bg-[#FDFBF7]/80 backdrop-blur-md z-10">
        <button onClick={onBack} className="w-10 h-10 rounded-full border border-amber-100 flex items-center justify-center text-amber-900 bg-white shadow-sm">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
           <p className="font-label-caps text-[10px] text-primary tracking-widest uppercase mb-1">Travel Planning</p>
           <h1 className="font-serif italic text-3xl text-amber-900 leading-none">Your Itinerary</h1>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="w-10 h-10 rounded-full bg-amber-900 text-white flex items-center justify-center shadow-lg active:scale-95 transition-transform"
        >
          <Plus size={20} />
        </button>
      </header>

      <main className="px-margin-screen max-w-xl mx-auto py-6">
        {loading ? (
           <div className="py-20 text-center animate-pulse italic text-amber-900">Visualizing path...</div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed border-amber-100 rounded-[44px] bg-white px-8 space-y-6">
              <div className="bg-amber-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-amber-900/30">
                 <Calendar size={28} />
              </div>
              <p className="font-body-md text-on-surface-variant italic text-lg leading-relaxed">
                Your journey starts here. Add stories from your journal to build a sequence.
              </p>
              <Button onClick={() => setShowAddModal(true)} variant="outline" className="border-amber-200">START PLANNING</Button>
          </div>
        ) : (
          <div className="space-y-12">
            <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="space-y-12">
              {items.map((item, index) => (
                <Reorder.Item 
                  key={item.id} 
                  value={item}
                  className="relative"
                >
                  {/* Connector Line */}
                  {index < items.length - 1 && (
                    <div className="absolute left-[39px] top-20 bottom-[-48px] w-0.5 border-l-2 border-dashed border-amber-200 z-0" />
                  )}

                  <div className="flex gap-6 relative z-10">
                     {/* Timeline Column */}
                     <div className="flex flex-col items-center">
                        <div className="w-20 h-20 rounded-[28px] overflow-hidden shadow-2xl border-4 border-white mb-2">
                           <img src={item.story.image} className="w-full h-full object-cover" />
                        </div>
                        <div className="bg-amber-900 text-white w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shadow-lg">
                          {String(index + 1).padStart(2, '0')}
                        </div>
                     </div>

                     {/* Content Column */}
                     <div className="flex-1 bg-white rounded-[32px] p-6 shadow-xl shadow-amber-900/5 border border-amber-100/50 group">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-label-caps text-primary tracking-widest uppercase">{item.story.category}</span>
                          <button 
                            onClick={() => handleRemove(item.id)}
                            className="p-2 text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <h3 
                          className="font-headline-md text-xl text-amber-900 mb-3 cursor-pointer hover:underline"
                          onClick={() => onNavigateStory(item.storyId)}
                        >
                          {item.story.title}
                        </h3>
                        
                        <div className="flex items-center gap-4 py-2 border-t border-amber-50 mt-4">
                           <div className="flex items-center gap-1.5 text-on-surface-variant/60 text-[11px]">
                              <MapPin size={12} />
                              <span>{item.story.location?.address?.split(',')[0] || 'Unknown Origin'}</span>
                           </div>
                           <div className="flex items-center gap-1.5 text-on-surface-variant/60 text-[11px]">
                              <Calendar size={12} />
                              <span>Day {index + 1}</span>
                           </div>
                        </div>
                     </div>
                  </div>
                </Reorder.Item>
              ))}
            </Reorder.Group>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-8"
            >
               <Button 
                onClick={handleStartTour}
                className="w-full py-8 rounded-[32px] bg-amber-950 text-white shadow-2xl shadow-amber-900/40 font-bold tracking-[0.2em] group"
               >
                  <span className="flex items-center gap-3">
                    BEYOND THE ARCHIVE
                    <ChevronLeft className="rotate-180 group-hover:translate-x-1 transition-transform" size={20} />
                  </span>
               </Button>
               <p className="text-center mt-6 text-[10px] font-bold tracking-widest text-amber-900/30 uppercase">
                  Sequence verified by Heritage Curators
               </p>
            </motion.div>
          </div>
        )}
      </main>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 pb-0">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowAddModal(false)}
               className="absolute inset-0 bg-amber-950/40 backdrop-blur-sm"
             />
             <motion.div 
               initial={{ y: "100%" }}
               animate={{ y: 0 }}
               exit={{ y: "100%" }}
               className="relative w-full max-w-lg bg-white rounded-t-[44px] sm:rounded-[44px] p-8 shadow-2xl overflow-hidden"
             >
                <div className="flex justify-between items-center mb-8">
                  <h2 className="font-serif italic text-2xl text-amber-900">Add to Itinerary</h2>
                  <button onClick={() => setShowAddModal(false)} className="text-on-surface-variant">Close</button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                  {savedStories.filter(s => !items.find(i => i.storyId === s.id)).map(story => (
                    <div 
                      key={story.id} 
                      onClick={() => handleAddItem(story.id!)}
                      className="flex items-center gap-4 p-4 rounded-3xl border border-amber-100 hover:bg-amber-50 cursor-pointer transition-colors"
                    >
                      <img src={story.image} className="w-16 h-16 rounded-2xl object-cover" />
                      <div className="flex-1">
                        <p className="text-[10px] font-label-caps text-primary uppercase">{story.category}</p>
                        <h4 className="font-bold text-amber-900">{story.title}</h4>
                      </div>
                      <Plus size={20} className="text-amber-900/30" />
                    </div>
                  ))}
                  {savedStories.filter(s => !items.find(i => i.storyId === s.id)).length === 0 && (
                    <div className="py-10 text-center space-y-4">
                       <p className="italic text-on-surface-variant">No new saved stories to add.</p>
                       <Button size="sm" onClick={() => setShowAddModal(false)} variant="outline">Back</Button>
                    </div>
                  )}
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
