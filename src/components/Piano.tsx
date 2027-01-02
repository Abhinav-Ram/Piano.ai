import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Music, BookOpen, Volume2, Eye, EyeOff, Code, Drum, Power, Guitar, Sliders, X, Clock, Github } from 'lucide-react';
import { audioEngine, DRUM_KEYS } from '../services/audioEngine';
import AutoPianoEditor from './AutoPianoEditor';
import ManualBook from './ManualBook';
import ViolinIcon from './ViolinIcon';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

interface PianoKey {
  note: string;
  octave: number;
  isBlack: boolean;
  shortcut: string;
}

const PIANO_KEYS: PianoKey[] = [
  // Octave 2
  { note: 'C', octave: 2, isBlack: false, shortcut: '1' },
  { note: 'C#', octave: 2, isBlack: true, shortcut: '!' },
  { note: 'D', octave: 2, isBlack: false, shortcut: '2' },
  { note: 'D#', octave: 2, isBlack: true, shortcut: '@' },
  { note: 'E', octave: 2, isBlack: false, shortcut: '3' },
  { note: 'F', octave: 2, isBlack: false, shortcut: '4' },
  { note: 'F#', octave: 2, isBlack: true, shortcut: '$' },
  { note: 'G', octave: 2, isBlack: false, shortcut: '5' },
  { note: 'G#', octave: 2, isBlack: true, shortcut: '%' },
  { note: 'A', octave: 2, isBlack: false, shortcut: '6' },
  { note: 'A#', octave: 2, isBlack: true, shortcut: '^' },
  { note: 'B', octave: 2, isBlack: false, shortcut: '7' },
  // Octave 3
  { note: 'C', octave: 3, isBlack: false, shortcut: '8' },
  { note: 'C#', octave: 3, isBlack: true, shortcut: '*' },
  { note: 'D', octave: 3, isBlack: false, shortcut: '9' },
  { note: 'D#', octave: 3, isBlack: true, shortcut: '(' },
  { note: 'E', octave: 3, isBlack: false, shortcut: '0' },
  { note: 'F', octave: 3, isBlack: false, shortcut: 'q' },
  { note: 'F#', octave: 3, isBlack: true, shortcut: 'Q' },
  { note: 'G', octave: 3, isBlack: false, shortcut: 'w' },
  { note: 'G#', octave: 3, isBlack: true, shortcut: 'W' },
  { note: 'A', octave: 3, isBlack: false, shortcut: 'e' },
  { note: 'A#', octave: 3, isBlack: true, shortcut: 'E' },
  { note: 'B', octave: 3, isBlack: false, shortcut: 'r' },
  // Octave 4
  { note: 'C', octave: 4, isBlack: false, shortcut: 't' },
  { note: 'C#', octave: 4, isBlack: true, shortcut: 'T' },
  { note: 'D', octave: 4, isBlack: false, shortcut: 'y' },
  { note: 'D#', octave: 4, isBlack: true, shortcut: 'Y' },
  { note: 'E', octave: 4, isBlack: false, shortcut: 'u' },
  { note: 'F', octave: 4, isBlack: false, shortcut: 'i' },
  { note: 'F#', octave: 4, isBlack: true, shortcut: 'I' },
  { note: 'G', octave: 4, isBlack: false, shortcut: 'o' },
  { note: 'G#', octave: 4, isBlack: true, shortcut: 'O' },
  { note: 'A', octave: 4, isBlack: false, shortcut: 'p' },
  { note: 'A#', octave: 4, isBlack: true, shortcut: 'P' },
  { note: 'B', octave: 4, isBlack: false, shortcut: 'a' },
  // Octave 5
  { note: 'C', octave: 5, isBlack: false, shortcut: 's' },
  { note: 'C#', octave: 5, isBlack: true, shortcut: 'S' },
  { note: 'D', octave: 5, isBlack: false, shortcut: 'd' },
  { note: 'D#', octave: 5, isBlack: true, shortcut: 'D' },
  { note: 'E', octave: 5, isBlack: false, shortcut: 'f' },
  { note: 'F', octave: 5, isBlack: false, shortcut: 'g' },
  { note: 'F#', octave: 5, isBlack: true, shortcut: 'G' },
  { note: 'G', octave: 5, isBlack: false, shortcut: 'h' },
  { note: 'G#', octave: 5, isBlack: true, shortcut: 'H' },
  { note: 'A', octave: 5, isBlack: false, shortcut: 'j' },
  { note: 'A#', octave: 5, isBlack: true, shortcut: 'J' },
  { note: 'B', octave: 5, isBlack: false, shortcut: 'k' },
  // Octave 6
  { note: 'C', octave: 6, isBlack: false, shortcut: 'l' },
  { note: 'C#', octave: 6, isBlack: true, shortcut: 'L' },
  { note: 'D', octave: 6, isBlack: false, shortcut: 'z' },
  { note: 'D#', octave: 6, isBlack: true, shortcut: 'Z' },
  { note: 'E', octave: 6, isBlack: false, shortcut: 'x' },
  { note: 'F', octave: 6, isBlack: false, shortcut: 'c' },
  { note: 'F#', octave: 6, isBlack: true, shortcut: 'C' },
  { note: 'G', octave: 6, isBlack: false, shortcut: 'v' },
  { note: 'G#', octave: 6, isBlack: true, shortcut: 'V' },
  { note: 'A', octave: 6, isBlack: false, shortcut: 'b' },
  { note: 'A#', octave: 6, isBlack: true, shortcut: 'B' },
  { note: 'B', octave: 6, isBlack: false, shortcut: 'n' },
  // Octave 7
  { note: 'C', octave: 7, isBlack: false, shortcut: 'm' },
];

// Only the left button plays. Ctrl+click is a right-click on a Mac.
const isLeftClick = (e: React.MouseEvent) => e.button === 0 && !e.ctrlKey;

const DRUM_SHORTCUTS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function Piano() {
  const [isPowerOn, setIsPowerOn] = useState(false);
  const [activeNotes, setActiveNotes] = useState<Set<string>>(new Set());
  const [activeInstrument, setActiveInstrument] = useState<'piano' | 'drums' | 'bass' | 'violin'>('piano');
  const [showManual, setShowManual] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(true);
  const [showAutoPiano, setShowAutoPiano] = useState(false);
  const [showVolumeMixer, setShowVolumeMixer] = useState(false);
  const [tempo, setTempo] = useState<number>(180);
  const [pianoVolume, setPianoVolume] = useState(80);
  const [drumVolume, setDrumVolume] = useState(80);
  const [bassVolume, setBassVolume] = useState(80);
  const [violinVolume, setViolinVolume] = useState(80);
  const [isSustainPedalDown, setIsSustainPedalDown] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const activeKeyMapRef = useRef<Map<string, PianoKey>>(new Map());
  const mouseKeyRef = useRef<PianoKey | null>(null); // The key the mouse is holding down

  const handleInstrumentChange = (inst: 'piano' | 'drums' | 'bass' | 'violin') => {
    if (inst === activeInstrument) return;
    audioEngine.stopAll();
    setActiveNotes(new Set());
    activeKeyMapRef.current.clear();
    if (inst === 'violin') {
      setIsSustainPedalDown(false);
      audioEngine.setSustain(false);
    }
    setActiveInstrument(inst);
  };

  const handleVolumeChange = (instrument: 'piano' | 'drums' | 'bass' | 'violin', level: number) => {
    const discreteLevel = Math.max(0, Math.min(100, Math.round(level)));
    if (instrument === 'piano') setPianoVolume(discreteLevel);
    if (instrument === 'drums') setDrumVolume(discreteLevel);
    if (instrument === 'bass') setBassVolume(discreteLevel);
    if (instrument === 'violin') setViolinVolume(discreteLevel);
    audioEngine.setVolume(instrument, discreteLevel);
  };

  useEffect(() => {
    const handleGlobalMouseUp = (e: MouseEvent) => {
      if (e.button === 0) setIsMouseDown(false);
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const handleTogglePower = async () => {
    if (!isPowerOn) {
      await audioEngine.init();
      setIsPowerOn(true);
    } else {
      audioEngine.stopAll();
      setIsPowerOn(false);
    }
  };

  const playNote = useCallback((note: string, octave: number, sustained: boolean = false, instrument: 'piano' | 'drums' | 'bass' | 'violin' = activeInstrument, volume: number = 80) => {
    const fullNote = `${note}${octave}`;
    setActiveNotes(prev => new Set(prev).add(fullNote));
    if (isPowerOn) {
      audioEngine.triggerAttack(fullNote, sustained, instrument, volume);
    }
  }, [isPowerOn, activeInstrument]);

  const stopNote = useCallback((note: string, octave: number, instrument: 'piano' | 'drums' | 'bass' | 'violin' = activeInstrument) => {
    const fullNote = `${note}${octave}`;
    if (isPowerOn) {
      audioEngine.triggerRelease(fullNote, instrument);
    }
    setActiveNotes(prev => {
      const next = new Set(prev);
      next.delete(fullNote);
      return next;
    });
  }, [isPowerOn, activeInstrument]);

  const triggerDrumFromKey = useCallback((shortcut: string) => {
    if (!DRUM_SHORTCUTS.includes(shortcut)) return;

    const pk = PIANO_KEYS.find(k => k.shortcut === shortcut);
    if (pk) {
      const fullNote = `${pk.note}${pk.octave}`;
      setActiveNotes(prev => new Set(prev).add(fullNote));
    }

    if (isPowerOn) {
      audioEngine.triggerDrum(shortcut);
    }
  }, [isPowerOn]);

  const releaseDrumFromKey = useCallback((shortcut: string) => {
    if (!DRUM_SHORTCUTS.includes(shortcut)) return;
    const pk = PIANO_KEYS.find(k => k.shortcut === shortcut);
    if (pk) {
      const fullNote = `${pk.note}${pk.octave}`;
      setActiveNotes(prev => {
        const next = new Set(prev);
        next.delete(fullNote);
        return next;
      });
    }
  }, []);

  const handlePointerDown = (key: PianoKey) => {
    setIsMouseDown(true);
    mouseKeyRef.current = key;
    if (activeInstrument === 'drums') {
      const fullNote = `${key.note}${key.octave}`;
      setActiveNotes(prev => new Set(prev).add(fullNote));
      if (DRUM_SHORTCUTS.includes(key.shortcut) && isPowerOn) {
        audioEngine.triggerDrum(key.shortcut);
      }
    } else {
      playNote(key.note, key.octave);
    }
  };

  const handlePointerUp = (key: PianoKey) => {
    setIsMouseDown(false);
    mouseKeyRef.current = null;
    if (activeInstrument === 'drums') {
      const fullNote = `${key.note}${key.octave}`;
      setActiveNotes(prev => {
        const next = new Set(prev);
        next.delete(fullNote);
        return next;
      });
    } else {
      stopNote(key.note, key.octave);
    }
  };

  const handlePointerEnter = (key: PianoKey) => {
    if (isMouseDown) {
      mouseKeyRef.current = key;
      if (activeInstrument === 'drums') {
        const fullNote = `${key.note}${key.octave}`;
        setActiveNotes(prev => new Set(prev).add(fullNote));
        if (DRUM_SHORTCUTS.includes(key.shortcut) && isPowerOn) {
          audioEngine.triggerDrum(key.shortcut);
        }
      } else {
        playNote(key.note, key.octave);
      }
    }
  };

  const handlePointerLeave = (key: PianoKey) => {
    mouseKeyRef.current = null;
    if (activeInstrument === 'drums') {
      const fullNote = `${key.note}${key.octave}`;
      setActiveNotes(prev => {
        const next = new Set(prev);
        next.delete(fullNote);
        return next;
      });
    } else {
      stopNote(key.note, key.octave);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || showAutoPiano) return;
      
      // CapsLock toggle or modifier key should never get stuck or trigger notes
      if (e.key === "CapsLock" || e.code === "CapsLock") {
        return;
      }

      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        // Space / pedal sustain is deactivated for violin - press-n-hold the key alone sustains
        if (activeInstrument === 'violin') {
          return;
        }
        setIsSustainPedalDown(true);
        if (isPowerOn) audioEngine.setSustain(true);
        return;
      }

      if (activeInstrument === 'drums') {
        const pianoKey = PIANO_KEYS.find(pk => pk.shortcut === e.key);
        if (pianoKey) {
          activeKeyMapRef.current.set(e.code, pianoKey);
          const fullNote = `${pianoKey.note}${pianoKey.octave}`;
          setActiveNotes(prev => new Set(prev).add(fullNote));
          if (DRUM_SHORTCUTS.includes(e.key) && isPowerOn) {
            audioEngine.triggerDrum(e.key);
          }
        }
        return;
      }

      const pianoKey = PIANO_KEYS.find(pk => pk.shortcut === e.key);
      if (pianoKey) {
        activeKeyMapRef.current.set(e.code, pianoKey);
        activeKeyMapRef.current.set(e.key, pianoKey);
        playNote(pianoKey.note, pianoKey.octave);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (showAutoPiano) return;

      if (e.key === "CapsLock" || e.code === "CapsLock") {
        return;
      }

      if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        setIsSustainPedalDown(false);
        if (isPowerOn) audioEngine.setSustain(false);
        return;
      }

      if (activeInstrument === 'drums') {
        const mappedDrumKey = activeKeyMapRef.current.get(e.code);
        if (mappedDrumKey) {
          activeKeyMapRef.current.delete(e.code);
          const fullNote = `${mappedDrumKey.note}${mappedDrumKey.octave}`;
          setActiveNotes(prev => {
            const next = new Set(prev);
            next.delete(fullNote);
            return next;
          });
        }
        const pianoKey = PIANO_KEYS.find(pk => pk.shortcut === e.key);
        if (pianoKey) {
          const fullNote = `${pianoKey.note}${pianoKey.octave}`;
          setActiveNotes(prev => {
            const next = new Set(prev);
            next.delete(fullNote);
            return next;
          });
        }
        return;
      }

      // Check keycode mapping first to handle Shift/Caps lock state transitions smoothly
      const mappedKey = activeKeyMapRef.current.get(e.code) || activeKeyMapRef.current.get(e.key);
      if (mappedKey) {
        activeKeyMapRef.current.delete(e.code);
        activeKeyMapRef.current.delete(e.key);
        stopNote(mappedKey.note, mappedKey.octave);
        return;
      }

      const pianoKey = PIANO_KEYS.find(pk => pk.shortcut === e.key);
      if (pianoKey) {
        stopNote(pianoKey.note, pianoKey.octave);
      }
    };

    // Switching to another app or tab loses the release, so let go of everything being held.
    // Autopiano's own notes aren't held by the player, so they keep playing.
    const handleBlur = () => {
      const heldKeys = new Set<PianoKey>(activeKeyMapRef.current.values());
      if (mouseKeyRef.current) heldKeys.add(mouseKeyRef.current);
      heldKeys.forEach(key => handlePointerLeave(key));
      activeKeyMapRef.current.clear();
      setIsMouseDown(false);
      setIsSustainPedalDown(false);
      if (isPowerOn) audioEngine.setSustain(false);
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPowerOn, playNote, stopNote, triggerDrumFromKey, releaseDrumFromKey, showAutoPiano, activeInstrument]);

  return (
    <div className="min-h-screen bg-[#f5f2ed] text-[#1a1a1a] font-serif overflow-hidden flex flex-col">
      {/* Header */}
      <header className="p-4 flex justify-between items-center border-b border-[#1a1a1a]/10 bg-white/30 backdrop-blur-md z-30">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1a1a1a] rounded-xl flex items-center justify-center text-white shadow-lg">
              {activeInstrument === 'drums' ? (
                <Drum size={20} className="text-rose-400" />
              ) : activeInstrument === 'bass' ? (
                <Guitar size={20} className="text-indigo-400" />
              ) : activeInstrument === 'violin' ? (
                <ViolinIcon size={20} className="text-amber-400" />
              ) : (
                <Music size={20} />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-light tracking-tight">Piano<span className="italic font-bold text-[#5A5A40]">.ai</span></h1>
              <p className="text-[8px] uppercase tracking-[0.2em] opacity-50 mt-0.5">Professional Audio Engine</p>
            </div>
          </div>

          {/* Instrument Selector Toggle */}
          <div className="flex items-center gap-1 bg-black/5 p-1 rounded-xl border border-black/5 font-sans">
            <button
              onClick={() => handleInstrumentChange('piano')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                activeInstrument === 'piano'
                  ? "bg-white text-black shadow-sm"
                  : "text-black/50 hover:text-black"
              )}
            >
              <Music size={13} />
              <span>Piano</span>
            </button>
            <button
              onClick={() => handleInstrumentChange('violin')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                activeInstrument === 'violin'
                  ? "bg-amber-700 text-white shadow-sm"
                  : "text-black/50 hover:text-black"
              )}
            >
              <ViolinIcon size={13} />
              <span>Violin</span>
            </button>
            <button
              onClick={() => handleInstrumentChange('bass')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                activeInstrument === 'bass'
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-black/50 hover:text-black"
              )}
            >
              <Guitar size={13} />
              <span>Bass Guitar</span>
            </button>
            <button
              onClick={() => handleInstrumentChange('drums')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                activeInstrument === 'drums'
                  ? "bg-[#e11d48] text-white shadow-sm"
                  : "text-black/50 hover:text-black"
              )}
            >
              <Drum size={13} />
              <span>Drum Set</span>
            </button>
          </div>
        </div>
        
        <div className="flex gap-2 items-center">
          <button 
            id="manual-book-toggle-button"
            onClick={() => setShowManual(true)}
            className={cn(
              "p-2 sm:px-3 rounded-xl transition-all border flex items-center gap-1.5 font-bold text-xs font-sans",
              showManual ? "bg-amber-600/15 border-amber-600/30 text-amber-900 shadow-xs" : "hover:bg-black/5 border-black/5 text-[#2d1b0e]"
            )}
            title="User Manual & Compendium"
          >
            <BookOpen size={17} className="text-amber-800" />
            <span className="text-[9px] font-bold uppercase tracking-widest hidden sm:inline text-[#2d1b0e]">Manual</span>
          </button>

          <button 
            onClick={() => setShowShortcuts(!showShortcuts)}
            className={cn(
              "p-2 rounded-xl transition-all border",
              showShortcuts ? "bg-[#5A5A40]/10 border-[#5A5A40]/20 text-[#5A5A40]" : "hover:bg-black/5 border-black/5 opacity-60"
            )}
            title={showShortcuts ? "Hide Key Bindings" : "Show Key Bindings"}
          >
            {showShortcuts ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>

          <button 
            onClick={() => setShowAutoPiano(!showAutoPiano)}
            className={cn(
              "p-2 rounded-xl transition-all border flex items-center gap-2",
              showAutoPiano ? "bg-[#5A5A40]/10 border-[#5A5A40]/20 text-[#5A5A40]" : "hover:bg-black/5 border-black/5 opacity-60"
            )}
            title="Autopiano Editor"
          >
            <Code size={18} />
            <span className="text-[9px] font-bold uppercase tracking-widest hidden sm:inline">Autopiano</span>
          </button>

          {/* Instrument Mixer Button & Popover */}
          <div className="relative">
            <button 
              onClick={() => setShowVolumeMixer(!showVolumeMixer)}
              className={cn(
                "p-2 sm:px-3 rounded-xl transition-all border flex items-center gap-2 font-bold text-xs font-sans",
                showVolumeMixer ? "bg-[#5A5A40]/10 border-[#5A5A40]/20 text-[#5A5A40]" : "hover:bg-black/5 border-black/5 opacity-80"
              )}
              title="Instrument Mixer & Volume Control"
            >
              <Sliders size={18} />
              <span className="text-[9px] font-bold uppercase tracking-widest hidden md:inline">Mixer</span>
              <span className="text-[10px] bg-black/10 px-1.5 py-0.5 rounded-md font-mono font-bold">
                {activeInstrument === 'piano' ? pianoVolume : activeInstrument === 'violin' ? violinVolume : activeInstrument === 'drums' ? drumVolume : bassVolume}
              </span>
            </button>

            <AnimatePresence>
              {showVolumeMixer && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-80 bg-white/95 backdrop-blur-xl border border-black/10 rounded-2xl shadow-2xl p-4 z-50 font-sans space-y-4"
                >
                  <div className="flex justify-between items-center border-b border-black/5 pb-2">
                    <div className="flex items-center gap-2">
                      <Sliders size={16} className="text-[#5A5A40]" />
                      <h3 className="font-bold text-xs uppercase tracking-wider text-[#1a1a1a]">Mixer & Master Controls</h3>
                    </div>
                    <button 
                      onClick={() => setShowVolumeMixer(false)}
                      className="p-1 text-black/40 hover:text-black rounded-lg"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Instrument Channel Sliders */}
                  <div className="space-y-2 pt-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-black/50">Channel Volume Levels</span>
                    
                    {/* Piano Slider */}
                    <div className="flex items-center gap-2 bg-neutral-50 px-2.5 py-1.5 rounded-xl border border-black/5">
                      <Music size={13} className="text-[#5A5A40] flex-shrink-0" />
                      <span className="text-xs font-semibold text-black/70 w-16">Piano</span>
                      <input 
                        type="range" min={0} max={100} value={pianoVolume}
                        onChange={(e) => handleVolumeChange('piano', Number(e.target.value))}
                        className="flex-1 accent-[#5A5A40] h-1.5 bg-black/10 rounded-lg cursor-pointer"
                      />
                      <span className="text-xs font-mono font-bold w-8 text-right">{pianoVolume}%</span>
                    </div>

                    {/* Violin Slider */}
                    <div className="flex items-center gap-2 bg-amber-50/60 px-2.5 py-1.5 rounded-xl border border-amber-200/60">
                      <ViolinIcon size={13} className="text-amber-700 flex-shrink-0" />
                      <span className="text-xs font-semibold text-amber-900 w-16">Violin</span>
                      <input 
                        type="range" min={0} max={100} value={violinVolume}
                        onChange={(e) => handleVolumeChange('violin', Number(e.target.value))}
                        className="flex-1 accent-amber-700 h-1.5 bg-amber-200/50 rounded-lg cursor-pointer"
                      />
                      <span className="text-xs font-mono font-bold text-amber-900 w-8 text-right">{violinVolume}%</span>
                    </div>

                    {/* Bass Slider */}
                    <div className="flex items-center gap-2 bg-indigo-50/60 px-2.5 py-1.5 rounded-xl border border-indigo-200/60">
                      <Guitar size={13} className="text-indigo-600 flex-shrink-0" />
                      <span className="text-xs font-semibold text-indigo-900 w-16">Bass</span>
                      <input 
                        type="range" min={0} max={100} value={bassVolume}
                        onChange={(e) => handleVolumeChange('bass', Number(e.target.value))}
                        className="flex-1 accent-indigo-600 h-1.5 bg-indigo-200/50 rounded-lg cursor-pointer"
                      />
                      <span className="text-xs font-mono font-bold text-indigo-900 w-8 text-right">{bassVolume}%</span>
                    </div>

                    {/* Drum Slider */}
                    <div className="flex items-center gap-2 bg-rose-50/60 px-2.5 py-1.5 rounded-xl border border-rose-200/60">
                      <Drum size={13} className="text-rose-600 flex-shrink-0" />
                      <span className="text-xs font-semibold text-rose-900 w-16">Drums</span>
                      <input 
                        type="range" min={0} max={100} value={drumVolume}
                        onChange={(e) => handleVolumeChange('drums', Number(e.target.value))}
                        className="flex-1 accent-rose-600 h-1.5 bg-rose-200/50 rounded-lg cursor-pointer"
                      />
                      <span className="text-xs font-mono font-bold text-rose-900 w-8 text-right">{drumVolume}%</span>
                    </div>
                  </div>

                  {/* Global Tempo Row in Mixer */}
                  <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/60 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-[#5A5A40]" />
                        <span className="text-xs font-bold text-[#1a1a1a]">Global Master Tempo</span>
                      </div>
                      <div className="flex items-center gap-1 font-mono">
                        <input 
                          type="number" 
                          min={30} 
                          max={500}
                          value={tempo === 0 ? '' : tempo}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              setTempo(0);
                              return;
                            }
                            const val = parseInt(raw, 10);
                            if (!isNaN(val)) {
                              setTempo(Math.min(500, val));
                            }
                          }}
                          onBlur={() => {
                            if (tempo < 30) setTempo(30);
                            if (tempo > 500) setTempo(500);
                          }}
                          className="w-14 text-center text-xs font-mono font-bold bg-white border border-black/10 rounded px-1 py-0.5 outline-none focus:border-[#5A5A40]"
                        />
                        <span className="text-[10px] font-bold opacity-50">BPM</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setTempo(Math.max(30, tempo - 5))}
                        className="w-6 h-6 rounded bg-white border border-black/10 text-xs font-bold hover:bg-black/5 flex items-center justify-center text-black/70"
                      >
                        -
                      </button>
                      <input 
                        type="range"
                        min={30}
                        max={500}
                        step={1}
                        value={tempo}
                        onChange={(e) => setTempo(Number(e.target.value))}
                        className="flex-1 accent-[#5A5A40] h-1.5 bg-amber-200/60 rounded-lg cursor-pointer"
                      />
                      <button 
                        onClick={() => setTempo(Math.min(500, tempo + 5))}
                        className="w-6 h-6 rounded bg-white border border-black/10 text-xs font-bold hover:bg-black/5 flex items-center justify-center text-black/70"
                      >
                        +
                      </button>
                    </div>
                    <div className="flex justify-between text-[9px] font-bold text-black/40 pt-0.5">
                      {[60, 120, 180, 240, 360, 500].map((presetBpm) => (
                        <button 
                          key={presetBpm} 
                          onClick={() => setTempo(presetBpm)}
                          className="hover:text-[#5A5A40] transition-colors"
                        >
                          {presetBpm}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <button 
            onClick={handleTogglePower}
            className={cn(
              "px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-xs font-sans transition-all shadow-md border select-none",
              isPowerOn 
                ? "bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700 shadow-emerald-600/20" 
                : "bg-red-600 text-white border-red-700 hover:bg-red-700 shadow-red-600/20"
            )}
            title={isPowerOn ? "Turn off audio" : "Turn on audio"}
          >
            <Power size={15} className="stroke-[2.5]" />
            <span>{isPowerOn ? "TURN OFF" : "TURN ON"}</span>
            <span className={cn(
              "w-2 h-2 rounded-full",
              isPowerOn ? "bg-emerald-200 animate-pulse" : "bg-red-200"
            )} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden p-8 gap-4">
        {/* Violin Info Bar (Visible in Violin mode) */}
        <AnimatePresence>
          {activeInstrument === 'violin' && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-[1200px] bg-gradient-to-r from-amber-950/85 via-amber-900/80 to-amber-950/85 backdrop-blur-md rounded-2xl px-4 py-3 border border-amber-600/40 shadow-xl flex items-center justify-between font-sans text-xs text-amber-100"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-600/40 border border-amber-500/50 flex items-center justify-center text-amber-300 shadow-inner">
                  <ViolinIcon size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white tracking-wide text-sm">Concert Acoustic Violin</span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider">
                      Bowed Strings
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-200/80 mt-0.5">
                    Expressive bowed string synthesis with natural 5.2 Hz lyrical vibrato &amp; wooden body resonance
                  </p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-3 text-[11px] bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 font-mono">
                <span className="text-amber-300 font-bold">Range:</span>
                <span className="text-amber-100">C2 – C7</span>
                <span className="text-white/30">•</span>
                <span className="text-amber-300 font-bold">Sustain:</span>
                <span className="text-amber-100">Press &amp; Hold Key (Natural Bowing)</span>
                <span className="text-white/30">•</span>
                <span className="text-amber-300/70">Space/Caps:</span>
                <span className="text-amber-200/50 line-through">Deactivated</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Drum Pad Rack (Visible in Drum Set mode) */}
        <AnimatePresence>
          {activeInstrument === 'drums' && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-[1200px] bg-neutral-900/90 backdrop-blur-md rounded-2xl p-3 border border-white/10 shadow-lg"
            >
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">
                  Acoustic Drum Kit Pads (Shortcuts 1–9)
                </span>
                <span className="text-[10px] text-rose-400 font-semibold">
                  Press keys 1–9 or tap pads
                </span>
              </div>
              <div className="grid grid-cols-9 gap-2">
                {DRUM_KEYS.map((drum) => {
                  const pk = PIANO_KEYS.find(k => k.shortcut === drum.shortcut);
                  const fullNote = pk ? `${pk.note}${pk.octave}` : '';
                  const isActive = activeNotes.has(fullNote);

                  return (
                    <button
                      key={drum.id}
                      id={`drum-pad-${drum.shortcut}`}
                      onContextMenu={(e) => e.preventDefault()}
                      onMouseDown={(e) => { if (isLeftClick(e)) triggerDrumFromKey(drum.shortcut); }}
                      onMouseUp={(e) => { if (e.button === 0) releaseDrumFromKey(drum.shortcut); }}
                      onTouchStart={(e) => { e.preventDefault(); triggerDrumFromKey(drum.shortcut); }}
                      onTouchEnd={(e) => { e.preventDefault(); releaseDrumFromKey(drum.shortcut); }}
                      className={cn(
                        "flex flex-col items-center justify-center p-2 rounded-xl border transition-all duration-75 select-none relative h-20",
                        isActive
                          ? "bg-rose-600 text-white border-rose-400 scale-[0.97] shadow-[0_0_15px_rgba(225,29,72,0.6)]"
                          : "bg-neutral-800/80 text-neutral-200 border-neutral-700 hover:bg-neutral-700/80 hover:border-neutral-600"
                      )}
                    >
                      <span className="text-sm font-black font-mono w-6 h-6 rounded-full bg-black/40 flex items-center justify-center mb-1">
                        {drum.shortcut}
                      </span>
                      <span className="text-[10px] font-bold text-center leading-tight line-clamp-2">
                        {drum.name.replace(/\s*\(.*?\)\s*/g, '')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Piano Keyboard Container (Always visible in both Piano and Drum modes) */}
        <div className="w-full max-w-[1200px] h-[420px] flex items-center justify-center relative py-1">
          <div onContextMenu={(e) => e.preventDefault()} className="relative flex h-full w-full bg-[#0a0a0a] px-6 pb-6 rounded-[3.5rem] shadow-[0_80px_160px_-30px_rgba(0,0,0,0.7)] border-t-[24px] border-[#111111]">
            {PIANO_KEYS.filter(k => !k.isBlack).map((key) => {
              const fullNote = `${key.note}${key.octave}`;
              const isActive = activeNotes.has(fullNote);
              
              return (
                <div key={fullNote} className="relative flex-1 flex">
                  <button
                    onMouseDown={(e) => { if (isLeftClick(e)) handlePointerDown(key); }}
                    onMouseUp={(e) => { if (e.button === 0) handlePointerUp(key); }}
                    onMouseEnter={() => handlePointerEnter(key)}
                    onMouseLeave={() => handlePointerLeave(key)}
                    onTouchStart={(e) => { e.preventDefault(); handlePointerDown(key); }}
                    onTouchEnd={(e) => { e.preventDefault(); handlePointerUp(key); }}
                    className={cn(
                      "w-full h-full rounded-b-[2.5rem] relative flex flex-col items-center justify-end pb-12 transition-all duration-75 select-none",
                      "border-x border-black/10 first:rounded-tl-2xl last:rounded-tr-2xl",
                      isActive 
                        ? "bg-[#f0f0f0] translate-y-1 shadow-[inset_0_4px_8px_rgba(0,0,0,0.1)]" 
                        : "bg-white shadow-[inset_0_-12px_0_#e5e5e5,0_10px_20px_rgba(0,0,0,0.05)]"
                    )}
                  >
                    <div className="flex flex-col items-center pointer-events-none">
                      {showShortcuts && (
                        <span className="text-[14px] font-mono font-black text-black/50">
                          {key.shortcut}
                        </span>
                      )}
                    </div>
                  </button>

                  {/* Black Key Overlay */}
                  {PIANO_KEYS.find(pk => pk.isBlack && pk.octave === key.octave && NOTES.indexOf(pk.note) === NOTES.indexOf(key.note) + 1) && (
                    <BlackKey 
                      pianoKey={PIANO_KEYS.find(pk => pk.isBlack && pk.octave === key.octave && NOTES.indexOf(pk.note) === NOTES.indexOf(key.note) + 1)!}
                      isActive={activeNotes.has(`${PIANO_KEYS.find(pk => pk.isBlack && pk.octave === key.octave && NOTES.indexOf(pk.note) === NOTES.indexOf(key.note) + 1)!.note}${PIANO_KEYS.find(pk => pk.isBlack && pk.octave === key.octave && NOTES.indexOf(pk.note) === NOTES.indexOf(key.note) + 1)!.octave}`)}
                      handlePointerDown={handlePointerDown}
                      handlePointerUp={handlePointerUp}
                      handlePointerEnter={handlePointerEnter}
                      handlePointerLeave={handlePointerLeave}
                      showShortcuts={showShortcuts}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 border-t border-[#1a1a1a]/5 flex justify-between items-center bg-white/50 backdrop-blur-md z-30">
        <div className="flex items-center gap-8">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-[0.2em] opacity-40 mb-1">Active Instrument</span>
            <span className="text-xl font-light capitalize text-[#1a1a1a]">{activeInstrument}</span>
          </div>
          <div className="h-8 w-[1px] bg-black/10" />
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-[0.2em] opacity-40 mb-1">
              {activeInstrument === 'violin' ? "Violin Sustain" : "Sustain Pedal"}
            </span>
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-3 h-3 rounded-full transition-all duration-300",
                activeInstrument === 'violin'
                  ? "bg-amber-600 shadow-[0_0_8px_rgba(217,119,6,0.6)]"
                  : isSustainPedalDown ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" : "bg-black/10"
              )} />
              <span className={cn(
                "text-xs font-bold transition-opacity duration-300",
                activeInstrument === 'violin' ? "opacity-100 text-amber-900" : isSustainPedalDown ? "opacity-100" : "opacity-20"
              )}>
                {activeInstrument === 'violin' ? "PRESS-N-HOLD KEY ONLY" : isSustainPedalDown ? "ENGAGED" : "OFF"}
              </span>
              {activeInstrument !== 'violin' ? (
                <kbd className="text-[10px] bg-black/5 px-1.5 py-0.5 rounded opacity-40 ml-2 font-mono">SPACE</kbd>
              ) : (
                <span className="text-[9px] bg-amber-500/15 text-amber-900 px-1.5 py-0.5 rounded font-mono font-semibold ml-1">
                  Space/Caps Deactivated
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/Abhinav-Ram/Piano.ai"
            target="_blank"
            rel="noopener noreferrer"
            title="View code on GitHub"
            aria-label="View code on GitHub"
            className="text-[#1a1a1a]/40 hover:text-[#1a1a1a] transition-colors"
          >
            <Github size={20} />
          </a>
          <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-2xl shadow-sm border border-black/5">
            <div className={cn(
              "w-2 h-2 rounded-full transition-all duration-500", 
              isPowerOn ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
            )} />
            <span className="text-[9px] uppercase tracking-widest font-black text-[#1a1a1a]">
              {isPowerOn ? "Power ON" : "Power OFF"}
            </span>
          </div>
        </div>
      </footer>

      <AutoPianoEditor 
        isOpen={showAutoPiano}
        onClose={() => setShowAutoPiano(false)}
        onPlayNote={playNote}
        onStopNote={stopNote}
        pianoKeys={PIANO_KEYS}
        isPowerOn={isPowerOn}
        instrumentVolumes={{ piano: pianoVolume, drums: drumVolume, bass: bassVolume, violin: violinVolume }}
        onVolumeChange={handleVolumeChange}
        tempo={tempo}
        onTempoChange={setTempo}
      />

      <ManualBook 
        isOpen={showManual}
        onClose={() => setShowManual(false)}
      />
    </div>
  );
}

function BlackKey({ 
  pianoKey, 
  isActive, 
  handlePointerDown,
  handlePointerUp,
  handlePointerEnter,
  handlePointerLeave,
  showShortcuts,
}: { 
  pianoKey: PianoKey; 
  isActive: boolean; 
  handlePointerDown: (key: PianoKey) => void;
  handlePointerUp: (key: PianoKey) => void;
  handlePointerEnter: (key: PianoKey) => void;
  handlePointerLeave: (key: PianoKey) => void;
  showShortcuts: boolean;
}) {
  return (
    <button
      onMouseDown={(e) => { e.stopPropagation(); if (isLeftClick(e)) handlePointerDown(pianoKey); }}
      onMouseUp={(e) => { e.stopPropagation(); if (e.button === 0) handlePointerUp(pianoKey); }}
      onMouseEnter={() => handlePointerEnter(pianoKey)}
      onMouseLeave={(e) => { e.stopPropagation(); handlePointerLeave(pianoKey); }}
      onTouchStart={(e) => { e.preventDefault(); e.stopPropagation(); handlePointerDown(pianoKey); }}
      onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); handlePointerUp(pianoKey); }}
      className={cn(
        "absolute left-[70%] top-0 w-[60%] z-20 rounded-b-2xl flex flex-col items-center justify-end pb-10 transition-all duration-75 h-[55%] select-none",
        "border-x border-white/10",
        isActive 
          ? "bg-[#333333] shadow-[inset_0_4px_8px_rgba(0,0,0,0.5)]" 
          : "bg-[#0a0a0a] shadow-[0_10px_20px_rgba(0,0,0,0.4),inset_0_-6px_0_#000000]"
      )}
    >
      <div className="flex flex-col items-center pointer-events-none">
        {showShortcuts && (
          <span className="text-[12px] font-mono font-black text-white">
            {pianoKey.shortcut}
          </span>
        )}
      </div>
    </button>
  );
}
