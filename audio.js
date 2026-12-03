// ============================================================================
// CONTROLADOR DE AUDIO (Soporta archivo MP3 real o música lo-fi sintetizada)
// ============================================================================

class WrappedAudioController {
  constructor(config) {
    this.config = config;
    this.isPlaying = false;
    this.isMuted = false;
    this.audioEl = null;
    this.ctx = null;
    this.masterGain = null;
    this.loopTimer = null;
    this.step = 0;

    if (this.config.useCustomFile && this.config.src) {
      this.audioEl = new Audio(this.config.src);
      this.audioEl.loop = true;
      this.audioEl.volume = 0.45;
      this.audioEl.addEventListener("error", () => {
        // Fallback automático al sintetizador si el archivo no existe todavía
        this.audioEl = null;
      });
    }
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    if (this.audioEl) {
      this.audioEl.muted = this.isMuted;
      this.audioEl.play().catch(() => {
        this._startSynth();
      });
    } else {
      this._startSynth();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.audioEl) {
      this.audioEl.muted = this.isMuted;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : 0.14,
        this.ctx.currentTime,
        0.08
      );
    }
    return this.isMuted;
  }

  _startSynth() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : 0.14;
    this.masterGain.connect(this.ctx.destination);

    // Progresión cálida lo-fi (Fmaj7 - Em7 - Dm7 - Cmaj7)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94]
    ];
    const melody = [523.25, 659.25, 587.33, 440.0, 493.88, 523.25, 392.0, 440.0];

    const playStep = () => {
      if (!this.ctx || !this.isPlaying) return;
      const now = this.ctx.currentTime;
      const chord = chords[this.step % chords.length];

      chord.forEach((freq) => {
        this._playPadNote(freq, now, 1.9, 0.22);
      });

      const melFreq = melody[this.step % melody.length];
      this._playBellNote(melFreq, now + 0.15, 0.9, 0.16);
      this._playBellNote(melFreq * 1.25, now + 1.0, 0.7, 0.1);

      this.step += 1;
    };

    playStep();
    this.loopTimer = setInterval(playStep, 2000);
  }

  _playPadNote(freq, startTime, duration, gainLevel) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  _playBellNote(freq, startTime, duration, gainLevel) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }
}

window.WrappedAudioController = WrappedAudioController;
