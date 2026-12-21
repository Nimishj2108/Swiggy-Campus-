import { audioEngine, SoundEffect } from '../lib/audio';
import { StoryScene } from './storyConfig';

export interface StoryAudioState {
  muted: boolean;
  voiceEnabled: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
}

/**
 * Dedicated Story Mode audiovisual engine.
 * - Synthesizes a subtle, warm harmonic background score that transitions chords per chapter.
 * - Plays optional studio voiceover URLs first, gracefully falling back to browser SpeechSynthesis.
 * - Reuses existing Campus+ SFX cues via audioEngine.
 * - Only activates after an explicit user gesture.
 */
class StoryAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padGains: GainNode[] = [];
  private activeAudioEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private speaking = false;
  private speakingListeners = new Set<(s: boolean) => void>();
  private state: StoryAudioState = {
    muted: false,
    voiceEnabled: true,
    musicEnabled: true,
    sfxEnabled: true,
  };

  public onSpeakingChange(fn: (speaking: boolean) => void) {
    this.speakingListeners.add(fn);
    return () => {
      this.speakingListeners.delete(fn);
    };
  }

  private emitSpeaking(val: boolean) {
    this.speaking = val;
    this.speakingListeners.forEach((fn) => fn(val));
  }

  public isSpeaking() {
    return this.speaking;
  }

  public unlock() {
    this.unlocked = true;
    audioEngine.unlock();
    if (!this.ctx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.state.muted || !this.state.musicEnabled ? 0.0001 : 0.045;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public updateState(next: StoryAudioState) {
    this.state = { ...next };
    if (this.masterGain && this.ctx) {
      const target = next.muted || !next.musicEnabled ? 0.0001 : 0.045;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
    if (next.muted || !next.voiceEnabled) {
      this.stopNarration();
    }
  }

  public startOrTransitionMusic(chordHz: number[]) {
    if (!this.unlocked || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;

    if (this.padOscs.length === 0) {
      chordHz.forEach((freq, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, now);
        filter.Q.setValueAtTime(0.6, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.42 : 0.18, now + 1.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);

        this.padOscs.push(osc);
        this.padGains.push(gain);
      });
    } else {
      chordHz.forEach((freq, i) => {
        const osc = this.padOscs[i];
        if (osc && this.ctx) {
          osc.frequency.setTargetAtTime(freq, now, 0.65);
        }
      });
    }

    const target = this.state.muted || !this.state.musicEnabled ? 0.0001 : 0.045;
    this.masterGain.gain.setTargetAtTime(target, now, 0.35);
  }

  public pauseMusic() {
    if (!this.masterGain || !this.ctx) return;
    this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
  }

  public playSfx(sfx?: SoundEffect) {
    if (!sfx || !this.unlocked || this.state.muted || !this.state.sfxEnabled) return;
    audioEngine.play(sfx);
  }

  public playNarration(scene: StoryScene) {
    this.stopNarration();
    if (!this.unlocked || this.state.muted || !this.state.voiceEnabled) return;

    // 1. Modular hook for studio-recorded voiceovers
    if (scene.audioUrl && typeof Audio !== 'undefined') {
      try {
        const el = new Audio(scene.audioUrl);
        el.volume = 0.92;
        el.onplay = () => this.emitSpeaking(true);
        el.onended = () => this.emitSpeaking(false);
        el.onerror = () => {
          this.emitSpeaking(false);
          this.speakFallback(scene.narration);
        };
        this.activeAudioEl = el;
        el.play().catch(() => this.speakFallback(scene.narration));
        return;
      } catch {
        // Fallback below
      }
    }

    // 2. Browser SpeechSynthesis fallback
    this.speakFallback(scene.narration);
  }

  private speakFallback(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.98;
      utter.pitch = 1.02;
      utter.volume = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
        voices.find((v) => v.lang.toLowerCase().includes('en-gb')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (preferred) utter.voice = preferred;
      utter.lang = preferred?.lang || 'en-IN';
      utter.onstart = () => this.emitSpeaking(true);
      utter.onend = () => this.emitSpeaking(false);
      utter.onerror = () => this.emitSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      this.emitSpeaking(false);
    }
  }

  public stopNarration() {
    if (this.activeAudioEl) {
      try {
        this.activeAudioEl.pause();
        this.activeAudioEl.src = '';
      } catch {
        // Ignore
      }
      this.activeAudioEl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.emitSpeaking(false);
  }

  public dispose() {
    this.stopNarration();
    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore
      }
    });
    this.padOscs = [];
    this.padGains = [];
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const storyAudio = new StoryAudioController();
