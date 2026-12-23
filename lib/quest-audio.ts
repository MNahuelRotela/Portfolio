// A small original, clock-synchronized score. No audio assets or requests.
export class QuestAudio {
  private context: AudioContext;
  private master: GainNode;
  private layers: GainNode[];
  private timer: number | undefined;
  private nextTime = 0;
  private step = 0;
  private closed = false;
  private voices = new Set<OscillatorNode>();
  private readonly beat = 60 / 104;

  constructor() {
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);
    this.layers = Array.from({ length: 3 }, () => {
      const gain = this.context.createGain();
      gain.gain.value = 0;
      gain.connect(this.master);
      return gain;
    });
  }

  async start(level: number) {
    await this.context.resume();
    if (this.closed) return;
    this.nextTime = this.context.currentTime + 0.06;
    this.master.gain.setTargetAtTime(0.13, this.context.currentTime, 0.13);
    this.intensity(level);
    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 100);
  }

  intensity(level: number) {
    if (this.closed) return;
    const targets = [0.30, level >= 1 ? 0.19 : 0, level >= 2 ? 0.14 : 0];
    this.layers.forEach((g, i) => g.gain.setTargetAtTime(targets[i], this.context.currentTime, 0.35));
  }

  private note(midi: number, when: number, duration: number, type: OscillatorType, target: AudioNode, volume = 0.18) {
    if (this.closed || this.voices.size >= 24) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.linearRampToValueAtTime(volume, when + 0.018);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope).connect(target);
    this.voices.add(oscillator);
    oscillator.onended = () => { this.voices.delete(oscillator); oscillator.disconnect(); envelope.disconnect(); };
    oscillator.start(when);
    oscillator.stop(when + duration + 0.01);
  }

  private schedule() {
    if (this.closed || this.context.state !== 'running') return;
    const now = this.context.currentTime;
    if (this.nextTime < now) this.nextTime = now + 0.02;
    const progression = [[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,53,59]];
    while (this.nextTime < now + 0.22) {
      const n = this.step % 8;
      const chord = progression[Math.floor(this.step / 8) % 4];
      if (n === 0 || n === 4) this.note(chord[0], this.nextTime, this.beat * 1.7, 'sine', this.layers[0], 0.36);
      if (n % 2 === 0) this.note(chord[1 + (n / 2) % 3] + 12, this.nextTime, this.beat * 0.7, 'triangle', this.layers[0]);
      this.note(chord[1 + n % 3] + 12, this.nextTime, this.beat * 0.32, 'triangle', this.layers[1], 0.15);
      if (n === 0 || n === 4) this.note(35, this.nextTime, 0.12, 'sine', this.layers[2], 0.5);
      else if (n % 2 === 0) this.note(84, this.nextTime, 0.045, 'triangle', this.layers[2], 0.16);
      this.step++;
      this.nextTime += this.beat / 2;
    }
  }

  cue(success: boolean) {
    if (this.closed || this.context.state !== 'running') return;
    const now = this.context.currentTime + 0.01;
    (success ? [72,76,79] : [67,65]).forEach((midi, i) => this.note(midi, now + i * 0.09, 0.16, 'triangle', this.master, 0.17));
  }

  catCue() {
    if (this.closed || this.context.state !== 'running') return;
    const now = this.context.currentTime + 0.02;
    // Two moving formants make an original oo-ee-ah-eh-ah synth phrase.
    const oscillator=this.context.createOscillator(), envelope=this.context.createGain();
    const filters=[this.context.createBiquadFilter(),this.context.createBiquadFilter()];
    oscillator.type='sawtooth';
    const vowels=[[350,850,180],[300,2300,260],[800,1250,220],[470,1900,245],[800,1250,190]];
    filters.forEach(f=>{f.type='bandpass';f.Q.value=5;oscillator.connect(f).connect(envelope);});
    envelope.connect(this.master);envelope.gain.setValueAtTime(0.0001,now);
    vowels.forEach(([f1,f2,pitch],i)=>{const at=now+i*0.115;filters[0].frequency.setTargetAtTime(f1,at,0.016);filters[1].frequency.setTargetAtTime(f2,at,0.016);oscillator.frequency.setTargetAtTime(pitch,at,0.024);envelope.gain.setTargetAtTime(0.28,at,0.012);envelope.gain.setTargetAtTime(0.025,at+0.082,0.012);});
    envelope.gain.setTargetAtTime(0.0001,now+0.575,0.024);
    this.voices.add(oscillator);oscillator.onended=()=>{this.voices.delete(oscillator);oscillator.disconnect();filters.forEach(f=>f.disconnect());envelope.disconnect();};
    oscillator.start(now);oscillator.stop(now+0.68);
  }

  stop() {
    if (this.closed) return;
    this.closed = true;
    window.clearInterval(this.timer);
    this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.04);
    window.setTimeout(() => { void this.context.close().catch(() => {}); }, 130);
  }
}
