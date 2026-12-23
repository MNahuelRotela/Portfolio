"""Verify the guided sequence, contextual hints, lighting and optional cat ticket."""
import hashlib
import os
import time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("QUEST_BASE", "http://127.0.0.1:2405")
CHROME = os.environ.get("QUEST_CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")
OUT = Path("tmp/quest-guided-tour")
OUT.mkdir(parents=True, exist_ok=True)
PROBE = """
window.tourProbe={contexts:0, voices:0, offsets:[], sfx:[], meter:null};
const AC=AudioContext; window.AudioContext=class extends AC{
 constructor(...a){super(...a);tourProbe.contexts++;}
};
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dest,...args){
 if(this instanceof AudioBufferSourceNode && dest instanceof GainNode && Math.abs(dest.gain.value-.82)<.001){
  const m=this.context.createAnalyser();m.fftSize=1024;
  connect.call(this,m);connect.call(m,dest);tourProbe.meter=m;this.isNarration=true;return dest;
 }
 return connect.call(this,dest,...args);
};
const start=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...args){
 if(this.isNarration){tourProbe.voices++;tourProbe.offsets.push(args[1]||0);}
 return start.apply(this,args);
};
const osc=OscillatorNode.prototype.start;
OscillatorNode.prototype.start=function(...args){
 if(this.type==='sine'||this.type==='triangle')tourProbe.sfx.push({hz:this.frequency.value,at:performance.now()});
 return osc.apply(this,args);
};
window.tourRms=()=>{const m=tourProbe.meter;if(!m)return 0;const a=new Float32Array(m.fftSize);m.getFloatTimeDomainData(a);return Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);};
"""

def button(q, name):
    return q.get_by_role("button", name=name, exact=False)

def snap(q, name):
    q.screenshot(path=str(OUT / (name + ".png")))

def setup(browser, lang, size, reduced=False):
    ctx = browser.new_context(viewport={"width": size[0], "height": size[1]},
                              reduced_motion="reduce" if reduced else "no-preference",
                              has_touch=size[0]<500, accept_downloads=True)
    ctx.add_init_script(PROBE)
    q = ctx.new_page()
    errors = []
    q.on("pageerror", lambda e: errors.append(str(e)))
    q.goto(BASE + ("/es/quest" if lang=="es" else "/en/quest"), wait_until="networkidle")
    assert q.evaluate("tourProbe.contexts===0")
    assert q.evaluate("document.documentElement.scrollWidth===innerWidth")
    assert q.evaluate("document.createElement('canvas').getContext('webgl')===null")
    expect(q.locator(".entry-sound-recommendation")).to_be_visible()
    expect(q.locator(".studio-scene")).to_have_attribute("data-day-phase","0")
    return ctx, q, errors

def bonus(q, lang, label, audio=False):
    es=lang=="es"
    expect(q.locator(".mission-status")).to_have_text("RELEASE SIMULADO OK" if es else "SIMULATED RELEASE OK")
    expect(q.locator(".studio-scene")).to_have_attribute("data-day-phase","5")
    snap(q,label+"-night")
    p=q.locator(".cat-budget-bubble")
    expect(p).to_be_visible(timeout=20000)
    expect(q.locator(".studio-game")).to_have_attribute("data-finale","shown")
    assert p.evaluate("e=>e.scrollTop")<5
    assert q.locator(".recruiter-portrait-cta .quest-portrait").count()==1
    if audio:q.wait_for_function("tourRms()>.02",timeout=12000)
    expect(p.get_by_role("link",name="Contactar por una oportunidad laboral" if es else "Discuss a job opportunity",exact=False)).to_have_attribute("href","mailto:nahuelmatiasrotela@gmail.com")
    expect(p.get_by_role("heading",name="Contratá a Nahuel" if es else "Hire Nahuel")).to_be_visible()
    assert p.locator(".budget-items a[target='_blank'][rel='noopener noreferrer']").count()==2
    assert p.locator("a[href='https://wa.me/34651361586']").count()==1
    assert p.locator("a[href='https://www.linkedin.com/in/nahuelrotela']").count()==1
    path=f"/cv/Nahuel_Rotela_CV_{lang.upper()}_2026.pdf"
    assert p.locator(f"a[href='{path}']").count()==2
    assert p.locator(f"a[href='{path}'][download]").count()==1
    h={"es":"1cb1a14dc7e543b28fa6e40191e9cd4b5b107ce92b372ccec31978d663bbfe3d","en":"888e4394eed4fca2c6dfa915ddc62b7b84744eaf5d71ab661f3dde8a9502048b"}[lang]
    with q.expect_download() as download:
        p.locator(f"a[href='{path}'][download]").click()
    assert hashlib.sha256(Path(download.value.path()).read_bytes()).hexdigest()==h
    if not audio:assert q.evaluate("tourProbe.contexts===0")
    snap(q,label+"-bonus")
    p.locator(".budget-back").click()
    expect(p).not_to_be_visible()
    expect(q.locator(".station-bubble")).to_be_visible()
    q.wait_for_timeout(1600);expect(p).not_to_be_visible()
    q.locator(".world-cat-ticket").click();expect(p).to_be_visible()
    p.locator(".budget-back").click();expect(p).not_to_be_visible()

def auto(browser, lang, size, voiced):
    es=lang=="es"; label=f"auto-{lang}-{size[0]}"
    ctx,q,errors=setup(browser,lang,size,not voiced)
    requests=[]
    q.on("request",lambda req:requests.append(req.url) if "/narration/" in req.url else None)
    snap(q,label+"-entry")
    if voiced:button(q,"Silencio" if es else "Silent").click()
    start=time.monotonic();q.locator(".entry-start").click()
    seen=[];deadline=start+240;paused=False;last=""
    while time.monotonic()<deadline:
        if q.locator(".victory-scene").count():break
        line=q.locator(".tour-line:visible")
        if line.count():
            beat=line.get_attribute("data-tour-beat")
            if beat!=last:
                last=beat;seen.append(beat);print(label,beat,"at",round(time.monotonic()-start,1),flush=True)
                if beat.startswith("intro-"):
                    assert q.locator(".team-drag-card.assigned").count()==0
                    assert q.locator(".tour-introducing").count()==1
                    snap(q,label+"-"+beat)
                if beat.startswith("assign-") or beat.startswith("move-"):
                    assert all(f"intro-{i}" in seen for i in range(3)),seen
                if beat.startswith("move-"):
                    assert q.locator(".world-drop-targets button").count()==1
                    snap(q,label+"-"+beat)
                if beat=="settle-2" and voiced:
                    lead=q.locator(".world-team-member .person-2")
                    assert lead.count()==1
                    frames=lead.evaluate("""e=>{const a=e.getAnimations().find(a=>a.animationName==='actor-walk');a.pause();const v=[0,180,360,540,719].map(t=>{a.currentTime=t;const s=getComputedStyle(e);return parseFloat(s.backgroundPositionX)*8/100;});a.play();return v;}""")
                    assert frames==[1,2,3,4,4],frames
                if beat=="spec-try" and voiced and not paused:
                    q.wait_for_function("tourRms()>.02",timeout=12000)
                    q.wait_for_timeout(650)
                    button(q,"Pausar" if es else "Pause").click()
                    expect(q.locator(".auto-paused-note")).to_be_visible()
                    expect(line).to_have_attribute("data-tour-beat",beat)
                    q.wait_for_timeout(1000)
                    assert q.locator(".quest-progress strong").inner_text()=="0 / 5"
                    button(q,"Reanudar" if es else "Resume").click()
                    q.wait_for_function("tourProbe.offsets.some(x=>x>0.1)")
                    paused=True
        q.wait_for_timeout(150)
    expect(q.locator(".victory-scene")).to_be_visible(timeout=5000)
    expected=["spec-try","spec-fix","architecture","agents","intro-0","intro-1","intro-2",
              "assign-trainee","move-0","settle-0","assign-backend","move-1","settle-1",
              "assign-lead","move-2","settle-2","mentor-try","mentor-fix","tests","release"]
    assert seen==expected,(seen,expected)
    if voiced:
        assert any("npc-trainee-0-0.mp3" in r for r in requests)
        assert any("npc-backend-0-0.mp3" in r for r in requests)
        assert not any("npc-nahue" in r for r in requests)
    else:
        assert not requests,requests
    duration=time.monotonic()-start
    bonus(q,lang,label,voiced)
    assert not errors,errors
    print(label,"PASS",round(duration,1),"seconds; all intros before assignments",flush=True)
    ctx.close()

def manual(browser,lang,size):
    es=lang=="es";label=f"manual-{lang}-{size[0]}x{size[1]}"
    ctx,q,errors=setup(browser,lang,size,True)
    button(q,"Modo manual" if es else "Manual mode").click()
    q.locator(".entry-start").click()
    for i,correct in enumerate([0,1,1]):
        if i==0:q.locator(".world-pin").nth(i).click()
        else:button(q,"Siguiente estación" if es else "Next station").click()
        expect(q.locator(".manual-guidance")).to_be_visible()
        q.locator(".manual-guidance summary").click()
        expect(q.locator(".manual-guidance details")).to_have_attribute("open","")
        q.locator(".world-options button").nth(correct).click()
        expect(q.locator(".studio-scene")).to_have_attribute("data-day-phase",str(i+1))
    snap(q,label+"-sunset")
    button(q,"Siguiente estación" if es else "Next station").click()
    button(q,"Convocar refuerzos" if es else "Call reinforcements").click()
    expect(q.locator(".manual-guidance")).to_contain_text("compañero" if es else "teammate")
    for i in range(3):
        q.locator(".team-talk").first.click()
        expect(q.locator(".character-card")).to_be_visible()
        q.locator(".character-card .bubble-close").click()
        q.locator(".team-drag-card").nth(i).click()
        expect(q.locator(".selected-role")).to_be_visible()
        q.locator(f".world-drop-targets [data-team-task='{i}']").click()
    q.locator(".world-options button").nth(1).click()
    expect(q.locator(".studio-scene")).to_have_attribute("data-day-phase","4")
    button(q,"Siguiente estación" if es else "Next station").click()
    expect(q.locator(".manual-guidance")).to_be_visible()
    button(q,"Ejecutar comprobaciones" if es else "Run acceptance checks").click()
    expect(q.locator(".station-bubble .quest-checks .pass")).to_have_count(4)
    button(q,"Aprobar entrega simulada" if es else "Approve simulated release").click()
    bonus(q,lang,label)
    button(q,"Reiniciar misión" if es else "Restart mission").first.click()
    expect(q.locator(".studio-scene")).to_have_attribute("data-day-phase","0")
    assert not errors,errors
    print(label,"PASS",flush=True)
    ctx.close()

if __name__=="__main__":
    import sys
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=CHROME,args=["--disable-gpu","--disable-webgl"])
        if len(sys.argv)<2 or sys.argv[1]=="es":auto(browser,"es",(1440,900),True)
        if len(sys.argv)<2 or sys.argv[1]=="en":auto(browser,"en",(390,844),False)
        if len(sys.argv)<2 or sys.argv[1]=="manual":
            for lang,size in (("es",(1440,900)),("en",(390,844)),("es",(844,390)),("en",(320,667))):manual(browser,lang,size)
        browser.close()
