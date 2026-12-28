"""Integration checks against the production bundle, including the no-WebGL path."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright, expect

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory='dist'))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--disable-webgl'])
    page = browser.new_page(viewport={'width':1150, 'height':740}, reduced_motion='reduce')
    page.set_default_timeout(4500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(url)
    page.wait_for_selector('img.leaflet-tile-loaded[src*="t/"]')
    page.wait_for_selector('.leaflet-overlay-pane canvas')
    expect(page.locator('output')).to_have_text('100 CE')
    expect(page.get_by_role('button',name='Rome',exact=True)).to_be_visible()
    page.mouse.click(313,175)
    expect(page.locator('aside h2')).to_have_text('Roman Empire')
    page.click('#close')
    page.click('#plus')
    page.wait_for_timeout(500)
    camera=page.url.split('#')[1]
    with page.expect_response('**/history/-199.json'):
        page.click('#ticks button:first-child')
    assert page.url.split('#')[1] == camera
    expect(page.locator('output')).to_have_text('200 BCE')
    page.click('#home')
    page.click('#layers summary')
    page.click('#routes')
    expect(page.locator('#routeHint')).to_contain_text('1 to 200')
    page.select_option('#theme','Muted')
    page.click('#layers summary')
    page.reload()
    expect(page.locator('#theme')).to_have_value('Muted')
    expect(page.locator('#routes')).to_be_checked()
    page.click('#world')
    page.wait_for_timeout(250)
    assert float(page.url.split("#")[1].split("/")[0]) < 2
    page.click('#home')
    page.set_viewport_size({'width':390,'height':800})
    page.click('#ticks button:nth-child(4)')
    page.click('#layers summary')
    page.click('#grid')
    page.click('#cities')
    page.click('#layers summary')
    expect(page.locator('.city')).to_have_count(0)
    page.mouse.move(160,330)
    before=page.url
    page.mouse.wheel(0,-200)
    page.wait_for_timeout(700)
    assert page.url!=before
    before=page.url
    page.mouse.down()
    page.mouse.move(280,340,steps=8)
    page.mouse.up()
    page.wait_for_timeout(700)
    assert page.url!=before
    assert not errors, errors
    page.route('**/t/**/*.webp',lambda route:route.abort())
    page.goto(url+'?layers=')
    page.wait_for_selector('img.leaflet-tile-loaded[src^="data:image"]')
    assert page.locator('#base').evaluate('el => el.naturalWidth')==512
    print('Browser checks passed with WebGL disabled')
    browser.close()
server.shutdown()
