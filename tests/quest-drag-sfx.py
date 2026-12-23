"""Check the direct master-bus effects during physical movement, not score notes."""
import math
import os
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get("QUEST_BASE","http://127.0.0.1:2405")
CHROME=os.environ.get("QUEST_CHROME",r"C:\Program Files\Google\Chrome\Application\chrome.exe")
PROBE="""
window.dragAudio={master:null,effects:[]};
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...args){
 if(dest===this.context.destination && this instanceof GainNode)dragAudio.master=this;
 if(this instanceof OscillatorNode && dest instanceof GainNode)dest.effectOsc=this;
 if(dest===dragAudio.master && this.effectOsc) {
   const osc=this.effectOsc;
   dragAudio.effects.push({midi:Math.round(69+12*Math.log2(osc.frequency.value/440)),at:performance.now()});
 }
 return connect.call(this,dest,...args);
};
"""
def drag(q,selector,dx,dy):
    p=q.locator(selector);b=p.bounding_box();x=b["x"]+b["width"]/2;y=b["y"]+b["height"]/2
    q.evaluate("dragAudio.effects=[]")
    q.mouse.move(x,y);q.mouse.down()
    for i in range(1,13):
        q.mouse.move(x+dx*i/12,y+dy*i/12);q.wait_for_timeout(55)
    before=q.evaluate("dragAudio.effects.filter(e=>e.midi===42).length")
    assert before>=1,(selector,q.evaluate("dragAudio.effects"))
    q.wait_for_timeout(500)
    assert q.evaluate("dragAudio.effects.filter(e=>e.midi===42).length")==before
    q.mouse.up();q.wait_for_timeout(200)
    notes=q.evaluate("dragAudio.effects.map(e=>e.midi)")
    assert 84 in notes and 67 in notes and 60 in notes,(selector,notes)
    print(selector,notes,flush=True)

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--disable-webgl","--disable-gpu"])
    c=b.new_context(viewport={"width":1440,"height":900});c.add_init_script(PROBE);q=c.new_page()
    q.goto(BASE+"/es/quest",wait_until="networkidle")
    q.get_by_role("button",name="Modo manual",exact=False).click()
    q.get_by_role("button",name="Silencio",exact=True).click()
    q.locator(".entry-start").click()
    expect(q.get_by_role("button",name="Silenciar")).to_be_visible()
    q.get_by_role("button",name="Desactivar narradora").click()
    drag(q,".world-actor .actor-sprite",210,125)
    drag(q,".world-sofi",-160,220)
    drag(q,".world-cat",-220,-45)
    q.get_by_role("button",name="4. Liderazgo",exact=False).click()
    q.get_by_role("button",name="Convocar refuerzos",exact=False).click()
    q.wait_for_timeout(1000)
    drag(q,".world-team-member:nth-child(1) .world-team-person",-100,-100)
    q.get_by_role("button",name="Silenciar").click()
    q.evaluate("dragAudio.effects=[]")
    s=q.locator(".world-team-member:nth-child(2) .world-team-person").bounding_box()
    x=s["x"]+s["width"]/2;y=s["y"]+s["height"]/2
    q.mouse.move(x,y);q.mouse.down();q.mouse.move(x-100,y-100,steps=12);q.mouse.up();q.wait_for_timeout(200)
    assert q.evaluate("dragAudio.effects.length===0")
    print("SFX stationary throttling and mute PASS",flush=True)
    c.close();b.close()
