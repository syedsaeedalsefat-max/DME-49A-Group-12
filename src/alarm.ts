/**
 * Web Audio API alternating marine alarm bell (880Hz / 660Hz)
 * and SpeechSynthesis voice alert controller.
 */
class MarineAlarmEngine {
  private audioCtx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private toneInterval: number | null = null;
  private isHighTone = true;
  private bellActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {
        // Browser autoplay policy may block until first user gesture
      });
    }
    return this.audioCtx;
  }

  public unlockAudio(): void {
    this.ensureContext();
  }

  public startBell(): void {
    if (this.bellActive) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.bellActive = true;
    this.isHighTone = true;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, ctx.currentTime);

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    this.oscillator = osc;
    this.gainNode = gain;

    this.toneInterval = window.setInterval(() => {
      if (!this.audioCtx || !this.oscillator) return;
      this.isHighTone = !this.isHighTone;
      const freq = this.isHighTone ? 880 : 660;
      this.oscillator.frequency.setTargetAtTime(freq, this.audioCtx.currentTime, 0.02);
    }, 380);
  }

  public stopBell(): void {
    if (!this.bellActive) return;
    this.bellActive = false;

    if (this.toneInterval !== null) {
      window.clearInterval(this.toneInterval);
      this.toneInterval = null;
    }

    if (this.gainNode && this.audioCtx) {
      try {
        const now = this.audioCtx.currentTime;
        this.gainNode.gain.cancelScheduledValues(now);
        this.gainNode.gain.setTargetAtTime(0.0001, now, 0.02);
      } catch {
        // Ignore cleanup errors
      }
    }

    if (this.oscillator) {
      const osc = this.oscillator;
      this.oscillator = null;
      window.setTimeout(() => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore if already stopped
        }
      }, 60);
    }

    if (this.gainNode) {
      const g = this.gainNode;
      this.gainNode = null;
      window.setTimeout(() => {
        try {
          g.disconnect();
        } catch {
          // Ignore
        }
      }, 60);
    }
  }

  public speak(text: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 0.9;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors in restricted environments
    }
  }

  public stopSpeech(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  public stopAll(): void {
    this.stopBell();
    this.stopSpeech();
  }
}

export const alarmEngine = new MarineAlarmEngine();
