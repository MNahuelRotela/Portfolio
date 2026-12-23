"""Auto placement, persistent manual overrides, and state-specific NPC conversations."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get("QUEST_BASE","http://127.0.0.1:2404")
CHROME=os.environ.get("QUEST_CHROME",r"C:\Program Files\Google\Chrome\Application\chrome.exe")
OUT=Path("tmp");OUT.mkdir(exist_ok=True)

def button(q,name):return q.get_by_role("button",name=name,exact=False)
def visible_panel(q):return q.locator(".station-bubble:visible")
def overlap(a,b):
    return max(0,min(a["x"]+a["width"],b["x"]+b["width"])-max(a["x"],b["x"]))*max(0,min(a["y"]+a["height"],b["y"]+b["height"])-max(a["y"],b["y"]))
def check_bounds(q,p):
    box=p.bounding_box();room=q.locator(".studio-scene").bounding_box()
    assert box["x"]>=room["x"]-1 and box["y"]>=room["y"]-1
    assert box["x"]+box["width"]<=room["x"]+room["width"]+1
    assert box["y"]+box["height"]<=room["y"]+room["height"]+1
    return box

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--disable-gpu","--disable-webgl"])
    for w,h in [(1440,900),(390,844),(844,390),(320,667)]:
        c=b.new_context(viewport={"width":w,"height":h},reduced_motion="reduce")
        q=c.new_page(); errors=[];q.on("pageerror",lambda e:errors.append(str(e)))
        q.goto(BASE+"/es/quest",wait_until="networkidle")
        expect(button(q,"Recorrido automático")).to_have_attribute("aria-pressed","true")
        expect(button(q,"Silencio")).to_have_attribute("aria-pressed","false")
        expect(q.locator(".welcome-bubble")).to_have_attribute("data-placed","true")
        check_bounds(q,q.locator(".welcome-bubble"));q.screenshot(path=str(OUT/f"smart-final-{w}-entry.png"))
        button(q,"Empezar").click()
        expect(button(q,"Pausar")).to_be_visible()
        expect(visible_panel(q)).to_have_attribute("data-placed","true")
        q.wait_for_timeout(200)
        panel=visible_panel(q);box=check_bounds(q,panel);actor=q.locator(".world-actor").bounding_box()
        assert overlap(box,actor)/(actor["width"]*actor["height"])<0.25,(w,h,box,actor)
        q.screenshot(path=str(OUT/f"smart-final-{w}-auto.png"))
        grip=panel.locator(".panel-grip")
        before=panel.bounding_box();g=grip.bounding_box()
        # Move toward an available edge: actual pointer capture, not a style assignment.
        dx=-90 if before["x"]>100 else 60
        dy=-70 if before["y"]>140 else 70
        q.mouse.move(g["x"]+g["width"]/2,g["y"]+g["height"]/2);q.mouse.down();q.mouse.move(g["x"]+g["width"]/2+dx,g["y"]+g["height"]/2+dy,steps=10);q.mouse.up()
        expect(button(q,"Pausar")).to_be_visible()
        moved=check_bounds(q,panel)
        assert abs(moved["x"]-before["x"])+abs(moved["y"]-before["y"])>8
        q.wait_for_timeout(3700);expect(button(q,"Pausar")).to_be_visible();check_bounds(q,panel)
        panel.locator(".panel-reset").click();expect(button(q,"Pausar")).to_be_visible()
        button(q,"Pausar").click()
        button(q,"Sofi, guía").click();card=q.locator(".character-card:visible");expect(card).to_be_visible();line=card.locator("p").inner_text()
        q.wait_for_timeout(600);button(q,"Sofi, guía").click();assert card.locator("p").inner_text()!=line
        card.get_by_role("button",name="Cerrar diálogo").click()
        if w==1440:
            button(q,"4. Liderazgo").click();button(q,"Convocar refuerzos").click()
            q.locator(".team-drag-card").nth(0).click();q.locator(".world-drop-targets [data-team-task='0']").click()
            q.wait_for_timeout(800);button(q,"Dev en formación").click();expect(card).to_contain_text("Desarrollo y aprendizaje")
            card.get_by_role("button",name="Cerrar diálogo").click()
        assert not errors,errors
        print("SMART PANEL / AUTO / NPC",w,h,"PASS",flush=True);c.close()
    b.close()
