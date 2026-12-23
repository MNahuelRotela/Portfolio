"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Language } from '../content/portfolio';
import { questCopy } from '../content/quest';
import { teamCopy } from '../content/quest-team';
import { checks } from '../lib/compensation';
import type { QuestAudio } from '../lib/quest-audio';
import QuestGuide from './QuestGuide';

const places = [{ x: 28, y: 54, sx: 35, sy: 55 }, { x: 73, y: 54, sx: 65, sy: 55 }, { x: 25, y: 82, sx: 40, sy: 89 }, { x: 50, y: 71, sx: 48, sy: 79 }, { x: 77, y: 82, sx: 60, sy: 89 }];
const soundKey = 'nr-quest-sound';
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
  const [mentorReply, setMentorReply] = useState<'good'|'bad'|null>(null);
  const [results, setResults] = useState<boolean[] | null>(null);
  const [sound, setSound] = useState(false);
  const [savedSound, setSavedSound] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [guide, setGuide] = useState(false);
  const [sofi, setSofi] = useState(false);
  const [catSpin, setCatSpin] = useState(false);
  const catTimer = useRef<number | undefined>(undefined);
  const checkTimer = useRef<number | undefined>(undefined);
  const lastCat = useRef(0);
  const audio = useRef<QuestAudio | null>(null);
  const pending = useRef(false);
  const audioRequest = useRef(0);
  const mounted = useRef(true);
  const stationButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const stationPanel = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const guideButton = useRef<HTMLButtonElement>(null);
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
    function stop() { audioRequest.current++; audio.current?.stop(); audio.current=null; pending.current=false; if(mounted.current) setSound(false); }
    function hide() { if (document.hidden) stop(); }
    window.addEventListener('pagehide',stop);
    document.addEventListener('visibilitychange',hide);
    return () => { mounted.current=false; window.clearTimeout(catTimer.current); window.clearTimeout(checkTimer.current); window.removeEventListener('pagehide',stop); document.removeEventListener('visibilitychange',hide); stop(); };
  }, []);
  useEffect(() => { currentLevel.current=level;audio.current?.intensity(level); },[level]);

  async function toggleSound() {
    if(audio.current || pending.current) {
      audioRequest.current++; pending.current=false; audio.current?.stop(); audio.current=null; setSound(false); setSavedSound(false);
      try{localStorage.setItem(soundKey,'off');}catch{} return;
    }
    // Request a fresh gesture on each visit, even when the last preference was on.
    const request=++audioRequest.current; pending.current=true; setAudioError(false);
    try {
      const { QuestAudio }=await import('../lib/quest-audio');
      if(!mounted.current||request!==audioRequest.current||document.hidden) return;
      const engine=new QuestAudio(); audio.current=engine;
      await engine.start(currentLevel.current);
      if(!mounted.current||request!==audioRequest.current){engine.stop();return;}
      setSound(true); setSavedSound(true); try{localStorage.setItem(soundKey,'on');}catch{}
    } catch { if(request===audioRequest.current){audio.current?.stop();audio.current=null;setAudioError(true);setSound(false);} }
    finally {if(request===audioRequest.current)pending.current=false;}
  }
  function select(index: number, focus=false, reveal=false) {
    setStation(index);
    if(focus) stationButtons.current[index]?.focus();
    if(reveal&&window.matchMedia('(max-width:760px)').matches)requestAnimationFrame(()=>stationPanel.current?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  }
  function keys(e: KeyboardEvent, index: number) {
    const n=places.length;
    const target=e.key==='Home'?0:e.key==='End'?n-1:e.key==='ArrowRight'?(index+1)%n:e.key==='ArrowLeft'?(index+n-1)%n:e.key==='ArrowDown'?(index+2)%n:e.key==='ArrowUp'?(index+n-2)%n:null;
    if(target!==null){e.preventDefault();select(target,true);}
  }
  function complete(success: boolean, index=station) {
    setAlarms(old=>success?old.filter(i=>i!==index):old.includes(index)?old:[...old,index]); audio.current?.cue(success);
    if(success)setVisited(old=>old.includes(index)?old:[...old,index]);
  }
  function run() {
    if(running)return;
    setRunning(true);setResults(null);const outcome=checks.map(check=>check.test());
    let i=0;
    const reveal=()=>{i++;setResults(outcome.slice(0,i));if(i===outcome.length){setRunning(false);complete(outcome.every(Boolean),4);}else checkTimer.current=window.setTimeout(reveal,170);};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setResults(outcome);setRunning(false);complete(outcome.every(Boolean),4);}else checkTimer.current=window.setTimeout(reveal,170);
  }
  function assign(task: number, person: number) {
    if(team.tasks[task].correct!==person){setAssignmentError(task);complete(false,3);return;}
    setAssignmentError(null); const updated={...assignments,[task]:person};setAssignments(updated);audio.current?.cue(true);
    if(Object.keys(updated).length===team.tasks.length)setAlarms(old=>old.filter(i=>i!==3));
  }
  function mentor(success:boolean) {setMentorReply(success?'good':'bad');complete(success,3);}
  function restart() {window.clearTimeout(checkTimer.current);setRunning(false);setVisited([]);setAlarms([]);setResults(null);setShipped(false);setTeamCalled(false);setAssignments({});setAssignmentError(null);setMentorReply(null);select(0,true);}
  function spinCat() {
    const now=Date.now(); if(now-lastCat.current<1800)return;
    lastCat.current=now;setCatSpin(true);audio.current?.catCue();
    catTimer.current=window.setTimeout(()=>setCatSpin(false),1500);
  }
  return <main className="quest-page">
    <header className="quest-header"><a className="quest-back" href={home}>← {t.back}</a><div className="quest-header-tools"><a href={es?'/en/quest':'/quest'} hrefLang={es?'en':'es'}>{es?'EN':'ES'}</a><a className="quest-cv" href={cv} download>{t.cv} ↓</a><button type="button" className={`sound-toggle ${sound?'is-on':''}`} aria-pressed={sound} aria-label={sound?t.off:t.on} onClick={()=>void toggleSound()}><span aria-hidden="true">{sound?'♪':'×'}</span> {t.sound} {sound?'ON':'OFF'}</button></div></header>
    <div className="quest-shell">
      <div className="quest-heading"><div><p className="quest-eyebrow"><i/> NR / ENGINEERING STUDIO <span>01</span></p><h1>{t.title}<span>.</span></h1><p>{t.subtitle}</p></div><div className="quest-progress" aria-live="polite"><span>{t.progress}</span><strong>{visited.length} <small>/ {places.length}</small></strong><div aria-hidden="true">{places.map((_,i)=><i key={i} className={visited.includes(i)?'filled':''}/>)}</div></div></div>
      <noscript><p className="quest-alert">{es?'La aventura requiere JavaScript. El portfolio y el CV siguen disponibles.':'The quest requires JavaScript. The portfolio and CV remain available.'} <a href={`${home}#work`}>{t.back} ↗</a></p></noscript>
      {audioError&&<p role="status" className="quest-alert">{t.unavailable}</p>}
      <div className={`mission-board ${shipped?'mission-shipped':alarms.length?'mission-alarm':''}`} aria-label={mission.label}>
        <div className="mission-head"><div><p className="quest-eyebrow">{mission.label}</p><h2>{mission.title}</h2><p>{mission.note}</p></div><span className="mission-status" role="status"><i/>{shipped?mission.shipped:allDone?mission.ready:mission.hold}</span></div>
        <div className="mission-trace">{mission.stages.map((name,i)=><div key={name} data-status={visited.includes(i)?'fixed':alarms.includes(i)?'alarm':'idle'}><span>{String(i+1).padStart(2,'0')} · {name}</span><strong>{visited.includes(i)?`✓ ${mission.fixed[i]}`:alarms.includes(i)?`! ${mission.alarm[i]}`:mission.idle[i]}</strong></div>)}</div>
        <div className="mission-actions"><span>{shipped?t.finish:allDone?mission.ready:mission.gate}</span><button type="button" className="quest-primary" disabled={!allDone||shipped} onClick={()=>{setShipped(true);audio.current?.cue(true);}}>{mission.release} ↗</button><button type="button" onClick={restart}>{mission.restart}</button><a href={`${home}#work`}>{es?'Saltar a proyectos':'Skip to projects'} ↗</a></div>
      </div>
      <div className="quest-workspace">
        <div ref={world} className="quest-world">
          <div className="map-caption"><span>STUDIO / MAP_01</span><span>{es?'Navegación libre':'Free exploration'}</span></div>
          <div className="quest-map" aria-label={es?'Mapa del estudio con cinco estaciones':'Studio map with five stations'}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="map-image" src="/quest/studio.webp" width={1050} height={700} fetchPriority="high" alt={es?'Estudio pixel art con cuatro mesas de trabajo':'Pixel-art studio with four workstations'}/>
            {places.map((p,i)=><button key={i} ref={el=>{stationButtons.current[i]=el;}} className={`map-pin ${station===i?'active':''} ${visited.includes(i)?'visited':''} ${alarms.includes(i)?'alarm':''}`} style={{left:`${p.x}%`,top:`${p.y}%`}} onClick={()=>select(i,false,true)} onKeyDown={e=>keys(e,i)} aria-pressed={station===i} aria-label={`${i+1}. ${t.stations[i].name}${visited.includes(i)?`, ${t.completed}`:''}`}><span>{visited.includes(i)?'✓':alarms.includes(i)?'!':`0${i+1}`}</span><small>{t.stations[i].name}</small></button>)}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="map-avatar" src="/quest/nahuel-avatar.webp" width={182} height={400} style={{left:`${places[station].sx}%`,top:`${places[station].sy}%`}} alt="" />
            {teamCalled&&<div className={`map-reinforcements ${mentorReply==='good'?'working':''}`} aria-label={team.arrived}>
              {/* eslint-disable @next/next/no-img-element */}
              <img src="/quest/dev-trainee.svg" width="32" height="48" alt={team.roles[0]}/><img src="/quest/dev-specialist.svg" width="32" height="48" alt={team.roles[1]}/>
              {/* eslint-enable @next/next/no-img-element */}
            </div>}
            <button type="button" className="map-companion map-sofi" onClick={()=>{setSofi(!sofi);audio.current?.cue(true);}} aria-label={es?'Sofi, guía del estudio':'Sofi, studio guide'} aria-expanded={sofi} aria-controls="sofi-tip">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/quest/sofi.svg" width="48" height="48" alt=""/><span>Sofi</span>
            </button>
            <button type="button" className="map-companion map-cat" onPointerEnter={e=>{if(e.pointerType==='mouse')spinCat();}} onFocus={spinCat} onClick={spinCat} aria-label={es?'Hacer girar al gato Oo Ee A E A':'Make Oo Ee A E A Cat spin'}><span aria-hidden="true" className={`cat-sprite ${catSpin?'spinning':''}`}/><span>Oo Ee Cat</span></button>
          </div>
          <div className="map-footer"><p>{t.intro}</p><button ref={guideButton} className="ask-nahuel" type="button" onClick={()=>setGuide(true)}><span aria-hidden="true">?</span>{t.ask} ↗</button>
            <div id="sofi-tip" hidden={!sofi} className="sofi-help"><p>{es?'¡Hola! Empezá por Discovery. Si preferís ir directo a lo técnico, te dejo el flujo de IA y el ejemplo ejecutable.':'Hi! Start with Discovery. If you prefer the technical details, here is the AI workflow and runnable example.'}</p><a href={`${home}#ai-workflow`}>AI Engineering ↗</a></div>
            <p className="cat-reply" aria-live="polite">{catSpin?(es?'Oo ee a e a... ¡inspección de calidad!':'Oo ee a e a… quality inspection!'):''}</p>
          </div>
          {savedSound&&!sound&&<p className="sound-hint">{es?'Tu preferencia anterior era sonido activo. Tocá el control para reanudarlo.':'Your last sound preference was on. Tap the control to resume.'}</p>}
        </div>
        <div ref={stationPanel} className="quest-station" aria-label={current.name}>
          <div className="station-header"><span>STATION / 0{station+1}</span><button type="button" className="return-map" onClick={()=>{world.current?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});stationButtons.current[station]?.focus({preventScroll:true});}}>{es?'← Mapa':'← Map'}</button><span className={done?'station-done':''}>{done?`✓ ${t.completed}`:current.name}</span></div>
          <div className="station-body" key={station}>
            <p className="quest-eyebrow">{current.name}</p><h2>{current.title}</h2><p>{current.brief}</p>
            {station<3?<div className="station-choices">{current.choices.map((choice,i)=><button key={choice} disabled={done} onClick={()=>complete(i===current.correct)}><span>{String.fromCharCode(65+i)}</span>{choice}</button>)}</div>:station===3?<div className="team-lab">
              {!teamCalled?<button className="quest-primary" onClick={()=>{setTeamCalled(true);audio.current?.cue(true);}}>{team.call} +</button>:<><p className="quest-eyebrow">{team.arrived}</p><div className="team-members">{team.roles.map((role,i)=><div key={role}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={['/quest/dev-trainee.svg','/quest/dev-specialist.svg','/quest/nahuel-avatar.webp'][i]} alt="" width="32" height="48"/><strong>{role}</strong><small>{team.capacity[i]}</small></div>)}</div><p className="team-note">{team.note}</p><div className="team-tasks">{team.tasks.map((task,i)=><div key={task.title}><strong>{task.title}</strong>{assignments[i]!==undefined?<p className="team-done">✓ {team.roles[assignments[i]!]} · {task.result}</p>:<><label htmlFor={`assign-${i}`}>{team.assign}</label><select id={`assign-${i}`} value="" onChange={e=>{if(e.target.value!=='')assign(i,Number(e.target.value));}}><option value="">— {team.assign} —</option>{team.roles.map((role,j)=><option value={j} key={role}>{role}</option>)}</select>{assignmentError===i&&<p className="team-hint" role="status">{team.retry} {task.hint}</p>}</>}</div>)}</div>{Object.keys(assignments).length===team.tasks.length&&<div className="mentor-call"><p className="quest-eyebrow">{team.consult} !</p><p>{team.blocked}</p><div className="station-choices">{team.mentoring.map((choice,i)=><button key={choice} disabled={done} onClick={()=>mentor(i===1)}><span>{String.fromCharCode(65+i)}</span>{choice}</button>)}</div>{mentorReply&&<p role="status" className={mentorReply==='good'?'team-done':'team-hint'}>{mentorReply==='good'?team.good:team.bad}</p>}</div>}</>}
            </div>:<><p className="quest-eyebrow test-label">{t.testLabel}</p><ul className="quest-checks" aria-live="polite">{checks.map((check,i)=><li key={check.en}><span>{check[language]}</span><b className={results?.[i]===true?'pass':results?.[i]===false?'fail':''}>{results?.[i]===true?'PASS':results?.[i]===false?'FAIL':t.testPending}</b></li>)}</ul><button className="quest-primary" type="button" onClick={run} disabled={running||done}>{running?(es?'Verificando…':'Checking…'):t.run} ↗</button></>}
            {(done||wrong)&&<div className={`station-feedback ${done?'success':'error'}`} role="status"><strong>{done?`✓ ${t.completed}`:es?'Probá otra decisión':'Try another decision'}</strong><p className="mission-dialogue">{done?mission.success[station]:mission.feedback[station]}</p><p>{done?current.explanation:current.retry}</p></div>}
            <a className="station-evidence" href={`${home}${current.anchor}`}>{t.evidence} <strong>{current.reference} ↗</strong></a>
          </div>
          <div className="station-navigation"><button disabled={station===0} onClick={()=>select(station-1,false,true)}>← {t.previous}</button>{station===places.length-1?<a href={`${home}#work`}>{es?'Ver proyectos':'See projects'} ↗</a>:<button className="quest-primary" onClick={()=>select(station+1,false,true)}>{t.next} →</button>}</div>
        </div>
      </div>
      <div className="quest-bottom"><p>{shipped?t.finish:allDone?mission.ready:t.welcome}</p><a href={`${home}#work`}>{t.back} ↗</a></div><p className="quest-credit">{es?'Arte generado con IA · avatar inspirado en mi aspecto de diciembre de 2026 · música sintetizada original, opcional.':'AI-generated artwork · avatar based on my December 2026 appearance · original optional synthesized music.'}</p>
    </div>
    {guide&&<QuestGuide language={language} home={home} cv={cv} onClose={()=>{setGuide(false);requestAnimationFrame(()=>guideButton.current?.focus());}}/>}
  </main>;
}
