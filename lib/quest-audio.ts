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
  private catBuffer: AudioBuffer | null = null;
  private catSource: AudioBufferSourceNode | null = null;
  private catLoad = new AbortController();
  private lastEffect = 0;
  private readonly beat = 60 / 104;

  constructor(context: AudioContext) {
    this.context = context;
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
    this.master.gain.setTargetAtTime(0.30, this.context.currentTime, 0.13);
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

  effect(kind: 'step'|'typing'|'dialogue'|'arrival'|'test'|'celebrate') {
    if(this.closed||this.context.state!=='running')return;
    const now=this.context.currentTime;
    if(now-this.lastEffect<0.085)return;
    this.lastEffect=now;
    const tones={step:[42],typing:[83,87],dialogue:[74],arrival:[60,64,67],test:[76,81],celebrate:[72,76,79,84]}[kind];
    tones.forEach((midi,i)=>this.note(midi,now+0.01+i*0.065,kind==='step'?0.07:0.14,kind==='step'?'sine':'triangle',this.master,kind==='step'?0.12:0.13));
  }

  // Only enable this for an authorized local recording of the requested original.
  async loadCatClip(path: string | null) {
    if (!path || this.closed) return;
    try {
      const response=await fetch(path,{signal:this.catLoad.signal});
      if(!response.ok)return;
      const buffer=await this.context.decodeAudioData(await response.arrayBuffer());
      if(!this.closed)this.catBuffer=buffer;
    } catch { /* The visual gag still works if audio is unavailable. */ }
  }

  catCue() {
    if (this.closed || this.context.state !== 'running' || this.catSource || !this.catBuffer) return false;
    const buffer = this.catBuffer;
    const source=this.context.createBufferSource(), gain=this.context.createGain();
    source.buffer=buffer;gain.gain.value=0.65;source.connect(gain).connect(this.master);
    this.catSource=source;
    source.onended=()=>{if(this.catSource===source)this.catSource=null;source.disconnect();gain.disconnect();};
    source.start(0,0,Math.min(buffer.duration,1.65));
    return true;
  }

  stop() {
    if (this.closed) return;
    this.closed = true;
    this.catLoad.abort();
    this.catSource?.stop();
    window.clearInterval(this.timer);
    this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.04);
    window.setTimeout(() => { void this.context.close().catch(() => {}); }, 130);
  }
}
