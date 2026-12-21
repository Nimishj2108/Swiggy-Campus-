import { AudioSettings, BuddyMood, VoiceLanguage } from '../types';

export type SoundEffect =
  | 'tap'
  | 'ticket_tear'
  | 'tiffin_open'
  | 'steam'
  | 'rice_pour'
  | 'ingredient_drop'
  | 'food_pop'
  | 'calendar'
  | 'coupon'
  | 'verify_success'
  | 'order_confirm'
  | 'scooter'
  | 'drop_step'
  | 'coin'
  | 'celebrate'
  | 'tiffin_close'
  | 'notify'
  | 'notify_brunch'
  | 'notify_alert'
  | 'notify_drop'
  | 'dna_swipe_right'
  | 'dna_swipe_left'
  | 'dna_swipe_up'
  | 'dna_complete'
  | 'sonic_logo'
  | 'error';

export const VOICE_LINES = {
  morning: {
    en: (name: string) => `Good morning, ${name}! Let's see what's cooking today.`,
    hinglish: (name: string) => `Good morning, ${name}! Dekhte hain aaj kya ban raha hai.`,
  },
  breakfast_missed: {
    en: "Morning got away from you? Brunch is still on.",
    hinglish: "Breakfast miss ho gaya? Brunch toh abhi baaki hai.",
  },
  brunch_offer: {
    en: "Seventy-five rupees off. Now that's worth waking up for.",
    hinglish: "Pachattar rupaye off! Ab toh uthna banta hai.",
  },
  low_match: {
    en: "Looks like lunch could use a little upgrade.",
    hinglish: "Aaj mess mein phir lauki? Escape karna hai?",
  },
  repeated_dish: {
    en: "We've seen quite a lot of this one lately, haven't we?",
    hinglish: "Yeh dish iss hafte phir aa gayi!",
  },
  escape_activated: {
    en: "One escape unlocked. Let's make it delicious!",
    hinglish: "Ek escape unlock ho gaya. Ab accha khana pakka!",
  },
  meals_open: {
    en: "Top student favourites within 5 km — lower fees, faster delivery.",
    hinglish: "5 km ke andar best popular restaurants — kam delivery charge!",
  },
  paneer_selected: {
    en: "A little more paneer? Excellent choice.",
    hinglish: "Paneer extra? Solid choice.",
  },
  budget_exceeded: {
    en: "That's slightly over your budget. Want a cheaper combination?",
    hinglish: "Budget thoda cross ho raha hai. Ek cheaper option dikhaun?",
  },
  high_match: {
    en: "Your favourite's on the menu! Let's save that escape.",
    hinglish: "Aaj mess mein favourite hai. Escape bacha lete hain.",
  },
  drop_intro: {
    en: "Your campus is ordering together.",
    hinglish: "Poora campus saath mein order kar raha hai.",
  },
  drop_near: {
    en: (remaining: number) =>
      remaining === 1
        ? "Just one more student to unlock free delivery!"
        : `Just ${remaining} more students to unlock free delivery.`,
    hinglish: (remaining: number) =>
      remaining === 1
        ? "Bas ek aur order, phir delivery free!"
        : `Bas ${remaining} aur orders, phir delivery free!`,
  },
  drop_reached: {
    en: "Everyone's in! Delivery is on us.",
    hinglish: "Sab aa gaye! Delivery bilkul free.",
  },
  order_confirmed: {
    en: "Your meal is on its way.",
    hinglish: "Aapka order raste mein hai!",
  },
  order_ready: {
    en: "Your lunch has arrived. See you at the gate!",
    hinglish: "Campus ka lunch ready hai. Gate pe milte hain!",
  },
  savings: {
    en: "Look at you, eating well and spending less.",
    hinglish: "Accha bhi kha rahe ho aur bacha bhi rahe ho!",
  },
} as const;

type SubtitleListener = (event: { text: string; mood?: BuddyMood } | null) => void;
type SpeakingListener = (speaking: boolean) => void;

class CampusAudioEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    preference: 'voice_and_sound',
    language: 'en',
    voiceEnabled: true,
    sfxEnabled: true,
    ambientEnabled: false,
    muted: false,
    volume: 0.75,
  };
  private subtitleListeners = new Set<SubtitleListener>();
  private speakingListeners = new Set<SpeakingListener>();
  private subtitleTimer: number | null = null;
  private ambientOsc: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  private userUnlocked = false;

  public unlock() {
    this.userUnlocked = true;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public updateSettings(next: AudioSettings) {
    this.settings = { ...next };
    if (next.muted || !next.voiceEnabled) {
      this.stopSpeech();
    }
    if (next.ambientEnabled && !next.muted && this.userUnlocked) {
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  public onSubtitle(fn: SubtitleListener) {
    this.subtitleListeners.add(fn);
    return () => {
      this.subtitleListeners.delete(fn);
    };
  }

  public onSpeaking(fn: SpeakingListener) {
    this.speakingListeners.add(fn);
    return () => {
      this.speakingListeners.delete(fn);
    };
  }

  private emitSubtitle(text: string | null, mood?: BuddyMood, durationMs = 4200) {
    if (this.subtitleTimer) {
      window.clearTimeout(this.subtitleTimer);
      this.subtitleTimer = null;
    }
    this.subtitleListeners.forEach((fn) => fn(text ? { text, mood } : null));
    if (text) {
      this.subtitleTimer = window.setTimeout(() => {
        this.subtitleListeners.forEach((fn) => fn(null));
      }, durationMs);
    }
  }

  private emitSpeaking(speaking: boolean) {
    this.speakingListeners.forEach((fn) => fn(speaking));
  }

  private startAmbient() {
    if (this.ambientOsc || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      osc.type = 'sine';
      osc.frequency.value = 174.61; // soft warm F3 drone
      filter.type = 'lowpass';
      filter.frequency.value = 380;
      gain.gain.value = 0.014 * this.settings.volume;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.ambientOsc = osc;
      this.ambientGain = gain;
    } catch {
      // Ignore audio errors
    }
  }

  private stopAmbient() {
    try {
      if (this.ambientOsc) {
        this.ambientOsc.stop();
        this.ambientOsc.disconnect();
        this.ambientOsc = null;
      }
      if (this.ambientGain) {
        this.ambientGain.disconnect();
        this.ambientGain = null;
      }
    } catch {
      // Ignore
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.settings.muted || !this.settings.sfxEnabled || this.settings.preference === 'silent') {
      return null;
    }
    if (!this.userUnlocked) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.12, delay = 0, slideTo?: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const hGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    }

    // Subtle warm octave overtone for studio-like polish
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);
    if (slideTo) {
      harmonic.frequency.exponentialRampToValueAtTime(Math.max(80, slideTo * 2), now + dur);
    }
    hGain.gain.setValueAtTime(0.16, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, freq * 4.2), now);
    filter.Q.setValueAtTime(0.8, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol * this.settings.volume), now + 0.014);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0008, vol * 0.45 * this.settings.volume), now + dur * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + dur + 0.03);
    harmonic.stop(now + dur + 0.03);
  }

  private noiseBurst(dur: number, filterFreq: number, q: number, vol: number, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol * this.settings.volume), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  }

  public play(sfx: SoundEffect, stepIndex = 0) {
    if (typeof window !== 'undefined' && 'vibrate' in navigator && !this.settings.muted) {
      if (sfx === 'ticket_tear' || sfx === 'verify_success' || sfx === 'celebrate') {
        try {
          navigator.vibrate([12, 20, 12]);
        } catch {
          // Ignore
        }
      } else if (sfx === 'tap' || sfx === 'food_pop' || sfx === 'ingredient_drop') {
        try {
          navigator.vibrate(6);
        } catch {
          // Ignore
        }
      }
    }

    switch (sfx) {
      case 'tap':
        this.tone(520, 0.055, 'triangle', 0.07, 0, 340);
        break;
      case 'food_pop':
        this.tone(360, 0.09, 'sine', 0.11, 0, 680);
        break;
      case 'ingredient_drop':
        this.tone(240, 0.11, 'sine', 0.13, 0, 420);
        this.tone(510, 0.07, 'triangle', 0.05, 0.03, 460);
        break;
      case 'rice_pour':
        this.noiseBurst(0.28, 3200, 1.4, 0.055, 0);
        this.noiseBurst(0.22, 2400, 1.8, 0.04, 0.08);
        break;
      case 'tiffin_open':
        this.tone(1180, 0.12, 'triangle', 0.09, 0, 820);
        this.tone(1620, 0.16, 'sine', 0.06, 0.02, 1340);
        this.noiseBurst(0.42, 2200, 0.8, 0.04, 0.08);
        break;
      case 'tiffin_close':
        this.tone(680, 0.09, 'triangle', 0.1, 0, 260);
        this.tone(420, 0.07, 'sine', 0.08, 0.04, 190);
        break;
      case 'steam':
        this.noiseBurst(0.65, 2600, 0.7, 0.035, 0);
        break;
      case 'ticket_tear':
        this.noiseBurst(0.22, 1800, 2.2, 0.09, 0);
        this.noiseBurst(0.16, 2900, 1.6, 0.07, 0.1);
        this.tone(440, 0.12, 'triangle', 0.08, 0.16, 660);
        break;
      case 'calendar':
        this.tone(600, 0.06, 'sine', 0.07, 0, 720);
        break;
      case 'coupon':
        this.tone(523.25, 0.12, 'triangle', 0.09, 0);
        this.tone(659.25, 0.15, 'triangle', 0.09, 0.07);
        this.tone(783.99, 0.22, 'sine', 0.1, 0.14);
        break;
      case 'verify_success':
        this.play('sonic_logo');
        break;
      case 'sonic_logo':
        // Warm ascending Campus+ chime chord: F4 -> A4 -> C5 -> F5
        this.tone(349.23, 0.22, 'triangle', 0.1, 0);
        this.tone(440.0, 0.22, 'triangle', 0.11, 0.09);
        this.tone(523.25, 0.34, 'sine', 0.12, 0.18);
        this.tone(698.46, 0.44, 'sine', 0.08, 0.25);
        break;
      case 'order_confirm':
        this.tone(440, 0.14, 'triangle', 0.1, 0);
        this.tone(554.37, 0.14, 'triangle', 0.1, 0.08);
        this.tone(659.25, 0.32, 'sine', 0.12, 0.16);
        break;
      case 'drop_step': {
        const scale = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25];
        const freq = scale[Math.min(stepIndex, scale.length - 1)];
        this.tone(freq, 0.2, 'triangle', 0.11, 0);
        break;
      }
      case 'coin':
        this.tone(987.77, 0.12, 'sine', 0.09, 0);
        this.tone(1318.51, 0.26, 'sine', 0.1, 0.06);
        break;
      case 'celebrate':
        this.tone(523.25, 0.16, 'triangle', 0.11, 0);
        this.tone(659.25, 0.16, 'triangle', 0.11, 0.08);
        this.tone(783.99, 0.2, 'triangle', 0.11, 0.16);
        this.tone(1046.5, 0.48, 'sine', 0.13, 0.24);
        break;
      case 'scooter':
        this.tone(110, 0.24, 'sawtooth', 0.025, 0, 185);
        break;
      case 'notify':
      case 'notify_brunch':
        // Sound 1 (Brunch Break / Offer): Warm sunrise ascending marimba chime
        this.tone(523.25, 0.15, 'sine', 0.09, 0);
        this.tone(659.25, 0.16, 'triangle', 0.08, 0.085);
        this.tone(783.99, 0.22, 'sine', 0.09, 0.17);
        this.tone(987.77, 0.34, 'sine', 0.06, 0.25);
        break;
      case 'notify_alert':
        // Sound 2 (Mess Menu Alert / Lauki Warning): Crisp double-tap amber bell
        this.tone(880, 0.11, 'triangle', 0.09, 0, 740);
        this.tone(698.46, 0.13, 'triangle', 0.085, 0.12, 659.25);
        this.tone(880, 0.24, 'sine', 0.08, 0.26);
        break;
      case 'notify_drop':
        // Sound 3 (Campus Drop / Group Order Unlock): Energetic bubbly triad pop
        this.tone(392.0, 0.1, 'sine', 0.09, 0, 493.88);
        this.tone(587.33, 0.12, 'triangle', 0.09, 0.09, 659.25);
        this.tone(783.99, 0.3, 'sine', 0.11, 0.18);
        break;
      case 'dna_swipe_right':
        // Joyful rising kalimba-like major arpeggio (Love it!) + soft air swoosh
        this.noiseBurst(0.11, 2400, 1.4, 0.032, 0);
        this.tone(392.0, 0.16, 'sine', 0.1, 0);          // G4
        this.tone(493.88, 0.18, 'triangle', 0.095, 0.055); // B4
        this.tone(587.33, 0.22, 'sine', 0.1, 0.11);       // D5
        this.tone(783.99, 0.34, 'sine', 0.11, 0.165);     // G5 sparkle
        this.tone(987.77, 0.28, 'sine', 0.045, 0.22);     // B5 shimmer
        break;
      case 'dna_swipe_left':
        // Gentle, warm descending woodblock/pluck (Skip) + soft brush whoosh
        this.noiseBurst(0.12, 1100, 1.6, 0.04, 0);
        this.tone(349.23, 0.12, 'triangle', 0.085, 0, 293.66); // F4 -> D4
        this.tone(261.63, 0.18, 'sine', 0.08, 0.075, 220.0);   // C4 -> A3
        break;
      case 'dna_swipe_up':
        // Playful dreamy chime for "Occasionally"
        this.tone(587.33, 0.14, 'sine', 0.085, 0);         // D5
        this.tone(440.0, 0.14, 'triangle', 0.07, 0.065);   // A4
        this.tone(739.99, 0.26, 'sine', 0.08, 0.13);       // F#5
        break;
      case 'dna_complete':
        // Uplifting Food DNA ready chord fanfare
        this.tone(523.25, 0.18, 'triangle', 0.095, 0);     // C5
        this.tone(659.25, 0.2, 'triangle', 0.095, 0.075);  // E5
        this.tone(783.99, 0.24, 'sine', 0.1, 0.15);        // G5
        this.tone(987.77, 0.28, 'sine', 0.085, 0.225);     // B5
        this.tone(1046.5, 0.48, 'sine', 0.12, 0.3);        // C6
        break;
      case 'error':
        this.tone(260, 0.16, 'triangle', 0.09, 0, 190);
        break;
    }
  }

  public stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.emitSpeaking(false);
  }

  public speak(text: string, mood?: BuddyMood, forceSubtitle = true) {
    if (!text) return;
    if (forceSubtitle) {
      this.emitSubtitle(text, mood, Math.max(3600, Math.min(7200, text.length * 68)));
    }
    if (
      !this.userUnlocked ||
      this.settings.muted ||
      !this.settings.voiceEnabled ||
      this.settings.preference !== 'voice_and_sound'
    ) {
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      this.stopSpeech();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = this.settings.language === 'hinglish' ? 1.0 : 1.02;
      utter.pitch = 1.08;
      utter.volume = Math.max(0.1, Math.min(1, this.settings.volume));

      const voices = window.speechSynthesis.getVoices();
      const indianVoice =
        voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
        voices.find((v) => v.lang.toLowerCase().includes('hi-in')) ||
        voices.find((v) => v.name.toLowerCase().includes('rishi') || v.name.toLowerCase().includes('veena')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (indianVoice) utter.voice = indianVoice;
      utter.lang = indianVoice?.lang || 'en-IN';

      utter.onstart = () => this.emitSpeaking(true);
      utter.onend = () => this.emitSpeaking(false);
      utter.onerror = () => this.emitSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      this.emitSpeaking(false);
    }
  }

  public pickLine(key: keyof typeof VOICE_LINES, lang?: VoiceLanguage): string {
    const chosen = lang || this.settings.language;
    const entry = VOICE_LINES[key];
    const val = entry[chosen];
    return typeof val === 'string' ? val : '';
  }
}

export const audioEngine = new CampusAudioEngine();
