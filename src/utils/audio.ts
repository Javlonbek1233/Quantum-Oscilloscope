export class CosmicSolfeggioSynth {
  private ctx: AudioContext | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private chimeGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private isPlaying: boolean = false;
  private chimeTimerId: any = null;
  private currentTrackName: string = "Ethereal Echoes";

  constructor() {}

  public getAnalyserData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(32);
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);
    return dataArray;
  }

  public toggle(
    frequency: number = 432,
    type: "drone" | "space" | "solfeggio" = "solfeggio"
  ): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start(frequency, type);
      return true;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getTrackName(): string {
    return this.currentTrackName;
  }

  public start(frequency: number = 432, type: "drone" | "space" | "solfeggio" = "solfeggio") {
    try {
      if (this.isPlaying) this.stop();

      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      // Master output node
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0.15, this.ctx.currentTime); // Low soothing volume
      masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Create Drone Gain
      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.droneGain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 3);
      this.droneGain.connect(masterGain);

      // 1. Core Carrier Wave (Solfeggio tone, e.g. 528Hz or 432Hz)
      this.droneOsc1 = this.ctx.createOscillator();
      this.droneOsc1.type = "sine";
      this.droneOsc1.frequency.setValueAtTime(frequency, this.ctx.currentTime);

      // 2. Binaural/Warm Detuned Companion (e.g. detuned by 7.83Hz - Schumann Resonance)
      this.droneOsc2 = this.ctx.createOscillator();
      this.droneOsc2.type = "triangle";
      this.droneOsc2.frequency.setValueAtTime(frequency / 4 - 2, this.ctx.currentTime); // Deep octave sub-harmonic

      this.droneOsc1.connect(this.droneGain);
      this.droneOsc2.connect(this.droneGain);

      this.droneOsc1.start();
      this.droneOsc2.start();

      // Configure Chimes gain
      this.chimeGain = this.ctx.createGain();
      this.chimeGain.gain.setValueAtTime(0.65, this.ctx.currentTime);
      this.chimeGain.connect(masterGain);

      this.currentTrackName =
        type === "solfeggio"
          ? `${frequency}Hz Solfeggio Harmony`
          : type === "space"
          ? "Cosmic Nebula Drone"
          : "Sacred Earth Rhythm";

      // Schedule random periodic Pentatonic chimes
      this.isPlaying = true;
      this.scheduleNextChime();
    } catch (e) {
      console.error("Audio Context failed to boot.", e);
    }
  }

  private scheduleNextChime() {
    if (!this.isPlaying) return;

    this.playChime();

    // Schedule next chime between 2.5 and 5 seconds
    const interval = 2500 + Math.random() * 2500;
    this.chimeTimerId = setTimeout(() => this.scheduleNextChime(), interval);
  }

  private playChime() {
    if (!this.ctx || !this.chimeGain || this.ctx.state === "suspended") return;

    // Golden Pentatonic scale multiplier array for beautiful harmony
    const baseFreq = 261.63 * 1.5; // G4
    const scale = [1, 1.125, 1.25, 1.5, 1.667, 1.875, 2, 2.25, 2.5, 3]; // Beautiful Major/Pentatonic notes
    const randomMultiplier = scale[Math.floor(Math.random() * scale.length)];
    const chimeFreq = baseFreq * randomMultiplier;

    // Bell Oscillator
    const bellOsc = this.ctx.createOscillator();
    bellOsc.type = "sine";
    bellOsc.frequency.setValueAtTime(chimeFreq, this.ctx.currentTime);

    // Sub Ring Modulator to make it sound metallic and celestial
    const subOsc = this.ctx.createOscillator();
    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(chimeFreq * 1.503, this.ctx.currentTime);

    const bellEnvelope = this.ctx.createGain();
    bellEnvelope.gain.setValueAtTime(0, this.ctx.currentTime);
    // Sudden attack, long release
    bellEnvelope.gain.linearRampToValueAtTime(0.18, this.ctx.currentTime + 0.05);
    bellEnvelope.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 3.5);

    bellOsc.connect(bellEnvelope);
    subOsc.connect(bellEnvelope);
    bellEnvelope.connect(this.chimeGain);

    bellOsc.start();
    subOsc.start();

    bellOsc.stop(this.ctx.currentTime + 4);
    subOsc.stop(this.ctx.currentTime + 4);
  }

  public stop() {
    this.isPlaying = false;
    if (this.chimeTimerId) clearTimeout(this.chimeTimerId);

    try {
      if (this.droneOsc1) {
        this.droneOsc1.stop();
        this.droneOsc1.disconnect();
      }
      if (this.droneOsc2) {
        this.droneOsc2.stop();
        this.droneOsc2.disconnect();
      }
      if (this.droneGain) this.droneGain.disconnect();
      if (this.chimeGain) this.chimeGain.disconnect();
      if (this.analyser) this.analyser.disconnect();
      if (this.ctx) this.ctx.close();
    } catch (e) {
      console.error("Clean stop failed.", e);
    }

    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneGain = null;
    this.chimeGain = null;
    this.analyser = null;
    this.ctx = null;
  }
}
