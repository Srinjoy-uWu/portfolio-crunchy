export type MusicTrackId = 'off' | 'chai' | 'river' | 'night';

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: { stop?: () => void; disconnect: () => void }[] = [];
  private chimeTimer: number | null = null;
  private volume = 0.35;
  private track: MusicTrackId = 'off';

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private clearActive() {
    if (this.chimeTimer) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    for (const node of this.activeNodes) {
      try {
        node.stop?.();
        node.disconnect();
      } catch {
        // node already stopped
      }
    }
    this.activeNodes = [];
  }

  private createSoftNoise(ctx: AudioContext): AudioBufferSourceNode {
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Soft brownian noise for warm natural breeze/rain hush
      data[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    return source;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain && this.track !== 'off') {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.55, this.ctx.currentTime, 0.12);
    }
  }

  public getVolume() {
    return this.volume;
  }

  public setTrack(next: MusicTrackId) {
    if (next === this.track) return;
    this.track = next;

    if (next === 'off') {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.18);
      }
      window.setTimeout(() => {
        if (this.track === 'off') this.clearActive();
      }, 360);
      return;
    }

    const ctx = this.ensureContext();
    const out = this.masterGain!;
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    this.clearActive();

    if (next === 'chai') {
      // Warm tanpura-inspired drone (C3 + G3 + C4)
      const freqs = [130.81, 196.0, 261.63];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.value = f;
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        gain.gain.value = idx === 0 ? 0.14 : idx === 1 ? 0.08 : 0.05;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start();
        this.activeNodes.push(osc, filter, gain);
      });

      // Soft Yaman/Bhupali-inspired pentatonic plucked melody (Sa Re Ga Pa Dha Sa')
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
      let lastIdx = 0;
      const playPluck = () => {
        if (this.track !== 'chai') return;
        // Prefer gentle stepwise motion so it feels musical rather than random
        const step = Math.random() < 0.5 ? -1 : 1;
        lastIdx = Math.max(0, Math.min(scale.length - 1, lastIdx + step));
        const note = scale[lastIdx];

        const o = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();

        o.type = 'triangle';
        o.frequency.value = note;
        overtone.type = 'sine';
        overtone.frequency.value = note * 2;

        filter.type = 'lowpass';
        filter.frequency.value = 1100;

        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.085, ctx.currentTime + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.1);

        const overGain = ctx.createGain();
        overGain.gain.value = 0.22;

        o.connect(filter);
        overtone.connect(overGain);
        overGain.connect(filter);
        filter.connect(g);
        g.connect(out);

        o.start();
        overtone.start();
        o.stop(ctx.currentTime + 3.2);
        overtone.stop(ctx.currentTime + 3.2);
      };
      // Play an opening gentle note immediately as the drone warms up
      window.setTimeout(playPluck, 420);
      this.chimeTimer = window.setInterval(playPluck, 2400);
    } else if (next === 'river') {
      // Gentle riverfront breeze waves
      const noise = this.createSoftNoise(ctx);
      const filter = ctx.createBiquadFilter();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      filter.type = 'bandpass';
      filter.frequency.value = 280;
      filter.Q.value = 0.65;
      lfo.frequency.value = 0.11;
      lfoGain.gain.value = 110;
      gain.gain.value = 0.24;

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);

      noise.start();
      lfo.start();
      this.activeNodes.push(noise, filter, lfo, lfoGain, gain);

      // Soft dusk fifth drone (A2 + E3)
      [110.0, 164.81].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.value = 0.06;
        osc.connect(g);
        g.connect(out);
        osc.start();
        this.activeNodes.push(osc, g);
      });
    } else if (next === 'night') {
      // Calm gentle evening rain hush
      const noise = this.createSoftNoise(ctx);
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      gain.gain.value = 0.22;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start();
      this.activeNodes.push(noise, filter, gain);

      // Sparse mellow night bell tones
      const scale = [220.0, 261.63, 329.63, 392.0];
      this.chimeTimer = window.setInterval(() => {
        if (this.track !== 'night') return;
        const f = scale[Math.floor(Math.random() * scale.length)];
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.4);
        o.connect(g);
        g.connect(out);
        o.start();
        o.stop(ctx.currentTime + 3.5);
      }, 4200);
    }

    out.gain.setTargetAtTime(this.volume * 0.55, ctx.currentTime, 0.4);
  }
}

export const ambientAudio = new AmbientAudioEngine();
