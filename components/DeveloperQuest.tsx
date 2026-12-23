"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Language } from '../content/portfolio';
import { questCopy } from '../content/quest';
import { teamCopy } from '../content/quest-team';
import { checks } from '../lib/compensation';
import type { QuestAudio } from '../lib/quest-audio';
import QuestGuide from './QuestGuide';

const places = [{ x: 28, y: 54, sx: 35, sy: 55 }, { x: 73, y: 54, sx: 65, sy: 55 }, { x: 25, y: 82, sx: 40, sy: 89 }, { x: 50, y: 71, sx: 48, sy: 79 }, { x: 77, y: 82, sx: 60, sy: 89 }];
const soundKey = 'nr-quest-sound';
// Set to a same-origin clip only when the original recording is cleared for reuse.
const originalCatClip: string | null = null;

function SoundIcon({ muted = false }: { muted?: boolean }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9v6h4l5 4V5L7 9H3z"/>{muted?<path d="m16 9 5 6m0-6-5 6"/>:<><path d="M16 8a6 6 0 0 1 0 8"/><path d="M19 5a10 10 0 0 1 0 14"/></>}</svg>;
}

export default function DeveloperQuest({ language }: { language: Language }) {
  const t = questCopy[language];
  const team = teamCopy[language];
  const es = language === 'es';
  const home = es ? '/' : '/en';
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
  const dragStart=useRef<{person:number;x:number;y:number}|null>(null);
  const suppressDragClick=useRef(false);
  const [mentorReply, setMentorReply] = useState<'good'|'bad'|null>(null);
  const [results, setResults] = useState<boolean[] | null>(null);
  const [sound, setSound] = useState(false);
  const [savedSound, setSavedSound] = useState(false);
  const [soundChosen, setSoundChosen] = useState(false);
  const [soundStarting, setSoundStarting] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [guide, setGuide] = useState(false);
  const [sofi, setSofi] = useState(false);
  const [catSpin, setCatSpin] = useState(false);
  const [auto, setAuto] = useState<'manual'|'playing'|'paused'>('manual');
  const [walking, setWalking] = useState(false);
  const [faceLeft, setFaceLeft] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const autoMistakes = useRef(new Set<string>());
  const [storyLine,setStoryLine]=useState('');
  const walkTimer = useRef<number | undefined>(undefined);
  const footstepTimer = useRef<number | undefined>(undefined);
  const catTimer = useRef<number | undefined>(undefined);
  const checkTimer = useRef<number | undefined>(undefined);
  const lastCat = useRef(0);
  const audio = useRef<QuestAudio | null>(null);
  const startingContext = useRef<AudioContext | null>(null);
  const pending = useRef(false);
  const audioRequest = useRef(0);
  const mounted = useRef(true);
  const stationButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const stationPanel = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const guideButton = useRef<HTMLButtonElement>(null);
  const soundButton = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLElement>(null);
  const current = t.stations[station];
  const done = visited.includes(station);
  const wrong = alarms.includes(station);
  const allDone = visited.length === places.length;
  const mission = t.mission;
  const level = shipped ? 0 : alarms.length || running || station >= 2 ? 2 : station === 1 ? 1 : 0;
  const currentLevel=useRef(level);

  useEffect(() => {
    mounted.current = true;
    try { setSavedSound(localStorage.getItem(soundKey)==='on'); } catch {}
    function stop() { audioRequest.current++; audio.current?.stop(); audio.current=null; const context=startingContext.current;startingContext.current=null;if(context)void context.close().catch(()=>{});pending.current=false; if(mounted.current){setSound(false);setSoundStarting(false);} }
    function hide() { setHidden(document.hidden);if (document.hidden) stop(); }
    function full() {setFullscreen(document.fullscreenElement===stage.current);}
    window.addEventListener('pagehide',stop);
    document.addEventListener('visibilitychange',hide);
    document.addEventListener('fullscreenchange',full);
    return () => { mounted.current=false; window.clearTimeout(catTimer.current); window.clearTimeout(checkTimer.current);window.clearTimeout(walkTimer.current);window.clearInterval(footstepTimer.current); window.removeEventListener('pagehide',stop); document.removeEventListener('visibilitychange',hide);document.removeEventListener('fullscreenchange',full); stop(); };
  }, []);
  useEffect(() => { currentLevel.current=level;audio.current?.intensity(level); },[level]);

  function chooseSilence(restoreFocus=false) {
    audioRequest.current++; pending.current=false; audio.current?.stop(); audio.current=null;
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
      await engine.start(currentLevel.current);
      if(!mounted.current||request!==audioRequest.current){engine.stop();return;}
      setSound(true);setSavedSound(true);setSoundChosen(true);try{localStorage.setItem(soundKey,'on');}catch{}
      void engine.loadCatClip(originalCatClip);
      if(restoreFocus)requestAnimationFrame(()=>soundButton.current?.focus({preventScroll:true}));
    } catch {
      if(request===audioRequest.current){audio.current?.stop();audio.current=null;startingContext.current=null;setAudioError(true);setSound(false);setSoundChosen(false);}
      if(context&&context.state!=='closed')void context.close().catch(()=>{});
    } finally {window.clearTimeout(timeout);if(request===audioRequest.current){pending.current=false;setSoundStarting(false);} }
  }
  function select(index: number, focus=false, reveal=false) {
    setStoryLine('');
    if(index!==station){
      setFaceLeft(places[index].sx<places[station].sx);
      window.clearTimeout(walkTimer.current);window.clearInterval(footstepTimer.current);
      if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){setWalking(true);audio.current?.effect('step');footstepTimer.current=window.setInterval(()=>audio.current?.effect('step'),210);walkTimer.current=window.setTimeout(()=>{setWalking(false);window.clearInterval(footstepTimer.current);audio.current?.effect('dialogue');},720);}else{setWalking(false);audio.current?.effect('dialogue');}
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
    setAssignmentError(null); const updated={...assignments,[task]:person};setAssignments(updated);audio.current?.cue(true);
    if(Object.keys(updated).length===team.tasks.length)setAlarms(old=>old.filter(i=>i!==3));
  }
  function dragBegin(event:PointerEvent<HTMLButtonElement>,person:number){
    if(event.button!==0)return;
    suppressDragClick.current=false;setAuto('manual');setSelectedDev(person);dragStart.current={person,x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture(event.pointerId);
  }
  function dragMove(event:PointerEvent<HTMLButtonElement>){const start=dragStart.current;if(start&&Math.hypot(event.clientX-start.x,event.clientY-start.y)>6)setDraggingDev({person:start.person,x:event.clientX,y:event.clientY});}
  function dragEnd(event:PointerEvent<HTMLButtonElement>){const start=dragStart.current;dragStart.current=null;setDraggingDev(null);if(!start||Math.hypot(event.clientX-start.x,event.clientY-start.y)<=6)return;suppressDragClick.current=true;const target=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>('[data-team-task]');if(target){const task=Number(target.dataset.teamTask);if(assignments[task]===undefined)assign(task,start.person);}}
  function selectDev(person:number){if(suppressDragClick.current){suppressDragClick.current=false;return;}setAuto('manual');setSelectedDev(person);}
  function cancelDrag(){dragStart.current=null;setDraggingDev(null);setSelectedDev(null);}
  function mentor(success:boolean) {setMentorReply(success?'good':'bad');complete(success,3);}
  function callTeam(){setTeamCalled(true);audio.current?.effect('arrival');}
  function release(){setShipped(true);setAuto('manual');audio.current?.effect('celebrate');}
  function restart() {setAuto('manual');autoMistakes.current.clear();window.clearTimeout(checkTimer.current);cancelDrag();setRunning(false);setVisited([]);setAlarms([]);setResults(null);setShipped(false);setTeamCalled(false);setAssignments({});setAssignmentError(null);setMentorReply(null);select(0,true);}
  function spinCat() {
    const now=Date.now(); if(now-lastCat.current<1800)return;
    lastCat.current=now;setCatSpin(true);audio.current?.catCue();
    catTimer.current=window.setTimeout(()=>setCatSpin(false),1500);
  }
  const autoStep=useRef<()=>void>(()=>{});
  autoStep.current=()=>{
    if(shipped){setAuto('manual');return;}
    if(allDone){release();return;}
    if(done){const next=places.findIndex((_,i)=>!visited.includes(i));if(next>=0)select(next);return;}
    if(station<3){
      if(station===0&&!wrong&&!autoMistakes.current.has('spec')){autoMistakes.current.add('spec');setStoryLine(current.choices[1]??'');complete(false);spinCat();return;}
      setStoryLine(current.choices[current.correct]??'');
      audio.current?.effect('typing');complete(true);return;
    }
    if(station===3){
      if(!teamCalled){setStoryLine(team.call);callTeam();return;}
      const task=team.tasks.findIndex((_,i)=>assignments[i]===undefined);
      if(task>=0){setStoryLine(`${team.roles[team.tasks[task].correct]} · ${team.tasks[task].title}`);assign(task,team.tasks[task].correct);return;}
      if(!mentorReply&&!autoMistakes.current.has('mentor')){autoMistakes.current.add('mentor');setStoryLine(team.mentoring[0]);mentor(false);return;}
      setStoryLine(team.mentoring[1]);mentor(true);return;
    }
    if(!running){setStoryLine(t.run);run();}
  };
  useEffect(()=>{
    if(auto!=='playing'||guide||hidden||walking||running||shipped)return;
    const timer=window.setTimeout(()=>autoStep.current(),wrong?3300:station===3?2700:done?3000:2400);
    return ()=>window.clearTimeout(timer);
  },[auto,guide,hidden,walking,running,shipped,station,done,wrong,visited,teamCalled,assignments,mentorReply]);
  useEffect(()=>{
    if(auto!=='playing'||!stationPanel.current)return;
    const panel=stationPanel.current;
    const target=wrong||done?panel.querySelector('.station-feedback'):station===3?panel.querySelector('.mentor-call')??panel.querySelector('.team-tasks>div:last-child'):null;
    if(target instanceof HTMLElement)panel.scrollTo({top:Math.max(0,target.offsetTop-45),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    else panel.scrollTo({top:0});
  },[auto,station,wrong,done,teamCalled,assignments,mentorReply]);
  async function toggleFullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.current?.requestFullscreen();}catch{/* The viewport-size scene remains usable. */}}
  return <main ref={stage} className="quest-page immersive-quest" onKeyDown={e=>{if(e.key==='Escape')cancelDrag();}}>
    <header className="quest-header"><a className="quest-back" href={home}>← {t.back}</a><div className="quest-header-tools"><a href={es?'/en/quest':'/quest'} hrefLang={es?'en':'es'}>{es?'EN':'ES'}</a><a className="quest-cv" href={cv} download>{t.cv} ↓</a><button ref={soundButton} type="button" className={`sound-toggle ${sound?'is-on':''}`} aria-pressed={sound} aria-label={sound||soundStarting?t.off:t.on} onClick={()=>{if(sound||soundStarting)chooseSilence();else void enableSound();}}><SoundIcon muted={!sound}/><span>{soundStarting?t.audio.starting:sound?t.off:t.on}</span></button></div></header>
    <div className="quest-shell game-stage">
      <div className="quest-heading"><div><p className="quest-eyebrow"><i/> NR / ENGINEERING STUDIO <span>01</span></p><h1>{t.title}<span>.</span></h1><p>{t.subtitle}</p></div><div className="quest-progress" aria-live="polite"><span>{t.progress}</span><strong>{visited.length} <small>/ {places.length}</small></strong><div aria-hidden="true">{places.map((_,i)=><i key={i} className={visited.includes(i)?'filled':''}/>)}</div></div></div>
      <noscript><p className="quest-alert">{es?'La aventura requiere JavaScript. El portfolio y el CV siguen disponibles.':'The quest requires JavaScript. The portfolio and CV remain available.'} <a href={`${home}#work`}>{t.back} ↗</a></p></noscript>
      {!soundChosen&&<section className="sound-welcome" aria-labelledby="sound-welcome-title">
        <div className="sound-welcome-copy"><span className="sound-welcome-icon"><SoundIcon/></span><div><h2 id="sound-welcome-title">{t.audio.title}</h2><p>{savedSound?t.audio.returning:t.audio.intro}</p></div></div>
        <div className="sound-welcome-actions"><button type="button" className="sound-choice sound-choice-primary" disabled={soundStarting} onClick={()=>void enableSound(true)}><SoundIcon/><span>{soundStarting?t.audio.starting:t.audio.play}</span></button><button type="button" className="sound-choice" onClick={()=>chooseSilence(true)}><SoundIcon muted/><span>{t.audio.silent}</span></button></div>
        {audioError&&<p role="status" className="sound-welcome-error">{t.unavailable} {t.audio.retry}</p>}
      </section>}
      <p className="sound-status" role="status">{soundStarting?t.audio.starting:sound?t.audio.active:soundChosen?t.audio.muted:''}</p>
      <div className="game-mode-controls" aria-label={es?'Modo de juego':'Game mode'}><div><span className="game-mode-label">{es?'MODO':'MODE'}</span><button aria-pressed={auto==='manual'} onClick={()=>setAuto('manual')}>Manual</button><button aria-pressed={auto!=='manual'} onClick={()=>{setDialogOpen(true);setAuto(auto==='playing'?'paused':'playing');}}>{auto==='playing'?(es?'Ⅱ Pausar':'Ⅱ Pause'):auto==='paused'?(es?'▶ Reanudar':'▶ Resume'):(es?'▶ Auto / historia':'▶ Auto / story')}</button></div><span className="game-mode-note" role="status">{auto==='playing'?(es?'Historia automática en curso':'Auto story playing'):auto==='paused'?(es?'Pausado · progreso conservado':'Paused · progress preserved'):(es?'Elegí y explorá a tu ritmo':'Choose and explore at your pace')}</span><button className="game-fullscreen" onClick={()=>void toggleFullscreen()}>{fullscreen?(es?'Salir de pantalla completa':'Exit fullscreen'):(es?'Pantalla completa':'Fullscreen')} ⛶</button></div>
      <div className={`mission-board ${shipped?'mission-shipped':alarms.length?'mission-alarm':''}`} aria-label={mission.label}>
        <div className="mission-head"><div><p className="quest-eyebrow">{mission.label}</p><h2>{mission.title}</h2><p>{mission.note}</p></div><span className="mission-status" role="status"><i/>{shipped?mission.shipped:allDone?mission.ready:mission.hold}</span></div>
        <div className="mission-trace">{mission.stages.map((name,i)=><div key={name} data-status={visited.includes(i)?'fixed':alarms.includes(i)?'alarm':'idle'}><span>{String(i+1).padStart(2,'0')} · {name}</span><strong>{visited.includes(i)?`✓ ${mission.fixed[i]}`:alarms.includes(i)?`! ${mission.alarm[i]}`:mission.idle[i]}</strong></div>)}</div>
        <div className="mission-actions"><span>{shipped?t.finish:allDone?mission.ready:mission.gate}</span><button type="button" className="quest-primary" disabled={!allDone||shipped} onClick={()=>{setAuto('manual');release();}}>{mission.release} ↗</button><button type="button" onClick={restart}>{mission.restart}</button><a href={`${home}#work`}>{es?'Saltar a proyectos':'Skip to projects'} ↗</a></div>
      </div>
      <div className="quest-workspace">
        <div ref={world} className="quest-world">
          <div className="map-caption"><span>STUDIO / MAP_01</span><span>{es?'Navegación libre':'Free exploration'}</span></div>
          <div className="quest-map" aria-label={es?'Mapa del estudio con cinco estaciones':'Studio map with five stations'}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="map-image" src="/quest/studio.webp" width={1050} height={700} fetchPriority="high" alt={es?'Estudio pixel art con cuatro mesas de trabajo':'Pixel-art studio with four workstations'}/>
            {places.map((p,i)=><button key={i} ref={el=>{stationButtons.current[i]=el;}} className={`map-pin ${station===i?'active':''} ${visited.includes(i)?'visited':''} ${alarms.includes(i)?'alarm':''}`} style={{left:`${p.x}%`,top:`${p.y}%`}} onClick={()=>{setAuto('manual');select(i,false,true);}} onKeyDown={e=>keys(e,i)} aria-pressed={station===i} aria-label={`${i+1}. ${t.stations[i].name}${visited.includes(i)?`, ${t.completed}`:''}`}><span>{visited.includes(i)?'✓':alarms.includes(i)?'!':`0${i+1}`}</span><small>{t.stations[i].name}</small></button>)}
            <div className="game-actor" style={{left:`${places[station].sx}%`,top:`${places[station].sy}%`}} aria-hidden="true"><span className={`actor-sprite ${walking?'walk':shipped||done?'win':wrong?'alarm':station===3?'talk':'think'} ${walking&&faceLeft?'face-left':''}`}/>{!walking&&<span className={`actor-bubble ${wrong?'warning':''}`}>{shipped?'★':done?'✓':wrong?'!':station===3?'…':'?'}</span>}</div>
            {teamCalled&&<div className={`map-reinforcements ${mentorReply==='good'?'working':''}`} aria-label={team.arrived}>
              <span className={`team-actor trainee ${assignments[0]!==undefined?'assigned':''} ${Object.keys(assignments).length===3&&!done?'consulting':''}`} aria-label={team.roles[0]}/><span className={`team-actor specialist ${assignments[1]!==undefined?'assigned':''}`} aria-label={team.roles[1]}/>
            </div>}
            {station===3&&teamCalled&&selectedDev!==null&&<div className="world-drop-targets">{team.tasks.map((task,i)=>assignments[i]===undefined&&<button key={i} type="button" data-team-task={i} style={{left:`${[28,73,50][i]}%`,top:`${[48,48,70][i]}%`}} aria-label={`${team.assign}: ${task.title}`} onClick={()=>assign(i,selectedDev)}><span>{i+1}</span>{es?['Reproducir','Revisar','Coordinar'][i]:['Reproduce','Review','Coordinate'][i]}</button>)}</div>}
            <button type="button" className="map-companion map-sofi" onClick={()=>{setSofi(!sofi);audio.current?.cue(true);}} aria-label={es?'Sofi, guía del estudio':'Sofi, studio guide'} aria-expanded={sofi} aria-controls="sofi-tip">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/quest/sofi.svg" width="48" height="48" alt=""/><span>Sofi</span>
            </button>
            <button type="button" className="map-companion map-cat" onPointerEnter={e=>{if(e.pointerType==='mouse')spinCat();}} onFocus={spinCat} onClick={spinCat} aria-label={es?'Hacer girar al gato Oo Ee A E A':'Make Oo Ee A E A Cat spin'}><span aria-hidden="true" className={`cat-sprite ${catSpin?'spinning':''}`}/><span>Oo Ee Cat</span></button>
          </div>
          <div className="map-footer"><p>{t.intro}</p>{!dialogOpen&&<p className="map-start-tip">{es?'Tocá una estación para empezar, o elegí Auto / historia.':'Tap a station to begin, or choose Auto / story.'}</p>}<button ref={guideButton} className="ask-nahuel" type="button" onClick={()=>{if(auto==='playing')setAuto('paused');setGuide(true);}}><span aria-hidden="true">?</span>{t.ask} ↗</button>
            <div id="sofi-tip" hidden={!sofi} className="sofi-help"><p>{es?'¡Hola! Empezá por Discovery. Si preferís ir directo a lo técnico, te dejo el flujo de IA y el ejemplo ejecutable.':'Hi! Start with Discovery. If you prefer the technical details, here is the AI workflow and runnable example.'}</p><a href={`${home}#ai-workflow`}>AI Engineering ↗</a></div>
            <p className="cat-reply" aria-live="polite">{catSpin?(es?'Oo ee a e a... ¡inspección de calidad!':'Oo ee a e a… quality inspection!'):''}</p>
          </div>
        </div>
        <div ref={stationPanel} className="quest-station rpg-dialogue" hidden={!dialogOpen} aria-label={current.name} onPointerDown={()=>{if(auto==='playing')setAuto('manual');}} onKeyDown={()=>{if(auto==='playing')setAuto('manual');}}>
          <div className="station-header"><span>{station===3?'TEAM / NAHUEL':'NAHUEL / STUDIO'} · 0{station+1}</span><span className={done?'station-done':''}>{done?`✓ ${t.completed}`:current.name}</span><button type="button" className="return-map" onClick={()=>{setAuto('manual');setDialogOpen(false);stationButtons.current[station]?.focus({preventScroll:true});}}>{es?'Cerrar diálogo':'Close dialogue'} ×</button></div>
          <div className="station-body" key={station}>
            {auto!=='manual'&&storyLine&&<p className="auto-story-line" role="status">▶ {es?'Decisión de Nahue':'Nahuel’s decision'}: {storyLine}</p>}
            <p className="quest-eyebrow">{current.name}</p><h2>{current.title}</h2><p>{current.brief}</p>
            {station<3?<div className="station-choices">{current.choices.map((choice,i)=><button key={choice} disabled={done} onClick={()=>complete(i===current.correct)}><span>{String.fromCharCode(65+i)}</span>{choice}</button>)}</div>:station===3?<div className="team-lab">
              {!teamCalled?<button className="quest-primary" onClick={callTeam}>{team.call} +</button>:<><p className="quest-eyebrow">{team.arrived}</p><div className="team-members">{team.roles.map((role,i)=><button type="button" className={`team-drag-card ${selectedDev===i?'selected':''}`} key={role} aria-pressed={selectedDev===i} onPointerDown={e=>dragBegin(e,i)} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={cancelDrag} onClick={()=>selectDev(i)}><span aria-hidden="true" className={`team-card-sprite person-${i}`}/><strong>{role}</strong><small>{team.capacity[i]}</small></button>)}</div><p className="team-note">{team.note} · {es?'Arrastrá un personaje a una tarea, o elegilo y tocá el destino. Escape cancela.':'Drag a character onto a task, or select one and tap the destination. Escape cancels.'}</p><div className="team-tasks">{team.tasks.map((task,i)=><div key={task.title} data-team-task={i} className={selectedDev!==null&&assignments[i]===undefined?'drop-ready':''}><strong>{task.title}</strong>{assignments[i]!==undefined?<p className="team-done">✓ {team.roles[assignments[i]!]} · {task.result}</p>:<><button type="button" className="team-drop" disabled={selectedDev===null} onClick={()=>{if(selectedDev!==null)assign(i,selectedDev);}}>{selectedDev===null?(es?'Elegí un compañero':'Choose a teammate'):`${team.assign} ${team.roles[selectedDev]}`} ↗</button>{assignmentError===i&&<p className="team-hint" role="status">{team.retry} {task.hint}</p>}</>}</div>)}</div>{Object.keys(assignments).length===team.tasks.length&&<div className="mentor-call"><p className="quest-eyebrow">{team.consult} !</p><p>{team.blocked}</p><div className="station-choices">{team.mentoring.map((choice,i)=><button key={choice} disabled={done} onClick={()=>mentor(i===1)}><span>{String.fromCharCode(65+i)}</span>{choice}</button>)}</div>{mentorReply&&<p role="status" className={mentorReply==='good'?'team-done':'team-hint'}>{mentorReply==='good'?team.good:team.bad}</p>}</div>}</>}
            </div>:<><p className="quest-eyebrow test-label">{t.testLabel}</p><ul className="quest-checks" aria-live="polite">{checks.map((check,i)=><li key={check.en}><span>{check[language]}</span><b className={results?.[i]===true?'pass':results?.[i]===false?'fail':''}>{results?.[i]===true?'PASS':results?.[i]===false?'FAIL':t.testPending}</b></li>)}</ul><button className="quest-primary" type="button" onClick={run} disabled={running||done}>{running?(es?'Verificando…':'Checking…'):t.run} ↗</button></>}
            {(done||wrong)&&<div className={`station-feedback ${done?'success':'error'}`} role="status"><strong>{done?`✓ ${t.completed}`:es?'Probá otra decisión':'Try another decision'}</strong><p className="mission-dialogue">{done?mission.success[station]:mission.feedback[station]}</p><p>{done?current.explanation:current.retry}</p></div>}
            <a className="station-evidence" href={`${home}${current.anchor}`}>{t.evidence} <strong>{current.reference} ↗</strong></a>
          </div>
          <div className="station-navigation"><button disabled={station===0} onClick={()=>select(station-1,false,true)}>← {t.previous}</button>{station===places.length-1?<a href={`${home}#work`}>{es?'Ver proyectos':'See projects'} ↗</a>:<button className="quest-primary" onClick={()=>select(station+1,false,true)}>{t.next} →</button>}</div>
        </div>
      </div>
      <div className="quest-bottom"><p>{shipped?t.finish:allDone?mission.ready:t.welcome}</p><a href={`${home}#work`}>{t.back} ↗</a></div><p className="quest-credit">{es?'Arte generado con IA · avatar inspirado en mi aspecto de diciembre de 2026 · música sintetizada original, opcional.':'AI-generated artwork · avatar based on my December 2026 appearance · original optional synthesized music.'}</p>
    </div>
    {draggingDev&&<span aria-hidden="true" className={`drag-ghost team-card-sprite person-${draggingDev.person}`} style={{left:draggingDev.x,top:draggingDev.y}}/>}
    {guide&&<QuestGuide language={language} home={home} cv={cv} onClose={()=>{setGuide(false);requestAnimationFrame(()=>guideButton.current?.focus());}}/>}
  </main>;
}
