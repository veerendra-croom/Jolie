import { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, MapPin, X, Sparkles, CheckCircle2, Image as ImageIcon, Loader2, List, Type, Compass, Zap, RotateCcw, Cloud, CloudOff, RefreshCcw, Mic, MicOff, MoreVertical, Settings, AlertCircle, Trash2, Tag, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Button, 
  Display, 
  Label, 
  Headline, 
  Card, 
  Badge, 
  Skeleton, 
  DURATIONS, 
  EASING 
} from '../design-system';
import { JolieLogo } from '../design-system/components/ui/JolieLogo';
import { MaterialIcon } from '../components/MaterialIcon';
import { tourService, mediaService, captureService } from '../services/dataService';
import { useAuth } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { useSync } from '../context/SyncContext';
import { cn } from '../lib/utils';
import { db, LocalCapture } from '../services/dbService';
import { syncManager } from '../services/syncService';
import { compressImage, estimateBlobSize } from '../lib/mediaUtils';

interface CaptureViewProps {
  activeTourId: string | null;
  storyId: string | null;
  onNavigate: (view: any) => void;
  onStartTour: () => void;
}

const QUICK_TAGS = ['Highlight', 'Fact', 'Story', 'Personal'];
const MAX_VOICE_DURATION = 60; // seconds

export function CaptureView({ activeTourId, storyId, onNavigate, onStartTour }: CaptureViewProps) {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const { setSaving, isOnline } = useSync();
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [note, setNote] = useState('');
  const [statusText, setStatusText] = useState('Awaiting atmospheric data...');
  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [lastCapture, setLastCapture] = useState<string | null>(null);
  const [performanceMode, setPerformanceMode] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [lastCaptureTime, setLastCaptureTime] = useState(0);
  
  // Voice Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordIntervalRef = useRef<any>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Local Capture Queue from Dexie - LIMIT to 5 for the strip
  const localCaptures = useLiveQuery(
    () => db.captures
      .where('tourId')
      .equals(activeTourId || '')
      .reverse()
      .limit(6) 
      .sortBy('timestamp'),
    [activeTourId]
  ) || [];

  const pendingCount = useLiveQuery(
    () => db.captures
      .where('status')
      .anyOf(['pending', 'failed'])
      .count(),
    []
  ) || 0;

  // Background Sync Trigger
  useEffect(() => {
    if (!profile || !isOnline) return;
    const interval = setInterval(() => {
      syncManager.startSync(profile.uid);
    }, 5000);
    return () => clearInterval(interval);
  }, [profile, isOnline]);

  const initCamera = useCallback(async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: performanceMode ? 1280 : 1920 },
          height: { ideal: performanceMode ? 720 : 1080 }
        },
        audio: false 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasCameraAccess(true);
    } catch (err) {
      console.error('Camera access denied:', err);
      setHasCameraAccess(false);
    }
  }, [performanceMode]);

  useEffect(() => {
    if (activeTourId) {
      initCamera();
    }
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [activeTourId, initCamera]);

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current || !profile || !activeTourId) return;

    // Debounce
    const now = Date.now();
    if (now - lastCaptureTime < 800) return;
    setLastCaptureTime(now);

    // Visual feedback
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 150);

    if ('vibrate' in navigator) navigator.vibrate(50);

    const context = canvasRef.current.getContext('2d');
    if (!context) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0);

    let blob = await new Promise<Blob | null>(resolve => 
      canvasRef.current?.toBlob(resolve, 'image/jpeg', performanceMode ? 0.4 : 0.7)
    );

    if (!blob) return;

    // Optimization: compress if not in performance mode but still large
    if (!performanceMode && blob.size > 1024 * 500) {
      try {
        blob = await compressImage(blob, 0.6, 1600);
      } catch (e) {
        console.error('Compression failed', e);
      }
    }

    const localUrl = URL.createObjectURL(blob);
    setLastCapture(localUrl);

    // Get next sequence index
    const count = await db.captures.count();

    await db.captures.add({
      userId: profile.uid,
      tourId: activeTourId,
      storyId,
      type: 'photo',
      content: blob,
      status: 'pending',
      timestamp: Date.now(),
      sequenceIndex: count + 1,
      localSequence: count + 1,
      version: 1,
      size: blob.size,
      tags: [...selectedTags],
      previewUrl: localUrl
    });

    setStatusText('Optical fragment queued.');
    setSelectedTags([]);
  };

  const handleSaveNote = async () => {
    if (!note || !profile || !activeTourId) return;

    const count = await db.captures.count();
    const size = estimateBlobSize(note);

    await db.captures.add({
      userId: profile.uid,
      tourId: activeTourId,
      storyId,
      type: 'note',
      content: note,
      status: 'pending',
      timestamp: Date.now(),
      sequenceIndex: count + 1,
      localSequence: count + 1,
      version: 1,
      size,
      tags: [...selectedTags]
    });

    setNote('');
    setIsNoteMode(false);
    setStatusText('Note archived.');
    setSelectedTags([]);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (!profile || !activeTourId) return;

        const count = await db.captures.count();

        await db.captures.add({
          userId: profile.uid,
          tourId: activeTourId,
          storyId,
          type: 'voice',
          content: audioBlob,
          status: 'pending',
          timestamp: Date.now(),
          sequenceIndex: count + 1,
          localSequence: count + 1,
          version: 1,
          size: audioBlob.size,
          tags: [...selectedTags]
        });

        setStatusText('Voice captured.');
        setSelectedTags([]);
        stream.getTracks().forEach(t => t.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordDuration(0);
      recordIntervalRef.current = setInterval(() => {
        setRecordDuration(d => {
          if (d >= MAX_VOICE_DURATION) {
            stopRecording();
            return d;
          }
          return d + 1;
        });
      }, 1000);
      if ('vibrate' in navigator) navigator.vibrate([50, 100, 50]);
    } catch (err) {
      console.error('Audio capture denied:', err);
      showToast('Audio permission required', 'error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(recordIntervalRef.current);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const retrySync = async (captureId: number) => {
    await db.captures.update(captureId, { status: 'pending', errorMessage: undefined });
  };

  const deleteCapture = async (captureId: number) => {
    await db.captures.delete(captureId);
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center bg-stone-950 overflow-hidden select-none">
      {/* Immersive Background */}
      <div className="absolute inset-0 pointer-events-none">
         {!activeTourId && (
            <>
              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-amber-900/10 rounded-full blur-[120px]" />
              <div className="fixed inset-0 grain-overlay opacity-[0.05]" />
            </>
         )}
      </div>

      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 left-0 right-0 p-6 flex justify-between items-center z-50 bg-stone-950/20 backdrop-blur-2xl"
      >
        <motion.button 
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onNavigate('guide-dashboard')} 
          className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/5 border border-white/10 text-white"
        >
          <X size={20} />
        </motion.button>
        <div className="text-center">
           <h1 className="font-serif italic text-3xl text-white tracking-tighter">Jolie</h1>
           <div className="flex items-center justify-center gap-2 mt-1">
              <div className={cn("w-1.5 h-1.5 rounded-full", activeTourId ? "bg-emerald-500 animate-pulse" : "bg-white/20")} />
              <p className="text-[9px] font-label-caps text-white/40 tracking-[0.3em] uppercase font-bold">
                 {activeTourId ? (isRecording ? "RECORDING..." : "STREAM ACTIVE") : "SYSTEM STANDBY"}
              </p>
           </div>
        </div>
        <div className="flex gap-2">
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => setPerformanceMode(!performanceMode)}
            className={cn(
              "w-12 h-12 rounded-2xl border flex items-center justify-center transition-colors",
              performanceMode ? "bg-amber-500/20 border-amber-500/40 text-amber-500" : "bg-white/5 border-white/10 text-white/40"
            )}
          >
            <Zap size={18} fill={performanceMode ? "currentColor" : "none"} />
          </motion.button>
        </div>
      </motion.header>

      {/* Sync Status Pill */}
      <AnimatePresence>
        {activeTourId && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed top-24 right-6 z-50 pointer-events-none"
          >
            <div className={cn(
              "px-3 py-1.5 rounded-full flex items-center gap-2 border shadow-xl backdrop-blur-md transition-all",
              pendingCount > 0 ? "bg-amber-500/10 border-amber-500/30 text-amber-500" : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
            )}>
              {pendingCount > 0 ? (
                <>
                  <RefreshCcw size={12} className="animate-spin" />
                  <span className="text-[9px] font-bold tracking-widest uppercase">
                    {pendingCount} Queued
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={12} />
                  <span className="text-[9px] font-bold tracking-widest uppercase">Synced</span>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className={cn(
        "flex-1 flex flex-col items-center relative z-10 w-full",
        activeTourId ? "justify-start pt-4" : "justify-center"
      )}>
        {!activeTourId ? (
          <div className="max-w-sm w-full text-center px-margin-screen">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-12"
            >
               <div className="relative">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    className="w-48 h-48 bg-white/5 rounded-[60px] border border-white/10 flex items-center justify-center mx-auto text-white/10"
                  >
                     <Compass size={80} strokeWidth={1} />
                  </motion.div>
                  <div className="absolute inset-0 border-2 border-dashed border-white/5 rounded-full animate-spin-slow" />
               </div>
               
               <div className="space-y-6">
                  <h2 className="font-serif italic text-4xl text-white">Initialize Stream</h2>
                  <p className="text-white/40 font-serif italic text-xl leading-relaxed">Begin your urban walk to activate current location heritage filters.</p>
               </div>
               <Button 
                 size="xl" 
                 className="w-full rounded-full h-16 bg-white text-stone-950 shadow-[0_20px_50px_rgba(255,255,255,0.1)] active:scale-95 transition-all text-xs font-bold tracking-[0.3em] font-label-caps" 
                 onClick={onStartTour}
               >
                  BEGIN JOURNEY
               </Button>
            </motion.div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center">
            {/* Viewfinder Container (Blind Capture Area) */}
            <div 
              onClick={capturePhoto}
              className="relative w-full max-w-sm aspect-[3/4] overflow-hidden rounded-[40px] border border-white/10 bg-stone-900 shadow-2xl cursor-pointer active:brightness-125 transition-all"
            >
              <AnimatePresence>
                {hasCameraAccess === false && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center gap-4 bg-stone-900 z-50"
                  >
                    <CloudOff size={48} className="text-white/20" />
                    <p className="text-white/60 font-serif italic">Camera access restricted.</p>
                    <Button onClick={(e) => { e.stopPropagation(); initCamera(); }} className="bg-white text-stone-950 rounded-full px-8">Retry</Button>
                  </motion.div>
                )}
              </AnimatePresence>

              {hasCameraAccess && (
                <>
                  <video 
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover grayscale-[0.2]"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  
                  {/* Capture Flash Effect */}
                  <AnimatePresence>
                    {flashActive && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white z-[60]"
                      />
                    )}
                  </AnimatePresence>

                  {/* Blind Capture Trigger Mask */}
                  <div className="absolute inset-0 z-40 bg-transparent" />

                  {/* Viewfinder Decorations */}
                  <div className="absolute inset-0 border-[20px] border-black/40 pointer-events-none" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-white/20 pointer-events-none" />
                  
                  {/* Performance Mode Badge */}
                  {performanceMode && (
                    <div className="absolute top-8 left-8 flex items-center gap-2 bg-amber-500 px-2 py-0.5 rounded text-stone-950 shadow-lg">
                      <Zap size={10} fill="currentColor" />
                      <span className="text-[7px] font-bold tracking-widest uppercase">POWER SAVER</span>
                    </div>
                  )}

                  <div className="absolute top-8 right-8 flex items-center gap-2">
                    <span className="text-[8px] font-bold text-white/40 tracking-[0.4em] uppercase">TAP ANYWHERE</span>
                  </div>

                  {/* Voice Duration overlay */}
                  <AnimatePresence>
                    {isRecording && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="absolute inset-0 flex items-center justify-center bg-stone-950/80 backdrop-blur-md z-50 shadow-inner"
                      >
                         <div className="text-center space-y-6">
                            <motion.div 
                               animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }} 
                               transition={{ repeat: Infinity, duration: 1.5 }}
                               className="w-24 h-24 rounded-full bg-rose-500 flex items-center justify-center text-white mx-auto shadow-[0_0_50px_rgba(244,63,94,0.3)]"
                            >
                               <Mic size={40} />
                            </motion.div>
                            <div className="space-y-2">
                               <p className="text-5xl font-serif italic text-white tracking-widest">
                                  00:{recordDuration.toString().padStart(2, '0')}
                               </p>
                               <div className="w-32 h-1 bg-white/10 rounded-full mx-auto overflow-hidden">
                                  <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(recordDuration / MAX_VOICE_DURATION) * 100}%` }}
                                    className="h-full bg-rose-500"
                                  />
                               </div>
                            </div>
                            <p className="text-[10px] font-bold tracking-[0.4em] text-white/40 uppercase">RELEASE TO ARCHIVE</p>
                         </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>

            {/* Quick Tags */}
            <div className="mt-6 flex gap-2 px-margin-screen overflow-x-auto no-scrollbar py-2">
               {QUICK_TAGS.map(tag => (
                 <button
                   key={tag}
                   onClick={() => toggleTag(tag)}
                   className={cn(
                     "px-4 py-1.5 rounded-full border text-[9px] font-bold tracking-widest uppercase transition-all whitespace-nowrap flex items-center gap-2",
                     selectedTags.includes(tag) 
                       ? "bg-amber-500 border-amber-500 text-stone-950 shadow-[0_4px_12px_rgba(245,158,11,0.3)]" 
                       : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                   )}
                 >
                   {selectedTags.includes(tag) && <CheckCircle2 size={10} />}
                   {tag}
                 </button>
               ))}
            </div>

            {/* Controls */}
            <div className="mt-8 flex flex-col items-center gap-8 w-full px-margin-screen">
              <div className="flex items-center justify-center gap-10">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onMouseDown={startRecording}
                  onMouseUp={stopRecording}
                  onTouchStart={startRecording}
                  onTouchEnd={stopRecording}
                  className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white relative overflow-hidden"
                >
                  <Mic size={20} className={cn(isRecording && "text-rose-500 animate-pulse")} />
                  {isRecording && (
                     <motion.div 
                       initial={{ opacity: 0 }} 
                       animate={{ opacity: 1 }} 
                       className="absolute inset-0 bg-rose-500/10" 
                     />
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => { e.stopPropagation(); capturePhoto(); }}
                  className="group relative"
                >
                  <div className="w-24 h-24 rounded-full border-4 border-white/20 flex items-center justify-center transition-all group-hover:border-white">
                    <div className="w-18 h-18 rounded-full bg-white flex items-center justify-center text-stone-950 shadow-xl">
                      <Camera size={28} />
                    </div>
                  </div>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsNoteMode(true)}
                  className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white"
                >
                  <Type size={20} />
                </motion.button>
              </div>

              {/* Status Bar */}
              <AnimatePresence mode="wait">
                <motion.div 
                  key={statusText}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="text-center"
                >
                  <p className="font-serif italic text-lg text-white/40">{statusText}</p>
                </motion.div>
              </AnimatePresence>

              {/* Timeline Strip (Recent Items) */}
              <div className="w-full mt-4 flex gap-3 overflow-x-auto no-scrollbar pb-10">
                <AnimatePresence initial={false}>
                  {localCaptures.slice(0, 5).map((cap) => (
                    <motion.div
                      key={cap.id}
                      layout
                      initial={{ opacity: 0, scale: 0.8, x: -20 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.8, x: 20 }}
                      className="relative min-w-[80px] h-[80px] rounded-2xl bg-white/5 border border-white/10 overflow-hidden flex-shrink-0 group"
                    >
                      {cap.type === 'photo' && cap.previewUrl ? (
                        <img src={cap.previewUrl} className="w-full h-full object-cover" alt="" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/40 bg-stone-900">
                          {cap.type === 'voice' ? <Mic size={24} /> : <Type size={24} />}
                        </div>
                      )}

                      {/* Status Overlay */}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity hover:opacity-100 opacity-60">
                        {cap.status === 'syncing' && <Loader2 className="animate-spin text-white" size={20} />}
                        {cap.status === 'failed' && (
                          <div className="flex flex-col items-center gap-1">
                            <AlertCircle className="text-rose-500" size={20} />
                            <button 
                              onClick={() => retrySync(cap.id!)}
                              className="text-[7px] font-bold text-white bg-rose-500 px-2 py-1 rounded uppercase mt-2"
                            >
                              RETRY
                            </button>
                          </div>
                        )}
                        {cap.status === 'synced' && <CheckCircle2 className="text-emerald-400" size={20} />}
                      </div>

                      {/* Tags indicators */}
                      {cap.tags && cap.tags.length > 0 && (
                         <div className="absolute bottom-1 right-1 flex gap-0.5">
                            {cap.tags.map(t => (
                               <div key={t} className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-sm" />
                            ))}
                         </div>
                      )}

                      {/* Delete on failed/pending */}
                      {(cap.status === 'failed' || cap.status === 'pending') && (
                        <button 
                          onClick={() => deleteCapture(cap.id!)}
                          className="absolute top-1 right-1 p-1 bg-black/60 rounded-lg text-white/40 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={10} />
                        </button>
                      )}
                    </motion.div>
                  ))}
                  
                  {localCaptures.length > 5 && (
                    <motion.button
                      key="more-btn"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onNavigate('timeline')}
                      className="min-w-[80px] h-[80px] rounded-2xl bg-white/5 border border-dashed border-white/10 flex flex-col items-center justify-center gap-1 text-white/40 hover:bg-white/10 transition-colors"
                    >
                      <ChevronRight size={18} />
                      <span className="text-[7px] font-bold tracking-widest uppercase">Stream</span>
                    </motion.button>
                  )}
                </AnimatePresence>
                
                {localCaptures.length === 0 && (
                   <div className="w-full flex flex-col items-center justify-center py-6 border-2 border-dashed border-white/5 rounded-3xl opacity-20">
                      <p className="text-[10px] font-bold tracking-[0.3em] text-white uppercase italic">Silence in the archive</p>
                   </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      
      {/* Quick Note Bottom Sheet */}
      <AnimatePresence>
        {isNoteMode && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNoteMode(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 h-[65vh] bg-stone-900 rounded-t-[40px] z-[101] shadow-2xl p-8 flex flex-col border-t border-white/10"
            >
              <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-8 cursor-grab flex-shrink-0" onClick={() => setIsNoteMode(false)} />
              
              <div className="flex justify-between items-center mb-8 flex-shrink-0">
                <div className="space-y-0.5">
                  <h3 className="font-serif italic text-2xl text-white">Archival Reflection</h3>
                  <p className="text-[9px] font-bold text-white/20 tracking-[0.3em] uppercase">Fragment Metadata: Intellectual</p>
                </div>
                <Button 
                  onClick={handleSaveNote}
                  disabled={!note}
                  className="bg-amber-500 text-stone-950 rounded-full px-6 h-10 text-[9px] font-bold tracking-widest uppercase transition-all active:scale-95 shadow-xl"
                >
                  Queue
                </Button>
              </div>

              <div className="flex-1 min-h-0 flex flex-col bg-white/5 rounded-3xl p-6 border border-white/5 focus-within:border-amber-500/20 transition-colors">
                <textarea 
                  autoFocus
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="The stones here feel weathered..."
                  className="w-full flex-1 bg-transparent border-none text-xl font-serif italic text-white/80 outline-none resize-none placeholder:text-white/5 leading-relaxed"
                />
              </div>
              
              {/* Tag Selection in Note */}
              <div className="mt-6 flex flex-col gap-3 flex-shrink-0">
                 <p className="text-[8px] font-bold tracking-widest text-white/20 uppercase">Associate Signifiers</p>
                 <div className="flex gap-2 overflow-x-auto no-scrollbar">
                    {QUICK_TAGS.map(tag => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={cn(
                          "px-4 py-1.5 rounded-full border text-[9px] font-bold tracking-widest uppercase transition-all whitespace-nowrap",
                          selectedTags.includes(tag) 
                            ? "bg-amber-500 border-amber-500 text-stone-950" 
                            : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                        )}
                      >
                        {tag}
                      </button>
                    ))}
                 </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

