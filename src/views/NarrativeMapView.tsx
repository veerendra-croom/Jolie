import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Navigation, Map as MapIcon, Bookmark } from 'lucide-react';
import { Story } from '../types';
import { Button } from '../components/Button';
import { useAuth } from '../services/authService';

// Fix for default Leaflet marker icons in React
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Minimalist Icon for Jolie
const jolieIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div class="w-8 h-8 bg-brown-900 rounded-full border-4 border-white shadow-xl flex items-center justify-center overflow-hidden">
          <div class="w-2 h-2 bg-white rounded-full"></div>
        </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

interface NarrativeMapViewProps {
  stories: Story[];
  onClose: () => void;
  onSelectStory: (id: string) => void;
}

function ZoomToMarkers({ stories }: { stories: Story[] }) {
  const map = useMap();
  
  useEffect(() => {
    if (stories.length > 0) {
      const locations = stories
        .filter(s => s.location)
        .map(s => [s.location!.lat, s.location!.lng] as [number, number]);
      
      if (locations.length > 0) {
        const bounds = L.latLngBounds(locations);
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [stories, map]);
  
  return null;
}

export function NarrativeMapView({ stories, onClose, onSelectStory }: NarrativeMapViewProps) {
  const { profile } = useAuth();
  
  return (
    <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-in fade-in zoom-in duration-300">
      <header className="absolute top-0 left-0 right-0 z-[1000] p-6 flex justify-between items-center pointer-events-none">
        <div className="pointer-events-auto">
          <button 
            onClick={onClose}
            className="w-12 h-12 bg-white rounded-full shadow-2xl flex items-center justify-center text-amber-900 hover:bg-amber-50 active:scale-95 transition-all border border-amber-100"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="bg-white/90 backdrop-blur-md px-6 py-3 rounded-full shadow-2xl border border-amber-100 flex items-center gap-3 pointer-events-auto">
          <MapIcon size={18} className="text-primary" />
          <span className="font-label-caps text-[10px] tracking-widest text-on-surface-variant uppercase">Cartographic Journal</span>
        </div>

        <div className="pointer-events-auto">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-2xl">
            <img src={profile?.photoURL || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200"} className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      <MapContainer 
        center={[20.9758, 107.0435]} 
        zoom={13} 
        style={{ height: '100%', width: '100%', filter: 'sepia(0.2) contrast(1.1)' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <ZoomToMarkers stories={stories} />

        {stories.filter(s => s.location).map(story => (
          <Marker 
            key={story.id} 
            position={[story.location!.lat, story.location!.lng]}
            icon={L.divIcon({
              className: '',
              html: `<div class="group relative flex flex-col items-center">
                      <div class="w-12 h-12 rounded-2xl overflow-hidden border-4 border-white shadow-2xl group-hover:scale-110 transition-transform duration-300">
                        <img src="${story.image}" class="w-full h-full object-cover" />
                      </div>
                      <div class="mt-2 bg-white px-3 py-1 rounded-full shadow-xl border border-amber-100 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span class="text-[10px] font-bold text-on-surface uppercase tracking-wider">${story.title}</span>
                      </div>
                    </div>`,
              iconSize: [48, 70],
              iconAnchor: [24, 60],
            })}
            eventHandlers={{
              click: () => {},
            }}
          >
            <Popup className="custom-popup" offset={[0, -40]}>
              <div className="w-64 p-2 bg-white space-y-3">
                <div className="aspect-[16/9] rounded-xl overflow-hidden mb-3">
                  <img src={story.image} className="w-full h-full object-cover" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-label-caps text-primary uppercase tracking-widest">{story.category}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold">★ {story.rating}</span>
                    </div>
                  </div>
                  <h4 className="font-display-lg text-lg text-on-surface leading-snug">{story.title}</h4>
                  <p className="text-xs text-on-surface-variant line-clamp-2 opacity-70">{story.description}</p>
                </div>
                <Button 
                  size="sm" 
                  className="w-full mt-4 bg-primary text-white text-[10px] uppercase font-bold tracking-widest h-10"
                  onClick={() => onSelectStory(story.id)}
                >
                  Unfold Story
                </Button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="absolute bottom-10 left-0 right-0 z-[1000] px-margin-screen flex justify-center pointer-events-none">
        <div className="bg-white/80 backdrop-blur-xl px-4 py-2 rounded-2xl shadow-2xl border border-white/20 flex gap-4 pointer-events-auto">
          <div className="flex items-center gap-2 px-4 py-2 bg-stone-100 rounded-xl">
             <Bookmark size={16} className="text-primary" />
             <span className="text-xs font-bold text-on-surface">{stories.length} Narrative Layers</span>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 hover:bg-stone-50 rounded-xl transition-colors">
             <Navigation size={16} className="text-on-surface-variant" />
             <span className="text-xs font-medium text-on-surface-variant">Relocating...</span>
          </button>
        </div>
      </div>
      
      <style>{`
        .leaflet-container {
          background: #FDFBF7;
        }
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 24px;
          padding: 0;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }
        .custom-popup .leaflet-popup-content {
          margin: 0;
          width: auto !important;
        }
        .custom-popup .leaflet-popup-tip-container {
          display: none;
        }
      `}</style>
    </div>
  );
}
