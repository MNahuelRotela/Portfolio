export type Rect = {x:number;y:number;width:number;height:number};
export type Obstacle = {rect:Rect;weight:number};
export type Point = {x:number;y:number};

const margin=8;
export function clampPanel(point:Point,width:number,height:number,sceneWidth:number,sceneHeight:number):Point {
  const maxX=Math.max(margin,sceneWidth-width-margin);
  const maxY=Math.max(58,sceneHeight-height-margin);
  return {x:Math.min(maxX,Math.max(margin,point.x)),y:Math.min(maxY,Math.max(58,point.y))};
}

function intersection(a:Rect,b:Rect) {
  return Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*
    Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
}

// Evaluate the actual occupied rectangles, including anchors next to obstacles.
export function choosePanelPosition(width:number,height:number,sceneWidth:number,sceneHeight:number,obstacles:Obstacle[],previous?:Point):Point {
  const xs=[margin,sceneWidth-width-margin,(sceneWidth-width)/2,sceneWidth*0.25-width/2,sceneWidth*0.75-width/2];
  const ys=[58,sceneHeight-height-margin,(sceneHeight-height)/2,sceneHeight*0.25-height/2,sceneHeight*0.75-height/2];
  for(const {rect} of obstacles){
    xs.push(rect.x-width-12,rect.x+rect.width+12);
    ys.push(rect.y-height-12,rect.y+rect.height+12);
  }
  const candidates:Point[]=[];
  if(previous)candidates.push(clampPanel(previous,width,height,sceneWidth,sceneHeight));
  for(const x of xs)for(const y of ys)candidates.push(clampPanel({x,y},width,height,sceneWidth,sceneHeight));
  const overlap=(point:Point)=>obstacles.reduce((score,{rect,weight})=>score+intersection({...point,width,height},rect)*weight,0)/(width*height);
  const preferred=previous?clampPanel(previous,width,height,sceneWidth,sceneHeight):{x:sceneWidth-width-margin,y:sceneHeight-height-margin};
  let best=candidates[0],bestScore=Infinity;
  for(const p of candidates){
    const distance=Math.hypot(p.x-preferred.x,p.y-preferred.y)/Math.hypot(sceneWidth,sceneHeight);
    const score=overlap(p)+distance*0.07;
    if(score<bestScore){best=p;bestScore=score;}
  }
  // Keep the existing position when it is already clear, rather than jumping
  // in response to every small sprite animation or caption change.
  if(previous&&overlap(preferred)<=overlap(best)+0.012)return preferred;
  return best;
}
