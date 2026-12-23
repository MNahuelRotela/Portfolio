"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Language } from '../content/portfolio';
import { questCopy } from '../content/quest';
import { teamCopy } from '../content/quest-team';
import { checks } from '../lib/compensation';
import type { QuestAudio } from '../lib/quest-audio';
import type { QuestMood } from '../lib/quest-score';
import { useQuestNarration, type NarrationKey, type CharacterSpeech } from '../lib/use-quest-narration';
import { useWorldDrag } from '../lib/use-world-drag';
import { introduce, reason, manualHint, type TourBeat, type TourKey, type TourAction } from '../lib/quest-tour';
import tourCopy from '../content/quest-tour.json';
import QuestGuide from './QuestGuide';
import QuestSocialLinks from './QuestSocialLinks';
import QuestPortrait from './QuestPortrait';
import QuestFloatingPanel from './QuestFloatingPanel';
import {characterCopy,type QuestCharacter} from '../content/quest-characters';

const places = [
  { x: 25, y: 25, sx: 34, sy: 49, mx: 25, my: 25, msx: 31, msy: 45 },
  { x: 76, y: 25, sx: 66, sy: 49, mx: 75, my: 25, msx: 69, msy: 45 },
  { x: 21, y: 60, sx: 34, sy: 82, mx: 23, my: 52, msx: 36, msy: 67 },
  { x: 50, y: 64, sx: 50, sy: 79, mx: 50, my: 48, msx: 50, msy: 64 },
  { x: 81.5, y: 58.2, sx: 69, sy: 84, mx: 80.5, my: 50.7, msx: 66, msy: 68 },
];
const taskSpots = [
  { x: 19, y: 46, mx: 20, my: 38 },
  { x: 81, y: 46, mx: 80, my: 38 },
  { x: 50, y: 57, mx: 50, my: 46 },
];
function spot(x: number, y: number, mx: number, my: number) {
  return { '--x': `${x}%`, '--y': `${y}%`, '--mx': `${mx}%`, '--my': `${my}%` } as React.CSSProperties;
}
const soundKey = 'nr-quest-sound';
// Source authorized by portfolio owner: Goldfish Fan, https://www.youtube.com/watch?v=ZHgyQGoeaB0 (1.48–3.13s).
const originalCatClip = '/quest/oiia-cat-original.wav';

function SoundIcon({ muted = false }: { muted?: boolean }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9v6h4l5 4V5L7 9H3z"/>{muted?<path d="m16 9 5 6m0-6-5 6"/>:<><path d="M16 8a6 6 0 0 1 0 8"/><path d="M19 5a10 10 0 0 1 0 14"/></>}</svg>;
}

export default function DeveloperQuest({ language }: { language: Language }) {
  const t = questCopy[language];
  const team = teamCopy[language];
  const es = language === 'es';
  const home = es ? '/es' : '/en';
  const cv = `/cv/Nahuel_Rotela_CV_${language.toUpperCase()}_2026.pdf`;
  const [station, setStation] = useState(0);
  const [visited, setVisited] = useState<number[]>([]);
  const [alarms, setAlarms] = useState<number[]>([]);
  const [shipped, setShipped] = useState(false);
  const [running, setRunning] = useState(false);
  const [teamCalled, setTeamCalled] = useState(false);
  const [assignments, setAssignments] = useState<Partial<Record<number,number>>>({});
  const [assignmentError, setAssignmentError] = useState<number | null>(null);
  const [selectedDev, setSelectedDev] = useState<number | null>(null);
  const [draggingDev, setDraggingDev] = useState<{person:number;x:number;y:number}|null>(null);
  const dragStart=useRef<{person:number;x:number;y:number;dragged:boolean;lastX:number;lastY:number;distance:number;lastStep:number}|null>(null);
  const suppressDragClick=useRef(false);
  const [mentorReply, setMentorReply] = useState<'good'|'bad'|null>(null);
  const [results, setResults] = useState<boolean[] | null>(null);
  const [sound, setSound] = useState(false);
  const [narrator,setNarrator]=useState(true);
  const [entryMode,setEntryMode]=useState<'manual'|'auto'>('auto');
  const [entrySound,setEntrySound]=useState(false);
  const [introStarted,setIntroStarted]=useState(false);
  const [characterCard,setCharacterCard]=useState<QuestCharacter|null>(null);
  const [characterLine,setCharacterLine]=useState('');
  const [characterSpeech,setCharacterSpeech]=useState<CharacterSpeech|null>(null);
  const characterSequence=useRef(0);
  const lastCharacterInteraction=useRef(0);
  const returnToDialogue=useRef(false);
  const lastCharacterLine=useRef<Partial<Record<QuestCharacter,string>>>({});
  const [layoutReset,setLayoutReset]=useState(0);
  const [savedSound, setSavedSound] = useState(false);
  const [soundChosen, setSoundChosen] = useState(false);
  const [soundStarting, setSoundStarting] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [guide, setGuide] = useState(false);
  const resumeAfterGuide=useRef(false);
  const guideOrigin=useRef<HTMLElement|null>(null);
  const [sofi, setSofi] = useState(false);
  const [catSpin, setCatSpin] = useState(false);
  const [auto, setAuto] = useState<'manual'|'playing'|'paused'>('manual');
  const [walking, setWalking] = useState(false);
  const [faceLeft, setFaceLeft] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const autoMistakes = useRef(new Set<string>());
  const [storyLine,setStoryLine]=useState('');
  const [tourBeat,setTourBeat]=useState<TourBeat|null>(null);
  const [presented,setPresented]=useState<number[]>([]);
  const [budgetOpen,setBudgetOpen]=useState(false);
  const [finale,setFinale]=useState<'idle'|'celebrate'|'announce'|'shown'>('idle');
  const budgetPanel=useRef<HTMLDivElement>(null);
  const budgetTrigger=useRef<HTMLButtonElement>(null);
  const budgetVoiceTimer=useRef<number|undefined>(undefined);
  const [budgetSpeech,setBudgetSpeech]=useState<CharacterSpeech|null>(null);
  const walkTimer = useRef<number | undefined>(undefined);
  const catTimer = useRef<number | undefined>(undefined);
  const checkTimer = useRef<number | undefined>(undefined);
  const lastCat = useRef(0);
  const pendingCat = useRef(false);
  const audio = useRef<QuestAudio | null>(null);
  const startingContext = useRef<AudioContext | null>(null);
  const pending = useRef(false);
  const audioRequest = useRef(0);
  const mounted = useRef(true);
  const stationButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const stationPanel = useRef<HTMLDivElement>(null);
  const monitorButton = useRef<HTMLButtonElement>(null);
  const guideButton = useRef<HTMLButtonElement>(null);
  const soundButton = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLElement>(null);
  const sceneRef=useRef<HTMLDivElement>(null);
  const dragSound=(kind:'grab'|'step'|'drop')=>audio.current?.effect(kind);
  const freeDrag=useWorldDrag(sceneRef,()=>{setAuto('manual');setTourBeat(null);notifyActivity();},dragSound);
  const current = t.stations[station];
  const done = visited.includes(station);
  const wrong = alarms.includes(station);
  const allDone = visited.length === places.length;
  const mission = t.mission;
  const level = shipped ? 0 : alarms.length || running || station >= 2 ? 2 : station === 1 ? 1 : 0;
  const mood:QuestMood=shipped?'finish':alarms.length?'incident':done?'correct':station===3?'team':station===1||station===2||station===4?'investigate':'explore';
  const currentLevel=useRef(level);
  const currentMood=useRef(mood);
  const phaseKey:NarrationKey=shipped?'finish':!dialogOpen&&visited.length===0?'welcome':
    done?(['spec-ok','architecture-ok','agents-ok','team-ok','tests-ok'] as const)[station]:
    station===3?(!teamCalled?'team':assignmentError!==null?'assign-error':Object.keys(assignments).length<3?'assign':mentorReply==='bad'?'mentor-error':'mentor'):
    wrong&&station<3?(['spec-error','architecture-error','agents-error'] as const)[station]:
    (['spec','architecture','agents','team','tests'] as const)[station];
  const {caption,notifyActivity,speaking,completedKey}=useQuestNarration({language,key:phaseKey,sound,enabled:narrator&&!guide,paused:hidden||auto==='paused'||guide||logOpen||walking,idle:auto==='manual'&&!shipped?(station===3&&teamCalled?'hint-team':'hint'):null,audio,character:budgetOpen?budgetSpeech:characterSpeech,cardOpen:characterCard!==null||budgetOpen,tour:auto!=='manual'&&tourBeat?tourBeat:null,skipKey:shipped&&finale==='shown'});

  useEffect(() => {
    mounted.current = true;
    try { setSavedSound(localStorage.getItem(soundKey)==='on'); } catch {}
    function stop() { pendingCat.current=false; audioRequest.current++; audio.current?.stop(); audio.current=null; const context=startingContext.current;startingContext.current=null;if(context)void context.close().catch(()=>{});pending.current=false; if(mounted.current){setSound(false);setSoundStarting(false);} }
    function hide() { setHidden(document.hidden);if (document.hidden) stop(); }
    function full() {setFullscreen(document.fullscreenElement===stage.current);}
    window.addEventListener('pagehide',stop);
    document.addEventListener('visibilitychange',hide);
    document.addEventListener('fullscreenchange',full);
    return () => { mounted.current=false; window.clearTimeout(catTimer.current); window.clearTimeout(checkTimer.current);window.clearTimeout(walkTimer.current);window.clearTimeout(budgetVoiceTimer.current); window.removeEventListener('pagehide',stop); document.removeEventListener('visibilitychange',hide);document.removeEventListener('fullscreenchange',full); stop(); };
  }, []);
  useEffect(() => { currentLevel.current=level;currentMood.current=mood;if(sound)audio.current?.intensity(level,mood); },[level,mood,sound]);

  function chooseSilence(restoreFocus=false) {
    audioRequest.current++; pendingCat.current=false; pending.current=false; audio.current?.stop(); audio.current=null;
    const context=startingContext.current;startingContext.current=null;if(context)void context.close().catch(()=>{});
    setSound(false);setSoundStarting(false);setSavedSound(false);setSoundChosen(true);setAudioError(false);
    try{localStorage.setItem(soundKey,'off');}catch{}
    if(restoreFocus)requestAnimationFrame(()=>soundButton.current?.focus({preventScroll:true}));
  }

  async function enableSound(restoreFocus=false) {
    if(audio.current || pending.current || document.hidden)return;
    // Resume synchronously in the gesture; loading the score can take longer on mobile.
    const request=++audioRequest.current; pending.current=true;setSoundStarting(true);setAudioError(false);
    let context: AudioContext | null = null;
    let timeout: number | undefined;
    try {
      context=new AudioContext();startingContext.current=context;
      const resumed=context.resume();
      const deadline=new Promise<never>((_,reject)=>{timeout=window.setTimeout(()=>reject(new Error('Audio start timed out')),5000);});
      const [{ QuestAudio }]=await Promise.race([Promise.all([import('../lib/quest-audio'),resumed]),deadline]);
      if(!mounted.current||request!==audioRequest.current||document.hidden){void context.close().catch(()=>{});return;}
      if(context.state!=='running')throw new Error('Audio context did not resume');
      const engine=new QuestAudio(context); audio.current=engine;startingContext.current=null;
      await engine.start(currentLevel.current,currentMood.current);
      await Promise.race([engine.loadCatClip(originalCatClip), deadline]);
      if(!mounted.current||request!==audioRequest.current){engine.stop();return;}
      setSound(true);setSavedSound(true);setSoundChosen(true);try{localStorage.setItem(soundKey,'on');}catch{}
      if(pendingCat.current){pendingCat.current=false;lastCat.current=Date.now();window.clearTimeout(catTimer.current);setCatSpin(true);engine.catCue();catTimer.current=window.setTimeout(()=>setCatSpin(false),1700);}
      if(restoreFocus)requestAnimationFrame(()=>soundButton.current?.focus({preventScroll:true}));
    } catch {
      if(request===audioRequest.current){pendingCat.current=false;audio.current?.stop();audio.current=null;startingContext.current=null;setAudioError(true);setSound(false);setSoundChosen(false);}
      if(context&&context.state!=='closed')void context.close().catch(()=>{});
    } finally {window.clearTimeout(timeout);if(request===audioRequest.current){pending.current=false;setSoundStarting(false);} }
  }
  function select(index: number, focus=false, reveal=false) {
    setIntroStarted(true);setCharacterCard(null);setBudgetOpen(false);setTourBeat(null);
    freeDrag.clear('nahue');
    setStoryLine('');
    setLogOpen(false);setSofi(false);
    if(index!==station){
      setFaceLeft(places[index].sx<places[station].sx);
      window.clearTimeout(walkTimer.current);
      if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){setWalking(true);walkTimer.current=window.setTimeout(()=>{setWalking(false);audio.current?.effect('dialogue');},720);}else{setWalking(false);audio.current?.effect('dialogue');}
    }
    setStation(index);
    setDialogOpen(true);
    if(focus) stationButtons.current[index]?.focus();
    if(reveal)requestAnimationFrame(()=>stationPanel.current?.scrollTo({top:0}));
  }
  function keys(e: KeyboardEvent, index: number) {
    const n=places.length;
    const target=e.key==='Home'?0:e.key==='End'?n-1:e.key==='ArrowRight'?(index+1)%n:e.key==='ArrowLeft'?(index+n-1)%n:e.key==='ArrowDown'?(index+2)%n:e.key==='ArrowUp'?(index+n-2)%n:null;
    if(target!==null){e.preventDefault();setAuto('manual');select(target,true);}
  }
  function complete(success: boolean, index=station) {
    setAlarms(old=>success?old.filter(i=>i!==index):old.includes(index)?old:[...old,index]); audio.current?.cue(success);
    if(success)setVisited(old=>old.includes(index)?old:[...old,index]);
  }
  function run() {
    if(running)return;
    setRunning(true);setResults(null);const outcome=checks.map(check=>check.test());
    let i=0;
    const reveal=()=>{i++;audio.current?.effect('test');setResults(outcome.slice(0,i));if(i===outcome.length){setRunning(false);complete(outcome.every(Boolean),4);}else checkTimer.current=window.setTimeout(reveal,170);};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setResults(outcome);setRunning(false);complete(outcome.every(Boolean),4);}else checkTimer.current=window.setTimeout(reveal,170);
  }
  function assign(task: number, person: number) {
    setSelectedDev(null);
    if(team.tasks[task].correct!==person){setAssignmentError(task);complete(false,3);return;}
    freeDrag.clear(`dev-${person}`);setAssignmentError(null); const updated={...assignments,[task]:person};setAssignments(updated);audio.current?.cue(true);
    if(Object.keys(updated).length===team.tasks.length)setAlarms(old=>old.filter(i=>i!==3));
  }
  function dragBegin(event:PointerEvent<HTMLButtonElement>,person:number){
    if(event.button!==0)return;
    suppressDragClick.current=false;dragStart.current={person,x:event.clientX,y:event.clientY,dragged:false,lastX:event.clientX,lastY:event.clientY,distance:0,lastStep:0};event.currentTarget.setPointerCapture(event.pointerId);
  }
  function dragMove(event:PointerEvent<HTMLButtonElement>){
    const start=dragStart.current;
    if(!start||(!start.dragged&&Math.hypot(event.clientX-start.x,event.clientY-start.y)<=6))return;
    if(!start.dragged){start.dragged=true;setAuto('manual');setTourBeat(null);setSelectedDev(start.person);dragSound('grab');}
    start.distance+=Math.hypot(event.clientX-start.lastX,event.clientY-start.lastY);start.lastX=event.clientX;start.lastY=event.clientY;
    if(start.distance>=22&&performance.now()-start.lastStep>=135){dragSound('step');start.distance=0;start.lastStep=performance.now();}
    setDraggingDev({person:start.person,x:event.clientX,y:event.clientY});
  }
  function dragEnd(event:PointerEvent<HTMLButtonElement>){const start=dragStart.current;dragStart.current=null;setDraggingDev(null);if(!start?.dragged)return;suppressDragClick.current=true;dragSound('drop');const target=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>('[data-team-task]');if(target){const task=Number(target.dataset.teamTask);if(assignments[task]===undefined)assign(task,start.person);}else{const r=sceneRef.current?.getBoundingClientRect();if(r){freeDrag.put(`dev-${start.person}`,{x:(event.clientX-r.left)/r.width*100,y:(event.clientY-r.top)/r.height*100+6});}}}
  function selectDev(person:number){if(suppressDragClick.current){suppressDragClick.current=false;return;}setAuto('manual');setTourBeat(null);setSelectedDev(person);}
  function cancelDrag(){dragStart.current=null;setDraggingDev(null);setSelectedDev(null);}
  function mentor(success:boolean) {setMentorReply(success?'good':'bad');complete(success,3);}
  function callTeam(){setTeamCalled(true);audio.current?.effect('arrival');}
  function release(){if(shipped)return;setShipped(true);setFinale('celebrate');setAuto('manual');setTourBeat(null);setLogOpen(false);setDialogOpen(true);}
  function restart() {setAuto('manual');setFinale('idle');window.clearTimeout(budgetVoiceTimer.current);setLayoutReset(n=>n+1);setCharacterCard(null);setBudgetOpen(false);setBudgetSpeech(null);setTourBeat(null);setPresented([]);freeDrag.clear();autoMistakes.current.clear();window.clearTimeout(checkTimer.current);cancelDrag();setRunning(false);setVisited([]);setAlarms([]);setResults(null);setShipped(false);setTeamCalled(false);setAssignments({});setAssignmentError(null);setMentorReply(null);select(0,true);}
  function spinCat() {
    const now=Date.now(); if(now-lastCat.current<2000)return;
    lastCat.current=now;setCatSpin(true);
    if(sound)audio.current?.catCue();else if(pending.current)pendingCat.current=true;
    catTimer.current=window.setTimeout(()=>setCatSpin(false),1700);
  }
  const autoStep=useRef<()=>void>(()=>{});
  autoStep.current=()=>{
    if(shipped){setAuto('manual');return;}
    const plan=(key:TourKey,action:TourAction)=>{setStoryLine('');setTourBeat(reason(language,key,action));};
    if(tourBeat){
      if(tourBeat.kind==='intro'){setPresented(old=>[...old,tourBeat.actor]);setTourBeat(null);return;}
      if(tourBeat.kind==='move'){
        assign(tourBeat.task,tourBeat.actor);
        setTourBeat({...tourBeat,kind:'settle',id:`settle-${tourBeat.actor}`});
        return;
      }
      if(tourBeat.kind==='settle'){setTourBeat(null);return;}
      if(tourBeat.kind==='reason'){
        const action=tourBeat.action;
        if(action.type==='assign'){
          setSelectedDev(action.actor);
          setTourBeat({kind:'move',id:`move-${action.actor}`,actor:action.actor,task:action.task,speaker:tourBeat.speaker,line:`${team.roles[action.actor]} → ${team.tasks[action.task].title}`});
          return;
        }
        setTourBeat(null);
        if(action.type==='choice'){
          if(!action.success){autoMistakes.current.add('spec');spinCat();}
          else audio.current?.effect('typing');
          setStoryLine(current.choices[action.success?current.correct:1]??'');complete(action.success);
        }else if(action.type==='mentor'){
          if(!action.success)autoMistakes.current.add('mentor');
          setStoryLine(team.mentoring[action.success?1:0]);mentor(action.success);
        }else if(action.type==='tests'){setStoryLine(t.run);run();}
        else release();
        return;
      }
    }
    if(allDone){plan('release',{type:'release'});return;}
    if(done){const next=places.findIndex((_,i)=>!visited.includes(i));if(next>=0)select(next);return;}
    if(station<3){
      if(station===0&&!wrong&&!autoMistakes.current.has('spec')){plan('spec-try',{type:'choice',success:false});return;}
      plan((['spec-fix','architecture','agents'] as const)[station],{type:'choice',success:true});return;
    }
    if(station===3){
      if(!teamCalled){setStoryLine(team.call);callTeam();return;}
      const task=team.tasks.findIndex((_,i)=>assignments[i]===undefined);
      if(task>=0){
        const nextActor=[0,1,2].find(actor=>!presented.includes(actor));
        if(nextActor!==undefined){setTourBeat(introduce(language,nextActor));return;}
        plan((['assign-trainee','assign-backend','assign-lead'] as const)[task],{type:'assign',task,actor:team.tasks[task].correct});return;
      }
      if(!mentorReply&&!autoMistakes.current.has('mentor')){plan('mentor-try',{type:'mentor',success:false});return;}
      plan('mentor-fix',{type:'mentor',success:true});return;
    }
    if(!running)plan('tests',{type:'tests'});
  };
  useEffect(()=>{
    if(auto!=='playing'||guide||hidden||walking||running||shipped||logOpen||speaking)return;
    const reading=tourBeat&&(tourBeat.kind==='intro'||tourBeat.kind==='reason')?Math.max(2600,Math.min(6500,tourBeat.line.length*38)):0;
    const voiced=!!tourBeat&&'path' in tourBeat&&!!tourBeat.path;
    const delay=tourBeat?.kind==='move'?650:tourBeat?.kind==='settle'?950:reading&&(!sound||!narrator||!voiced)?reading:sound&&narrator?1000:wrong?3300:station===3?2400:done?2300:1500;
    const timer=window.setTimeout(()=>autoStep.current(),delay);
    return ()=>window.clearTimeout(timer);
  },[auto,guide,hidden,walking,running,shipped,station,done,wrong,visited,teamCalled,assignments,mentorReply,logOpen,sound,narrator,speaking,tourBeat,presented]);
  // Match footsteps to the bounded CSS walking transition, not to an idle pointer.
  const movingAutomatically=walking||tourBeat?.kind==='settle';
  useEffect(()=>{
    if(!sound||!movingAutomatically||auto==='paused'||hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    audio.current?.effect('step');
    const timers=[210,420,630].map(ms=>window.setTimeout(()=>audio.current?.effect('step'),ms));
    return ()=>timers.forEach(timer=>window.clearTimeout(timer));
  },[sound,movingAutomatically,auto,hidden]);
  async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.current?.requestFullscreen();}catch{/* The viewport-size scene remains usable. */}}

  const teamReady = Object.keys(assignments).length === team.tasks.length;
  const assigning = station === 3 && teamCalled && !teamReady && !shipped;
  const leadSettling=auto!=='manual'&&tourBeat?.kind==='settle'&&tourBeat.actor===2;
  const activeBeat=auto!=='manual'?tourBeat:null;
  const activeBeatActor=activeBeat&&'actor' in activeBeat?activeBeat.actor:null;
  const nahuePosition=freeDrag.style('nahue');
  const askOnLeft=Number.parseFloat(String(nahuePosition?.left??places[station].sx))>=59;
  const dayPhase=Math.min(5,visited.length);
  const hints=manualHint(language,station,done,teamCalled,teamReady,allDone);
  const shortTasks = es ? ['Reproducir', 'Revisar worker', 'Coordinar cliente'] : ['Reproduce', 'Review worker', 'Coordinate'];
  const shortRoles = es ? ['Dev en formación', 'Backend', 'Nahue'] : ['Dev in training', 'Backend', 'Nahuel'];
  const speaker = station === 3 && teamReady && !done ? shortRoles[0] : wrong ? 'Sofi' : 'Nahue';
  const showWelcome = !introStarted && !soundChosen && !dialogOpen && !logOpen && !sofi && !guide;
  const panelKey=`${station}:${done}:${wrong}:${assigning}:${shipped}:${layoutReset}`;
  const startExperience=async()=>{
    setIntroStarted(true);
    if(entrySound){await enableSound(true);}else chooseSilence(true);
    if(entryMode==='auto'){
      freeDrag.clear();setDialogOpen(true);setAuto('playing');
    }
  };
  function openCharacter(card:QuestCharacter) {
    const now=Date.now();
    if(characterCard===card&&now-lastCharacterInteraction.current<550)return;
    lastCharacterInteraction.current=now;
    if(!characterCard)returnToDialogue.current=dialogOpen;
    setIntroStarted(true);setSoundChosen(true);setCharacterCard(card);setBudgetOpen(false);setSofi(false);setLogOpen(false);
    const phase=shipped?2:visited.length||dialogOpen||returnToDialogue.current?1:0;
    const options=characterCopy[language][card].lines[phase];
    const possible=options.filter(line=>line!==lastCharacterLine.current[card]);
    const line=possible[Math.floor(Math.random()*possible.length)]??options[0];
    lastCharacterLine.current[card]=line;setCharacterLine(line);
    setCharacterSpeech(card==='nahue'?null:{path:`/quest/narration/${language}/npc-${card}-${phase}-${options.indexOf(line)}.mp3`,line,id:++characterSequence.current});
    if(auto==='playing')setAuto('paused');
    setDialogOpen(false);audio.current?.effect('dialogue');
  }
  function closeCharacter(){setCharacterCard(null);setCharacterSpeech(null);setDialogOpen(returnToDialogue.current);audio.current?.effect('dialogue');}
  function openBudget(){
    if(!shipped||budgetOpen)return;
    setFinale('shown');
    const restore=stationPanel.current?.contains(document.activeElement);
    setBudgetOpen(true);setCharacterCard(null);setLogOpen(false);setDialogOpen(false);
    setBudgetSpeech(null);spinCat();
    window.clearTimeout(budgetVoiceTimer.current);
    // Let the cat's original short cue finish before Sofi explains the budget.
    budgetVoiceTimer.current=window.setTimeout(()=>setBudgetSpeech({id:++characterSequence.current,path:`/quest/narration/${language}/tour-cat-budget.mp3`,line:tourCopy[language]['cat-budget']}),1750);
    requestAnimationFrame(()=>{
      if(budgetPanel.current)budgetPanel.current.scrollTop=0;
      if(restore)budgetPanel.current?.querySelector<HTMLButtonElement>('.bubble-close')?.focus({preventScroll:true});
    });
  }
  function closeBudget(){window.clearTimeout(budgetVoiceTimer.current);setBudgetOpen(false);setBudgetSpeech(null);setDialogOpen(true);requestAnimationFrame(()=>budgetTrigger.current?.focus({preventScroll:true}));}
  const openBudgetRef=useRef(openBudget);openBudgetRef.current=openBudget;
  useEffect(()=>{
    if(!shipped||hidden||guide||logOpen||characterCard||auto==='paused'||budgetOpen)return;
    if(finale==='celebrate'){
      const timer=window.setTimeout(()=>setFinale('announce'),1900);
      return ()=>window.clearTimeout(timer);
    }
    if(finale==='announce'){
      if(sound&&narrator&&completedKey!=='finish')return;
      const timer=window.setTimeout(()=>openBudgetRef.current(),sound&&narrator?400:1500);
      return ()=>window.clearTimeout(timer);
    }
  },[shipped,finale,hidden,guide,logOpen,characterCard,auto,budgetOpen,sound,narrator,completedKey]);
  const profile=characterCard?characterCopy[language][characterCard]:null;
  const closeDialogue = () => {if(shipped)setFinale('shown');setAuto('manual');setDialogOpen(false);cancelDrag();stationButtons.current[station]?.focus({preventScroll:true});};
  const toggleLog = () => {setBudgetOpen(false);setCharacterCard(null);setLogOpen(!logOpen);setSofi(false);if(!logOpen){setDialogOpen(false);if(auto==='playing')setAuto('paused');}};
  const openGuide = () => {
    resumeAfterGuide.current=auto==='playing';
    guideOrigin.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    if(auto==='playing')setAuto('paused');
    if(budgetOpen){window.clearTimeout(budgetVoiceTimer.current);setBudgetSpeech(null);}
    audio.current?.effect('dialogue');setGuide(true);
  };
  const closeGuide=()=>{
    setGuide(false);
    if(resumeAfterGuide.current)setAuto('playing');
    resumeAfterGuide.current=false;
    requestAnimationFrame(()=>guideOrigin.current?.focus({preventScroll:true}));
  };

  return <main ref={stage} className={`quest-page studio-game ${shipped?'victory-scene':''}`} data-finale={finale} onPointerDown={notifyActivity} onKeyDown={e=>{notifyActivity();if(e.key==='Escape'&&!guide){if(budgetOpen)closeBudget();else if(characterCard)closeCharacter();else if(selectedDev!==null)cancelDrag();else if(logOpen){setLogOpen(false);monitorButton.current?.focus();}else if(dialogOpen)closeDialogue();else setSofi(false);}}}>
    <h1 className="game-sr-only">{t.title}: {t.subtitle}</h1>
    <div ref={sceneRef} className={`studio-scene ${freeDrag.moving?'free-dragging':''}`} data-day-phase={dayPhase} aria-label={es?'Estudio interactivo con cinco estaciones':'Interactive studio with five stations'}>
      <picture className="studio-art">
        <source media="(max-aspect-ratio: 4/5)" srcSet="/quest/studio-portrait.webp"/>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/quest/studio-wide.webp" width={1440} height={810} fetchPriority="high" alt=""/>
      </picture>
      <div className="studio-daylight" aria-hidden="true"><div className="studio-window-sky"/><div className="studio-floor-light"/><div className="studio-lamp-light lamp-left"/><div className="studio-lamp-light lamp-right"/></div>
      <nav className="studio-controls" aria-label={es?'Controles del juego':'Game controls'}>
        <a className="studio-tool studio-exit" href={home} aria-label={t.back} title={t.back}>← <span>{es?'Portfolio':'Portfolio'}</span></a>
        <div className="studio-tools-right">
          <button ref={soundButton} type="button" className={`studio-tool ${sound?'tool-active':''}`} aria-pressed={sound} aria-label={soundStarting?(es?'Cancelar carga de sonido':'Cancel sound loading'):sound?t.off:t.on} title={soundStarting?(es?'Cargando sonido…':'Loading sound…'):sound?t.off:t.on} onClick={()=>{if(sound||soundStarting)chooseSilence();else void enableSound();}}><SoundIcon muted={!sound}/></button>
          <button type="button" className={`studio-tool narrator-toggle ${narrator&&sound?'tool-active':''}`} aria-pressed={narrator} aria-label={narrator?(es?'Desactivar narradora':'Disable narrator'):(es?'Activar narradora':'Enable narrator')} title={es?'Voz sintética de Sofi':'Sofi synthetic voice'} onClick={()=>setNarrator(!narrator)}>♬<span>{es?' Voz':' Voice'}</span></button>
          <button className={`studio-tool ${auto==='playing'?'tool-active':''} ${auto==='paused'?'resume-pulse':''}`} aria-label={auto==='playing'?(es?'Pausar':'Pause'):auto==='paused'?(es?'Reanudar':'Resume'):(es?'Auto / historia':'Auto / story')} onClick={()=>{freeDrag.clear();setCharacterCard(null);setBudgetOpen(false);setIntroStarted(true);setSoundChosen(true);setLogOpen(false);setSofi(false);setDialogOpen(true);if(auto==='manual')setTourBeat(null);setAuto(auto==='playing'?'paused':'playing');}}>{auto==='playing'?'Ⅱ': '▶'} <span>{auto==='playing'?(es?'Pausa':'Pause'):auto==='paused'?(es?'Seguir':'Resume'):'Auto'}</span></button>
          {auto!=='manual'&&<button className="studio-tool" aria-label="Manual" title="Manual" onClick={()=>{setAuto('manual');setTourBeat(null);}}>■</button>}
          <button className="studio-tool studio-fullscreen" aria-label={fullscreen?(es?'Salir de pantalla completa':'Exit fullscreen'):(es?'Pantalla completa':'Fullscreen')} title={fullscreen?(es?'Salir de pantalla completa':'Exit fullscreen'):(es?'Pantalla completa':'Fullscreen')} onClick={()=>void toggleFullscreen()}>⛶</button>
          <a className="studio-tool" href={es?'/en/quest?lang=en':'/es/quest?lang=es'} hrefLang={es?'en':'es'}>{es?'EN':'ES'}</a>
          <details className="studio-menu"><summary className="studio-tool" aria-label={es?'Más opciones':'More options'}>···</summary><div><a href={`${home}#work`}>{es?'Ver proyectos':'See projects'} ↗</a><a href={cv} download>{t.cv} ↓</a><button type="button" onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');restart();}}>{mission.restart}</button><small>{es?'Arte IA · avatar inspirado en Nahuel · demo ficticia · música original.':'AI artwork · avatar inspired by Nahuel · fictional demo · original music.'}</small></div></details>
        </div>
      </nav>
      {auto==='paused'&&<p className="auto-paused-note" role="status">{es?'Modo automático pausado. Retomalo cuando quieras para continuar la experiencia inmersiva.':'Auto mode paused. Resume whenever you’re ready to continue the immersive story.'}</p>}
      <noscript><div className="studio-noscript">{es?'La aventura requiere JavaScript.':'The quest requires JavaScript.'} <a href={`${home}#work`}>{t.back} ↗</a> · <a href={cv}>{t.cv}</a></div></noscript>
      <p className="game-sr-only" role="status">{soundStarting?t.audio.starting:sound?t.audio.active:soundChosen?t.audio.muted:''}</p>
      {places.slice(0,4).map((p,i)=><button key={i} ref={el=>{stationButtons.current[i]=el;}} className={`world-pin ${station===i?'active':''} ${visited.includes(i)?'visited':''} ${alarms.includes(i)?'alarm':''}`} style={spot(p.x,p.y,p.mx,p.my)} onClick={()=>{setAuto('manual');setSoundChosen(true);select(i,false,true);}} onKeyDown={e=>keys(e,i)} aria-pressed={station===i} aria-label={`${i+1}. ${t.stations[i].name}${visited.includes(i)?`, ${t.completed}`:''}`}><span>{visited.includes(i)?'✓':alarms.includes(i)?'!':`0${i+1}`}</span><small>{t.stations[i].name}</small></button>)}
      <div className="world-monitor" style={spot(places[4].x,places[4].y,places[4].mx,places[4].my)}>
        <button ref={monitorButton} className={`monitor-screen ${shipped?'monitor-ok':alarms.length?'monitor-alarm':''}`} onClick={toggleLog} aria-label={es?'Monitor de misión: ver estado':'Mission monitor: view status'} aria-expanded={logOpen}>
          <span className="monitor-id">SIM-041 <i/></span>
          <span className="quest-progress" aria-live="polite"><strong>{visited.length} <small>/ {places.length}</small></strong></span>
          <span className="monitor-leds" aria-hidden="true">{places.map((_,i)=><i key={i} className={visited.includes(i)?'filled':alarms.includes(i)?'alarm':''}/>)}</span>
          <span className="monitor-code">{shipped?'RELEASE OK':allDone?'READY':alarms.length?'ERROR':'HOLD'}</span>
          <span className="game-sr-only mission-status" role="status">{shipped?mission.shipped:allDone?mission.ready:mission.hold}</span>
        </button>
        <button ref={el=>{stationButtons.current[4]=el;}} className={`world-pin terminal-pin ${station===4?'active':''} ${visited.includes(4)?'visited':''}`} aria-label={`5. ${t.stations[4].name}${visited.includes(4)?`, ${t.completed}`:''}`} aria-pressed={station===4} onKeyDown={e=>keys(e,4)} onClick={()=>{setSoundChosen(true);setAuto('manual');select(4);}}><span>{visited.includes(4)?'✓':'05'}</span><small>{t.stations[4].name}</small></button>
      </div>
      {!assigning&&!leadSettling&&<div className="world-actor" data-ask-side={askOnLeft?'left':'right'} style={{...spot(places[station].sx,places[station].sy,places[station].msx,places[station].msy),...nahuePosition}}>
        <button type="button" className={`actor-sprite ${walking||freeDrag.moving==='nahue'?'walk':shipped||done?'win':wrong?'alarm':dialogOpen?'talk':''} ${walking&&faceLeft?'face-left':''}`} {...freeDrag.bindings('nahue',()=>openCharacter('nahue'))} aria-label={es?'Mover a Nahue con flechas; activar para hablar':'Move Nahuel with arrows; activate to talk'}/>
        <button ref={guideButton} className="actor-ask" onClick={openGuide} aria-label={t.ask} title={t.ask}><QuestPortrait expression="curious" inviting className="ask-portrait"/><span>{es?'Pregúntame':'Ask me'}</span></button>
        <span className="actor-name">Nahue</span>
        {dialogOpen&&!logOpen&&!walking&&<span className="actor-speaking" aria-hidden="true">{wrong?'!':shipped||done?'✓':'…'}</span>}
      </div>}
      {teamCalled&&<div className={`world-team ${mentorReply==='good'?'working':''}`} aria-label={team.arrived}>
        {team.roles.map((role,i)=>{
          if(i===2&&!assigning&&!leadSettling)return null;
          const task=Object.keys(assignments).find(key=>assignments[Number(key)]===i);
          const assigned=task!==undefined;
          const consulting=i===0&&teamReady&&!done&&station===3&&!leadSettling;
          const p=consulting?{x:58,y:77,mx:29,my:67}:assigned?taskSpots[Number(task)]:[{x:39,y:91,mx:25,my:69},{x:61,y:91,mx:75,my:69},{x:50,y:83,mx:50,my:67}][i];
          const events=assigning&&!assigned?{onPointerDown:(e:PointerEvent<HTMLButtonElement>)=>dragBegin(e,i),onPointerMove:dragMove,onPointerUp:dragEnd,onPointerCancel:cancelDrag,onClick:()=>selectDev(i)}:freeDrag.bindings(`dev-${i}`,()=>openCharacter(i===0?'trainee':i===1?'backend':'nahue'));
          return <div key={role} className="world-team-member" style={{...spot(p.x,p.y,p.mx,p.my),...freeDrag.style(`dev-${i}`)}}>
            <button type="button" className={`world-team-person team-drag-card ${selectedDev===i?'selected':''} ${activeBeat?.kind==='intro'&&activeBeatActor===i?'tour-introducing':''} ${assigned?'assigned':''} ${consulting?'consulting':''}`} aria-label={role} title={team.capacity[i]} aria-pressed={selectedDev===i} {...events}><span aria-hidden="true" className={`team-card-sprite person-${i}`}/><span className="actor-name">{shortRoles[i]} {assigned?'✓':''}</span></button>
            {assigning&&!assigned&&<button type="button" className="team-talk" aria-label={es?`Hablar con ${shortRoles[i]}`:`Talk to ${shortRoles[i]}`} onClick={()=>openCharacter(i===0?'trainee':i===1?'backend':'nahue')}>…</button>}
          </div>;
        })}
      </div>}
      {assigning&&selectedDev!==null&&<div className="world-drop-targets">{team.tasks.map((task,i)=>assignments[i]===undefined&&(activeBeat?.kind!=='move'||activeBeat.task===i)&&<button key={i} type="button" data-team-task={i} style={spot(taskSpots[i].x,taskSpots[i].y,taskSpots[i].mx,taskSpots[i].my)} aria-label={`${team.assign}: ${task.title}`} onClick={()=>{setAuto('manual');setTourBeat(null);assign(i,selectedDev);}}><span>{i+1}</span>{shortTasks[i]}</button>)}</div>}
      <button className="world-companion world-sofi" style={freeDrag.style('sofi')} {...freeDrag.bindings('sofi',()=>openCharacter('sofi'))} aria-label={es?'Sofi, guía del estudio':'Sofi, studio guide'} aria-expanded={characterCard==='sofi'} aria-controls="sofi-tip">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/quest/sofi.svg" width="48" height="48" alt="" draggable={false}/><span className="actor-name">Sofi</span>
      </button>
      <button className="world-companion world-cat" style={freeDrag.style('cat')} {...freeDrag.bindings('cat',spinCat)} onPointerEnter={e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')spinCat();}} onFocus={spinCat} aria-label={es?'Hacer girar al gato Oo Ee A E A':'Make Oo Ee A E A Cat spin'} title={es?'Giro y sonido del meme Oo Ee Cat':'Spin and Oo Ee Cat meme sound'}><span aria-hidden="true" className={catSpin?'cat-sprite spinning':'cat-sprite'}/><span className="actor-name">Oo Ee Cat</span></button>
      {catSpin&&<span className="world-cat-speech" role="status">{es?'¡Inspección de calidad!':'Quality inspection!'}</span>}
      {shipped&&<button ref={budgetTrigger} type="button" className="world-cat-ticket" onClick={openBudget} aria-label={es?'Abrir ticket del gato':'Open cat ticket'} aria-expanded={budgetOpen} style={spot(69,96,23,48)}><svg aria-hidden="true" viewBox="0 0 32 32" width="32" height="32" shapeRendering="crispEdges"><path fill="#21372d" d="M7 2h18v6l3 5v17H4V13l3-5z"/><path fill="#e1bd73" d="M9 4h14v5l3 5v14H6V14l3-5z"/><path fill="#a16b41" d="M9 4h14v4H9z"/><path fill="#f3e5b3" d="M6 14h20v11H6z"/><path fill="#73583c" d="M13 18h6v5h-6zM10 15h3v3h-3zM14 13h4v4h-4zM19 15h3v3h-3z"/></svg><span>CAT-001</span></button>}
      {showWelcome&&<QuestFloatingPanel scene={sceneRef} name={es?'Inicio':'Start'} className="world-bubble welcome-bubble sound-welcome" language={language} sceneKey={panelKey}>
        <span className="bubble-speaker">Sofi · 01</span><h2 id="sound-welcome-title">{es?'¡Hay un deploy en peligro!':'A deploy is in trouble!'}</h2><p>{es?'¿Nos ayudás? Elegí cómo jugar.':'Will you help us? Choose how to play.'}</p>
        <div className="entry-mode-options" role="group" aria-label={es?'Elegir experiencia':'Choose experience'}>
          <button type="button" className={entryMode==='auto'?'entry-selected':''} aria-pressed={entryMode==='auto'} onClick={()=>setEntryMode('auto')}><b>▶ {es?'Recorrido automático':'Automatic tour'}</b><small>{es?'Recomendado · conocé el flujo de trabajo de Nahuel en pocos minutos.':'Recommended · discover Nahuel’s workflow in a few minutes.'}</small></button>
          <button type="button" className={entryMode==='manual'?'entry-selected':''} aria-pressed={entryMode==='manual'} onClick={()=>setEntryMode('manual')}><b>{es?'Modo manual':'Manual mode'}</b><small>{es?'Explorá y decidí a tu ritmo.':'Explore and decide at your own pace.'}</small></button>
        </div>
        <p className="entry-sound-recommendation">{es?'Para disfrutar de la experiencia completa, recomendamos activar el sonido y la voz.':'For the full experience, we recommend enabling sound and narration.'}</p>
        <div className={`entry-audio-options ${!entrySound?'recommend-audio':''}`}><button type="button" aria-pressed={entrySound} onClick={()=>setEntrySound(!entrySound)}><SoundIcon muted={!entrySound}/>{entrySound?(es?'Sonido sí':'Sound on'):(es?'Silencio':'Silent')}</button><button disabled={!entrySound} type="button" aria-pressed={narrator&&entrySound} onClick={()=>setNarrator(!narrator)}>{es?'Voz':'Voice'} {narrator&&entrySound?'✓':'×'}</button></div>
        <button type="button" className="world-primary entry-start" disabled={soundStarting} onClick={()=>void startExperience()}>{soundStarting?t.audio.starting:es?'Empezar':'Start'} →</button>
        <small>{savedSound?t.audio.returning:es?'El sonido es opcional; nada suena antes de empezar.':'Sound is optional; nothing plays before you start.'}</small>{audioError&&<p role="status">{t.unavailable}</p>}
        <QuestSocialLinks language={language}/>
      </QuestFloatingPanel>}
      {!showWelcome&&!dialogOpen&&!logOpen&&!characterCard&&!sofi&&!shipped&&<p className="world-start">{es?'Elegí un puesto iluminado. Tocá a Sofi o a un personaje para conversar; el monitor muestra el progreso.':'Choose a lit workstation. Tap Sofi or a character to talk; the monitor shows your progress.'}</p>}
      <QuestFloatingPanel scene={sceneRef} id="sofi-tip" name={profile?.name??'Sofi'} className="world-bubble sofi-bubble character-card" language={language} sceneKey={panelKey+characterCard} resetKey={layoutReset} hidden={!profile}>
        {profile&&<><span className="bubble-speaker">{profile.name} · {profile.role}</span><p>{characterLine}</p>{characterCard!=='nahue'&&sound&&narrator&&speaking&&<small className="npc-speaking" role="status">{es?'Hablando…':'Speaking…'}</small>}<a href={`${home}${profile.anchor}`}>{es?'Ver experiencia relacionada':'See related experience'} ↗</a><button className="bubble-close" aria-label={t.close} onClick={closeCharacter}>×</button>{auto==='paused'&&<div className="bubble-actions"><button onClick={()=>{setCharacterCard(null);setCharacterSpeech(null);setDialogOpen(true);setAuto('playing');}}>{es?'Continuar historia':'Continue story'} ▶</button></div>}</>}
      </QuestFloatingPanel>
      <QuestFloatingPanel scene={sceneRef} name={mission.label} className="world-bubble world-log" language={language} sceneKey={panelKey} resetKey={layoutReset} hidden={!logOpen}>
        <div className="bubble-speaker">{mission.label}</div><button className="bubble-close" aria-label={t.close} onClick={()=>{setLogOpen(false);monitorButton.current?.focus();}}>×</button><h2>{mission.title}</h2><p>{mission.note}</p>
        <div className="world-trace mission-trace">{mission.stages.map((name,i)=><div key={name} data-status={visited.includes(i)?'fixed':alarms.includes(i)?'alarm':'idle'}><span>{String(i+1).padStart(2,'0')} · {name}</span><strong>{visited.includes(i)?`✓ ${mission.fixed[i]}`:alarms.includes(i)?`! ${mission.alarm[i]}`:mission.idle[i]}</strong></div>)}</div>
        <p>{shipped?t.finish:allDone?mission.ready:mission.gate}</p><div className="bubble-actions"><button className="world-primary" disabled={!allDone||shipped} onClick={release}>{mission.release} ↗</button><button onClick={restart}>{mission.restart}</button><a href={`${home}#work`}>{es?'Saltar a proyectos':'Skip to projects'} ↗</a></div>
      </QuestFloatingPanel>
      <QuestFloatingPanel scene={sceneRef} panelRef={budgetPanel} name={es?'Ticket del gato':'Cat ticket'} className="world-bubble cat-budget-bubble" language={language} hidden={!budgetOpen} sceneKey={panelKey} resetKey={layoutReset}>
        <span className="bubble-speaker">Sofi · CAT-001 · BONUS</span><button className="bubble-close" aria-label={t.close} onClick={closeBudget}>×</button>
        <h2>{es?'¡El último ticket!':'The final ticket!'}</h2><p>{tourCopy[language]['cat-budget']}</p><p className="cat-budget-line">{es?'Deploy: aprobado. Snacks: presupuesto pendiente.':'Deploy: approved. Snacks: budget pending.'}</p>
        <h3 className="budget-hire-title">{es?'Contratá a Nahuel':'Hire Nahuel'}</h3><p>{es?'Estoy escuchando oportunidades Backend, Full Stack y Tech Lead para incorporarme de forma estable a una empresa en España.':'I’m actively exploring Backend, Full Stack and Tech Lead opportunities for a long-term role at a company in Spain.'}</p>
        <div className="budget-links"><a className="world-primary" href="mailto:nahuelmatiasrotela@gmail.com">{es?'Contactar por una oportunidad laboral':'Discuss a job opportunity'} ↗</a><div className="budget-items"><a className="budget-item" href="https://www.linkedin.com/in/nahuelrotela" target="_blank" rel="noopener noreferrer" aria-label={es?'Abrir perfil de LinkedIn':'Open LinkedIn profile'}><svg aria-hidden="true" viewBox="0 0 32 32" width="46" height="46" shapeRendering="crispEdges"><path fill="#243d48" d="M5 2h22v3h3v24H2V5h3z"/><path fill="#3176a2" d="M5 5h22v21H5z"/><path fill="#b9dbe8" d="M5 5h22v2H5z"/><path fill="#f3f5e8" d="M8 9h4v4H8zM8 15h4v9H8zM15 15h4v2h2v-2h3v9h-4v-5h-1v5h-4z"/></svg><span>LinkedIn ↗</span></a><a className="budget-item" href={cv} target="_blank" rel="noopener noreferrer" aria-label={es?'Abrir CV en español':'Open English CV'}><svg aria-hidden="true" viewBox="0 0 32 32" width="46" height="46" shapeRendering="crispEdges"><path fill="#263e30" d="M5 2h16v3h3v3h3v22H5z"/><path fill="#f4e4bc" d="M7 4h13v6h5v18H7z"/><path fill="#b8aa85" d="M20 5l5 4h-5z"/><path fill="#526f56" d="M10 8h6v7h-6zM10 18h12v2H10zM10 22h12v2H10z"/><path fill="#9abb88" d="M28 18h3v9h-3v3h-8v-3h-3v-6h3v-3z"/><path fill="#263e30" d="M22 22h2v2h2v-2h2v4h-6z"/></svg><span>{es?'Abrir CV':'Open CV'} ↗</span></a></div><a href="https://wa.me/34651361586" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a><a href={cv} download>{es?'Descargar CV':'Download CV'} ↓</a></div>
        <div className="recruiter-invite"><button className="recruiter-portrait-cta" type="button" onClick={openGuide} aria-label={t.ask}><QuestPortrait expression="smile" inviting/><span><b>{es?'¿Buscás talento?':'Looking for talent?'}</b><strong>{es?'Conocé más a Nahuel':'Get to know Nahuel'} ↗</strong><small>{es?'Hacé una pregunta':'Ask a question'}</small></span></button></div><a className="budget-github" href="https://github.com/MNahuelRotela" target="_blank" rel="noopener noreferrer">GitHub ↗</a><small>{es?'Bonus opcional. La misión ya está cumplida.':'Optional bonus. The mission is already complete.'}</small><button className="budget-back" onClick={closeBudget}>{es?'Volver al estudio':'Back to the studio'}</button>
      </QuestFloatingPanel>
      <QuestFloatingPanel scene={sceneRef} panelRef={stationPanel} name={current.name} className={`world-bubble station-bubble station-${station} ${assigning?'assigning-bubble':''} ${activeBeat?'tour-bubble':''} ${wrong?'bubble-warning':''}`} hidden={!dialogOpen||logOpen||!!characterCard||budgetOpen} language={language} sceneKey={panelKey+':'+(activeBeat?.id??'')} resetKey={layoutReset} onAction={()=>{if(auto!=='manual'){setAuto('manual');setTourBeat(null);}}}>
        <div className="bubble-speaker">{shipped?'Nahue':activeBeat?.speaker??speaker} <span>· 0{station+1} {current.name}</span></div><button type="button" className="bubble-close" aria-label={t.close} onClick={closeDialogue}>×</button>
        {shipped?<><h2>{es?'¡Misión cumplida!':'Mission complete!'}</h2><p>{t.finish}</p>{finale==='announce'&&<p className="finale-notice" role="status"><b>Sofi · </b>{es?'¡El gato abrió un ticket!':'The cat opened a ticket!'}</p>}<div className="bubble-actions victory-actions"><button className="world-primary" onClick={openBudget}>{es?'Ticket del gato':'Cat ticket'} +</button><a href={`${home}#work`}>{es?'Ver proyectos':'See projects'} ↗</a><button onClick={restart}>{mission.restart}</button></div></>:activeBeat?<div className="world-story tour-line" role="status" data-tour-beat={activeBeat.id} data-tour-kind={activeBeat.kind} data-tour-actor={'actor' in activeBeat?activeBeat.actor:undefined}><span>{activeBeat.kind==='intro'?(es?'Presentación':'Introduction'):activeBeat.kind==='reason'?(es?'Decisión':'Decision'):(es?'Asignación':'Allocation')}</span><p>{activeBeat.line}</p>{activeBeat.kind==='intro'&&<small>{team.capacity[activeBeat.actor]}</small>}</div>:<>
          {auto!=='manual'&&storyLine&&<p className="world-story" role="status">▶ {storyLine}</p>}
          {done?<div className="station-feedback success" role="status"><strong>✓ {t.completed}</strong><p>{mission.success[station]}</p></div>:<>
            {station<3?<><p className="bubble-brief">{current.brief}</p>{wrong&&<div className="station-feedback error" role="status"><strong>{es?'Probá otra decisión':'Try another decision'}</strong><p>{mission.feedback[station]}</p></div>}<div className="world-options">{current.choices.map((choice,i)=><button key={choice} onClick={()=>complete(i===current.correct)}><span className="option-key">{String.fromCharCode(65+i)}</span>{choice}</button>)}</div></>:station===3?<>
              {!teamCalled?<><p>{current.brief}</p><button className="world-primary" onClick={callTeam}>{team.call} +</button></>:!teamReady?<><p className="assignment-count">{Object.keys(assignments).length}/3 · {team.arrived}</p>{selectedDev!==null&&<p className="selected-role">{team.roles[selectedDev]} · {team.capacity[selectedDev]} <button onClick={()=>openCharacter(selectedDev===0?'trainee':selectedDev===1?'backend':'nahue')}>{es?'Conocer rol':'Meet character'}</button></p>}{assignmentError!==null&&<p className="team-hint" role="status">{team.retry} {team.tasks[assignmentError].hint}</p>}<details className="role-help"><summary>{es?'Ver tareas y pistas':'Tasks and hints'}</summary>{team.tasks.map((task,i)=><p key={task.title}>{assignments[i]!==undefined?'✓':'○'} {task.title}</p>)}</details></>:<><p className="bubble-brief">{team.consult}:</p><p>{team.blocked}</p>{mentorReply==='bad'&&<p className="team-hint" role="status">{team.bad}</p>}<div className="world-options">{team.mentoring.map((choice,i)=><button key={choice} onClick={()=>mentor(i===1)}><span className="option-key">{String.fromCharCode(65+i)}</span>{choice}</button>)}</div></>}
            </>:<><p>{current.brief}</p><ul className="quest-checks" aria-live="polite">{checks.map((check,i)=><li key={check.en}><span>{check[language]}</span><b className={results?.[i]===true?'pass':results?.[i]===false?'fail':''}>{results?.[i]===true?'PASS':results?.[i]===false?'FAIL':t.testPending}</b></li>)}</ul><button className="world-primary" onClick={run} disabled={running}>{running?(es?'Verificando…':'Checking…'):t.run} ↗</button></>}
          </>}
          {done&&station===3&&<p className="team-done">{team.good}</p>}
          {done&&station===4&&<ul className="quest-checks" aria-label={t.testLabel}>{checks.map((check,i)=><li key={check.en}><span>{check[language]}</span><b className={results?.[i]?'pass':'fail'}>{results?.[i]?'PASS':'FAIL'}</b></li>)}</ul>}
          {done&&<details className="role-help"><summary>{es?'¿Por qué funciona?':'Why does it work?'}</summary><p>{current.explanation}</p><a href={`${home}${current.anchor}`}>{current.reference} ↗</a></details>}
          {done&&auto==='manual'&&!allDone&&<p className="next-step-note">{es?'Siguiente objetivo:':'Next objective:'} {t.stations[places.findIndex((_,i)=>!visited.includes(i))].name}</p>}
          {auto==='manual'&&<div className="manual-guidance"><p><b>Sofi · </b>{hints[0]}</p><details key={`${station}-${done}-${teamCalled}-${teamReady}`} className="role-help"><summary>{es?'Una pista más':'Another hint'}</summary><p>{hints[1]}</p></details></div>}
          <div className="bubble-actions">{allDone?<button className="world-primary" onClick={release}>{mission.release} ↗</button>:station<4?<button className={done?'world-primary':''} onClick={()=>select(station+1,false,true)}>{done?t.next:es?'Saltar estación':'Skip station'} →</button>:<button onClick={()=>{const next=places.findIndex((_,i)=>!visited.includes(i));if(next!==-1)select(next);}}>{es?'Volver a pendientes':'Go to remaining'} →</button>}{station>0&&<button aria-label={t.previous} onClick={()=>select(station-1,false,true)}>←</button>}</div>
        </>}
      </QuestFloatingPanel>
      {teamCalled&&<div className="game-sr-only team-tasks" aria-live="polite">{team.tasks.map((task,i)=><div key={task.title} data-team-task={i}>{task.title}{assignments[i]!==undefined&&<span className="team-done">✓ {team.roles[assignments[i]!]} · {task.result}</span>}</div>)}</div>}
      <span className="game-sr-only" role="status">{es?'Modo:':'Mode:'} {auto==='playing'?'Auto':auto==='paused'?'Paused':'Manual'}</span>
      <QuestFloatingPanel scene={sceneRef} name={es?'Subtítulos':'Captions'} className="narration-caption" role="status" language={language} sceneKey={panelKey} resetKey={layoutReset} hidden={!caption}><b>Sofi · {es?'voz sintética':'synthetic voice'}</b><span>{caption}</span></QuestFloatingPanel>
      {shipped&&<div className="victory-sparks" aria-hidden="true">{Array.from({length:14},(_,i)=><i key={i} style={{'--spark':i,'--angle':`${i*25.7}deg` } as React.CSSProperties}/>)}</div>}
      <button className="studio-ask-fallback" onClick={openGuide} aria-label={t.ask} hidden={!assigning&&!leadSettling}><QuestPortrait expression="curious" inviting className="ask-portrait"/><span>{es?'Preguntá':'Ask'}</span></button>
      {!guide&&!budgetOpen&&!characterCard&&!showWelcome&&station===1&&!done&&<button type="button" className="world-interview-tip" onClick={openGuide} aria-label={es?'Abrir mini entrevista':'Open mini interview'}><QuestPortrait expression="smile" inviting/><span><b>Sofi · </b>{es?'¿Buscás talento? Preguntale a Nahue sobre su experiencia.':'Looking for talent? Ask Nahuel about his experience.'} ↗</span></button>}
    </div>
    {draggingDev&&<span aria-hidden="true" className={`drag-ghost team-card-sprite person-${draggingDev.person}`} style={{left:draggingDev.x,top:draggingDev.y}}/>}
    {guide&&<QuestGuide language={language} home={home} cv={cv} onClose={closeGuide} onEffect={kind=>audio.current?.effect(kind)}/>}
  </main>;
}
