"""Browser preference only at entry; explicit URLs and manual choices win."""
import os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get("QUEST_BASE","http://127.0.0.1:2405")
CHROME=os.environ.get("QUEST_CHROME",r"C:\Program Files\Google\Chrome\Application\chrome.exe")
def current(q,lang,route=""):
    assert urlparse(q.url).path=="/"+lang+route,q.url
    expect(q.locator("html")).to_have_attribute("lang",lang)

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=["--disable-webgl","--disable-gpu"])
    for locale,lang in [("es-ES","es"),("en-GB","en"),("fr-FR","en")]:
        c=b.new_context(locale=locale);q=c.new_page();q.goto(BASE);current(q,lang)
        assert not any(x["name"]=="nr-language" for x in c.cookies())
        expect(q.locator(f'a[href="/cv/Nahuel_Rotela_CV_{lang.upper()}_2026.pdf"]').first).to_be_attached()
        q.goto(BASE+"/quest");current(q,lang,"/quest")
        other="en" if lang=="es" else "es"
        q.get_by_role("link",name=other.upper(),exact=True).click();current(q,other,"/quest")
        assert next(x for x in c.cookies() if x["name"]=="nr-language")["value"]==other
        q.goto(BASE);current(q,other);q.reload();current(q,other)
        q.goto(BASE+"/"+lang);current(q,lang)
        # A real pointer on the artwork must follow the stretched semantic link.
        box=q.locator(".invitation-scene").bounding_box()
        q.mouse.click(box["x"]+box["width"]*.5,box["y"]+box["height"]*.5);q.wait_for_url("**/"+lang+"/quest");current(q,lang,"/quest")
        q.get_by_role("link",name=other.upper(),exact=True).click();current(q,other,"/quest")
        q.get_by_role("link",name=lang.upper(),exact=True).click();current(q,lang,"/quest")
        q.goto(BASE+"/#work");current(q,lang);assert q.url.endswith("#work")
        q.get_by_role("link",name=other.upper(),exact=True).click();current(q,other)
        q.goto(BASE+"/quest");current(q,other,"/quest")
        print(locale,"redirect, manual choice, explicit routes, deep link PASS",flush=True);c.close()
    c=b.new_context(user_agent="Googlebot",locale="en-GB");q=c.new_page();q.goto(BASE);assert urlparse(q.url).path=="/";expect(q.locator("html")).to_have_attribute("lang","es")
    assert c.request.get(BASE+"/cv/Nahuel_Rotela_CV_ES_2026.pdf").ok
    assert c.request.get(BASE+"/quest/nahuel-atlas.webp").ok
    sitemap=c.request.get(BASE+"/sitemap.xml").text();assert "https://nahuel-rotela-portfolio.vercel.app/es" in sitemap and "https://nahuel-rotela-portfolio.vercel.app/en" in sitemap
    c.close()
    c=b.new_context(java_script_enabled=False,locale="en-GB");q=c.new_page();q.goto(BASE);current(q,"en");q.get_by_role("link",name="ES",exact=True).click();current(q,"es");c.close()
    print("BOTS, ASSETS, SITEMAP, NO-JS SELECTOR PASS",flush=True)
    b.close()
