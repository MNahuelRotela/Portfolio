import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Language } from '../content/portfolio';
import lines from '../content/quest-narration.json';
import type { QuestAudio } from './quest-audio';

export type NarrationKey = keyof typeof lines.es;

export function useQuestNarration({language, key, sound, enabled, paused, idle, audio}: {
  language:Language;key:NarrationKey;sound:boolean;enabled:boolean;paused:boolean;
  idle:NarrationKey|null;audio:RefObject<QuestAudio|null>;
}) {
  const [caption,setCaption]=useState('');
  const [activity,setActivity]=useState(0);
  const delivered=useRef<string|null>(null);
  const hintDelivered=useRef<string|null>(null);
  const notifyActivity=()=>setActivity(value=>value+1);
  useEffect(()=>{
    if(!sound||!enabled||paused){audio.current?.cancelNarration();setCaption('');delivered.current=null;return;}
    if(delivered.current===key)return;
    const engine=audio.current;
    let active=true;
    const line=lines[language][key];
    const timer=window.setTimeout(()=>{
      if(!active)return;
      delivered.current=key;
      setCaption(line);
      void engine?.narrate(`/quest/narration/${language}/${key}.mp3`,()=>{if(active)setCaption('');});
    },key==='finish'?1950:100);
    return ()=>{active=false;window.clearTimeout(timer);engine?.cancelNarration();setCaption('');};
  },[key,language,sound,enabled,paused,audio]);
  useEffect(()=>{
    if(!idle||!sound||!enabled||paused||hintDelivered.current===key)return;
    const timer=window.setTimeout(()=>{
      hintDelivered.current=key;
      setCaption(lines[language][idle]);
      void audio.current?.narrate(`/quest/narration/${language}/${idle}.mp3`,()=>setCaption(''));
    },22000);
    return ()=>window.clearTimeout(timer);
  },[idle,key,language,sound,enabled,paused,activity,audio]);
  return {caption,notifyActivity};
}
