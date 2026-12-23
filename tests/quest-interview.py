"""Interview is optional, local, keyboard accessible, and resumes the same Auto beat."""
import os
import re
from playwright.sync_api import sync_playwright,expect

BASE=os.environ.get("QUEST_BASE","http://127.0.0.1:2405")
CHROME=os.environ.get("QUEST_CHROME",r"C:\Program Files\Google\Chrome\Application\chrome.exe")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--disable-gpu","--disable-webgl"])
    for es,w,h in [(True,1440,900),(False,390,844)]:
        c=b.new_context(viewport={"width":w,"height":h},locale="es-ES" if es else "en-GB",reduced_motion="reduce" if w<500 else "no-preference")
        q=c.new_page();req=[];errors=[];q.on("request",lambda r:req.append(r.url));q.on("pageerror",lambda e:errors.append(str(e)))
        q.goto(BASE,wait_until="networkidle")
        q.locator(".quest-enter").click()
        expect(q.locator(".quest-social-links a")).to_have_count(2)
        q.locator(".entry-start").click()
        expect(q.locator(".tour-line")).to_be_visible(timeout=10000)
        q.locator(".actor-ask").focus();q.keyboard.press("Enter")
        guide=q.get_by_role("dialog");expect(guide).to_be_visible()
        beat=q.locator(".tour-line").get_attribute("data-tour-beat")
        for question in (["¿Cuántos años en Node?","¿Cómo usás SDD?"] if es else ["How many years in Node?","How do you use SDD?"]):
            guide.locator("input").fill(question);guide.locator("input").press("Enter")
        expect(guide.locator(".guide-exchange")).to_have_count(2)
        expect(guide.locator(".guide-typing")).to_contain_text("respondiendo" if es else "responding")
        assert not any("npc-nahue" in r or "how%20many" in r.lower() or "sdd%3f" in r.lower() for r in req)
        assert guide.locator(".guide-avatar .mouth-frame").count()==3
        if w>=500:
            assert guide.locator(".guide-avatar").evaluate("e=>e.getBoundingClientRect().width")>=90
            frames=guide.locator(".guide-avatar").evaluate("""e=>{const poses=[...e.querySelectorAll('.mouth-frame')];return [0,200,380,500,540].map(t=>{for(const pose of poses){const a=pose.getAnimations()[0];a.pause();a.currentTime=t;}return poses.filter(p=>getComputedStyle(p).opacity==='1').map(p=>p.classList[1]);})}""")
            assert frames==[['talk-closed'],['talk-open'],['talk-round'],['talk-closed'],['talk-closed']],frames
        else:
            assert guide.locator(".portrait-mouth").evaluate("e=>getComputedStyle(e).visibility")=="hidden"
        q.wait_for_timeout(2400);expect(guide.locator(".guide-avatar")).not_to_have_class(re.compile('portrait-speaking'))
        guide.locator(".guide-dice").click();assert guide.locator("input").input_value().strip()
        q.screenshot(path=f"tmp/quest-interview-{w}.png")
        q.keyboard.press("Escape")
        expect(guide).not_to_be_visible()
        expect(q.locator(".tour-line")).to_have_attribute("data-tour-beat",beat)
        expect(q.get_by_role("button",name="Pausar" if es else "Pause",exact=True)).to_be_visible()
        assert not errors,errors
        print("INTERVIEW",w,"PASS",flush=True);c.close()
    b.close()
