import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Language } from '../content/portfolio';
import lines from '../content/quest-narration.json';
import type { QuestAudio } from './quest-audio';

export type NarrationKey = keyof typeof lines.es;

export type CharacterSpeech = {path:string;line:string;id:number};
export function useQuestNarration({language, key, sound, enabled, paused, idle, audio, character, cardOpen, tour, skipKey=false}: {
  language:Language;key:NarrationKey;sound:boolean;enabled:boolean;paused:boolean;
  idle:NarrationKey|null;audio:RefObject<QuestAudio|null>;
  character:CharacterSpeech|null;cardOpen:boolean;
  tour:{id:string;path?:string}|null;
  skipKey?:boolean;
}) {
  const [caption,setCaption]=useState('');
  const [activity,setActivity]=useState(0);
  const [speaking,setSpeaking]=useState(false);
  const [completedKey,setCompletedKey]=useState<NarrationKey|null>(null);
  const delivered=useRef<string|null>(null);
  const hintDelivered=useRef<string|null>(null);
  const tourProgress=useRef<{id:string;finished:boolean}|null>(null);
  useEffect(()=>{
    if(tourProgress.current?.id===tour?.id)return;
    audio.current?.forgetNarrationProgress();
    tourProgress.current=tour?{id:tour.id,finished:false}:null;
  },[tour,audio]);
  const notifyActivity=()=>setActivity(value=>value+1);
  useEffect(()=>{
    if(!sound||!enabled||paused){audio.current?.cancelNarration();setCaption('');setSpeaking(false);delivered.current=null;return;}
    if(cardOpen||tour||skipKey)return;
    if(delivered.current===key)return;
    const engine=audio.current;
    let active=true;
    const line=lines[language][key];
    const timer=window.setTimeout(()=>{
      if(!active)return;
      delivered.current=key;
      setCompletedKey(null);
      setCaption(line);
      setSpeaking(true);
      if(engine)void engine.narrate(`/quest/narration/${language}/${key}.mp3`,()=>{if(active){setCaption('');setSpeaking(false);setCompletedKey(key);}});
      else {setCaption('');setSpeaking(false);setCompletedKey(key);}
    },key==='finish'?1950:100);
    return ()=>{active=false;window.clearTimeout(timer);engine?.cancelNarration();setCaption('');setSpeaking(false);};
  },[key,language,sound,enabled,paused,audio,cardOpen,tour,skipKey]);
  useEffect(()=>{
    if(!idle||!sound||!enabled||paused||cardOpen||tour||hintDelivered.current===key)return;
    const timer=window.setTimeout(()=>{
      hintDelivered.current=key;
      setCaption(lines[language][idle]);
      void audio.current?.narrate(`/quest/narration/${language}/${idle}.mp3`,()=>setCaption(''));
    },22000);
    return ()=>window.clearTimeout(timer);
  },[idle,key,language,sound,enabled,paused,activity,audio,cardOpen,tour]);

  // NPC dialogue takes priority while the role card is open. The same
  // cancellable voice bus handles every actor; there is never a second voice.
  useEffect(()=>{
    const isTour=!cardOpen&&!!tour;
    const path=cardOpen?character?.path:!paused?tour?.path:undefined;
    if(!path||!sound||!enabled)return;
    if(isTour&&tourProgress.current?.finished)return;
    const engine=audio.current;
    if(!engine)return;
    let active=true;
    const timer=window.setTimeout(()=>{
      if(!active)return;
      setSpeaking(true);
      void engine.narrate(path,()=>{if(active){if(isTour&&tourProgress.current?.id===tour?.id&&tourProgress.current)tourProgress.current.finished=true;setSpeaking(false);}},isTour);
    },180);
    return ()=>{active=false;window.clearTimeout(timer);engine.cancelNarration(isTour?path:undefined);setSpeaking(false);};
  },[character,cardOpen,sound,enabled,audio,tour,paused]);
  useEffect(()=>{setCompletedKey(null);},[key]);
  return {caption,notifyActivity,speaking,completedKey};
}
