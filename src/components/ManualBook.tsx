import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  Sparkles, 
  Music, 
  Drum, 
  Guitar, 
  Sliders, 
  Code, 
  Download, 
  Layers, 
  Flame, 
  Key, 
  Copy,
  Check
} from 'lucide-react';
import { MELAKARTA_RAGAS, CHAKRA_NAMES, getRagaKeySequence, MelakartaRaga } from '../data/melakartaData';
import ViolinIcon from './ViolinIcon';

interface ManualBookProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ManualBook({ isOpen, onClose }: ManualBookProps) {
  // Page 0: Cover / Title Page
  // Page 1: Table of Contents & Welcome
  // Page 2: Chapter 1 - Features & Studio Capabilities
  // Page 3: Chapter 1 (Cont.) - Multi-Track Sequencer & Offline Engine
  // Page 4: Chapter 2 - Mastering Piano.ai: Keyboard & Instruments
  // Page 5: Chapter 2 (Cont.) - Drum Kit, Bass & Tracker Syntax
  // Page 6: Chapter 3 - Carnatic Music Theory & 16 Swarasthanas
  // Pages 7 to 18: 12 Chakras (6 Ragams per page)
  // Page 19: Back Cover / Directory
  const [currentPage, setCurrentPage] = useState(0);
  const [copiedRagaNum, setCopiedRagaNum] = useState<number | null>(null);
  const totalPages = 20;

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'SELECT') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        setCurrentPage(p => Math.min(totalPages - 1, p + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setCurrentPage(p => Math.max(0, p - 1));
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, totalPages, onClose]);

  const goToPage = (pageIndex: number) => {
    setCurrentPage(Math.max(0, Math.min(totalPages - 1, pageIndex)));
  };

  const handleCopyRaga = (raga: MelakartaRaga, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const { fullNotation } = getRagaKeySequence(raga);
    navigator.clipboard.writeText(fullNotation);
    setCopiedRagaNum(raga.num);
    setTimeout(() => {
      setCopiedRagaNum(null);
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        id="manual-book-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/75 backdrop-blur-md overflow-hidden select-none"
        onClick={onClose}
      >
        <motion.div
          id="manual-book-container"
          initial={{ opacity: 0, scale: 0.88, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.88, y: 25 }}
          transition={{ type: "spring", damping: 25, stiffness: 220 }}
          className="relative w-full max-w-4xl max-h-[94vh] flex flex-col items-center"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Quick Navigation Bar */}
          <div className="w-full flex items-center justify-between px-3 py-1.5 mb-2 text-white/80">
            <div className="flex items-center gap-2">
              <BookOpen size={18} className="text-amber-400" />
              <span className="font-serif text-xs sm:text-sm tracking-wide text-amber-200 uppercase font-semibold">
                Piano.ai User Manual &amp; 72 Melakarta Compendium
              </span>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Quick Bookmark Chapters */}
              <div className="hidden sm:flex items-center gap-1 bg-black/40 px-2 py-1 rounded-xl border border-white/10 text-xs">
                <button 
                  onClick={() => goToPage(0)}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${currentPage === 0 ? 'bg-amber-500/30 text-amber-300 font-bold' : 'text-white/60 hover:text-white'}`}
                >
                  Cover
                </button>
                <button 
                  onClick={() => goToPage(1)}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${currentPage === 1 ? 'bg-amber-500/30 text-amber-300 font-bold' : 'text-white/60 hover:text-white'}`}
                >
                  TOC
                </button>
                <button 
                  onClick={() => goToPage(2)}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${currentPage >= 2 && currentPage <= 3 ? 'bg-amber-500/30 text-amber-300 font-bold' : 'text-white/60 hover:text-white'}`}
                >
                  Ch. I: Features
                </button>
                <button 
                  onClick={() => goToPage(4)}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${currentPage >= 4 && currentPage <= 5 ? 'bg-amber-500/30 text-amber-300 font-bold' : 'text-white/60 hover:text-white'}`}
                >
                  Ch. II: Keys
                </button>
                <button 
                  onClick={() => goToPage(6)}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${currentPage === 6 ? 'bg-amber-500/30 text-amber-300 font-bold' : 'text-white/60 hover:text-white'}`}
                >
                  Ch. III: Theory
                </button>
                <button 
                  onClick={() => goToPage(7)}
                  className={`px-2 py-0.5 rounded-lg transition-colors ${currentPage >= 7 && currentPage <= 18 ? 'bg-rose-500/30 text-rose-300 font-bold' : 'text-white/60 hover:text-white'}`}
                >
                  72 Ragams
                </button>
              </div>

              <button
                id="close-manual-btn"
                onClick={onClose}
                className="p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors border border-white/10 shadow-md"
                title="Close Manual (Esc)"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Physical Book Frame */}
          <div className="relative w-full h-[650px] max-h-[82vh] bg-[#2a1c15] p-3 sm:p-4 rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.1)] border-4 border-[#3d271d] flex flex-col">
            
            {/* Bookmark Ribbon */}
            <div 
              onClick={() => goToPage(1)}
              className="absolute -top-3 right-16 w-7 h-14 bg-gradient-to-b from-rose-700 to-rose-900 shadow-lg rounded-b-sm cursor-pointer z-40 flex items-end justify-center pb-2 hover:h-16 transition-all border-x border-rose-950"
              title="Bookmark - Table of Contents"
            >
              <Bookmark size={14} className="text-amber-200 fill-amber-200" />
            </div>

            {/* Inner Pages Container */}
            <div className="relative w-full h-full bg-[#fbf8ee] rounded-2xl shadow-[inset_0_0_30px_rgba(0,0,0,0.15)] border border-[#e2d8c3] overflow-hidden flex flex-col">
              
              {/* Animated Page Content */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8 custom-scrollbar">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPage}
                    initial={{ opacity: 0, x: 15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -15 }}
                    transition={{ duration: 0.18 }}
                    className="h-full flex flex-col justify-between"
                  >
                    {/* PAGE 0: BOOK COVER / TITLE PAGE */}
                    {currentPage === 0 && (
                      <div className="h-full flex flex-col items-center justify-center text-center p-4 sm:p-8 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-900/10 border border-amber-900/20 rounded-full text-xs font-serif tracking-widest text-[#5c3e24] uppercase font-bold">
                          <Sparkles size={14} className="text-amber-600" />
                          Official Reference Manual
                        </div>

                        <div className="space-y-3 max-w-lg">
                          <h1 className="text-4xl sm:text-5xl font-serif font-black tracking-tight text-[#2d1b0e] leading-tight drop-shadow-sm">
                            PIANO.AI
                          </h1>
                          <div className="h-0.5 w-24 bg-amber-700/40 mx-auto" />
                          <p className="text-lg sm:text-xl font-serif italic text-[#5c4028]">
                            The Handbook of Synthesizers, Algorithmic Composition &amp; 72 Melakarta Ragams
                          </p>
                        </div>

                        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/70 max-w-md text-xs text-[#553a22] leading-relaxed font-serif shadow-inner">
                          A complete guide to mastering the multi-instrument piano engine, polyphonic code sequence tracker, 500 BPM master controls, and all 72 Melakarta Carnatic scales with copyable notation.
                        </div>

                        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                          <button
                            id="open-manual-btn"
                            onClick={() => goToPage(1)}
                            className="px-6 py-2.5 bg-gradient-to-r from-[#442c1d] to-[#2c1a0e] text-amber-200 hover:text-white rounded-xl font-serif text-sm font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2 border border-amber-600/30"
                          >
                            <span>Open Table of Contents</span>
                            <ChevronRight size={16} />
                          </button>
                        </div>

                        <div className="text-[11px] font-mono text-black/40 uppercase tracking-widest pt-4">
                          Version 2.5 • Studio &amp; Carnatic Edition
                        </div>
                      </div>
                    )}

                    {/* PAGE 1: TABLE OF CONTENTS */}
                    {currentPage === 1 && (
                      <div className="space-y-5">
                        <div className="border-b-2 border-amber-900/20 pb-2 flex justify-between items-end">
                          <div>
                            <span className="text-[11px] font-mono uppercase tracking-widest text-[#7a583a] font-bold">Index</span>
                            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2d1b0e]">Table of Contents</h2>
                          </div>
                          <span className="text-xs font-serif italic text-[#7a583a]">Compendium Directory</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                          {/* Chapter 1 Card */}
                          <div 
                            onClick={() => goToPage(2)}
                            className="group p-3.5 bg-white/80 hover:bg-amber-50/90 rounded-2xl border border-amber-200/80 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 bg-amber-100 text-amber-900 rounded">
                                  Chapter I
                                </span>
                                <span className="text-xs font-serif font-bold text-amber-800">Page 2–3</span>
                              </div>
                              <h3 className="font-serif font-bold text-sm text-[#2d1b0e] group-hover:text-amber-900">
                                Studio Features &amp; Capabilities
                              </h3>
                              <p className="text-[11px] text-[#664d36] font-sans leading-relaxed">
                                Real-time instruments, tracker sequencers, mixer tempo up to 500 BPM, and offline WAV export.
                              </p>
                            </div>
                            <div className="pt-2 flex items-center text-xs font-bold text-amber-800 group-hover:translate-x-1 transition-transform">
                              Read Chapter <ChevronRight size={14} className="ml-0.5" />
                            </div>
                          </div>

                          {/* Chapter 2 Card */}
                          <div 
                            onClick={() => goToPage(4)}
                            className="group p-3.5 bg-white/80 hover:bg-amber-50/90 rounded-2xl border border-amber-200/80 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 bg-indigo-100 text-indigo-900 rounded">
                                  Chapter II
                                </span>
                                <span className="text-xs font-serif font-bold text-amber-800">Page 4–5</span>
                              </div>
                              <h3 className="font-serif font-bold text-sm text-[#2d1b0e] group-hover:text-indigo-900">
                                Mastering Keys &amp; Instruments
                              </h3>
                              <p className="text-[11px] text-[#664d36] font-sans leading-relaxed">
                                In-depth keys guide: Piano octave mapping, 9-drum kit triggers, Bass guitar, and tracker syntax.
                              </p>
                            </div>
                            <div className="pt-2 flex items-center text-xs font-bold text-indigo-800 group-hover:translate-x-1 transition-transform">
                              Read Chapter <ChevronRight size={14} className="ml-0.5" />
                            </div>
                          </div>

                          {/* Chapter 3 Card */}
                          <div 
                            onClick={() => goToPage(6)}
                            className="group p-3.5 bg-white/80 hover:bg-amber-50/90 rounded-2xl border border-amber-200/80 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 bg-rose-100 text-rose-900 rounded">
                                  Chapter III
                                </span>
                                <span className="text-xs font-serif font-bold text-amber-800">Page 6</span>
                              </div>
                              <h3 className="font-serif font-bold text-sm text-[#2d1b0e] group-hover:text-rose-900">
                                Carnatic Theory &amp; Swaras
                              </h3>
                              <p className="text-[11px] text-[#664d36] font-sans leading-relaxed">
                                Saptaswara varieties, 16 swarasthanas, and fundamental pitch equivalences (R2=G1, etc.).
                              </p>
                            </div>
                            <div className="pt-2 flex items-center text-xs font-bold text-rose-800 group-hover:translate-x-1 transition-transform">
                              Read Theory <ChevronRight size={14} className="ml-0.5" />
                            </div>
                          </div>
                        </div>

                        {/* 12 Chakras Directory Quick Links */}
                        <div className="p-3.5 bg-white/90 rounded-2xl border border-amber-200/90 shadow-sm space-y-2">
                          <div className="flex justify-between items-center border-b border-amber-100 pb-1.5">
                            <span className="text-xs font-serif font-bold text-[#2d1b0e] flex items-center gap-1.5">
                              <Flame size={14} className="text-amber-600" />
                              The 12 Melakarta Chakras (72 Ragams, 6 Per Page)
                            </span>
                            <span className="text-[10px] font-mono text-amber-800">Pages 7–18</span>
                          </div>
                          
                          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5 text-[11px] font-sans">
                            {CHAKRA_NAMES.map((cName, idx) => (
                              <button
                                key={idx}
                                onClick={() => goToPage(7 + idx)}
                                className="p-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200/70 rounded-lg text-left transition-colors flex flex-col justify-between"
                              >
                                <span className="font-bold text-[#2d1b0e] text-[10px] truncate">{cName.split(' ')[0]}</span>
                                <span className="text-[9px] text-[#7a583a]">Page {7 + idx}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PAGE 2: CHAPTER 1 - FEATURES & STUDIO CAPABILITIES (PART 1) */}
                    {currentPage === 2 && (
                      <div className="space-y-4">
                        <div className="border-b border-amber-900/20 pb-2 flex justify-between items-end">
                          <div>
                            <span className="text-[10px] font-mono uppercase font-bold text-amber-800">Chapter I • Section 1</span>
                            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2d1b0e]">Studio Features &amp; Ecosystem</h2>
                          </div>
                          <span className="text-xs font-serif italic text-[#7a583a]">Page 2</span>
                        </div>

                        <p className="text-xs sm:text-sm text-[#4d3622] font-serif leading-relaxed">
                          Piano.ai combines a studio-grade responsive synthesizer engine with multi-instrument orchestration and an algorithmic tracker:
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          <div className="p-3 bg-white/90 rounded-xl border border-amber-200/70 shadow-sm space-y-1.5">
                            <div className="flex items-center gap-2 text-amber-900">
                              <Music size={16} />
                              <h4 className="font-bold text-xs">Full Multi-Octave Grand Piano</h4>
                            </div>
                            <p className="text-[11px] text-[#553b24] font-sans leading-normal">
                              61 tuned piano keys across 5 octaves (C2 to C7), supporting polyphonic mouse glissando and keyboard shortcuts.
                            </p>
                          </div>

                          <div className="p-3 bg-white/90 rounded-xl border border-amber-300/80 shadow-sm space-y-1.5">
                            <div className="flex items-center gap-2 text-amber-800">
                              <ViolinIcon size={16} />
                              <h4 className="font-bold text-xs">Concert Acoustic Violin</h4>
                            </div>
                            <p className="text-[11px] text-[#553b24] font-sans leading-normal">
                              Lyrical bowed string synthesis featuring a 5.2 Hz acoustic vibrato rate and 3400 Hz wooden body formant filter. Violin sustain is purely key-held (natural continuous bowing); space/caps pedal sustain is deactivated for authentic acoustic articulation.
                            </p>
                          </div>

                          <div className="p-3 bg-white/90 rounded-xl border border-rose-200/70 shadow-sm space-y-1.5">
                            <div className="flex items-center gap-2 text-rose-900">
                              <Drum size={16} />
                              <h4 className="font-bold text-xs">Acoustic &amp; Cymbal Drum Kit</h4>
                            </div>
                            <p className="text-[11px] text-[#553b24] font-sans leading-normal">
                              9 dedicated percussion engines: Kick, Snare with membrane resonance, High/Low Toms, Hi-Hat, Crash, Ride, Splash, and China cymbals.
                            </p>
                          </div>

                          <div className="p-3 bg-white/90 rounded-xl border border-indigo-200/70 shadow-sm space-y-1.5">
                            <div className="flex items-center gap-2 text-indigo-900">
                              <Guitar size={16} />
                              <h4 className="font-bold text-xs">Deep Electric Bass Pluck</h4>
                            </div>
                            <p className="text-[11px] text-[#553b24] font-sans leading-normal">
                              Low-frequency synthesized bass guitar running in tandem with the keyboard, providing thick harmonic foundation.
                            </p>
                          </div>
                        </div>

                        <div className="p-3 bg-amber-100/50 rounded-xl border border-amber-200 text-xs font-serif text-[#4a331f] flex items-center justify-between">
                          <span>Continue to Section 2 for the AutoPiano tracker and offline audio export...</span>
                          <button onClick={() => goToPage(3)} className="font-sans font-bold text-amber-900 underline ml-2">Next Page →</button>
                        </div>
                      </div>
                    )}

                    {/* PAGE 3: CHAPTER 1 (CONT.) - AUTOPIANO & OFFLINE EXPORT */}
                    {currentPage === 3 && (
                      <div className="space-y-4">
                        <div className="border-b border-amber-900/20 pb-2 flex justify-between items-end">
                          <div>
                            <span className="text-[10px] font-mono uppercase font-bold text-amber-800">Chapter I • Section 2</span>
                            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2d1b0e]">AutoPiano &amp; Export Engine</h2>
                          </div>
                          <span className="text-xs font-serif italic text-[#7a583a]">Page 3</span>
                        </div>

                        <div className="space-y-3">
                          <div className="p-3.5 bg-white/90 rounded-xl border border-amber-200/70 shadow-sm space-y-1.5">
                            <div className="flex items-center gap-2 text-amber-900">
                              <Code size={16} />
                              <h4 className="font-bold text-xs sm:text-sm">Multi-Track AutoPiano Sequencer</h4>
                            </div>
                            <p className="text-[11px] text-[#553b24] font-sans leading-relaxed">
                              Compose multi-layered arrangements by adding multiple piano, drum, and bass tracks simultaneously. Each track has its own independent <strong>Volume Slider (0–100%)</strong> and mute toggle so you can balance the mix with perfection.
                            </p>
                          </div>

                          <div className="p-3.5 bg-white/90 rounded-xl border border-amber-200/70 shadow-sm space-y-1.5">
                            <div className="flex items-center gap-2 text-amber-900">
                              <Download size={16} />
                              <h4 className="font-bold text-xs sm:text-sm">Offline Master WAV Audio Renderer</h4>
                            </div>
                            <p className="text-[11px] text-[#553b24] font-sans leading-relaxed">
                              When you click <strong>Export Audio</strong>, Piano.ai compiles all active tracks and effects through an ultra-fast offline WebAudio rendering pipeline into a studio-grade 44.1kHz stereo WAV file downloaded straight to your machine.
                            </p>
                          </div>

                          <div className="p-3.5 bg-white/90 rounded-xl border border-amber-200/70 shadow-sm space-y-1.5">
                            <div className="flex items-center gap-2 text-amber-900">
                              <Layers size={16} />
                              <h4 className="font-bold text-xs sm:text-sm">Sustain Pedal &amp; Key Binding Overlays</h4>
                            </div>
                            <p className="text-[11px] text-[#553b24] font-sans leading-relaxed">
                              Toggle key binding overlays anytime with the eye icon. For Piano, press or hold <strong>Spacebar</strong> to engage the damper sustain pedal for lingering harmonic resonance. For Violin, sustain is naturally controlled by pressing and holding the key directly (space/caps sustain is deactivated).
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PAGE 4: CHAPTER 2 - MASTERING PIANO.AI: KEYS & INSTRUMENTS */}
                    {currentPage === 4 && (
                      <div className="space-y-4">
                        <div className="border-b border-indigo-900/20 pb-2 flex justify-between items-end">
                          <div>
                            <span className="text-[10px] font-mono uppercase font-bold text-indigo-800">Chapter II • Section 1</span>
                            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2d1b0e]">Mastering Piano.ai: Keyboard Mapping</h2>
                          </div>
                          <span className="text-xs font-serif italic text-[#7a583a]">Page 4</span>
                        </div>

                        <p className="text-xs text-[#4d3622] font-serif leading-relaxed">
                          Piano.ai maps the QWERTY computer keyboard across 5 musical octaves with zero latency.
                        </p>

                        <div className="space-y-2.5">
                          {/* Octaves 2 to 4 */}
                          <div className="p-3 bg-white/90 rounded-xl border border-black/10 space-y-1.5 font-sans">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#1a1a1a]">Lower Register (Octaves 2 to 4)</span>
                              <span className="text-[10px] font-mono text-black/50">C2 to B4</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                              <div className="p-2 bg-amber-50/50 rounded-lg">
                                <span className="font-bold text-[#5c3e24]">White Keys:</span> <code className="bg-white px-1 py-0.5 rounded border text-[#222]">1 2 3 4 5 6 7 8 9 0 q w e r t y u i o p a</code>
                              </div>
                              <div className="p-2 bg-amber-50/50 rounded-lg">
                                <span className="font-bold text-[#5c3e24]">Black Keys:</span> <code className="bg-white px-1 py-0.5 rounded border text-[#222]">! @ $ % ^ * ( Q W E T Y I O P</code>
                              </div>
                            </div>
                          </div>

                          {/* Octaves 5 to 7 */}
                          <div className="p-3 bg-white/90 rounded-xl border border-black/10 space-y-1.5 font-sans">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#1a1a1a]">Upper Register (Octaves 5 to 7)</span>
                              <span className="text-[10px] font-mono text-black/50">C5 to C7</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                              <div className="p-2 bg-amber-50/50 rounded-lg">
                                <span className="font-bold text-[#5c3e24]">White Keys:</span> <code className="bg-white px-1 py-0.5 rounded border text-[#222]">s d f g h j k l z x c v b n m</code>
                              </div>
                              <div className="p-2 bg-amber-50/50 rounded-lg">
                                <span className="font-bold text-[#5c3e24]">Black Keys:</span> <code className="bg-white px-1 py-0.5 rounded border text-[#222]">S D G H J L Z C V B</code>
                              </div>
                            </div>
                          </div>

                          <div className="p-2.5 bg-indigo-50/80 border border-indigo-200 rounded-xl text-xs font-sans text-indigo-950 flex items-center gap-2">
                            <Key size={15} className="text-indigo-600 flex-shrink-0" />
                            <span><strong>Pro-Tip:</strong> Hold Shift to play the black key just to the right of a white key. Keys like <code>r</code>, <code>u</code> and <code>a</code> don't have one!</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PAGE 5: CHAPTER 2 (CONT.) - DRUM KEYS, BASS & SYNTAX */}
                    {currentPage === 5 && (
                      <div className="space-y-3.5">
                        <div className="border-b border-indigo-900/20 pb-2 flex justify-between items-end">
                          <div>
                            <span className="text-[10px] font-mono uppercase font-bold text-indigo-800">Chapter II • Section 2</span>
                            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2d1b0e]">Drums, Violin &amp; Tracker Syntax</h2>
                          </div>
                          <span className="text-xs font-serif italic text-[#7a583a]">Page 5</span>
                        </div>

                        {/* Concert Violin Guide */}
                        <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-300/80 space-y-1.5 font-sans">
                          <div className="flex items-center gap-2 text-amber-900">
                            <ViolinIcon size={15} />
                            <span className="text-xs font-bold uppercase tracking-wider">Concert Violin Performance</span>
                          </div>
                          <p className="text-[11px] text-[#4d3622] leading-relaxed">
                            Full polyphonic bowing across 5 octaves (C2 to C7). Synthesizes wooden body formant resonances with a 5.2 Hz lyrical vibrato. Press and hold any key to sustain the singing bow stroke naturally.
                          </p>
                        </div>

                        {/* Drum Pad Mapping Grid */}
                        <div className="p-3 bg-white/90 rounded-xl border border-rose-200/80 space-y-2">
                          <span className="text-xs font-bold text-rose-950 uppercase tracking-wider">Drum Kit Triggers (Keys 1 – 9)</span>
                          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-sans">
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">1</code> : Bass / Kick Drum</div>
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">2</code> : Low Floor Tom</div>
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">3</code> : Snare Drum</div>
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">4</code> : Mid Rack Tom</div>
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">5</code> : Closed Hi-Hat</div>
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">6</code> : Crash Cymbal</div>
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">7</code> : Ride Cymbal</div>
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">8</code> : Splash Cymbal</div>
                            <div className="p-1.5 bg-rose-50 rounded border border-rose-100"><code className="font-bold text-rose-700">9</code> : China Cymbal</div>
                          </div>
                        </div>

                        {/* AutoPiano Syntax */}
                        <div className="p-3 bg-[#fdfbf7] rounded-xl border border-amber-300/80 space-y-2 font-sans">
                          <span className="text-xs font-bold text-amber-950 uppercase tracking-wider">AutoPiano Tracker Syntax Guide</span>
                          <div className="space-y-1 text-[11px] text-[#4d3622]">
                            <p>• <strong>Single Notes:</strong> Simply write key letters like <code className="bg-white px-1 border rounded">e r t y</code>.</p>
                            <p>• <strong>Polyphonic Chords:</strong> Enclose keys in brackets like <code className="bg-white px-1 border rounded">[ert]</code> or <code className="bg-white px-1 border rounded">[yop]</code>.</p>
                            <p>• <strong>Rests / Pauses:</strong> <code className="bg-white px-1 border rounded">.</code> (1 count rest), <code className="bg-white px-1 border rounded">,</code> (2 counts), <code className="bg-white px-1 border rounded">;</code> (4 counts), <code className="bg-white px-1 border rounded">|</code> (8 counts).</p>
                            <div className="p-2 bg-amber-100/60 rounded-lg border border-amber-300/70 space-y-0.5 text-[10.5px]">
                              <p className="font-bold text-amber-950">🎻 Violin Hold Rule (Apostrophe Counts):</p>
                              <p>Each <code className="bg-white px-1 border rounded">'</code> holds the preceding note for <strong>1 extra count</strong>, exactly like how <code className="bg-white px-1 border rounded">.</code> is 1 count:</p>
                              <p className="font-mono text-amber-900 font-bold">
                                <code>U</code> = 1 count • <code>U'</code> = 2 counts • <code>U''</code> = 3 counts • <code>U'''</code> = 4 counts
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PAGE 6: CHAPTER 3 - CARNATIC MUSIC THEORY & 16 SWARASTHANAS */}
                    {currentPage === 6 && (
                      <div className="space-y-4">
                        <div className="border-b border-rose-900/20 pb-2 flex justify-between items-end">
                          <div>
                            <span className="text-[10px] font-mono uppercase font-bold text-rose-800">Chapter III</span>
                            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2d1b0e]">Carnatic Theory: Saptaswaras &amp; Varieties</h2>
                          </div>
                          <span className="text-xs font-serif italic text-[#7a583a]">Page 6</span>
                        </div>

                        {/* Overview banner */}
                        <div className="p-3 bg-gradient-to-br from-amber-50 to-rose-50 rounded-xl border border-rose-200/80 text-xs font-serif leading-relaxed text-[#4a2e1d] shadow-inner">
                          Carnatic music is built upon the fundamental seven swaras: <strong>S, R, G, M, P, D, N, S&#775;</strong>. While <strong>Shadjam (S)</strong> and <strong>Panchamam (P)</strong> are fixed (<em>Achala swaras</em> — 1 possibility each), the remaining notes have 2 or 3 distinct varieties, producing 16 theoretical swarasthanas across 12 pitch frequencies.
                        </div>

                        {/* Possibilities & Nomenclature Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-sans">
                          {/* Left Column: S, R, G, M */}
                          <div className="p-3 bg-white/90 rounded-xl border border-amber-200/90 shadow-sm space-y-2 text-xs">
                            <div className="font-bold text-amber-950 font-serif border-b border-amber-100 pb-1 flex justify-between items-center">
                              <span>Purvanga Swaras (Lower Half)</span>
                              <span className="text-[10px] font-mono text-amber-700">S, R, G, M</span>
                            </div>
                            <div className="space-y-1.5 text-[11px] text-[#4d3622]">
                              <div><strong className="text-amber-900">S (Shadjam):</strong> 1 possibility (Tonic)</div>
                              <div><strong className="text-amber-900">R (Rishabham):</strong> R1, R2, R3
                                <ul className="pl-3 text-[10px] text-black/70 list-disc">
                                  <li><strong>R1</strong>: Suddha Rishabham</li>
                                  <li><strong>R2</strong>: Chathusruthi Rishabham</li>
                                  <li><strong>R3</strong>: Shatsruthi Rishabham</li>
                                </ul>
                              </div>
                              <div><strong className="text-amber-900">G (Gandharam):</strong> G1, G2, G3
                                <ul className="pl-3 text-[10px] text-black/70 list-disc">
                                  <li><strong>G1</strong>: Suddha Gandharam</li>
                                  <li><strong>G2</strong>: Sadharana Gandharam</li>
                                  <li><strong>G3</strong>: Antara Gandharam</li>
                                </ul>
                              </div>
                              <div><strong className="text-amber-900">M (Madhyamam):</strong> M1, M2
                                <ul className="pl-3 text-[10px] text-black/70 list-disc">
                                  <li><strong>M1</strong>: Suddha Madhyamam</li>
                                  <li><strong>M2</strong>: Prati Madhyamam</li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          {/* Right Column: P, D, N, S */}
                          <div className="p-3 bg-white/90 rounded-xl border border-rose-200/90 shadow-sm space-y-2 text-xs">
                            <div className="font-bold text-rose-950 font-serif border-b border-rose-100 pb-1 flex justify-between items-center">
                              <span>Uttaranga Swaras (Upper Half)</span>
                              <span className="text-[10px] font-mono text-rose-700">P, D, N, S&#775;</span>
                            </div>
                            <div className="space-y-1.5 text-[11px] text-[#4d3622]">
                              <div><strong className="text-rose-900">P (Panchamam):</strong> 1 possibility (5th)</div>
                              <div><strong className="text-rose-900">D (Dhaivatam):</strong> D1, D2, D3
                                <ul className="pl-3 text-[10px] text-black/70 list-disc">
                                  <li><strong>D1</strong>: Suddha Dhaivatam</li>
                                  <li><strong>D2</strong>: Chathusruthi Dhaivatam</li>
                                  <li><strong>D3</strong>: Shatsruthi Dhaivatam</li>
                                </ul>
                              </div>
                              <div><strong className="text-rose-900">N (Nishadam):</strong> N1, N2, N3
                                <ul className="pl-3 text-[10px] text-black/70 list-disc">
                                  <li><strong>N1</strong>: Suddha Nishadam</li>
                                  <li><strong>N2</strong>: Kaisiki Nishadam</li>
                                  <li><strong>N3</strong>: Kakali Nishadam</li>
                                </ul>
                              </div>
                              <div><strong className="text-rose-900">S&#775; (Tara Sthayi Shadjam):</strong> Higher octave tonic (S)</div>
                            </div>
                          </div>
                        </div>

                        {/* Pitch Equivalence Box */}
                        <div className="p-3 bg-amber-100/60 rounded-xl border border-amber-300 text-xs font-sans text-[#422915] space-y-1">
                          <div className="font-bold font-serif text-amber-950 flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <Sparkles size={14} className="text-amber-700" />
                              <span>Fundamental Pitch Equivalences (Same Pitch Frequencies)</span>
                            </span>
                            <button
                              onClick={() => goToPage(7)}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-bold shadow-xs transition-all"
                            >
                              Explore 72 Ragams →
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                            <div className="p-1.5 bg-white/70 rounded-lg border border-amber-200">
                              <strong>R2 &amp; G1</strong> = Same Pitch &nbsp;•&nbsp; <strong>R3 &amp; G2</strong> = Same Pitch
                            </div>
                            <div className="p-1.5 bg-white/70 rounded-lg border border-rose-200">
                              <strong>D2 &amp; N1</strong> = Same Pitch &nbsp;•&nbsp; <strong>D3 &amp; N2</strong> = Same Pitch
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PAGES 7 TO 18: THE 12 CHAKRAS (6 RAGAMS PER PAGE) */}
                    {currentPage >= 7 && currentPage <= 18 && (() => {
                      const chakraIndex = currentPage - 7;
                      const chakraName = CHAKRA_NAMES[chakraIndex];
                      const startRagaNum = chakraIndex * 6 + 1;
                      const endRagaNum = startRagaNum + 5;
                      const ragaList = MELAKARTA_RAGAS.slice(startRagaNum - 1, endRagaNum);

                      return (
                        <div className="space-y-3">
                          {/* Chakra Header */}
                          <div className="border-b border-rose-900/20 pb-2 flex flex-col sm:flex-row justify-between sm:items-end gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 bg-rose-100 text-rose-900 rounded">
                                  Melakarta • Chakra {chakraIndex + 1} of 12
                                </span>
                                <span className="text-xs font-mono text-black/50">Ragams #{startRagaNum} – #{endRagaNum}</span>
                              </div>
                              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2d1b0e]">
                                {chakraName}
                              </h2>
                            </div>

                            {/* Jump to Chakra Selector */}
                            <div className="flex items-center gap-1 text-xs">
                              <span className="text-[10px] font-serif text-[#7a583a]">Chakra:</span>
                              <select
                                value={currentPage}
                                onChange={(e) => goToPage(Number(e.target.value))}
                                className="text-xs font-serif bg-white border border-amber-300 rounded px-1.5 py-0.5 text-[#2d1b0e] outline-none"
                              >
                                {CHAKRA_NAMES.map((name, i) => (
                                  <option key={i} value={7 + i}>
                                    Chakra {i + 1}: {name.split(' ')[0]} (#{i * 6 + 1}–#{i * 6 + 6})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* 6 Ragams Grid (Exactly 6 per page) */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {ragaList.map((raga) => {
                              const { swaras, arohanam, avarohanam } = getRagaKeySequence(raga);
                              const isCopied = copiedRagaNum === raga.num;

                              return (
                                <div 
                                  key={raga.num}
                                  className="p-2.5 bg-white/95 rounded-xl border border-amber-200/90 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-2 group"
                                >
                                  {/* Raga Header */}
                                  <div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-mono font-bold text-rose-700">
                                        #{raga.num}
                                      </span>
                                      <span className="text-[9px] font-mono text-black/50 bg-black/5 px-1.5 py-0.5 rounded">
                                        M{raga.m}
                                      </span>
                                    </div>
                                    <h3 className="font-serif font-bold text-sm text-[#2d1b0e] leading-snug">
                                      {raga.name}
                                    </h3>
                                    <div className="text-[10px] font-mono font-semibold text-amber-900 bg-amber-50/80 px-1.5 py-0.5 rounded border border-amber-200/50 mt-1 truncate">
                                      {swaras}
                                    </div>
                                  </div>

                                  {/* Copyable Piano.ai Notation Code Box */}
                                  <div className="space-y-1">
                                    <div className="text-[9px] font-bold text-black/50 uppercase tracking-wider flex justify-between items-center">
                                      <span>Piano.ai Notation</span>
                                      <span className="font-mono text-[8px] text-amber-800">Arohanam/Avarohanam</span>
                                    </div>
                                    
                                    <div className="p-1.5 bg-[#fbf6ea] rounded-lg border border-amber-200 font-mono text-[10px] text-[#2d1b0e] leading-tight select-all">
                                      <div className="truncate">{arohanam}</div>
                                      <div className="truncate">{avarohanam}</div>
                                    </div>

                                    {/* Action Button */}
                                    <button
                                      onClick={(e) => handleCopyRaga(raga, e)}
                                      className={`w-full py-1 px-2 rounded-lg text-[10px] font-bold font-sans flex items-center justify-center gap-1.5 transition-all shadow-xs ${
                                        isCopied 
                                          ? 'bg-emerald-600 text-white' 
                                          : 'bg-amber-100/80 hover:bg-amber-200/90 text-amber-950 border border-amber-300/80'
                                      }`}
                                      title="Copy notation to paste into AutoPiano Editor"
                                    >
                                      {isCopied ? (
                                        <>
                                          <Check size={12} />
                                          <span>Copied Notation!</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy size={12} />
                                          <span>Copy Notation</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Quick Footer inside Chakra Page */}
                          <div className="p-2 bg-amber-50/80 rounded-xl border border-amber-200 text-[11px] font-serif text-[#553b24] flex justify-between items-center">
                            <span>Tip: Click <strong>Copy Notation</strong> on any ragam, then paste it into the AutoPiano editor!</span>
                            <span className="text-[10px] font-mono text-black/40">Page {currentPage} of {totalPages - 1}</span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* PAGE 19: BACK COVER & DIRECTORY */}
                    {currentPage === 19 && (
                      <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-5">
                        <div className="w-16 h-16 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-900 shadow-inner">
                          <BookOpen size={28} />
                        </div>

                        <div className="space-y-2 max-w-md">
                          <h3 className="text-2xl font-serif font-bold text-[#2d1b0e]">End of 72 Melakarta Compendium</h3>
                          <p className="text-xs font-serif text-[#664d36] leading-relaxed">
                            You have completed the full directory of all 72 Melakarta ragams across all 12 Chakras. Use these sequences directly in the AutoPiano tracker to generate classical Indian compositions.
                          </p>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                          <button
                            onClick={() => goToPage(1)}
                            className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 font-serif text-xs font-bold rounded-xl border border-amber-300 transition-colors"
                          >
                            Back to Table of Contents
                          </button>
                          <button
                            onClick={onClose}
                            className="px-5 py-2 bg-[#2d1b0e] hover:bg-[#442c1d] text-amber-200 font-serif text-xs font-bold rounded-xl transition-all shadow-md"
                          >
                            Return to Piano
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Pagination & Navigation Controls */}
              <div className="p-3 sm:px-6 bg-[#f2ecdc] border-t border-[#dfd4ba] flex items-center justify-between text-xs font-serif text-[#5c4028] select-none">
                <button
                  id="manual-prev-page"
                  disabled={currentPage === 0}
                  onClick={() => goToPage(currentPage - 1)}
                  className="px-3 py-1.5 rounded-lg bg-white/80 border border-black/10 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-1 font-bold shadow-xs"
                >
                  <ChevronLeft size={15} />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-mono font-bold text-[#5c4028]">
                    Page {currentPage + 1} of {totalPages}
                  </span>
                  {currentPage >= 7 && currentPage <= 18 && (
                    <span className="hidden sm:inline-block text-[10px] font-serif italic text-rose-800 ml-1">
                      ({CHAKRA_NAMES[currentPage - 7].split(' ')[0]} Chakra)
                    </span>
                  )}
                </div>

                <button
                  id="manual-next-page"
                  disabled={currentPage === totalPages - 1}
                  onClick={() => goToPage(currentPage + 1)}
                  className="px-3 py-1.5 rounded-lg bg-white/80 border border-black/10 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-1 font-bold shadow-xs"
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>
              </div>

            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
