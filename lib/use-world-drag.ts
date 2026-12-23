import { useRef, useState, type PointerEvent, type KeyboardEvent, type RefObject } from 'react';

type Point={x:number;y:number};
export type DragSound = 'grab'|'step'|'drop';
export function useWorldDrag(scene:RefObject<HTMLDivElement|null>, onMove:()=>void, sound:(kind:DragSound)=>void) {
  const [positions,setPositions]=useState<Record<string,Point>>({});
  const [moving,setMoving]=useState<string|null>(null);
  const start=useRef<{id:string;x:number;y:number;origin:Point;dragged:boolean;last:Point;distance:number;lastStep:number}|null>(null);
  const suppress=useRef<string|null>(null);

  function bounded(p:Point) {
    const r=scene.current?.getBoundingClientRect();
    const portrait=!!r&&r.width/r.height<0.8;
    const x=Math.min(90,Math.max(10,p.x));
    let y=Math.min(96,Math.max(portrait?38:45,p.y));
    // Keep feet on the floor, not through the desks.
    if(x<33||x>69) {
      if(portrait&&y>46&&y<65)y=y<55?46:65;
      if(!portrait&&y>52&&y<86)y=y<69?52:86;
    }
    return {x,y};
  }
  function put(id:string,p:Point) {setPositions(old=>({...old,[id]:bounded(p)}));}
  function clear(id?:string) {
    setPositions(old=>{if(!id)return {};const next={...old};delete next[id];return next;});
  }
  function bindings(id:string, click?:()=>void) {
    return {
      onDragStart:(e:React.DragEvent<HTMLButtonElement>)=>e.preventDefault(),
      onPointerDown:(e:PointerEvent<HTMLButtonElement>)=>{
        if(e.button!==0||!scene.current)return;
        const r=scene.current.getBoundingClientRect(), b=e.currentTarget.getBoundingClientRect();
        suppress.current=null;
        const origin=positions[id]??{x:(b.left+b.width/2-r.left)/r.width*100,y:(b.bottom-r.top)/r.height*100};
        start.current={id,x:e.clientX,y:e.clientY,dragged:false,origin,last:origin,distance:0,lastStep:0};
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove:(e:PointerEvent<HTMLButtonElement>)=>{
        const s=start.current,r=scene.current?.getBoundingClientRect();
        if(!s||s.id!==id||!r)return;
        if(Math.hypot(e.clientX-s.x,e.clientY-s.y)<7&&!s.dragged)return;
        if(!s.dragged){s.dragged=true;setMoving(id);onMove();sound('grab');}
        const next=bounded({x:s.origin.x+(e.clientX-s.x)/r.width*100,y:s.origin.y+(e.clientY-s.y)/r.height*100});
        s.distance+=Math.hypot((next.x-s.last.x)*r.width/100,(next.y-s.last.y)*r.height/100);
        s.last=next;
        if(s.distance>=22&&performance.now()-s.lastStep>=135){sound('step');s.lastStep=performance.now();s.distance=0;}
        put(id,next);
      },
      onPointerUp:()=>{
        if(start.current?.dragged){suppress.current=id;sound('drop');}
        start.current=null;setMoving(null);
      },
      onPointerCancel:()=>{start.current=null;setMoving(null);},
      onClick:()=>{if(suppress.current===id){suppress.current=null;return;}click?.();},
      onKeyDown:(e:KeyboardEvent<HTMLButtonElement>)=>{
        const offsets:Record<string,Point>={ArrowLeft:{x:-4,y:0},ArrowRight:{x:4,y:0},ArrowUp:{x:0,y:-4},ArrowDown:{x:0,y:4}};
        const offset=offsets[e.key],r=scene.current?.getBoundingClientRect();
        if(!offset||!r)return;
        e.preventDefault();onMove();
        const b=e.currentTarget.getBoundingClientRect();
        const p=positions[id]??{x:(b.left+b.width/2-r.left)/r.width*100,y:(b.bottom-r.top)/r.height*100};
        const next=bounded({x:p.x+offset.x,y:p.y+offset.y});
        if(next.x!==p.x||next.y!==p.y)sound('step');
        put(id,next);
      },
    };
  }
  function style(id:string){const p=positions[id];return p?{'--x':`${p.x}%`,'--y':`${p.y}%`,'--mx':`${p.x}%`,'--my':`${p.y}%`,left:`${p.x}%`,top:`${p.y}%`} as React.CSSProperties:undefined;}
  return {bindings,style,clear,put,moving};
}
