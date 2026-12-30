"""Smoke test the add-on page and the original atlas together."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright,expect

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/1500.html'
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--disable-webgl'])
    page=browser.new_page(viewport={'width':1150,'height':740},reduced_motion='reduce')
    page.set_default_timeout(4500)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
    with page.expect_response('**/history/1500.json') as req:
        page.goto(url)
    assert len(req.value.json())==136
    names={r['name'] for r in req.value.json()}
    assert {'Aztec Triple Alliance','Inca Empire','Mamluk Sultanate'} <= names
    expect(page.locator('output')).to_have_text('1500 CE')
    expect(page.get_by_role('button',name='Istanbul')).to_be_visible()
    page.wait_for_timeout(500)
    page.mouse.click(248,156)
    expect(page.locator('aside h2')).to_have_text('Kingdom of France')
    page.click('#close')
    page.click('#layers summary')
    page.click('#routes')
    page.click('#territories')
    page.click('#layers summary')
    page.select_option('#views',label='Indian Ocean')
    page.wait_for_timeout(300)
    expect(page.get_by_role('button',name='Malindi')).to_be_visible()
    expect(page.get_by_role('button',name='Calicut')).to_be_visible()
    page.mouse.click(560,376)
    expect(page.locator('aside h2')).to_have_text('Malindi to Calicut')
    page.reload()
    expect(page.locator('#routes')).to_be_checked()
    expect(page.locator('#territories')).not_to_be_checked()
    page.set_viewport_size({'width':390,'height':800})
    page.select_option('#views',label='East Asia')
    expect(page.locator('output')).to_be_visible()
    page.click('#timeline a')
    expect(page.locator('output')).to_have_text('100 CE')
    assert not errors,errors
    browser.close()
server.shutdown()
print('1500 overlay and return to antiquity passed')
