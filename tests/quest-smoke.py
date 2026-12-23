from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import hashlib, json, statistics, os
root=Path.cwd(); (root/'tmp').mkdir(exist_ok=True); base=os.environ.get('QUEST_BASE','http://127.0.0.1:2404')
chrome=os.environ.get('QUEST_CHROME',r'C:\Program Files\Google\Chrome\Application\chrome.exe')
probe="""window.__labs={audio:0,lcp:0,gains:[],osc:0,cls:0}; const A=window.AudioContext; if(A) window.AudioContext=class extends A{constructor(...a){super(...a);window.__labs.audio++;window.__labs.context=this;}createGain(){const g=super.createGain();const f=g.gain.setTargetAtTime.bind(g.gain);g.gain.setTargetAtTime=(x,t,d)=>{window.__labs.gains.push([x,d]);return f(x,t,d);};return g;}createOscillator(){window.__labs.osc++;return super.createOscillator();}};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__labs.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__labs.cls+=e.value}).observe({type:'layout-shift',buffered:true})}catch(e){}"""
def snap(page,name,full=False):page.screenshot(path=str(root/f'tmp/quest-{name}.png'),full_page=full,animations='disabled')
def press(page,name):page.get_by_role('button',name=name,exact=False).click()
def text(page,s):expect(page.get_by_text(s,exact=False).first).to_be_visible()
def count(page,n):expect(page.locator('.quest-progress strong')).to_have_text(f'{n} / 5')
def monitor(page):return page.evaluate('({audio:__labs.audio,osc:__labs.osc,gains:__labs.gains,lcp:__labs.lcp,cls:__labs.cls})')
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path=chrome,args=['--disable-webgl','--disable-gpu'])
  ctx=browser.new_context(viewport={'width':1440,'height':1000},color_scheme='dark',accept_downloads=True,locale='es-ES')
  ctx.add_init_script(probe);page=ctx.new_page();errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(base,wait_until='networkidle');snap(page,'home-es-desktop');assert page.evaluate('!document.createElement("canvas").getContext("webgl")');print('NO WEBGL')
  expect(page.get_by_role('link',name='CV en español ↓')).to_be_visible();expect(page.get_by_role('link',name='Ver portfolio clásico ↘')).to_be_visible();print('HOME',monitor(page))
  page.get_by_role('link',name='Entrar al estudio',exact=False).click();page.wait_for_url('**/quest');page.wait_for_load_state('networkidle');snap(page,'map-es-desktop',True)
  assert monitor(page)['audio']==0;assert not any('quest-audio' in d['name'] for d in page.evaluate('performance.getEntriesByType("resource")'))
  expect(page.get_by_role('button',name='Recorrido automático',exact=False)).to_have_attribute('aria-pressed','true')
  press(page,'Modo manual');page.get_by_role('button',name='Empezar',exact=False).focus();page.keyboard.press('Enter');expect(page.locator('.sound-welcome')).not_to_be_visible();assert monitor(page)['audio']==0
  press(page,'Monitor de misión: ver estado');release=page.get_by_role('button',name='Aprobar entrega simulada',exact=False);expect(release).to_be_disabled();press(page,'Cerrar diálogo');count(page,0)
  cat=page.get_by_role('button',name='Hacer girar al gato',exact=False);cat.hover();expect(page.locator('.cat-sprite')).to_have_class('cat-sprite spinning');assert monitor(page)['audio']==0;expect(page.locator('.cat-sprite')).not_to_have_class('cat-sprite spinning',timeout=3000);print('SILENT CAT HOVER OK')
  press(page,'1. Discovery + SDD')
  press(page,'Implementar primero');text(page,'Probá otra decisión');expect(page.locator('.mission-trace [data-status="alarm"]')).to_have_count(1);snap(page,'error-es')
  press(page,'Acordar fórmula');count(page,1);expect(page.locator('.mission-trace [data-status="alarm"]')).to_have_count(0)
  press(page,'Siguiente estación');press(page,'Crear un job');count(page,2)
  press(page,'Siguiente estación');press(page,'Acotar contexto');count(page,3)
  press(page,'Siguiente estación');press(page,'Convocar refuerzos');expect(page.locator('.world-team-person')).to_have_count(3)
  page.locator('.team-drag-card').nth(1).focus();page.keyboard.press('Enter');page.locator('.world-drop-targets [data-team-task="0"]').click();text(page,'Esa asignación expone');expect(page.locator('.mission-trace [data-status="alarm"]')).to_have_count(1)
  for i in range(3):
    page.locator('.team-drag-card').nth(i).click();page.locator(f'.world-drop-targets [data-team-task="{i}"]').click()
  text(page,'El dev en formación te llama');count(page,3);press(page,'Hacer el cambio por él');text(page,'sigo sin entender');press(page,'Reproducir juntos');count(page,4);expect(page.locator('.world-team')).to_have_class('world-team working');snap(page,'team-es-desktop',True)
  press(page,'Siguiente estación');press(page,'Ejecutar comprobaciones');expect(page.locator('.quest-checks .pass')).to_have_count(4);count(page,5);expect(release).to_be_enabled();press(page,'Aprobar entrega simulada');expect(page.locator('.mission-status')).to_have_text('RELEASE SIMULADO OK');text(page,'¡Misión cumplida!');snap(page,'complete-es',True)
  expect(page.locator('.cat-budget-bubble')).to_be_visible(timeout=20000);page.locator('.recruiter-portrait-cta').click();d=page.get_by_role('dialog');expect(d).to_be_visible()
  inp=page.get_by_label('Tu pregunta')
  for question,answer in [('¿Cómo usás SDD?','Convierto discovery'),('pizza marciana','No tengo una respuesta preparada'),('¿Cuál es tu salario?','No tengo una respuesta preparada'),('¿Cómo trabajás con PostgreSQL?','Trabajo con modelado')]:
    inp.fill(question);press(page,'Preguntar');expect(d.get_by_text(answer,exact=False).last).to_be_visible()
  inp.fill('x'*250);assert len(inp.input_value())==200;snap(page,'guide-es');page.keyboard.press('Escape');expect(d).not_to_be_visible();expect(page.locator('.recruiter-portrait-cta')).to_be_focused();page.locator('.budget-back').click()
  press(page,'Reiniciar misión');count(page,0);press(page,'Activar sonido');expect(page.get_by_role('button',name='Silenciar')).to_be_visible();assert monitor(page)['audio']==1
  press(page,'2. Arquitectura');page.wait_for_timeout(450);assert any(x[0]==0.19 for x in monitor(page)['gains'])
  press(page,'3. Agentes + MCP');page.wait_for_timeout(450);assert any(x[0]==0.14 for x in monitor(page)['gains']) and monitor(page)['audio']==1
  cat=page.get_by_role('button',name='Hacer girar al gato',exact=False);cat.hover();expect(page.locator('.cat-sprite')).to_have_class('cat-sprite spinning');assert monitor(page)['audio']==1
  page.mouse.move(0,0);expect(page.locator('.cat-sprite')).not_to_have_class('cat-sprite spinning',timeout=3000);page.wait_for_timeout(450);cat.focus();expect(page.locator('.cat-sprite')).to_have_class('cat-sprite spinning');page.keyboard.press('Enter');assert monitor(page)['audio']==1
  press(page,'Silenciar');page.wait_for_function("__labs.context.state==='closed'");assert page.evaluate("localStorage.getItem('nr-quest-sound')")=='off';print('AUDIO',monitor(page))
  press(page,'Sofi, guía del estudio');expect(page.locator('#sofi-tip')).to_be_visible();page.get_by_role('link',name='EN',exact=True).click();page.wait_for_url('**/en/quest');page.wait_for_load_state('networkidle');assert monitor(page)['audio']==0;snap(page,'map-en-desktop',True)
  expect(page.get_by_role('button',name='Automatic tour',exact=False)).to_have_attribute('aria-pressed','true')
  press(page,'Manual mode');press(page,'Silent');page.get_by_role('button',name='Start →',exact=True).focus();page.keyboard.press('Enter');expect(page.get_by_role('button',name='Mute',exact=True)).to_be_visible();assert monitor(page)['audio']==1;press(page,'Mute');page.wait_for_function("__labs.context.state==='closed'")
  page.get_by_role('button',name='1. Discovery + SDD',exact=False).focus();page.keyboard.press('ArrowRight');expect(page.get_by_role('button',name='2. Architecture',exact=False)).to_have_attribute('aria-pressed','true');page.keyboard.press('End');expect(page.get_by_role('button',name='5. Tests + delivery',exact=False)).to_have_attribute('aria-pressed','true')
  press(page,'Ask Nahuel');page.get_by_label('Your question').fill('How do you use MCP?');page.get_by_role('button',name='Ask',exact=True).click();expect(page.get_by_role('dialog').get_by_text('To connect authorized context',exact=False)).to_be_visible();page.keyboard.press('Escape');assert not errors,errors;print('DESKTOP ES/EN PASS, zero page errors');ctx.close()
  for w in [390,320,768,1024,1440,1920]:
    c=browser.new_context(viewport={'width':w,'height':844},color_scheme='light',reduced_motion='reduce',is_mobile=w<768,has_touch=w<768,device_scale_factor=1);c.add_init_script(probe)
    q=c.new_page();q.goto(base+'/en',wait_until='networkidle');assert q.evaluate('document.documentElement.scrollWidth===innerWidth'),f'home overflow {w}'
    if w==390:snap(q,'home-en-mobile')
    q.goto(base+'/en/quest',wait_until='networkidle');assert q.evaluate('document.documentElement.scrollWidth===innerWidth'),f'quest overflow {w}'
    if w==390:
      snap(q,'map-en-mobile',True);press(q,'Manual mode');q.locator('.entry-start').click();assert monitor(q)['audio']==0;cat=q.get_by_role('button',name='Make Oo Ee A E A Cat spin');cat.tap();expect(q.locator('.cat-sprite')).to_have_class('cat-sprite spinning');assert q.locator('.cat-sprite').evaluate('(e)=>getComputedStyle(e).animationName')=='none';assert monitor(q)['audio']==0
    press(q,'Ask Nahuel');assert q.evaluate('document.documentElement.scrollWidth===innerWidth'),f'dialog overflow {w}'
    if w==390:snap(q,'guide-en-mobile')
    print('viewport',w,'OK');c.close()
  c=browser.new_context(java_script_enabled=False, viewport={'width':390,'height':844},locale='es-ES');q=c.new_page();q.goto(base);expect(q.get_by_role('link',name='CV en español ↓')).to_be_visible();expect(q.get_by_role('link',name='EN',exact=True)).to_be_visible();expect(q.get_by_role('link',name='Ver portfolio clásico ↘')).to_be_visible();q.get_by_role('link',name='Entrar al estudio',exact=False).click();expect(q.get_by_role('link',name='Portfolio directo',exact=False).first).to_be_visible();print('NO JS links OK');c.close()
  c=browser.new_context();q=c.new_page();q.goto(base+'/en');q.get_by_role('link',name='My AI workflow').click();press(q,'Run checks');expect(q.locator('.lab-checks .pass')).to_have_count(4);print('ENGINEERING LAB unchanged');
  for lang,h in [('ES','1cb1a14dc7e543b28fa6e40191e9cd4b5b107ce92b372ccec31978d663bbfe3d'),('EN','888e4394eed4fca2c6dfa915ddc62b7b84744eaf5d71ab661f3dde8a9502048b')]:
    r=c.request.get(base+f'/cv/Nahuel_Rotela_CV_{lang}_2026.pdf');assert r.ok;assert hashlib.sha256(r.body()).hexdigest()==h;print('CV',lang,'exact match');
  c.close();browser.close()
