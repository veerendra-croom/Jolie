import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Navigation, Map as MapIcon, Camera, ChevronRight, ChevronLeft, Flag } from 'lucide-react';
import { useAuth } from '../services/authService';
import { itineraryService, storyService, tourService } from '../services/dataService';
import { Story } from '../types';
import { Button } from '../components/Button';
import { cn } from '../lib/utils';

interface ExperienceViewProps {
  onBack: () => void;
  onNavigate: (view: any, params?: any) => void;
}

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 15, { duration: 2 });
  }, [center, map]);
  return null;
}

export function ExperienceView({ onBack, onNavigate }: ExperienceViewProps) {
  const { profile } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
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

    // Sub to active tour
    const unsubTour = tourService.subscribeToActiveTour(profile.uid, setActiveTourId);

    return () => {
      unsubItinerary();
      unsubTour();
    };
  }, [profile]);

  const currentItem = items[currentIndex];
  const nextItem = items[currentIndex + 1];

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleFinish = async () => {
    if (activeTourId) {
      await tourService.endTour(activeTourId);
    }
    onBack();
  };

  if (loading) return (
     <div className="h-screen w-full flex items-center justify-center bg-stone-950 text-white">
        <p className="font-serif italic animate-pulse">Initializing Perspective Map...</p>
     </div>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-stone-950 flex flex-col overflow-hidden">
      <header className="absolute top-0 left-0 right-0 z-[1000] p-6 flex justify-between items-center pointer-events-none">
        <div className="pointer-events-auto">
          <button 
            onClick={onBack}
            className="w-12 h-12 bg-white rounded-full shadow-2xl flex items-center justify-center text-amber-900 border border-amber-100"
          >
            <X size={24} />
          </button>
        </div>
        
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-black/40 backdrop-blur-3xl px-6 py-2.5 rounded-full border border-white/10 flex items-center gap-3 pointer-events-auto shadow-2xl"
        >
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="font-bold text-[10px] tracking-[0.3em] text-white/60 uppercase">Active Discovery</span>
        </motion.div>

        <div className="pointer-events-auto">
           <button 
            onClick={() => onNavigate('capture', { storyId: currentItem?.storyId })}
            className="w-12 h-12 bg-amber-500 rounded-full shadow-2xl flex items-center justify-center text-stone-950 active:scale-95 transition-all"
           >
             <Camera size={20} />
           </button>
        </div>
      </header>

      <div className="flex-1 relative">
         <MapContainer 
            center={currentItem?.story?.location ? [currentItem.story.location.lat, currentItem.story.location.lng] : [48.8566, 2.3522]} 
            zoom={15} 
            style={{ height: '100%', width: '100%', filter: 'contrast(1.1) brightness(0.8)' }}
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            
            {currentItem?.story?.location && (
               <MapController center={[currentItem.story.location.lat, currentItem.story.location.lng]} />
            )}

            {items.map((item, idx) => (
              <Marker 
                key={item.id} 
                position={[item.story.location.lat, item.story.location.lng]}
                icon={L.divIcon({
                  className: '',
                  html: `<div class="relative flex flex-col items-center">
                          <div class="w-10 h-10 rounded-full border-4 ${idx === currentIndex ? 'border-amber-500 scale-125' : 'border-white'} overflow-hidden shadow-2xl transition-all duration-500">
                            <img src="${item.story.image}" class="w-full h-full object-cover" />
                          </div>
                          ${idx === currentIndex ? '<div class="absolute -bottom-1 w-2 h-2 bg-amber-500 rounded-full animate-ping"></div>' : ''}
                        </div>`,
                  iconSize: [40, 40],
                  iconAnchor: [20, 20],
                })}
              />
            ))}
          </MapContainer>
      </div>

      {/* Progress Cards */}
      <div className="absolute bottom-10 left-0 right-0 z-[1000] px-6 space-y-6">
         <AnimatePresence mode="wait">
            {currentItem && (
               <motion.div 
                key={currentItem.id}
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="bg-white rounded-[44px] p-8 shadow-[0_40px_80px_rgba(0,0,0,0.4)] border border-amber-900/5 relative overflow-hidden"
               >
                  <div className="flex justify-between items-start mb-6">
                     <div className="space-y-1">
                        <p className="text-[10px] font-bold tracking-[0.3em] text-amber-900/40 uppercase">Stop {currentIndex + 1} of {items.length}</p>
                        <h2 className="font-serif italic text-3xl text-amber-950 leading-tight">{currentItem.story.title}</h2>
                     </div>
                     <div className="flex gap-2">
                        <button 
                          onClick={handlePrev}
                          disabled={currentIndex === 0}
                          className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-amber-950 disabled:opacity-20"
                        >
                           <ChevronLeft size={20} />
                        </button>
                        <button 
                          onClick={handleNext}
                          disabled={currentIndex === items.length - 1}
                          className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-amber-950 disabled:opacity-20"
                        >
                           <ChevronRight size={20} />
                        </button>
                     </div>
                  </div>

                  <div className="flex items-center gap-6">
                     <Button 
                        onClick={() => onNavigate('story', { storyId: currentItem.storyId })}
                        className="flex-1 h-14 rounded-3xl bg-amber-950 text-white shadow-xl text-[10px] font-bold tracking-widest"
                     >
                        UNFOLD PERSPECTIVE
                     </Button>
                     {currentIndex === items.length - 1 ? (
                        <Button 
                          onClick={handleFinish}
                          variant="outline" 
                          className="h-14 w-14 rounded-3xl border-amber-950/10 flex items-center justify-center p-0"
                        >
                           <Flag size={20} className="text-amber-950" />
                        </Button>
                     ) : (
                        <div className="text-right">
                           <p className="text-[9px] font-bold text-amber-900/30 uppercase tracking-widest mb-1">Up Next</p>
                           <p className="font-serif italic text-sm text-amber-950 opacity-60 leading-tight">
                              {nextItem?.story?.title?.split(' ').slice(0, 3).join(' ')}...
                           </p>
                        </div>
                     )}
                  </div>
               </motion.div>
            )}
         </AnimatePresence>

         <div className="flex justify-center">
            <div className="bg-black/60 backdrop-blur-2xl px-6 py-2 rounded-full border border-white/5 flex gap-8">
                {items.map((_, idx) => (
                  <div 
                    key={idx}
                    className={cn(
                      "w-1.5 h-1.5 rounded-full transition-all duration-500",
                      idx === currentIndex ? "bg-amber-500 w-6" : "bg-white/20"
                    )}
                  />
                ))}
            </div>
         </div>
      </div>

      <style>{`
        .leaflet-container {
          background: #000;
        }
      `}</style>
    </div>
  );
}
