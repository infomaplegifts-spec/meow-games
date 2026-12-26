"""Exercise the packaged presentation and both embedded tools with networking disabled."""
import os,json,tempfile,pathlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
checks=[];errors=[]
def verify(name,ok):
    assert ok,name
    checks.append(name)
    print('PASS',name,flush=True)
with sync_playwright() as engine, tempfile.TemporaryDirectory() as d:
    browser=engine.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--disable-gpu','--disable-dev-shm-usage'])
    for width,height in [(1366,768),(390,844)]:
        mode='Desktop' if width>1000 else 'Mobile'
        ctx=browser.new_context(viewport={'width':width,'height':height},offline=True,reduced_motion='reduce')
        p=ctx.new_page();p.set_default_timeout(24000)
        p.on('pageerror',lambda exc:errors.append(str(exc)[:100]))
        p.goto((ROOT/'dist/Meow-Games-Studio-V2.html').as_uri())
        verify(mode+' layout',p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        verify(mode+' initial exact calculator',p.locator('.value').inner_text()=='17,11 %')
        p.locator('#kind').select_option(index=1)
        verify(mode+' net-loss calculator',p.locator('.value').inner_text()=='73,39 %')
        p.locator('video').evaluate('v=>{v.muted=true;return v.play()}')
        p.wait_for_timeout(520)
        verify(mode+' actual local film',p.evaluate("document.querySelector('video').currentTime>0 && document.querySelector('video').duration>15"))
        p.locator('.go').first.click()
        frame=p.frame_locator('iframe')
        frame.locator('#start:enabled').click()
        verify(mode+' embedded board',frame.locator('#grid img').count()==20 and p.evaluate("document.querySelector('video').paused"))
        p.click('#back')
        p.click('#atelier')
        frame.locator('#themes button').nth(2).click()
        verify(mode+' costume',frame.locator('#caption').inner_text().endswith('AVIATEUR'))
        frame.locator('#head').select_option(index=3)
        verify(mode+' combination',frame.locator('#caption').inner_text().endswith('SUR MESURE'))
        frame.locator('#add').set_input_files(str(ROOT/'media/publisher/Meow-Games-mark-colour.png'))
        frame.locator('#extra image').wait_for(state='attached')
        for ext,selector in [('png','#save'),('svg','#vector')]:
            path=pathlib.Path(d)/('export.'+ext)
            with p.expect_download() as dl:frame.locator(selector).click()
            dl.value.save_as(str(path))
            raw=path.read_bytes()
            verify(mode+' transparent '+ext,len(raw)>500000 and (raw[25]==6 if ext=='png' else b'id="hat"' in raw and b'id="extra"' in raw))
        ctx.close()
    verify('Runtime error check',not errors)
    (ROOT/'qa/studio-results.json').write_text(json.dumps(dict(passed=len(checks),checks=checks,browser=browser.version),indent=2))
    browser.close()
