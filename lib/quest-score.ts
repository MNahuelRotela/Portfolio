// Original eight-bar arcade score. All motifs share the same 136 BPM clock.
export type QuestMood = 'explore' | 'incident' | 'investigate' | 'team' | 'correct' | 'finish';
type Phrase = { chords: number[][]; melody: number[]; bass: number[] };
const baseChords = [[45,57,60,64],[41,53,57,60],[48,60,64,67],[43,55,59,62]];
const phrases: Record<QuestMood, Phrase> = {
  explore: { chords:baseChords, melody:[2,-1,1,2,-1,3,2,-1,1,-1,0,1,2,-1,3,-1], bass:[0,-1,12,-1,7,0,-1,12,0,-1,7,-1,12,-1,7,-1] },
  incident: { chords:[[45,57,60,64],[46,58,61,65],[41,53,57,60],[40,52,56,62]], melody:[2,3,-1,2,1,-1,2,3,2,-1,1,0,-1,2,1,-1], bass:[0,0,-1,12,0,-1,7,0,0,-1,12,0,7,-1,0,12] },
  investigate: { chords:[[45,57,60,64],[48,60,64,67],[43,55,59,62],[41,53,57,60]], melody:[1,-1,2,3,2,-1,1,-1,0,1,-1,2,3,2,-1,1], bass:[0,-1,7,12,-1,0,7,-1,0,12,-1,7,0,-1,12,-1] },
  team: { chords:[[41,53,57,60],[48,60,64,67],[43,55,59,62],[45,57,60,64]], melody:[1,2,3,-1,3,-1,2,1,-1,0,1,-1,2,3,2,-1], bass:[0,-1,12,7,0,-1,12,-1,0,7,-1,12,0,7,-1,12] },
  correct: { chords:[[41,53,57,60],[43,55,59,62],[48,60,64,67],[45,57,60,64]], melody:[0,1,2,-1,3,-1,2,-1,1,2,3,-1,2,-1,1,-1], bass:[0,-1,7,-1,12,7,-1,0,0,-1,12,-1,7,0,-1,12] },
  finish: { chords:[[48,60,64,67],[43,55,59,62],[41,53,57,60],[48,60,64,67]], melody:[1,2,3,-1,2,-1,1,2,3,-1,2,1,0,-1,2,-1], bass:[0,-1,12,-1,7,0,-1,7,0,-1,12,-1,7,-1,12,-1] },
};

export type ScoreVoice = (midi:number, when:number, duration:number, type:OscillatorType, layer:number, volume:number)=>void;
export type DrumVoice = (kind:'kick'|'snare'|'hat', when:number, layer:number, volume:number)=>void;

export function scoreStep(step:number, mood:QuestMood, when:number, beat:number, note:ScoreVoice, drum:DrumVoice) {
  const phrase=phrases[mood], n=step%16, bar=Math.floor(step/16)%8;
  const chord=phrase.chords[bar%4], division=beat/4;
  const bass=phrase.bass[n], lead=phrase.melody[n];
  if(bass>=0) note(chord[0]+bass,when,division*1.35,'triangle',0,0.28);
  if(lead>=0) note(chord[1+lead%3]+12+(lead===3?12:0),when,division*(n%4===0?2.1:0.91),'square',0,0.067);
  if(n===0||n===8||n===10) drum('kick',when,0,0.34);
  if(n===4||n===12) drum('snare',when,0,0.11);
  if(n%2===0) drum('hat',when,0,n%4===2?0.07:0.04);
  if(n===2||n===6||n===10||n===14) {
    note(chord[1+(n>>1)%3],when,division*1.5,'triangle',1,0.15);
    note(chord[1+((n>>1)+1)%3],when,division*1.25,'triangle',1,0.08);
  }
  if(n%2===1&&n!==15) note(chord[1+(n+bar)%3]+12,when,division*0.68,'triangle',2,0.12);
  if(n===7||n===15) drum('snare',when,2,0.07);
  if(n===15&&bar===7) note(chord[0]+24,when,division,'square',1,0.09);
}
