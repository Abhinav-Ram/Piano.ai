import * as Tone from 'tone';

export interface DrumKey {
  id: string;
  name: string;
  shortcut: string;
  type: string;
  color?: string;
  description?: string;
}

export const DRUM_KEYS: DrumKey[] = [
  { id: 'bassDrum', name: 'Bass Drum', shortcut: '1', type: 'bassDrum', description: 'Deep punchy bass drum' },
  { id: 'floorTom', name: 'Floor Tom', shortcut: '2', type: 'floorTom', description: 'Deep resonant floor tom' },
  { id: 'snare', name: 'Snare Drum', shortcut: '3', type: 'snare', description: 'Sharp crisp snare drum' },
  { id: 'rackTom', name: 'Rack Tom', shortcut: '4', type: 'rackTom', description: 'Resonant rack tom' },
  { id: 'hihat', name: 'Hi-Hat', shortcut: '5', type: 'hihat', description: 'Crisp hi-hat cymbal' },
  { id: 'crash', name: 'Crash Cymbal', shortcut: '6', type: 'crash', description: 'Explosive crash cymbal' },
  { id: 'ride', name: 'Ride Cymbal', shortcut: '7', type: 'ride', description: 'Ping ride cymbal' },
  { id: 'splash', name: 'Splash Cymbal', shortcut: '8', type: 'splash', description: 'Fast bright splash cymbal' },
  { id: 'china', name: 'China Cymbal', shortcut: '9', type: 'china', description: 'Trashy dark china cymbal' },
];

export function levelToDb(level: number): number {
  if (level <= 0) return -100;
  return 20 * Math.log10(level / 80);
}

// Shared by live playback and the exported recording, so both sound the same
const PIANO_SAMPLES = {
  baseUrl: "https://tonejs.github.io/audio/salamander/",
  release: 1,
  urls: {
    A0: "A0.mp3",
    C1: "C1.mp3",
    "D#1": "Ds1.mp3",
    "F#1": "Fs1.mp3",
    A1: "A1.mp3",
    C2: "C2.mp3",
    "D#2": "Ds2.mp3",
    "F#2": "Fs2.mp3",
    A2: "A2.mp3",
    C3: "C3.mp3",
    "D#3": "Ds3.mp3",
    "F#3": "Fs3.mp3",
    A3: "A3.mp3",
    C4: "C4.mp3",
    "D#4": "Ds4.mp3",
    "F#4": "Fs4.mp3",
    A4: "A4.mp3",
    C5: "C5.mp3",
    "D#5": "Ds5.mp3",
    "F#5": "Fs5.mp3",
    A5: "A5.mp3",
    C6: "C6.mp3",
    "D#6": "Ds6.mp3",
    "F#6": "Fs6.mp3",
    A6: "A6.mp3",
    C7: "C7.mp3",
    "D#7": "Ds7.mp3",
    "F#7": "Fs7.mp3",
    A7: "A7.mp3",
    C8: "C8.mp3"
  }
};

const REVERB_SETTINGS = { decay: 2.5, preDelay: 0.01, wet: 0.25 };

export class PianoAudioEngine {
  private sampler: Tone.Sampler | null = null;
  private synth: Tone.PolySynth;
  private bassSynth: Tone.PolySynth;
  private bassFilter: Tone.Filter;
  private violinSynth: Tone.PolySynth;
  private violinFilter: Tone.Filter;
  private violinVibrato: Tone.Vibrato;
  private reverb: Tone.Reverb;

  private pianoVolNode: Tone.Volume;
  private drumVolNode: Tone.Volume;
  private bassVolNode: Tone.Volume;
  private violinVolNode: Tone.Volume;

  private pianoVolume = 80;
  private drumVolume = 80;
  private bassVolume = 80;
  private violinVolume = 80;

  private initialized = false;

  // Drum synths
  private bassDrum: Tone.MembraneSynth | null = null;
  private floorTom: Tone.MembraneSynth | null = null;
  private snare: Tone.NoiseSynth | null = null;
  private snareMembrane: Tone.MembraneSynth | null = null;
  private rackTom: Tone.MembraneSynth | null = null;
  
  // Cymbal & Hihat synths
  private hihat: Tone.MetalSynth | null = null;
  private hihatNoise: Tone.NoiseSynth | null = null;
  private crash: Tone.MetalSynth | null = null;
  private crashNoise: Tone.NoiseSynth | null = null;
  private ride: Tone.MetalSynth | null = null;
  private rideNoise: Tone.NoiseSynth | null = null;
  private splash: Tone.MetalSynth | null = null;
  private splashNoise: Tone.NoiseSynth | null = null;
  private china: Tone.MetalSynth | null = null;
  private chinaNoise: Tone.NoiseSynth | null = null;
  private drumInitialized = false;

  constructor() {
    this.reverb = new Tone.Reverb(REVERB_SETTINGS).toDestination();

    // Volume channels for discrete level adjustments
    this.pianoVolNode = new Tone.Volume(levelToDb(80)).connect(this.reverb);
    this.drumVolNode = new Tone.Volume(levelToDb(80)).connect(this.reverb);
    this.bassVolNode = new Tone.Volume(levelToDb(80)).connect(this.reverb);
    this.violinVolNode = new Tone.Volume(levelToDb(80)).connect(this.reverb);

    // Fallback synth in case sampler fails
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'triangle'
      },
      envelope: {
        attack: 0.02,
        decay: 0.1,
        sustain: 0.3,
        release: 1
      }
    }).connect(this.pianoVolNode);

    // Bass guitar synth
    this.bassFilter = new Tone.Filter({
      frequency: 650,
      type: "lowpass",
      rolloff: -12
    }).connect(this.bassVolNode);

    this.bassSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: "sawtooth"
      },
      envelope: {
        attack: 0.008,
        decay: 0.35,
        sustain: 0.25,
        release: 0.6
      }
    }).connect(this.bassFilter);

    // Concert Violin synth with acoustic body resonance and expressive vibrato
    this.violinFilter = new Tone.Filter({
      frequency: 3400,
      type: "lowpass",
      rolloff: -12,
      Q: 1.6
    }).connect(this.violinVolNode);

    this.violinVibrato = new Tone.Vibrato({
      frequency: 5.2,
      depth: 0.12,
      type: "sine"
    }).connect(this.violinFilter);

    this.violinSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: "sawtooth"
      },
      envelope: {
        attack: 0.08,
        decay: 0.25,
        sustain: 0.85,
        release: 0.2
      }
    }).connect(this.violinVibrato);
  }

  setVolume(instrument: 'piano' | 'drums' | 'bass' | 'violin', level: number) {
    const clamped = Math.max(0, Math.min(100, Math.round(level)));
    const db = levelToDb(clamped);
    if (instrument === 'piano') {
      this.pianoVolume = clamped;
      this.pianoVolNode.volume.value = db;
    } else if (instrument === 'drums') {
      this.drumVolume = clamped;
      this.drumVolNode.volume.value = db;
    } else if (instrument === 'bass') {
      this.bassVolume = clamped;
      this.bassVolNode.volume.value = db;
    } else if (instrument === 'violin') {
      this.violinVolume = clamped;
      this.violinVolNode.volume.value = db;
    }
  }

  getVolume(instrument: 'piano' | 'drums' | 'bass' | 'violin'): number {
    if (instrument === 'piano') return this.pianoVolume;
    if (instrument === 'drums') return this.drumVolume;
    if (instrument === 'bass') return this.bassVolume;
    if (instrument === 'violin') return this.violinVolume;
    return 80;
  }

  private sustainingNotes: Set<string> = new Set();
  private heldNotes: Set<string> = new Set();
  private isSustainActive = false;

  async init() {
    if (this.initialized) return;
    try {
      await Tone.start();
      
      // Load piano samples
      this.sampler = new Tone.Sampler(PIANO_SAMPLES).connect(this.pianoVolNode);

      this.initDrums();
      this.initialized = true;
    } catch (err) {
      console.warn("Audio engine init warning:", err);
    }
  }

  private initDrums() {
    if (this.drumInitialized) return;

    // 1. Kick / Bass Drum
    this.bassDrum = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 10,
      oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 0.4 }
    }).connect(this.drumVolNode);

    // 2. Floor Tom
    this.floorTom = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 6,
      oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.5 }
    }).connect(this.drumVolNode);

    // 3. Snare Drum
    this.snare = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 }
    }).connect(this.drumVolNode);

    this.snareMembrane = new Tone.MembraneSynth({
      pitchDecay: 0.01,
      octaves: 4,
      oscillator: { type: "triangle" },
      envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.15 }
    }).connect(this.drumVolNode);

    // 4. Rack Tom
    this.rackTom = new Tone.MembraneSynth({
      pitchDecay: 0.04,
      octaves: 6,
      oscillator: { type: "sine" },
      envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.35 }
    }).connect(this.drumVolNode);

    // 5. Hi-Hat
    this.hihat = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.06, release: 0.06 },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 6000,
      octaves: 1.5
    } as any).connect(this.drumVolNode);

    const hihatFilter = new Tone.Filter(7500, "highpass").connect(this.drumVolNode);
    this.hihatNoise = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.05 }
    }).connect(hihatFilter);

    // 6. Crash Cymbal
    this.crash = new Tone.MetalSynth({
      envelope: { attack: 0.002, decay: 1.4, release: 1.4 },
      harmonicity: 4.2,
      modulationIndex: 38,
      resonance: 3800,
      octaves: 1.5
    } as any).connect(this.drumVolNode);

    const crashFilter = new Tone.Filter(3200, "highpass").connect(this.drumVolNode);
    this.crashNoise = new Tone.NoiseSynth({
      noise: { type: "pink" },
      envelope: { attack: 0.004, decay: 1.2, sustain: 0, release: 1.2 }
    }).connect(crashFilter);

    // 7. Ride Cymbal
    this.ride = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.8, release: 0.8 },
      harmonicity: 3.2,
      modulationIndex: 20,
      resonance: 5200,
      octaves: 1.2
    } as any).connect(this.drumVolNode);

    const rideFilter = new Tone.Filter(6000, "highpass").connect(this.drumVolNode);
    this.rideNoise = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.12 }
    }).connect(rideFilter);

    // 8. Splash Cymbal
    this.splash = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.28, release: 0.28 },
      harmonicity: 6.0,
      modulationIndex: 42,
      resonance: 6500,
      octaves: 1.8
    } as any).connect(this.drumVolNode);

    const splashFilter = new Tone.Filter(7500, "highpass").connect(this.drumVolNode);
    this.splashNoise = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.22, sustain: 0, release: 0.22 }
    }).connect(splashFilter);

    // 9. China Cymbal
    this.china = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 1.1, release: 1.1 },
      harmonicity: 2.2,
      modulationIndex: 52,
      resonance: 1600,
      octaves: 2.2
    } as any).connect(this.drumVolNode);

    const chinaFilter = new Tone.Filter(1800, "bandpass").connect(this.drumVolNode);
    this.chinaNoise = new Tone.NoiseSynth({
      noise: { type: "pink" },
      envelope: { attack: 0.003, decay: 0.9, sustain: 0, release: 0.9 }
    }).connect(chinaFilter);

    this.drumInitialized = true;
  }

  triggerDrum(typeOrShortcut: string, volume: number = 80) {
    if (!this.initialized) {
      Tone.start();
      this.initDrums();
      this.initialized = true;
    }
    const drum = DRUM_KEYS.find(d => d.shortcut === typeOrShortcut || d.id === typeOrShortcut || d.type === typeOrShortcut);
    const type = drum ? drum.type : typeOrShortcut;
    const velocity = Math.max(0, Math.min(1, volume / 100));

    try {
      const now = Tone.now();
      switch (type) {
        case 'bassDrum':
        case 'kick':
          this.bassDrum?.triggerAttackRelease('C1', '8n', now, velocity);
          break;
        case 'floorTom':
        case 'tomLow':
          this.floorTom?.triggerAttackRelease('F1', '8n', now, velocity);
          break;
        case 'snare':
        case 'snareDrum':
        case 'sideStick':
          this.snare?.triggerAttackRelease('16n', now, velocity);
          this.snareMembrane?.triggerAttackRelease('G2', '16n', now, velocity);
          break;
        case 'rackTom':
        case 'tomMid':
        case 'tomHigh':
          this.rackTom?.triggerAttackRelease('D2', '8n', now, velocity);
          break;
        case 'hihat':
        case 'hihatClosed':
        case 'hihatOpen':
          this.hihat?.triggerAttackRelease(320, '32n', now, velocity * 0.9);
          this.hihatNoise?.triggerAttackRelease('32n', now, velocity);
          break;
        case 'crash':
        case 'crashCymbal':
          this.crash?.triggerAttackRelease(200, '2n', now, velocity);
          this.crashNoise?.triggerAttackRelease('2n', now, velocity * 0.7);
          break;
        case 'ride':
        case 'rideCymbal':
          this.ride?.triggerAttackRelease(460, '4n', now, velocity);
          this.rideNoise?.triggerAttackRelease('16n', now, velocity * 0.5);
          break;
        case 'splash':
        case 'splashCymbal':
          this.splash?.triggerAttackRelease(600, '8n', now, velocity);
          this.splashNoise?.triggerAttackRelease('8n', now, velocity * 0.8);
          break;
        case 'china':
        case 'chinaCymbal':
          this.china?.triggerAttackRelease(160, '2n', now, velocity);
          this.chinaNoise?.triggerAttackRelease('2n', now, velocity * 0.75);
          break;
      }
    } catch (err) {
      console.error("Error triggering drum sound:", err);
    }
  }

  getReleaseTime(note: string): number {
    const octaveMatch = note.match(/\d+/);
    const octave = octaveMatch ? parseInt(octaveMatch[0]) : 4;
    return Math.max(1.5, 12 - octave * 1.5);
  }

  setSustain(active: boolean) {
    this.isSustainActive = active;
    if (!active) {
      this.sustainingNotes.forEach(note => {
        if (!this.heldNotes.has(note)) {
          this.releaseNote(note);
        }
      });
      this.sustainingNotes.clear();
    }
  }

  private getBassNote(fullNote: string): string {
    const match = fullNote.match(/^([A-G]#?)(\d+)$/);
    if (!match) return fullNote;
    const note = match[1];
    const octave = parseInt(match[2], 10);
    const bassOctave = Math.max(1, octave - 1);
    return `${note}${bassOctave}`;
  }

  triggerAttack(note: string, sustained: boolean = false, instrument: 'piano' | 'drums' | 'bass' | 'violin' = 'piano', volume: number = 80) {
    if (!this.initialized) return;
    const velocity = Math.max(0, Math.min(1, volume / 100));

    if (instrument === 'bass') {
      const bassNote = this.getBassNote(note);
      try {
        this.bassSynth.triggerAttack(bassNote, undefined, velocity);
      } catch (e) {}
      return;
    }

    if (instrument === 'violin') {
      this.heldNotes.add(note);
      // For violin: space/caps sustain pedal is deactivated.
      // Pressing and holding the key alone sustains the bow.
      try {
        this.violinSynth.triggerAttack(note, undefined, velocity);
      } catch (e) {}
      return;
    }
    
    this.heldNotes.add(note);
    if (sustained || this.isSustainActive) {
      this.sustainingNotes.add(note);
    }

    if (this.sampler && this.sampler.loaded) {
      this.sampler.triggerAttack(note, undefined, velocity);
    } else {
      this.synth.triggerAttack(note, undefined, velocity);
    }
  }

  triggerRelease(note: string, instrument: 'piano' | 'drums' | 'bass' | 'violin' = 'piano') {
    if (!this.initialized) return;

    if (instrument === 'bass') {
      const bassNote = this.getBassNote(note);
      try {
        this.bassSynth.triggerRelease(bassNote);
      } catch (e) {}
      return;
    }

    if (instrument === 'violin') {
      this.heldNotes.delete(note);
      this.sustainingNotes.delete(note);
      // Space/caps sustain is deactivated for violin: lifting the key immediately stops/releases the bow
      try {
        this.violinSynth.triggerRelease(note);
      } catch (e) {}
      return;
    }
    
    this.heldNotes.delete(note);
    
    if (this.isSustainActive) {
      return;
    }

    const wasSustained = this.sustainingNotes.has(note);
    this.releaseNote(note, wasSustained);
    this.sustainingNotes.delete(note);
  }

  private releaseNote(note: string, isSustained: boolean = false) {
    if (this.sampler && this.sampler.loaded) {
      if (isSustained) {
        const sustainDuration = this.getReleaseTime(note);
        this.sampler.triggerRelease(note, `+${sustainDuration}`);
      } else {
        this.sampler.triggerRelease(note);
      }
    } else {
      this.synth.triggerRelease(note);
    }
  }

  stopAll() {
    if (!this.initialized) return;
    if (this.sampler) this.sampler.releaseAll();
    this.synth.releaseAll();
    this.bassSynth.releaseAll();
    this.violinSynth.releaseAll();
    this.sustainingNotes.clear();
    this.heldNotes.clear();
  }
}

export const audioEngine = new PianoAudioEngine();

export interface RenderTrack {
  instrument: 'piano' | 'drums' | 'bass' | 'violin';
  code: string;
  enabled: boolean;
  volume?: number;
}

async function loadPianoSamples(): Promise<Record<string, AudioBuffer>> {
  try {
    return Object.fromEntries(await Promise.all(
      Object.entries(PIANO_SAMPLES.urls).map(async ([note, file]) => {
        const buffer = await Tone.ToneAudioBuffer.fromUrl(PIANO_SAMPLES.baseUrl + file);
        return [note, buffer.get()!] as const;
      })
    ));
  } catch {
    throw new Error("Couldn't load the piano sounds. Check your internet connection and try again.");
  }
}

// Helper for fast, offline audio generation
export async function renderOfflineAudio(params: {
  tracks?: RenderTrack[];
  pianoCode?: string;
  drumCode?: string;
  pianoEnabled?: boolean;
  drumEnabled?: boolean;
  tempo: number;
  pianoKeys: any[];
  instrumentVolumes?: { piano?: number; drums?: number; bass?: number; violin?: number };
}): Promise<Blob> {
  const { tracks, pianoCode, drumCode, pianoEnabled, drumEnabled, tempo, pianoKeys, instrumentVolumes } = params;
  
  let activeTracks: RenderTrack[] = [];
  if (tracks && tracks.length > 0) {
    activeTracks = tracks.filter(t => t.enabled && t.code.trim().length > 0);
  } else {
    if (pianoEnabled && pianoCode) {
      activeTracks.push({ instrument: 'piano', code: pianoCode, enabled: true, volume: 80 });
    }
    if (drumEnabled && drumCode) {
      activeTracks.push({ instrument: 'drums', code: drumCode, enabled: true, volume: 80 });
    }
  }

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
          i++;
        }

        let sustainCount = 0;
        while (i < cleanInput.length && cleanInput[i] === "'") {
          sustainCount++;
          i++;
        }

        if (instrument === 'violin') {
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

  const parsedTracks = activeTracks.map(track => ({
    instrument: track.instrument,
    volume: track.volume ?? 80,
    steps: parseCode(track.code, track.instrument)
  }));

  const maxSteps = Math.max(0, ...parsedTracks.map(t => t.steps.length));
  if (maxSteps === 0) {
    throw new Error("No notes to render in active tracks.");
  }

  const safeTempo = Math.max(30, Math.min(500, Number(tempo) || 120));
  const stepTime = (60 / safeTempo) / 2; // seconds per step (8th note)
  const startTime = 0.05;
  const endTime = startTime + maxSteps * stepTime;

  // Piano notes, held and released exactly like live playback (see triggerAttack / triggerRelease):
  // a plain note is released at the next step, a note with ' rings until the same note is released
  // later or the piece ends.
  const pianoEvents: { type: 'attack' | 'release'; note: string; time: number; velocity?: number }[] = [];
  const ringing = new Set<string>();
  const pianoTracks = parsedTracks.filter(t => t.instrument === 'piano');
  const toNotes = (chars: string[]) => Array.from(new Set(chars))
    .map(char => pianoKeys.find(k => k.shortcut === char))
    .filter(Boolean)
    .map(pk => `${pk.note}${pk.octave}`);

  for (let idx = 0; idx <= maxSteps; idx++) {
    const time = startTime + idx * stepTime;
    pianoTracks.forEach(({ steps }) => {
      const prev = steps[idx - 1];
      if (!prev || prev.sustained) return;
      toNotes(prev.notes).forEach(note => {
        const ringOut = ringing.delete(note) ? audioEngine.getReleaseTime(note) : 0;
        pianoEvents.push({ type: 'release', note, time: time + ringOut });
      });
    });
    pianoTracks.forEach(({ steps, volume }) => {
      const step = steps[idx];
      if (!step) return;
      const velocity = Math.max(0, Math.min(1, volume / 100));
      toNotes(step.notes).forEach(note => {
        if (step.sustained) ringing.add(note);
        pianoEvents.push({ type: 'attack', note, time, velocity });
      });
    });
  }

  const pianoSamples = pianoTracks.length > 0 ? await loadPianoSamples() : null;

  // Leave room for the last note to fade out (1s) and its reverb (2.5s)
  const lastRelease = Math.max(endTime, ...pianoEvents.map(e => e.time));
  const totalDuration = lastRelease + PIANO_SAMPLES.release + REVERB_SETTINGS.decay;

  const toneBuffer = await Tone.Offline(async () => {
    const pianoVolLevel = instrumentVolumes?.piano ?? 80;
    const drumVolLevel = instrumentVolumes?.drums ?? 80;
    const bassVolLevel = instrumentVolumes?.bass ?? 80;
    const violinVolLevel = instrumentVolumes?.violin ?? 80;

    const reverb = new Tone.Reverb(REVERB_SETTINGS).toDestination();
    await reverb.ready;

    const pianoVolNode = new Tone.Volume(levelToDb(pianoVolLevel)).connect(reverb);
    const bassVolNode = new Tone.Volume(levelToDb(bassVolLevel)).connect(reverb);
    const violinVolNode = new Tone.Volume(levelToDb(violinVolLevel)).connect(reverb);
    const drumVolNode = new Tone.Volume(levelToDb(drumVolLevel)).connect(reverb);

    if (pianoSamples) {
      const sampler = new Tone.Sampler({ urls: pianoSamples, release: PIANO_SAMPLES.release }).connect(pianoVolNode);
      pianoEvents.forEach(({ type, note, time, velocity }) => {
        if (type === 'attack') sampler.triggerAttack(note, time, velocity);
        else sampler.triggerRelease(note, time);
      });
      sampler.releaseAll(endTime);
    }

    const bassFilter = new Tone.Filter({ frequency: 650, type: "lowpass", rolloff: -12 }).connect(bassVolNode);
    const bassSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.008, decay: 0.35, sustain: 0.25, release: 0.6 }
    }).connect(bassFilter);

    const violinFilter = new Tone.Filter({ frequency: 3400, type: "lowpass", rolloff: -12, Q: 1.6 }).connect(violinVolNode);
    const violinVibrato = new Tone.Vibrato({ frequency: 5.2, depth: 0.12, type: "sine" }).connect(violinFilter);
    const violinSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.08, decay: 0.25, sustain: 0.85, release: 0.45 }
    }).connect(violinVibrato);

    const bassDrum = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 10, oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 0.4 } }).connect(drumVolNode);
    const floorTom = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 6, oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.5 } }).connect(drumVolNode);
    const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 } }).connect(drumVolNode);
    const snareMembrane = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 4, oscillator: { type: "triangle" }, envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.15 } }).connect(drumVolNode);
    const rackTom = new Tone.MembraneSynth({ pitchDecay: 0.04, octaves: 6, oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.35 } }).connect(drumVolNode);
    
    const hihat = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.06, release: 0.06 }, harmonicity: 5.1, modulationIndex: 32, resonance: 6000, octaves: 1.5 } as any).connect(drumVolNode);
    const hihatFilter = new Tone.Filter(7500, "highpass").connect(drumVolNode);
    const hihatNoise = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.05, sustain: 0 } }).connect(hihatFilter);

    const crash = new Tone.MetalSynth({ envelope: { attack: 0.002, decay: 1.4, release: 1.4 }, harmonicity: 4.2, modulationIndex: 38, resonance: 3800, octaves: 1.5 } as any).connect(drumVolNode);
    const crashFilter = new Tone.Filter(3200, "highpass").connect(drumVolNode);
    const crashNoise = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.004, decay: 1.2, sustain: 0 } }).connect(crashFilter);

    const ride = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.8, release: 0.8 }, harmonicity: 3.2, modulationIndex: 20, resonance: 5200, octaves: 1.2 } as any).connect(drumVolNode);
    const rideFilter = new Tone.Filter(6000, "highpass").connect(drumVolNode);
    const rideNoise = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.12, sustain: 0 } }).connect(rideFilter);

    const splash = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.28, release: 0.28 }, harmonicity: 6.0, modulationIndex: 42, resonance: 6500, octaves: 1.8 } as any).connect(drumVolNode);
    const splashFilter = new Tone.Filter(7500, "highpass").connect(drumVolNode);
    const splashNoise = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.22, sustain: 0 } }).connect(splashFilter);

    const china = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 1.1, release: 1.1 }, harmonicity: 2.2, modulationIndex: 52, resonance: 1600, octaves: 2.2 } as any).connect(drumVolNode);
    const chinaFilter = new Tone.Filter(1800, "bandpass").connect(drumVolNode);
    const chinaNoise = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.003, decay: 0.9, sustain: 0 } }).connect(chinaFilter);

    const lastSynthTimes = new Map<any, number>();
    const safeTrigger = (synthObj: any, noteOrDur: string | number, durOrTime: any, timeArg?: number, velocityArg?: number) => {
      let note: string | number | undefined;
      let dur: string;
      let time: number;
      let vel: number | undefined;

      if (typeof timeArg === 'number') {
        note = noteOrDur;
        dur = durOrTime;
        time = timeArg;
        vel = velocityArg;
      } else {
        dur = noteOrDur as string;
        time = durOrTime;
        vel = timeArg;
      }

      const lastT = lastSynthTimes.get(synthObj) ?? -1;
      const safeT = Math.max(time, lastT + 0.005);
      lastSynthTimes.set(synthObj, safeT);

      if (note !== undefined) {
        synthObj.triggerAttackRelease(note, dur, safeT, vel);
      } else {
        synthObj.triggerAttackRelease(dur, safeT, vel);
      }
    };

    parsedTracks.forEach(track => {
      const trackVelocity = Math.max(0, Math.min(1, (track.volume ?? 80) / 100));

      track.steps.forEach((step, idx) => {
        const baseTime = startTime + idx * stepTime;
        const uniqueNotes = Array.from(new Set(step.notes));

        // (piano is already scheduled above)
        if (track.instrument === 'violin') {
          // If this step is a continuation hold, skip triggering a new attack
          if (step.isAttack === false) {
            return;
          }
          uniqueNotes.forEach(char => {
            const pk = pianoKeys.find(k => k.shortcut === char);
            if (pk) {
              // Count consecutive continuation steps for this note
              let heldStepsCount = 1;
              for (let nextIdx = idx + 1; nextIdx < track.steps.length; nextIdx++) {
                const nextStep = track.steps[nextIdx];
                if (nextStep.isAttack === false && nextStep.notes.includes(char)) {
                  heldStepsCount++;
                } else {
                  break;
                }
              }
              const duration = Math.max(0.05, (heldStepsCount * stepTime) * 0.95);
              safeTrigger(violinSynth, `${pk.note}${pk.octave}`, duration, baseTime, trackVelocity);
            }
          });
        } else if (track.instrument === 'bass') {
          uniqueNotes.forEach(char => {
            const pk = pianoKeys.find(k => k.shortcut === char);
            if (pk) {
              const duration = step.sustained ? stepTime * 2.5 : stepTime * 0.8;
              const bassOctave = Math.max(1, pk.octave - 1);
              safeTrigger(bassSynth, `${pk.note}${bassOctave}`, duration, baseTime, trackVelocity);
            }
          });
        } else if (track.instrument === 'drums') {
          uniqueNotes.forEach(char => {
            const drum = DRUM_KEYS.find(d => d.shortcut === char);
            if (drum) {
              switch (drum.type) {
                case 'bassDrum':
                case 'kick':
                  safeTrigger(bassDrum, 'C1', '8n', baseTime, trackVelocity);
                  break;
                case 'floorTom':
                case 'tomLow':
                  safeTrigger(floorTom, 'F1', '8n', baseTime, trackVelocity);
                  break;
                case 'snare':
                case 'snareDrum':
                case 'sideStick':
                  safeTrigger(snare, '16n', baseTime, trackVelocity);
                  safeTrigger(snareMembrane, 'G2', '16n', baseTime, trackVelocity);
                  break;
                case 'rackTom':
                case 'tomMid':
                case 'tomHigh':
                  safeTrigger(rackTom, 'D2', '8n', baseTime, trackVelocity);
                  break;
                case 'hihat':
                case 'hihatClosed':
                case 'hihatOpen':
                  safeTrigger(hihat, 320, '32n', baseTime, trackVelocity * 0.9);
                  safeTrigger(hihatNoise, '32n', baseTime, trackVelocity);
                  break;
                case 'crash':
                case 'crashCymbal':
                  safeTrigger(crash, 200, '2n', baseTime, trackVelocity);
                  safeTrigger(crashNoise, '2n', baseTime, trackVelocity * 0.7);
                  break;
                case 'ride':
                case 'rideCymbal':
                  safeTrigger(ride, 460, '4n', baseTime, trackVelocity);
                  safeTrigger(rideNoise, '16n', baseTime, trackVelocity * 0.5);
                  break;
                case 'splash':
                case 'splashCymbal':
                  safeTrigger(splash, 600, '8n', baseTime, trackVelocity);
                  safeTrigger(splashNoise, '8n', baseTime, trackVelocity * 0.8);
                  break;
                case 'china':
                case 'chinaCymbal':
                  safeTrigger(china, 160, '2n', baseTime, trackVelocity);
                  safeTrigger(chinaNoise, '2n', baseTime, trackVelocity * 0.75);
                  break;
              }
            }
          });
        }
      });
    });
  }, totalDuration);

  const rawBuffer: AudioBuffer = typeof (toneBuffer as any)?.get === 'function' 
    ? (toneBuffer as any).get() 
    : (toneBuffer as unknown as AudioBuffer);

  return bufferToWavBlob(rawBuffer);
}

function bufferToWavBlob(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1;
  const bitDepth = 16;
  
  let result: Float32Array;
  if (numOfChan === 2) {
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    result = new Float32Array(left.length + right.length);
    let index = 0;
    for (let i = 0; i < left.length; i++) {
      result[index++] = left[i];
      result[index++] = right[i];
    }
  } else {
    result = buffer.getChannelData(0);
  }
  
  const bufferArray = new ArrayBuffer(44 + result.length * 2);
  const view = new DataView(bufferArray);
  
  const writeString = (v: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      v.setUint8(offset + i, string.charCodeAt(i));
    }
  };
  
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + result.length * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numOfChan, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numOfChan * (bitDepth / 8), true);
  view.setUint16(32, numOfChan * (bitDepth / 8), true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data');
  view.setUint32(40, result.length * 2, true);
  
  let offset = 44;
  for (let i = 0; i < result.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, result[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  
  return new Blob([bufferArray], { type: 'audio/wav' });
}

