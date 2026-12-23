"use client";

import { useLayoutEffect, useRef, type ReactNode, type RefObject, type PointerEvent, type KeyboardEvent } from 'react';
import { clampPanel, choosePanelPosition, type Point, type Obstacle } from '../lib/quest-panel-layout';

type Props = {
  scene:RefObject<HTMLDivElement|null>;
  panelRef?:RefObject<HTMLDivElement|null>;
  name:string;
  className:string;
  language:'es'|'en';
  hidden?:boolean;
  children:ReactNode;
  sceneKey:string;
  id?:string;
  role?:string;
  onAction?:()=>void;
  resetKey?:number;
};

export default function QuestFloatingPanel({scene,panelRef,name,className,language,hidden,children,sceneKey,id,role,onAction,resetKey=0}:Props) {
  const local=useRef<HTMLDivElement>(null);
  const ref=panelRef??local;
  const position=useRef<Point|undefined>(undefined);
  const manual=useRef<Point|undefined>(undefined);
  const drag=useRef<{x:number;y:number;at:Point;pointer:number}|null>(null);
  const es=language==='es';
  const previousReset=useRef(resetKey);

  function apply(point:Point) {
    const room=scene.current, panel=ref.current;
    if(!room||!panel||panel.hidden)return;
    const p=clampPanel(point,panel.offsetWidth,panel.offsetHeight,room.clientWidth,room.clientHeight);
    if(position.current?.x===p.x&&position.current?.y===p.y&&panel.dataset.placed)return;
    position.current=p;
    panel.style.setProperty('--panel-x',`${p.x}px`);
    panel.style.setProperty('--panel-y',`${p.y}px`);
    panel.dataset.placed='true';
  }

  function place() {
    const room=scene.current,panel=ref.current;
    if(!room||!panel||panel.hidden||drag.current)return;
    if(manual.current){apply({x:manual.current.x*room.clientWidth,y:manual.current.y*room.clientHeight});return;}
    const bounds=room.getBoundingClientRect();
    const groups:Array<[string,number]>=[
      ['.world-team-person,.team-talk',24],
      ['.world-actor,.world-sofi,.world-cat',28],
      ['.world-drop-targets button,.world-cat-ticket,.world-interview-tip,.actor-ask',60],
      ['.world-pin.active,.monitor-screen',12],
      ['.world-pin,.studio-tool,.studio-menu[open]>div,.studio-ask-fallback,.auto-paused-note',8],
      ['.world-bubble[data-placed],.narration-caption[data-placed]',6],
    ];
    const obstacles:Obstacle[]=[];
    const seen=new Set<Element>();
    // Keep eyes, faces and companion sprites clear even when there is room
    // to overlap the empty transparent lower edges of an atlas cell.
    for(const actor of room.querySelectorAll('.world-actor,.world-team-member,.world-sofi,.world-cat')){
      const r=actor.getBoundingClientRect();
      if(!r.width||!r.height)continue;
      const companion=actor.matches('.world-sofi,.world-cat');
      const width=r.width*(companion ? .9 : .7),height=r.height*(companion ? .85 : .43);
      obstacles.push({rect:{x:r.left-bounds.left+(r.width-width)/2-8,y:r.top-bounds.top-8,width:width+16,height:height+16},weight:125});
    }
    for(const [selector,weight] of groups){
      for(const item of room.querySelectorAll(selector)){
        if(item===panel||panel.contains(item)||seen.has(item))continue;
        const r=item.getBoundingClientRect();
        if(!r.width||!r.height)continue;
        seen.add(item);
        obstacles.push({rect:{x:r.left-bounds.left-7,y:r.top-bounds.top-7,width:r.width+14,height:r.height+14},weight});
      }
    }
    apply(choosePanelPosition(panel.offsetWidth,panel.offsetHeight,room.clientWidth,room.clientHeight,obstacles,position.current));
  }

  useLayoutEffect(()=>{
    if(hidden)return;
    let frame=0;
    const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(place);};
    let cleanup=()=>{};
    const attach=()=>{
      const room=scene.current,panel=ref.current;
      if(!room||!panel)return;
      if(previousReset.current!==resetKey){position.current=undefined;manual.current=undefined;previousReset.current=resetKey;}
      // Parent refs may not be attached during the child's first layout effect.
      const resize=new ResizeObserver(update);resize.observe(room);resize.observe(panel);
      const changes=new MutationObserver(records=>{
        if(records.some(record=>!panel.contains(record.target)&&!(record.target instanceof Element&&record.target.closest('.quest-floating-panel'))))update();
      });
      changes.observe(room,{attributes:true,attributeFilter:['class','style','hidden'],childList:true,subtree:true});
      room.addEventListener('transitionend',update);
      place();
      cleanup=()=>{resize.disconnect();changes.disconnect();room.removeEventListener('transitionend',update);};
    };
    if(scene.current)attach();else frame=requestAnimationFrame(attach);
    return ()=>{cleanup();cancelAnimationFrame(frame);};
    // The effect reads current DOM geometry and keeps manual placement in refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[scene,ref,sceneKey,hidden,resetKey]);

  function remember(point:Point) {
    const room=scene.current;
    if(!room)return;
    apply(point);
    const p=position.current;
    if(p)manual.current={x:p.x/room.clientWidth,y:p.y/room.clientHeight};
  }
  function begin(e:PointerEvent<HTMLButtonElement>) {
    if(e.button!==0||!position.current)return;
    e.stopPropagation();
    drag.current={x:e.clientX,y:e.clientY,at:position.current,pointer:e.pointerId};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:PointerEvent<HTMLButtonElement>){
    const start=drag.current;
    if(!start||start.pointer!==e.pointerId)return;
    e.stopPropagation();remember({x:start.at.x+e.clientX-start.x,y:start.at.y+e.clientY-start.y});
  }
  function end(e:PointerEvent<HTMLButtonElement>){e.stopPropagation();drag.current=null;}
  function keys(e:KeyboardEvent<HTMLButtonElement>){
    const offsets:Record<string,Point>={ArrowLeft:{x:-24,y:0},ArrowRight:{x:24,y:0},ArrowUp:{x:0,y:-24},ArrowDown:{x:0,y:24}};
    const p=position.current,offset=offsets[e.key];
    if(!p||!offset)return;
    e.preventDefault();e.stopPropagation();remember({x:p.x+offset.x,y:p.y+offset.y});
  }
  function reset(){manual.current=undefined;position.current=undefined;place();}
  return <div id={id} ref={ref} role={role} aria-label={name} hidden={hidden} className={`${className} quest-floating-panel`} onClickCapture={e=>{if(e.target instanceof Element&&e.target.closest('button,a,summary')&&!e.target.closest('.panel-grip-row'))onAction?.();}}>
    <div className="panel-grip-row">
      <button type="button" className="panel-grip" title={es?'Arrastrar panel o usar flechas':'Drag panel or use arrow keys'} aria-label={es?`Mover ${name} (flechas)`:`Move ${name} (arrow keys)`} onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onKeyDown={keys}>⠿ <span>{es?'Mover':'Move'}</span></button>
      <button type="button" className="panel-reset" title={es?'Volver a posición automática':'Restore automatic placement'} aria-label={es?`Reposicionar ${name}`:`Reposition ${name}`} onPointerDown={e=>e.stopPropagation()} onClick={reset}>↺</button>
    </div>
    {children}
  </div>;
}
