"""Verify unique NPC clips, voice priority, controls and silent Nahuel."""
import os
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get("QUEST_BASE","http://127.0.0.1:2404")
CHROME=os.environ.get("QUEST_CHROME",r"C:\Program Files\Google\Chrome\Application\chrome.exe")
PROBE="""
window.npcAudio={starts:0,ends:0,max:0,meter:null,context:null};
const AC=AudioContext;window.AudioContext=class extends AC{constructor(...a){super(...a);npcAudio.context=this;}};
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...args){
 if(this instanceof AudioBufferSourceNode&&dest instanceof GainNode&&Math.abs(dest.gain.value-0.82)<0.001){
  const m=this.context.createAnalyser();m.fftSize=2048;connect.call(this,m);connect.call(m,dest);npcAudio.meter=m;this.isVoice=true;return dest;
 }
 return connect.call(this,dest,...args);
};
const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){
 if(this.isVoice){npcAudio.starts++;npcAudio.max=Math.max(npcAudio.max,npcAudio.starts-npcAudio.ends);this.addEventListener('ended',()=>npcAudio.ends++);}
 return start.apply(this,args);
};
window.npcRms=()=>{const m=npcAudio.meter;if(!m)return 0;const a=new Float32Array(m.fftSize);m.getFloatTimeDomainData(a);return Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);};
"""
def button(q,name):return q.get_by_role('button',name=name,exact=False)
def say(q,character,click,requests):
    before=len(requests);count=q.evaluate("npcAudio.starts")
    click()
    card=q.locator(".character-card:visible");expect(card).to_be_visible()
    q.wait_for_function("n=>npcAudio.starts>n",arg=count)
    q.wait_for_function("npcRms()>0.02")
    assert any("npc-"+character+"-" in url for url in requests[before:]),requests[before:]
    print("SPOKEN",character,card.locator("p").inner_text(),flush=True)
    return card.locator("p").inner_text()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=CHROME,args=["--disable-gpu","--disable-webgl"])
    for locale in ["es","en"]:
        es=locale=="es"
        context=browser.new_context(viewport={"width":1440 if es else 390,"height":900 if es else 844},has_touch=not es,is_mobile=not es,reduced_motion="reduce")
        context.add_init_script(PROBE);q=context.new_page();requests=[];errors=[]
        q.on("request",lambda r:requests.append(r.url));q.on("pageerror",lambda e:errors.append(str(e)))
        q.goto(BASE+("/es/quest" if es else "/en/quest"),wait_until="networkidle")
        assert q.evaluate("npcAudio.context===null")
        button(q,"Modo manual" if es else "Manual mode").click()
        button(q,"Silencio" if es else "Silent").click()
        q.locator(".entry-start").click()
        expect(button(q,"Silenciar" if es else "Mute")).to_be_visible()
        guide=button(q,"Sofi, guía" if es else "Sofi, studio guide")
        first=say(q,"sofi",guide.click,requests)
        q.wait_for_timeout(650)
        second=say(q,"sofi",guide.click,requests);assert first!=second
        card=q.locator(".character-card:visible")
        card.get_by_role("button",name="Cerrar diálogo" if es else "Close dialogue").click()
        q.wait_for_timeout(300)
        q.locator(".world-actor .actor-sprite").click()
        expect(card).to_be_visible();q.wait_for_timeout(400)
        assert not any("npc-nahue-" in url for url in requests)
        card.get_by_role("button",name="Cerrar diálogo" if es else "Close dialogue").click()
        button(q,"4. Liderazgo" if es else "4. Leadership").click()
        button(q,"Convocar refuerzos" if es else "Call reinforcements").click()
        q.wait_for_timeout(900)
        say(q,"backend",button(q,"Hablar con Backend" if es else "Talk to Backend").click,requests)
        card.get_by_role("button",name="Cerrar diálogo" if es else "Close dialogue").click()
        say(q,"trainee",button(q,"Hablar con Dev en formación" if es else "Talk to Dev in training").click,requests)
        button(q,"Desactivar narradora" if es else "Disable narrator").click()
        q.wait_for_function("npcAudio.starts===npcAudio.ends")
        count=q.evaluate("npcAudio.starts")
        q.wait_for_timeout(750)
        guide.click();q.wait_for_timeout(700);assert q.evaluate("npcAudio.starts")==count
        button(q,"Silenciar" if es else "Mute").click()
        q.wait_for_function("npcAudio.context.state==='closed'")
        assert not errors,errors
        print("NPC VOICE / SILENT NAHUEL / MUTE",locale,"PASS",flush=True)
        context.close()
    browser.close()
