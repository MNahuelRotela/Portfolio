"""Verify exact atlas cells through real states and animation boundaries."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from PIL import Image

BASE=os.environ.get("QUEST_BASE","http://127.0.0.1:2405")
CHROME=os.environ.get("QUEST_CHROME",r"C:\Program Files\Google\Chrome\Application\chrome.exe")
OUT=Path("tmp/quest-sprite-frames");OUT.mkdir(parents=True,exist_ok=True)

ATLAS={"nahuel-atlas":9,"specialist-atlas":4,"trainee-atlas":4,"cat-spin":6}
for file,n in ATLAS.items():
    im=Image.open(Path("public/quest")/(file+".webp")).convert("RGBA")
    w,h=im.size
    assert w%n==0
    for i in range(n):
        bounds=im.crop((i*(w//n),0,(i+1)*(w//n),h)).getchannel("A").getbbox()
        assert bounds and bounds[0]>0 and bounds[2]<w//n,(file,i,bounds)

READ="""e=>{
 const s=getComputedStyle(e), n=parseFloat(s.backgroundSize), x=parseFloat(s.backgroundPositionX);
 return {index:x*(n/100-1)/100, cells:n/100, repeat:s.backgroundRepeat, source:s.backgroundImage,
 width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height};
}"""
def valid(value, expected=None):
    i=value["index"];n=value["cells"]
    assert abs(i-round(i))<.0001 and 0<=i<=n-1+.0001,value
    assert value["repeat"]=="no-repeat" and value["width"]>0 and value["height"]>0,value
    if expected is not None:assert round(i)==expected,(value,expected)
    return round(i)

def sample(locator,name,times,animation=None):
    values=[]
    for t in times:
        locator.evaluate("""(e,[t,name])=>{for(const a of e.getAnimations()){a.pause();a.currentTime= name && a.animationName!==name ? 0:t;}}""",[t,animation])
        values.append(valid(locator.evaluate(READ)))
    locator.screenshot(path=str(OUT/(name+".png")),timeout=5000)
    print(name,values,flush=True)
    locator.evaluate("e=>e.getAnimations().forEach(a=>a.play())")
    return values

def button(q,name):return q.get_by_role("button",name=name,exact=False)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--disable-gpu","--disable-webgl"])
    for w,h,scale,lang in [(1440,900,1,"es"),(390,844,2.625,"en"),(844,390,1.25,"es"),(320,667,2,"en"),(1365,768,1.25,"en")]:
        es=lang=="es";c=b.new_context(viewport={"width":w,"height":h},device_scale_factor=scale,locale="es-ES" if es else "en-GB")
        q=c.new_page();err=[];q.on("pageerror",lambda e:err.append(str(e)))
        q.goto(BASE+("/es/quest" if es else "/en/quest"),wait_until="networkidle")
        button(q,"Modo manual" if es else "Manual mode").click();q.locator(".entry-start").click()
        actor=q.locator(".world-actor .actor-sprite")
        valid(actor.evaluate(READ),0)
        button(q,"1. Discovery").click();valid(actor.evaluate(READ),6)
        button(q,"Implementar primero" if es else "Implement first").click();valid(actor.evaluate(READ),7)
        button(q,"Acordar fórmula" if es else "Agree on formula").click();valid(actor.evaluate(READ),8)
        button(q,"Siguiente estación" if es else "Next station").click()
        expect(actor).to_have_class(re.compile('walk'))
        frames=sample(actor,f"{w}-nahuel-walk",[0,159,160,319,320,479,480,639,640,719])
        assert set(frames)=={1,2,3,4},frames
        q.wait_for_timeout(800)
        # Open the interview, sample its real response animation, and close it.
        q.locator(".world-interview-tip").click()
        q.locator(".guide-prompts button").first.click()
        avatar=q.locator(".guide-avatar")
        expect(avatar).to_have_class(re.compile("portrait-speaking"))
        assert avatar.locator(".mouth-frame").count()==3
        avatar.screenshot(path=str(OUT/f"{w}-interview.png"))
        q.locator(".quest-dialog .quest-icon").click()
        # Close the current dialogue before jumping across the room.
        q.locator(".station-bubble .bubble-close").click()
        button(q,"4. Liderazgo" if es else "4. Leadership").click()
        button(q,"Convocar refuerzos" if es else "Call reinforcements").click()
        q.wait_for_timeout(800)
        # Allocate the lead first so his nine-cell atlas remains on screen.
        for i in [2,0,1]:
            q.locator(".team-drag-card").nth(i).click()
            q.locator(f".world-drop-targets [data-team-task='{i}']").click()
            e=q.locator(f".world-team-member .person-{i}")
            if e.count():
                values=sample(e,f"{w}-team-{i}",[0,179,180,359,360,539,540,719,720,721,1919,1920,2399,3119,3120])
                assert set(values)<=({0,1,2,3,4,6} if i==2 else {0,1,2,3}),values
            q.wait_for_timeout(800)
        cat=q.locator(".world-cat")
        cat.hover();expect(q.locator(".cat-sprite")).to_have_class("cat-sprite spinning")
        frames=sample(q.locator(".cat-sprite"),f"{w}-cat",[0,79,80,81,159,160,239,240,319,320,399,400,401,479,480,1360,1439,1440,1690])
        assert set(frames)==set(range(6)),frames
        expect(q.locator(".cat-sprite")).to_have_class("cat-sprite",timeout=4000)
        assert 'cat-idle.webp' in q.locator(".cat-sprite").evaluate("e=>getComputedStyle(e).backgroundImage")
        assert not err,err
        c.close()
    b.close()
