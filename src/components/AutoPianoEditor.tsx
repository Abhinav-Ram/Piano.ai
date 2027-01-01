import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Square, FileText, X, RotateCcw, Download, Music, Drum, Guitar, Plus, Trash2, Sliders, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { audioEngine, DRUM_KEYS, renderOfflineAudio } from '../services/audioEngine';
import ViolinIcon from './ViolinIcon';

export interface Track {
  id: string;
  name: string;
  instrument: 'piano' | 'drums' | 'bass' | 'violin';
  code: string;
  enabled: boolean;
  volume: number;
}

interface AutoPianoEditorProps {
  onPlayNote: (note: string, octave: number, sustained?: boolean, instrument?: 'piano' | 'drums' | 'bass' | 'violin', volume?: number) => void;
  onStopNote: (note: string, octave: number, instrument?: 'piano' | 'drums' | 'bass' | 'violin') => void;
  pianoKeys: any[];
  isOpen: boolean;
  onClose: () => void;
  isPowerOn: boolean;
  instrumentVolumes?: { piano: number; drums: number; bass: number; violin?: number };
  onVolumeChange?: (instrument: 'piano' | 'drums' | 'bass' | 'violin', level: number) => void;
  tempo?: number;
  onTempoChange?: (tempo: number) => void;
}

export default function AutoPianoEditor({ 
  onPlayNote, 
  onStopNote, 
  pianoKeys,
  isOpen,
  onClose,
  isPowerOn,
  instrumentVolumes = { piano: 80, drums: 80, bass: 80, violin: 80 },
  onVolumeChange,
  tempo: propTempo,
  onTempoChange
}: AutoPianoEditorProps) {
  const [tracks, setTracks] = useState<Track[]>([
    {
      id: 'track-1',
      name: 'Piano Track 1',
      instrument: 'piano',
      code: 'erteu,u,y;.ertey,y,r,ew.wetet,.y.r,ew,.w.y,.t|',
      enabled: true,
      volume: 80
    }
  ]);

  const [localTempo, setLocalTempo] = useState(180);
  const tempo = propTempo ?? localTempo;
  const setTempo = (val: number) => {
    if (onTempoChange) onTempoChange(val);
    else setLocalTempo(val);
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [totalStepsCount, setTotalStepsCount] = useState(0);
  const [showAddMenu, setShowAddMenu] = useState(false);

  const playbackRef = useRef<NodeJS.Timeout | null>(null);
  const stepIndexRef = useRef<number>(0);
  const parsedRef = useRef<any[]>([]);
  const maxStepsRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (playbackRef.current) clearInterval(playbackRef.current);
    };
  }, []);

  const addTrack = (instrument: 'piano' | 'drums' | 'bass' | 'violin' = 'piano') => {
    const newId = `track-${Date.now()}`;
    const instrumentNames = {
      piano: 'Piano Track',
      drums: 'Drum Set Track',
      bass: 'Bass Guitar Track',
      violin: 'Violin Track'
    };
    const defaultCodes = {
      piano: 'erteu,u,y;.ertey,y,r,ew.wetet,.y.r,ew,.w.y,.t|',
      drums: '1 . 4 . [24] . 5 . 1 . 4 . [24] . 5 .',
      bass: 'e . . . r . . . t . . . e . . .',
      violin: "y . u . i . [oy]' . . . i . u . y . [tu]' . . ."
    };

    const count = tracks.filter(t => t.instrument === instrument).length + 1;
    setTracks(prev => [
      ...prev,
      {
        id: newId,
        name: `${instrumentNames[instrument]} ${count}`,
        instrument,
        code: defaultCodes[instrument],
        enabled: true,
        volume: 80
      }
    ]);
    setShowAddMenu(false);
  };

  const removeTrack = (id: string) => {
    setTracks(prev => prev.filter(t => t.id !== id));
  };

  const updateTrack = (id: string, updates: Partial<Track>) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const parseCode = (input: string, instrument: 'piano' | 'drums' | 'bass' | 'violin' = 'piano') => {
    const steps: { notes: string[], sustained: boolean, isAttack?: boolean }[] = [];
    let i = 0;
    const cleanInput = input.replace(/\s/g, '');
    
    while (i < cleanInput.length) {
      const char = cleanInput[i];
      let currentNotes: string[] = [];
      
      if (char === '[') {
        i++;
        while (i < cleanInput.length && cleanInput[i] !== ']') {
          currentNotes.push(cleanInput[i]);
          i++;
        }
        if (i < cleanInput.length && cleanInput[i] === ']') {
          i++; // skip ']'
        }

        let sustainCount = 0;
        while (i < cleanInput.length && cleanInput[i] === "'") {
          sustainCount++;
          i++;
        }

        if (instrument === 'violin') {
          // For violin alone: ' is hold the key (whose symbol comes before) for 1 extra count.
          // U = 1 count, U' = 2 counts, U'' = 3 counts, U''' = 4 counts
          steps.push({ notes: currentNotes, sustained: sustainCount > 0, isAttack: true });
          for (let s = 0; s < sustainCount; s++) {
            steps.push({ notes: currentNotes, sustained: true, isAttack: false });
          }
        } else {
          steps.push({ notes: currentNotes, sustained: sustainCount > 0, isAttack: true });
        }
        continue;
      } else if (['.', ',', ';', '|'].includes(char)) {
        const gapCount = char === '.' ? 1 : char === ',' ? 2 : char === ';' ? 4 : 8;
        for (let g = 0; g < gapCount; g++) {
          steps.push({ notes: [], sustained: false, isAttack: true });
        }
        i++;
      } else if (char !== "'") {
        currentNotes = [char];
        i++;
        
        let sustainCount = 0;
        while (i < cleanInput.length && cleanInput[i] === "'") {
          sustainCount++;
          i++;
        }

        if (instrument === 'violin') {
          // For violin alone: ' is hold the key (whose symbol comes before) for 1 extra count.
          // U = 1 count, U' = 2 counts, U'' = 3 counts, U''' = 4 counts
          steps.push({ notes: currentNotes, sustained: sustainCount > 0, isAttack: true });
          for (let s = 0; s < sustainCount; s++) {
            steps.push({ notes: currentNotes, sustained: true, isAttack: false });
          }
        } else {
          steps.push({ notes: currentNotes, sustained: sustainCount > 0, isAttack: true });
        }
        continue;
      } else {
        // Standalone apostrophe
        if (instrument === 'violin' && steps.length > 0 && steps[steps.length - 1].notes.length > 0) {
          steps.push({ notes: steps[steps.length - 1].notes, sustained: true, isAttack: false });
        } else {
          steps.push({ notes: [], sustained: false, isAttack: true });
        }
        i++;
      }
    }
    return steps;
  };

  const stopPlayback = useCallback(() => {
    if (playbackRef.current) {
      clearInterval(playbackRef.current);
      playbackRef.current = null;
    }
    setIsPlaying(false);
    setCurrentStep(-1);
    stepIndexRef.current = 0;
    audioEngine.stopAll();
  }, []);

  const startPlayback = async () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    if (!isPowerOn) {
      alert("Please turn on the instrument first by clicking 'TURN ON' in the top header.");
      return;
    }

    const activeTracks = tracks.filter(t => t.enabled && t.code.trim().length > 0);
    if (activeTracks.length === 0) {
      alert("Please enable at least one track with valid code to play.");
      return;
    }

    await audioEngine.init();

    const parsed = activeTracks.map(t => ({
      track: t,
      steps: parseCode(t.code, t.instrument)
    }));

    const maxSteps = Math.max(...parsed.map(p => p.steps.length));
    if (maxSteps === 0) return;

    parsedRef.current = parsed;
    maxStepsRef.current = maxSteps;
    stepIndexRef.current = 0;
    setTotalStepsCount(maxSteps);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (!isPlaying) {
      if (playbackRef.current) {
        clearInterval(playbackRef.current);
        playbackRef.current = null;
      }
      return;
    }

    const safeTempo = Math.max(30, Math.min(400, Number(tempo) || 120));
    const interval = (60 / safeTempo) * 1000 / 2; // 8th note base unit

    const tick = () => {
      const stepIndex = stepIndexRef.current;

      // Release previous step notes if not sustained or if hold ended
      if (stepIndex > 0) {
        parsedRef.current.forEach(({ track, steps }) => {
          if (stepIndex - 1 < steps.length) {
            const prevStep = steps[stepIndex - 1];
            const currStep = stepIndex < steps.length ? steps[stepIndex] : null;

            if (track.instrument === 'violin') {
              // For violin: only release a note if current step is NOT a continuation hold of that note
              prevStep.notes.forEach(char => {
                const isContinued = currStep && 
                                    currStep.isAttack === false && 
                                    currStep.notes.includes(char);
                if (!isContinued) {
                  const pk = pianoKeys.find(k => k.shortcut === char);
                  if (pk) onStopNote(pk.note, pk.octave, 'violin');
                }
              });
            } else {
              // For piano/bass: release if previous step was not marked sustained
              if (!prevStep.sustained) {
                if (track.instrument === 'piano' || track.instrument === 'bass') {
                  prevStep.notes.forEach(char => {
                    const pk = pianoKeys.find(k => k.shortcut === char);
                    if (pk) onStopNote(pk.note, pk.octave, track.instrument);
                  });
                }
              }
            }
          }
        });
      }

      if (stepIndex >= maxStepsRef.current) {
        stopPlayback();
        return;
      }

      setCurrentStep(stepIndex);

      // Play active step notes
      parsedRef.current.forEach(({ track, steps }) => {
        if (stepIndex < steps.length) {
          const stepData = steps[stepIndex];
          const vol = track.volume ?? 80;

          if (track.instrument === 'violin') {
            // For violin: only trigger attack if this is an initial attack step (not a held continuation)
            if (stepData.isAttack !== false) {
              stepData.notes.forEach(char => {
                const pk = pianoKeys.find(k => k.shortcut === char);
                if (pk) onPlayNote(pk.note, pk.octave, false, 'violin', vol);
              });
            }
          } else if (track.instrument === 'piano' || track.instrument === 'bass') {
            stepData.notes.forEach(char => {
              const pk = pianoKeys.find(k => k.shortcut === char);
              if (pk) onPlayNote(pk.note, pk.octave, stepData.sustained, track.instrument, vol);
            });
          } else if (track.instrument === 'drums') {
            stepData.notes.forEach(char => {
              audioEngine.triggerDrum(char, vol);
            });
          }
        }
      });

      stepIndexRef.current = stepIndex + 1;
    };

    if (playbackRef.current) clearInterval(playbackRef.current);
    playbackRef.current = setInterval(tick, interval);

    return () => {
      if (playbackRef.current) {
        clearInterval(playbackRef.current);
        playbackRef.current = null;
      }
    };
  }, [isPlaying, tempo, pianoKeys, onPlayNote, onStopNote, stopPlayback]);

  const handleExportMp3 = async () => {
    const activeTracks = tracks.filter(t => t.enabled && t.code.trim().length > 0);
    if (activeTracks.length === 0) {
      alert("Please check/enable at least one track with valid code to export.");
      return;
    }

    setIsExporting(true);
    try {
      const audioBlob = await renderOfflineAudio({
        tracks: activeTracks.map(t => ({
          instrument: t.instrument,
          code: t.code,
          enabled: t.enabled,
          volume: t.volume ?? 80
        })),
        tempo: Number(tempo) || 120,
        pianoKeys,
        instrumentVolumes
      });

      const url = URL.createObjectURL(audioBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `autopiano-composition.mp3`;
      document.body.appendChild(a);
      a.click();
      
      setTimeout(() => {
        if (document.body.contains(a)) {
          document.body.removeChild(a);
        }
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (error: any) {
      console.error("Export failed:", error);
      alert("Export failed: " + (error?.message || "Error rendering audio"));
    } finally {
      setIsExporting(false);
    }
  };

  const hasActiveTracks = tracks.some(t => t.enabled && t.code.trim().length > 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 h-full w-[460px] bg-white shadow-2xl z-50 flex flex-col border-l border-black/10 font-sans"
        >
          {/* Header */}
          <div className="p-5 border-b border-black/5 flex justify-between items-center bg-[#f5f2ed]/60">
            <div>
              <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                Autopiano<span className="text-[#5A5A40] italic">.code</span>
              </h2>
              <p className="text-[10px] uppercase tracking-widest opacity-50">Multi-Track Synthesizer</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Tracks Header & Add Track Button */}
            <div className="flex items-center justify-between border-b border-black/5 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a]">
                Tracks ({tracks.length})
              </span>
              
              <div className="relative">
                <button
                  onClick={() => setShowAddMenu(!showAddMenu)}
                  className="px-3 py-1.5 bg-[#5A5A40] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-[#4a4a33] transition-all shadow-sm"
                >
                  <Plus size={14} />
                  <span>Add Track</span>
                </button>

                {showAddMenu && (
                  <div className="absolute right-0 top-9 w-44 bg-white border border-black/10 rounded-xl shadow-xl z-20 py-1 font-sans text-xs">
                    <button
                      onClick={() => addTrack('piano')}
                      className="w-full px-3 py-2 text-left hover:bg-black/5 flex items-center gap-2 font-medium"
                    >
                      <Music size={14} className="text-[#5A5A40]" />
                      <span>Piano Track</span>
                    </button>
                    <button
                      onClick={() => addTrack('violin')}
                      className="w-full px-3 py-2 text-left hover:bg-black/5 flex items-center gap-2 font-medium"
                    >
                      <ViolinIcon size={14} className="text-amber-700" />
                      <span>Violin Track</span>
                    </button>
                    <button
                      onClick={() => addTrack('bass')}
                      className="w-full px-3 py-2 text-left hover:bg-black/5 flex items-center gap-2 font-medium"
                    >
                      <Guitar size={14} className="text-indigo-600" />
                      <span>Bass Guitar Track</span>
                    </button>
                    <button
                      onClick={() => addTrack('drums')}
                      className="w-full px-3 py-2 text-left hover:bg-black/5 flex items-center gap-2 font-medium"
                    >
                      <Drum size={14} className="text-rose-600" />
                      <span>Drum Set Track</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Dynamic Tracks List */}
            {tracks.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-black/10 rounded-2xl bg-[#faf9f5]">
                <p className="text-xs text-black/50 font-medium mb-3">No tracks added yet.</p>
                <button
                  onClick={() => addTrack('piano')}
                  className="px-4 py-2 bg-[#5A5A40] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus size={14} />
                  <span>Add First Track</span>
                </button>
              </div>
            ) : (
              tracks.map((track) => {
                const getTrackColor = () => {
                  if (track.instrument === 'drums') return 'border-rose-200 bg-rose-50/20';
                  if (track.instrument === 'bass') return 'border-indigo-200 bg-indigo-50/20';
                  if (track.instrument === 'violin') return 'border-amber-300 bg-amber-50/30';
                  return 'border-black/10 bg-[#faf9f5]';
                };

                const getIcon = () => {
                  if (track.instrument === 'drums') return <Drum size={14} className="text-rose-600" />;
                  if (track.instrument === 'bass') return <Guitar size={14} className="text-indigo-600" />;
                  if (track.instrument === 'violin') return <ViolinIcon size={14} className="text-amber-700" />;
                  return <Music size={14} className="text-[#5A5A40]" />;
                };

                return (
                  <section 
                    key={track.id} 
                    className={`space-y-2 border p-4 rounded-2xl transition-all ${getTrackColor()}`}
                  >
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <input 
                          type="checkbox"
                          checked={track.enabled}
                          onChange={(e) => updateTrack(track.id, { enabled: e.target.checked })}
                          className="w-4 h-4 rounded accent-[#5A5A40] cursor-pointer flex-shrink-0"
                          title={track.enabled ? "Disable track" : "Enable track"}
                        />
                        {getIcon()}
                        <select
                          value={track.instrument}
                          onChange={(e) => updateTrack(track.id, { instrument: e.target.value as any })}
                          className="bg-white border border-black/10 rounded-lg text-xs font-bold px-2 py-1 outline-none text-[#1a1a1a]"
                        >
                          <option value="piano">Piano</option>
                          <option value="violin">Violin</option>
                          <option value="bass">Bass Guitar</option>
                          <option value="drums">Drum Set</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button 
                          onClick={() => updateTrack(track.id, { code: '' })}
                          className="flex items-center gap-1 text-[9px] uppercase tracking-widest font-bold opacity-40 hover:opacity-100 transition-opacity"
                          title="Clear code"
                        >
                          <RotateCcw size={10} /> Clear
                        </button>

                        <button 
                          onClick={() => removeTrack(track.id)}
                          className="p-1.5 hover:bg-rose-100 text-rose-500 rounded-lg transition-colors"
                          title="Remove Track"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Track Volume Control */}
                    <div className="flex items-center gap-2 bg-black/5 px-3 py-1.5 rounded-xl border border-black/5">
                      <Volume2 size={13} className="text-[#5A5A40] flex-shrink-0" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-black/60 flex-shrink-0">Vol</span>
                      <input 
                        type="range"
                        min={0}
                        max={100}
                        value={track.volume ?? 80}
                        onChange={(e) => updateTrack(track.id, { volume: Number(e.target.value) })}
                        disabled={!track.enabled}
                        className="flex-1 accent-[#5A5A40] h-1.5 bg-black/10 rounded-lg cursor-pointer disabled:opacity-40"
                      />
                      <div className="flex items-center gap-1 font-mono">
                        <input 
                          type="number"
                          min={0}
                          max={100}
                          value={track.volume === 0 ? '' : (track.volume ?? 80)}
                          disabled={!track.enabled}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              updateTrack(track.id, { volume: 0 });
                              return;
                            }
                            const val = parseInt(raw, 10);
                            if (!isNaN(val)) {
                              updateTrack(track.id, { volume: Math.min(100, Math.max(0, val)) });
                            }
                          }}
                          onBlur={() => {
                            if ((track.volume ?? 80) < 0) updateTrack(track.id, { volume: 0 });
                            if ((track.volume ?? 80) > 100) updateTrack(track.id, { volume: 100 });
                          }}
                          className="w-11 text-center text-xs font-mono font-bold bg-white border border-black/10 rounded py-0.5 outline-none focus:border-[#5A5A40] disabled:bg-black/5 disabled:opacity-40"
                        />
                        <span className="text-[9px] font-bold opacity-50">%</span>
                      </div>
                    </div>

                    <textarea
                      value={track.code}
                      onChange={(e) => updateTrack(track.id, { code: e.target.value })}
                      disabled={!track.enabled}
                      placeholder={`Enter ${track.instrument} code...`}
                      className={`w-full h-28 p-3 rounded-xl font-mono text-xs outline-none resize-none transition-all border border-black/5 ${
                        track.enabled 
                          ? "bg-white text-black focus:ring-2 focus:ring-[#5A5A40]/20" 
                          : "bg-black/5 text-black/30 cursor-not-allowed"
                      }`}
                    />
                  </section>
                );
              })
            )}

            {/* Playback progress */}
            {isPlaying && (
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-[#5A5A40]">
                  <span>PLAYING SEQUENCE</span>
                  <span>{currentStep + 1} / {totalStepsCount}</span>
                </div>
                <div className="h-1.5 bg-black/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStep + 1) / (totalStepsCount || 1)) * 100}%` }}
                    className="h-full bg-[#5A5A40]"
                  />
                </div>
              </div>
            )}

            {/* Play & Offline Export Controls */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button 
                onClick={startPlayback}
                disabled={isExporting || !hasActiveTracks}
                className={`py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md ${
                  isPlaying 
                    ? "bg-rose-500 text-white shadow-rose-500/20" 
                    : "bg-[#1a1a1a] text-white hover:bg-black shadow-black/20"
                } ${!hasActiveTracks ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {isPlaying ? <Square size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                {isPlaying ? "STOP PLAYBACK" : "PLAY CODE"}
              </button>

              <button 
                onClick={handleExportMp3}
                disabled={isExporting || isPlaying || !hasActiveTracks}
                className={`py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md border border-black/10 ${
                  isExporting 
                    ? "bg-amber-100 text-amber-800 border-amber-200" 
                    : "bg-[#5A5A40] text-white hover:bg-[#4a4a33] shadow-[#5A5A40]/20"
                } ${(isPlaying || !hasActiveTracks) ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {isExporting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-amber-800 border-t-transparent rounded-full animate-spin" />
                    RENDERING...
                  </>
                ) : (
                  <>
                    <Download size={14} />
                    EXPORT MP3
                  </>
                )}
              </button>
            </div>

            {/* Syntax Guide */}
            <section className="pt-3 border-t border-black/5">
              <div className="p-4 bg-[#f5f2ed] rounded-2xl space-y-3">
                <h4 className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 text-[#5A5A40]">
                  <FileText size={12} /> Syntax Notation
                </h4>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] font-medium opacity-75">
                  <div className="flex justify-between border-b border-black/5 pb-1"><span>[abc]</span> <span className="opacity-50">Polyphonic Chord</span></div>
                  <div className="flex justify-between border-b border-black/5 pb-1"><span>.</span> <span className="opacity-50">1 Count Rest</span></div>
                  <div className="flex justify-between border-b border-black/5 pb-1"><span>,</span> <span className="opacity-50">2 Count Rest</span></div>
                  <div className="flex justify-between border-b border-black/5 pb-1"><span>;</span> <span className="opacity-50">4 Count Rest</span></div>
                  <div className="flex justify-between border-b border-black/5 pb-1"><span>|</span> <span className="opacity-50">8 Count Rest</span></div>
                  <div className="flex justify-between border-b border-black/5 pb-1"><span>' (Piano)</span> <span className="opacity-50">Pedal Ring</span></div>
                </div>

                <div className="mt-2.5 p-2.5 bg-amber-50 rounded-xl border border-amber-200/80 space-y-1 text-[#4a2e12]">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-900">
                    <ViolinIcon size={12} className="text-amber-800" />
                    <span>Violin Hold Count Notation:</span>
                  </div>
                  <p className="text-[10px] leading-relaxed">
                    Each <code className="font-mono bg-white px-1 py-0.5 rounded border border-amber-300 font-bold">'</code> holds the preceding note/chord for <strong>1 extra count</strong>:
                  </p>
                  <div className="grid grid-cols-2 gap-1 text-[9.5px] font-mono text-amber-950 font-bold pt-0.5">
                    <div><code>U</code> &rarr; 1 count</div>
                    <div><code>U'</code> &rarr; 2 counts</div>
                    <div><code>U''</code> &rarr; 3 counts</div>
                    <div><code>U'''</code> &rarr; 4 counts</div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
