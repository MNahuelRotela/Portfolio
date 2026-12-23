"""Verify the cat's own audio signal, rather than counting background music."""
import os
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("QUEST_BASE", "http://127.0.0.1:2404")
CHROME = os.environ.get("QUEST_CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe")

# Narration also uses buffer sources. The original cat gain is 0.65; isolate
# that unchanged path rather than counting a narrator or background music.
PROBE = """
window.catProbe = {contexts: 0, starts: 0, cat: null, master: null, context: null};
const OriginalContext = AudioContext;
window.AudioContext = class extends OriginalContext {
  constructor(...args) {
    super(...args);
    catProbe.contexts++;
    catProbe.context = this;
  }
};
const connect = AudioNode.prototype.connect;
AudioNode.prototype.connect = function(destination, ...args) {
  if (this instanceof AudioBufferSourceNode && destination instanceof GainNode && Math.abs(destination.gain.value - 0.65) < 0.001) {
    const meter = this.context.createAnalyser();
    meter.fftSize = 1024;
    connect.call(this, meter);
    connect.call(meter, destination);
    catProbe.cat = meter;
    this.isCatCue = true;
    return destination;
  }
  if (this instanceof GainNode && destination === this.context.destination) {
    const meter = this.context.createAnalyser();
    meter.fftSize = 1024;
    connect.call(this, meter);
    connect.call(meter, destination);
    catProbe.master = meter;
    return destination;
  }
  return connect.call(this, destination, ...args);
};
const start = AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start = function(...args) {
  if (this.isCatCue) catProbe.starts++;
  return start.apply(this, args);
};
window.catMeters = () => {
  const rms = node => {
    if (!node) return 0;
    const data = new Float32Array(node.fftSize);
    node.getFloatTimeDomainData(data);
    return Math.sqrt(data.reduce((s, x) => s + x*x, 0) / data.length);
  };
  return {cat: rms(catProbe.cat), master: rms(catProbe.master)};
};
"""

def verify_signal(page, count):
    expect(page.locator(".cat-sprite")).to_have_class("cat-sprite spinning")
    page.wait_for_function(
        "n => catProbe.starts === n && catMeters().cat > 0.03 && catMeters().master > 0.003",
        arg=count,
    )
    print("CAT SIGNAL", count, page.evaluate("catMeters()"), flush=True)

def wait_for_cooldown(page):
    expect(page.locator(".cat-sprite")).to_have_class("cat-sprite", timeout=2500)
    page.wait_for_timeout(450)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME, args=["--disable-webgl", "--disable-gpu"])
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    context.add_init_script(PROBE)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE + "/es/quest", wait_until="networkidle")
    cat = page.get_by_role("button", name="Hacer girar al gato", exact=False)
    page.get_by_role("button", name="Modo manual", exact=False).click(); page.get_by_role("button", name="Empezar", exact=False).click()
    cat.hover()
    expect(page.locator(".cat-sprite")).to_have_class("cat-sprite spinning")
    assert page.evaluate("catProbe.contexts === 0 && catProbe.starts === 0")
    page.mouse.move(0, 0)
    wait_for_cooldown(page)
    page.get_by_role("button", name="Activar sonido").click()
    expect(page.get_by_role("button", name="Silenciar")).to_be_visible()
    cat.hover()
    verify_signal(page, 1)
    # Re-enter immediately, without clicking. Do not start a second clip.
    page.mouse.move(0, 0)
    cat.hover()
    page.wait_for_timeout(150)
    assert page.evaluate("catProbe.starts") == 1
    page.mouse.move(0, 0)
    wait_for_cooldown(page)
    cat.focus()
    page.keyboard.press("Enter")
    verify_signal(page, 2)
    page.get_by_role("button", name="Silenciar").click()
    page.wait_for_function("catProbe.context.state === 'closed'")
    wait_for_cooldown(page)
    cat.hover()
    expect(page.locator(".cat-sprite")).to_have_class("cat-sprite spinning")
    assert page.evaluate("catProbe.starts") == 2
    assert not errors, errors
    print("DESKTOP HOVER / KEYBOARD / COOLDOWN / MUTE PASS", flush=True)
    context.close()

    context = browser.new_context(
        viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
        reduced_motion="reduce",
    )
    context.add_init_script(PROBE)
    page = context.new_page()
    page.goto(BASE + "/en/quest", wait_until="networkidle")
    assert page.evaluate("catProbe.contexts") == 0
    page.get_by_role("button", name="Manual mode", exact=False).tap(); page.get_by_role("button", name="Silent", exact=True).tap(); page.get_by_role("button", name="Start →", exact=True).tap()
    expect(page.get_by_role("button", name="Mute")).to_be_visible()
    cat = page.get_by_role("button", name="Make Oo Ee A E A Cat spin")
    cat.tap()
    verify_signal(page, 1)
    assert page.locator(".cat-sprite").evaluate("e => getComputedStyle(e).animationName") == "none"
    page.get_by_role("button", name="Mute").tap()
    page.wait_for_function("catProbe.context.state === 'closed'")
    wait_for_cooldown(page)
    cat.tap()
    assert page.evaluate("catProbe.starts") == 1
    print("MOBILE TOUCH / REDUCED MOTION / MUTE PASS", flush=True)
    context.close()
    browser.close()
