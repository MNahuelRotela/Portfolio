"""Exercise audible narration, scene movement and exact atlas boundaries."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get("QUEST_BASE","http://127.0.0.1:2404")
CHROME=os.environ.get("QUEST_CHROME",r"C:\Program Files\Google\Chrome\Application\chrome.exe")
OUT=Path("tmp"); OUT.mkdir(exist_ok=True)
PROBE="""
window.trace={voices:0, endings:0, gains:[], oscillators:0, context:null, meter:null};
const AC=AudioContext; window.AudioContext=class extends AC{
 constructor(...a){super(...a);trace.context=this;}
 createGain(){const g=super.createGain(),f=g.gain.setTargetAtTime.bind(g.gain);g.gain.setTargetAtTime=(x,t,d)=>{trace.gains.push(x);return f(x,t,d);};return g;}
 createOscillator(){trace.oscillators++;return super.createOscillator();}
};
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...args){
 if(this instanceof AudioBufferSourceNode && dest instanceof GainNode && Math.abs(dest.gain.value-0.82)<0.001){
  const meter=this.context.createAnalyser();meter.fftSize=1024;
  connect.call(this,meter);connect.call(meter,dest);trace.meter=meter;this.isNarration=true;return dest;
 }
 return connect.call(this,dest,...args);
};
const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){
 if(this.isNarration){trace.voices++;this.addEventListener('ended',()=>trace.endings++);}
 return start.apply(this,args);
};
window.voiceRms=()=>{if(!trace.meter)return 0;const a=new Float32Array(trace.meter.fftSize);trace.meter.getFloatTimeDomainData(a);return Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);};
"""
def btn(q,label):return q.get_by_role("button",name=label,exact=False)
def caption(q,part):
    expect(q.locator(".narration-caption")).to_contain_text(part,timeout=8000)
    q.wait_for_function("voiceRms()>0.02")
    print("VOICE",part,q.evaluate("voiceRms()"),flush=True)
def move(q,selector,dx,dy):
    obj=q.locator(selector); a=obj.bounding_box()
    x=a["x"]+a["width"]/2;y=a["y"]+a["height"]/2
    q.mouse.move(x,y);q.mouse.down();q.mouse.move(x+dx,y+dy,steps=12);q.mouse.up();q.wait_for_timeout(800)
    b=obj.bounding_box()
    assert abs(b["x"]-a["x"])+abs(b["y"]-a["y"])>15,(selector,a,b)
    print("MOVED",selector,flush=True)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=CHROME,args=["--disable-webgl","--disable-gpu"])
    context=browser.new_context(viewport={"width":1440,"height":900})
    context.add_init_script(PROBE); q=context.new_page(); errors=[];q.on("pageerror",lambda e:errors.append(str(e)))
    q.goto(BASE+"/es/quest",wait_until="networkidle")
    assert q.evaluate("trace.context===null")
    btn(q,"Modo manual").click();btn(q,"Silencio").click();btn(q,"Empezar").click();caption(q,"Vamos, equipo")
    btn(q,"1. Discovery").click();caption(q,"averigüemos")
    btn(q,"Implementar primero").click();caption(q,"redondeo")
    btn(q,"Acordar fórmula").click();caption(q,"especificación clara")
    assert q.evaluate("trace.gains.includes(0.24)")
    btn(q,"Desactivar narradora").click();expect(q.locator(".narration-caption")).not_to_be_visible()
    q.wait_for_function("trace.voices===trace.endings")
    btn(q,"Cerrar diálogo").click()
    move(q,".world-actor .actor-sprite",210,125)
    move(q,".world-sofi",-160,220)
    move(q,".world-cat",-220,-45)
    btn(q,"4. Liderazgo").click();btn(q,"Convocar refuerzos").click()
    q.wait_for_timeout(900)
    move(q,".world-team-member:nth-child(1) .world-team-person",-100,-100)
    q.locator(".team-drag-card").nth(0).click();q.locator(".world-drop-targets [data-team-task='0']").click()
    q.wait_for_timeout(800)
    move(q,".world-team-member:nth-child(1) .world-team-person",210,110)
    q.screenshot(path=str(OUT/"quest-arcade-drag.png"))
    btn(q,"Monitor de misión").click();btn(q,"Reiniciar misión").click()
    btn(q,"Cerrar diálogo").click()
    cat=q.locator(".world-cat")
    q.wait_for_timeout(2200);cat.hover()
    sprite=q.locator(".cat-sprite")
    expect(sprite).to_have_class("cat-sprite spinning")
    # Inspect the actual final three animation frames and hold after 1.44s.
    frames=sprite.evaluate("""e=>{const a=e.getAnimations()[0];a.pause();return [0,80,160,240,320,400,1360,1439,1441,1690].map(t=>{a.currentTime=t;const s=getComputedStyle(e);return [t,s.backgroundPositionX,s.backgroundRepeat]})}""")
    print("ATLAS",frames,flush=True)
    assert all(float(v[1].strip("%")) in (0,20,40,60,80,100) and v[2]=="no-repeat" for v in frames)
    q.screenshot(path=str(OUT/"quest-arcade-cat-last.png"))
    btn(q,"Silenciar").click();q.wait_for_function("trace.context.state==='closed'")
    assert not errors,errors
    context.close()
    context=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce")
    context.add_init_script(PROBE);q=context.new_page()
    q.goto(BASE+"/en/quest",wait_until="networkidle")
    btn(q,"Manual mode").tap();btn(q,"Silent").tap();q.locator(".entry-start").tap();caption(q,"All right, team")
    btn(q,"1. Discovery").tap();caption(q,"find which rule")
    btn(q,"Disable narrator").tap();q.wait_for_function("trace.voices===trace.endings")
    # Keyboard movement also has a touch-friendly equivalent via dragging.
    q.locator(".world-sofi").focus();a=q.locator(".world-sofi").bounding_box()
    q.keyboard.press("ArrowRight");q.wait_for_timeout(100)
    b=q.locator(".world-sofi").bounding_box();assert b["x"]>a["x"]
    q.screenshot(path=str(OUT/"quest-arcade-mobile.png"))
    btn(q,"Mute").tap();q.wait_for_function("trace.context.state==='closed'")
    print("BILINGUAL VOICE, DUCKING, DRAG AND ATLAS PASS",flush=True)
    browser.close()
