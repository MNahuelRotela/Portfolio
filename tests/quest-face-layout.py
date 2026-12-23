"""Verify that automatic panel placement and character badges avoid face regions."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

BASE=os.environ.get("QUEST_BASE","http://127.0.0.1:2405")
CHROME=os.environ.get("QUEST_CHROME",r"C:\Program Files\Google\Chrome\Application\chrome.exe")
OUT=Path("tmp/quest-face-layout");OUT.mkdir(exist_ok=True)
CHECK="""()=>{
 const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};};
 const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 const actors=[...document.querySelectorAll('.world-actor,.world-team-member,.world-sofi,.world-cat')].filter(e=>e.getBoundingClientRect().width);
 const panels=[...document.querySelectorAll('.world-bubble:not([hidden]),.narration-caption:not([hidden]),.actor-ask,.team-talk,.world-interview-tip')].filter(e=>e.getBoundingClientRect().width);
 const result=[];
 for(const a of actors){const b=r(a),c=a.matches('.world-sofi,.world-cat');
  const face={x:b.x+b.w*(c ? .15 : .22),y:b.y+b.h*.025,w:b.w*(c ? .7 : .56),h:b.h*(c ? .72 : .3)};
  for(const p of panels){const fraction=overlap(face,r(p))/(face.w*face.h);if(fraction>.001)result.push({actor:a.className,element:p.className,fraction:Math.round(fraction*100)/100});}
 }
 return result;
}"""
def inspect(q,label):
    q.wait_for_timeout(250)
    hits=q.evaluate(CHECK)
    q.screenshot(path=str(OUT/(label+".png")))
    print(label,hits,flush=True)
    assert all(x["fraction"]<.15 for x in hits),hits

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--disable-gpu","--disable-webgl"])
    for w,h in [(1440,900),(390,844),(320,667),(844,390)]:
        c=b.new_context(viewport={"width":w,"height":h},reduced_motion="reduce")
        q=c.new_page();q.goto(BASE+"/es/quest",wait_until="networkidle")
        q.get_by_role("button",name="Modo manual",exact=False).click();q.locator(".entry-start").click()
        for i in [0,1,2,3]:
            q.locator(".world-pin").nth(i).click()
            inspect(q,f"{w}-station-{i}")
            if i!=3:q.locator(".station-bubble .bubble-close").click()
        q.get_by_role("button",name="Convocar refuerzos",exact=False).click()
        inspect(q,f"{w}-team")
        # A manually moved character must still have its own unobstructed label.
        q.locator(".team-talk").first.click();inspect(q,f"{w}-role")
        q.locator(".character-card .bubble-close").click()
        c.close()
    b.close()
