import { scoreStep, type QuestMood, type DrumVoice } from './quest-score';

// Original clock-synchronized music; narration is optional, pre-rendered.
export class QuestAudio {
  private context: AudioContext;
  private master: GainNode;
  private layers: GainNode[];
  private scoreBus: GainNode;
  private mood: QuestMood = 'explore';
  private nextMood: QuestMood = 'explore';
  private finished = false;
  private narrationSource: AudioBufferSourceNode | null = null;
  private narrationPosition: {path:string;started:number;offset:number;duration:number}|null=null;
  private narrationBookmark: {path:string;offset:number}|null=null;
  private narrationRequest: AbortController | null = null;
  private timer: number | undefined;
  private nextTime = 0;
  private step = 0;
  private closed = false;
  private voices = new Set<OscillatorNode>();
  private catBuffer: AudioBuffer | null = null;
  private catSource: AudioBufferSourceNode | null = null;
  private catLoad = new AbortController();
  private lastEffect = new Map<string,number>();
  private readonly beat = 60 / 136;

  constructor(context: AudioContext) {
    this.context = context;
    this.master = this.context.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);
    this.scoreBus = this.context.createGain();
    this.scoreBus.gain.value = 0.8;
    this.scoreBus.connect(this.master);
    this.layers = Array.from({ length: 3 }, () => {
      const gain = this.context.createGain();
      gain.gain.value = 0;
      gain.connect(this.scoreBus);
      return gain;
    });
  }

  async start(level: number, mood:QuestMood='explore') {
    await this.context.resume();
    if (this.closed) return;
    this.nextTime = this.context.currentTime + 0.06;
    this.master.gain.setTargetAtTime(0.30, this.context.currentTime, 0.13);
    if(mood==='finish'){this.finished=true;this.nextMood=mood;}else this.intensity(level,mood);
    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 100);
  }

  intensity(level: number, mood?: QuestMood) {
    if (this.closed) return;
    if(mood)this.nextMood=mood;
    if(mood==='finish') {
      if(!this.finished)this.victory();
      return;
    }
    if(this.finished){this.finished=false;this.nextTime=this.context.currentTime+0.06;this.step=0;this.scoreBus.gain.setTargetAtTime(0.8,this.context.currentTime,0.12);}
    const targets = [0.30, level >= 1 ? 0.19 : 0, level >= 2 ? 0.14 : 0];
    this.layers.forEach((g, i) => g.gain.setTargetAtTime(targets[i], this.context.currentTime, 0.35));
  }

  private drum: DrumVoice = (kind, when, layer, volume) => {
    if(this.closed||this.voices.size>=24)return;
    const oscillator=this.context.createOscillator(), envelope=this.context.createGain();
    const duration=kind==='kick'?0.14:kind==='snare'?0.085:0.035;
    oscillator.type=kind==='kick'?'sine':kind==='snare'?'triangle':'square';
    oscillator.frequency.setValueAtTime(kind==='kick'?155:kind==='snare'?520:3400,when);
    oscillator.frequency.exponentialRampToValueAtTime(kind==='kick'?46:kind==='snare'?105:1700,when+duration);
    envelope.gain.setValueAtTime(volume,when);
    envelope.gain.exponentialRampToValueAtTime(0.0001,when+duration);
    oscillator.connect(envelope).connect(this.layers[layer]);
    this.voices.add(oscillator);
    oscillator.onended=()=>{this.voices.delete(oscillator);oscillator.disconnect();envelope.disconnect();};
    oscillator.start(when);oscillator.stop(when+duration+0.01);
  };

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
    if (this.closed || this.finished || this.context.state !== 'running') return;
    const now = this.context.currentTime;
    if (this.nextTime < now) this.nextTime = now + 0.02;
    while (this.nextTime < now + 0.22) {
      if(this.step%16===0)this.mood=this.nextMood;
      scoreStep(this.step,this.mood,this.nextTime,this.beat,
        (midi,when,duration,type,layer,volume)=>this.note(midi,when,duration,type,this.layers[layer],volume),this.drum);
      this.step++;
      this.nextTime += this.beat / 4;
    }
  }

  private victory() {
    this.finished=true;
    const now=this.context.currentTime+0.23;
    const notes=[72,76,79,84,83,84,88,84];
    this.layers.forEach(layer=>layer.gain.setTargetAtTime(0,this.context.currentTime,0.13));
    notes.forEach((midi,i)=>this.note(midi,now+i*0.135,i===7?0.65:0.19,'triangle',this.master,0.19));
    [48,60,64,67].forEach(midi=>this.note(midi,now+0.945,0.87,'triangle',this.master,0.13));
  }

  cancelNarration(preservePath?:string) {
    this.narrationRequest?.abort();this.narrationRequest=null;
    const position=this.narrationPosition;
    if(position&&position.path===preservePath)this.narrationBookmark={path:position.path,offset:Math.min(position.duration,position.offset+Math.max(0,this.context.currentTime-position.started))};
    this.narrationPosition=null;
    if(this.narrationSource){const source=this.narrationSource;this.narrationSource=null;source.stop();}
    if(!this.closed)this.scoreBus.gain.setTargetAtTime(0.8,this.context.currentTime,0.12);
  }

  forgetNarrationProgress(){this.narrationBookmark=null;}

  async narrate(path:string, onEnd:()=>void, resume=false) {
    if(this.closed||this.context.state!=='running'){onEnd();return;}
    this.cancelNarration();
    const request=new AbortController();this.narrationRequest=request;
    // A stalled asset must never freeze an automatic story beat.
    const deadline=window.setTimeout(()=>{if(this.narrationRequest!==request)return;request.abort();this.narrationRequest=null;onEnd();},8000);
    try {
      const response=await fetch(path,{signal:request.signal});
      if(!response.ok)throw new Error('Narration unavailable');
      const buffer=await this.context.decodeAudioData(await response.arrayBuffer());
      if(this.closed||request.signal.aborted)return;
      const source=this.context.createBufferSource(), gain=this.context.createGain();
      source.buffer=buffer;gain.gain.value=0.82;source.connect(gain).connect(this.master);
      const offset=resume&&this.narrationBookmark?.path===path?this.narrationBookmark.offset:0;
      if(resume)this.narrationBookmark=null;
      if(offset>=buffer.duration-.035){source.disconnect();gain.disconnect();this.narrationRequest=null;onEnd();return;}
      this.narrationPosition={path,started:this.context.currentTime,offset,duration:buffer.duration};
      this.narrationSource=source;
      this.scoreBus.gain.setTargetAtTime(0.24,this.context.currentTime,0.08);
      source.onended=()=>{
        source.disconnect();gain.disconnect();
        if(this.narrationSource!==source)return;
        this.narrationSource=null;this.narrationRequest=null;this.narrationPosition=null;
        if(!this.closed)this.scoreBus.gain.setTargetAtTime(0.8,this.context.currentTime,0.2);
        onEnd();
      };
      source.start(0,offset);
    }catch{if(!request.signal.aborted){this.narrationRequest=null;onEnd();}}
    finally{window.clearTimeout(deadline);}
  }

  cue(success: boolean) {
    if (this.closed || this.context.state !== 'running') return;
    const now = this.context.currentTime + 0.01;
    (success ? [72,76,79] : [67,65]).forEach((midi, i) => this.note(midi, now + i * 0.09, 0.16, 'triangle', this.master, 0.17));
  }

  effect(kind: 'step'|'typing'|'dialogue'|'arrival'|'test'|'celebrate'|'grab'|'drop'|'chat-send'|'chat-receive') {
    if(this.closed||this.context.state!=='running')return;
    const now=this.context.currentTime;
    if(now-(this.lastEffect.get(kind)??-1)<0.085)return;
    this.lastEffect.set(kind,now);
    const tones={step:[42],typing:[83,87],dialogue:[74],arrival:[60,64,67],test:[76,81],celebrate:[72,76,79,84],grab:[84],drop:[67,60],'chat-send':[69,76],'chat-receive':[81,76,84]}[kind];
    tones.forEach((midi,i)=>this.note(midi,now+0.01+i*0.065,kind==='step'||kind==='grab'?0.07:0.14,kind==='step'||kind==='drop'?'sine':'triangle',this.master,kind==='step'||kind==='grab'||kind==='drop'?0.10:0.13));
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
    this.cancelNarration();
    this.closed = true;
    this.catLoad.abort();
    this.catSource?.stop();
    window.clearInterval(this.timer);
    this.master.gain.setTargetAtTime(0, this.context.currentTime, 0.04);
    window.setTimeout(() => { void this.context.close().catch(() => {}); }, 130);
  }
}
