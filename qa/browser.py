"""Run after tools/build.py with Playwright and Chromium. No network or credentials required."""
import os, json, zipfile, tempfile, pathlib
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
ROOT=pathlib.Path(__file__).resolve().parents[1]
EX=json.loads((ROOT/'qa/examples.json').read_text())
checks=[];errors=[]
def check(name,ok):
    assert ok,name
    checks.append(name)
    print('PASS',name,flush=True)
def prepare(w=1366,h=768,reduce=True):
    page=browser.new_page(viewport={'width':w,'height':h},reduced_motion='reduce' if reduce else 'no-preference')
    page.set_default_timeout(30000)
    page.on('pageerror',lambda x:errors.append(str(x)[:200]))
    page.add_init_script("""window.framesSeen=[];window.resultsSeen=[];
        document.addEventListener('meow:frame',e=>framesSeen.push({...e.detail,board:Array.from(document.querySelectorAll('.cell img'),img=>Number(img.dataset.id)),label:document.getElementById('factor').textContent}));
        document.addEventListener('meow:done',e=>resultsSeen.push(e.detail));""")
    return page
def offline(page):
    page.goto((ROOT/'dist/Moonlight-Express-V2.html').as_uri())
    page.wait_for_selector('#start:enabled')
def finish(pg,num=1):
    pg.wait_for_function('n=>resultsSeen.length===n',arg=num)
    return pg.evaluate('resultsSeen.at(-1)')
def match(pg,book,tag):
    events=book['events'][:-1]
    frames=pg.evaluate('framesSeen')
    check(tag,len(events)==len(frames) and all(f['board']==e['board'] and f['index']==e['index'] and f['total']==e['total'] and f['ticket']==e['ticket'] and f['tier']==e['tier'] and f['track']==e['track'] and f['label']=='×'+str(e['boost']) for f,e in zip(frames,events)))
    pg.evaluate('framesSeen=[]')
def mock(scenario='normal',social=False):
    pg=prepare(1280,720)
    calls=[]
    def respond(route):
        request=route.request
        path=urlparse(request.url).path
        headers={'access-control-allow-origin':'*','access-control-allow-headers':'Content-Type','access-control-allow-methods':'POST,GET,OPTIONS'}
        if request.method=='OPTIONS':
            route.fulfill(status=204,headers=headers)
            return
        calls.append(path)
        payload=request.post_data_json or {}
        def bal(amount):return {'amount':amount,'currency':'XGC' if social else 'USD'}
        a=1000000
        book=EX['blank' if scenario=='loss' else 'moon4' if scenario=='resume' else 'max5' if scenario=='bonus' else 'double']
        win=book['payoutMultiplier']*10000
        rnd={'active':win>0,'amount':a,'payout':win,'payoutMultiplier':win/a,'state':book['events']}
        if path.startswith('/bet/replay/'):
            assert request.method=='GET'
            data={'costMultiplier':1,'state':EX['cascade']['events'],'payoutMultiplier':EX['cascade']['payoutMultiplier']/100}
        else:
            assert request.method=='POST' and payload['sessionID']=='TEST-ID'
            if path=='/wallet/authenticate':
                data={'balance':bal(99000000 if scenario=='resume' else 100000000),'config':{
                  'betLevels':[100000,200000,1000000,2000000],'defaultBetLevel':a,'minBet':100000,
                  'maxBet':2000000,'stepBet':100000,'jurisdiction':{
                  'disabledTurbo':True,'disabledSpacebar':True,'displayRTP':True,'displayNetPosition':True,
                  'displaySessionTimer':True,'socialCasino':social,'minimumRoundDuration':500}},
                  'round':rnd if scenario=='resume' else None}
            elif path=='/wallet/play':
                assert payload['mode']=='base' and payload['amount']==a
                if scenario=='error':
                    route.fulfill(headers=headers,status=503,json={'error':'unavailable'})
                    return
                if scenario=='broken':rnd['payoutMultiplier']=9988
                if scenario=='wrong_total':rnd['payout']=999
                if scenario=='wrong_ticket':rnd={**rnd,'state':[{**rnd['state'][0],'ticket':55}]+rnd['state'][1:]}
                data={'round':rnd,'balance':bal(99000000)}
            elif path=='/wallet/end-round':data={'balance':bal(99000000+win)}
            else:raise ValueError(path)
        route.fulfill(headers=headers,json=data)
    pg.route('https://rgs.example.test/**',respond)
    options='sessionID=TEST-ID' if scenario!='replay' else 'replay=true&mode=base&game=test&version=1&event=47&currency=USD&amount=1000000'
    pg.goto((folder/'index.html').as_uri()+'?rgs_url=rgs.example.test&lang=en&'+options+('&social=true' if social else ''))
    pg.wait_for_selector('#start:enabled')
    return pg,calls
def run():
    for w,h in [(320,180),(400,300),(600,600),(320,568),(390,844),(768,1024),(1024,768),(844,390),(1366,768),(1920,1080)]:
        p=prepare(w,h);offline(p);p.click('#start')
        bounds=p.evaluate("""()=>['#frame','#signal','#toolbar','#strip','#spin','#speed','#records','#selector'].map(x=>{let r=document.querySelector(x).getBoundingClientRect();return [r.x,r.y,r.right,r.bottom]})""")
        check('Viewport '+str(w)+'×'+str(h),all(x>=-1 and y>=-1 and rx<=w+1 and by<=h+1 for x,y,rx,by in bounds) and bounds[3][3]<=bounds[2][1]+2)
        p.close()
    p=prepare(390,844)
    offline(p)
    p.click('#sound');p.wait_for_timeout(400)
    check('Music available',p.evaluate("document.getElementById('music').currentTime>0"))
    p.click('#sound')
    check('Mute',p.evaluate("Array.from(document.querySelectorAll('audio')).every(x=>x.paused)"))
    p.click('#showcase');result=finish(p)
    match(p,EX['moon3'],'Mobile moon sequence and multipliers')
    check('No debit for example',p.evaluate('session.balance')==1000e6 and result['example'])
    p.click('#lang')
    p.click('#info');p.click('#tabs button:nth-child(2)')
    check('English win table',p.locator('#content tbody tr').count()==8 and p.locator('#heading').inner_text()=='Moonlight Express')
    p.click('#close')
    p.click('#plus');check('Step up',p.evaluate('session.amount')==2e6)
    p.click('#unit');p.click('#content button:first-child')
    check('Direct amount selection',p.evaluate('session.amount')==100000)
    p.click('#speed')
    for i,key in enumerate(['blank','double','cascade','max']):
        p.click('#records');p.locator('#content button').nth([0,1,2,4][i]).click()
        r=finish(p,i+2)
        match(p,EX[key],'Event sync '+key)
        check('Result '+key,r['total']==EX[key]['payoutMultiplier'] and p.evaluate('session.balance')==1000e6)
    p.evaluate("""()=>{for(let i=0;i<8;i++)document.querySelector('#spin').click()}""")
    r=finish(p,6)
    check('Repeated trigger sends one spin, correct credits',p.evaluate('session.balance')==1000e6-100000+r['win'])
    p.close()
    p=prepare();offline(p);p.click('#start')
    for i,key in enumerate(['moon4','moon5','floor3','floor4','floor5','max3','max4','max5']):
        p.click('#records');p.click('[data-preview="'+key+'"]')
        p.wait_for_selector('#film:visible')
        tier=key[-1]
        check('Cinema tier '+key, p.locator('#film').get_attribute('data-level')==tier and int(p.locator('#filmTotal').text_content())==3*int(tier)-3)
        p.click('#skip');r=finish(p,i+1)
        match(p,EX[key],'Board sync '+key)
        check('Total and no credit change '+key,r['total']==EX[key]['payoutMultiplier'] and p.evaluate('session.balance')==1000e6)
    p.close()
    p=prepare(reduce=False);offline(p)
    p.wait_for_timeout(1950)
    p.click('#meo')
    p.wait_for_timeout(225)
    check('Méo salute',p.get_attribute('#meo','data-frame')=='3')
    p.click('#start');p.click('#speed')
    p.click('#records');p.locator('#content button').nth(2).click();finish(p)
    match(p,EX['cascade'],'Full animation with gravity and cascades')
    p.keyboard.press('Space');finish(p,2)
    check('Space enabled',p.evaluate('resultsSeen.length')==2)
    p.close()
    for variant in ('normal','loss','bonus','resume','wrong_total','wrong_ticket','broken','error','replay'):
        p,calls=mock(variant,variant=='normal')
        p.click('#start')
        if variant=='replay':
            check('Replay summary', 'Total win' in p.locator('#content').inner_text())
            p.click('#content button');finish(p)
            match(p,EX['cascade'],'Replay grid')
            check('Replay no wallet, no bet controls',calls==['/bet/replay/test/1/base/47'] and not p.is_visible('#selector'))
            p.click('#spin');p.click('#content button');finish(p,2)
            check('Replay twice, one request',len(calls)==1)
        else:
            if variant=='normal':
                p.keyboard.press('Space');p.wait_for_timeout(180)
                check('Jurisdiction controls',not p.is_visible('#speed') and not p.is_visible('#lang') and len(calls)==1 and 'RTP' in p.locator('#details').inner_text())
                check('Social labels',p.locator('#betLabel').text_content()=='Play' and 'XGC' in p.locator('#bal').text_content())
            if variant!='resume':p.click('#spin')
            if variant in ['broken','wrong_total','wrong_ticket','error']:
                p.wait_for_selector('dialog[open]')
                check(variant+' stops safely',p.is_disabled('#spin') and len(calls)==2 and p.evaluate('resultsSeen.length')==0)
            else:
                r=finish(p)
                match(p,EX['blank' if variant=='loss' else 'moon4' if variant=='resume' else 'max5' if variant=='bonus' else 'double'],'Server events '+variant)
                seq=['/wallet/authenticate']+([] if variant=='resume' else ['/wallet/play'])+([] if variant=='loss' else ['/wallet/end-round'])
                check('Wallet lifecycle '+variant,calls==seq and p.evaluate('session.balance')==99000000+r['win'])
        p.close()
    p=prepare(reduce=False);offline(p)
    p.click('#showcase');p.wait_for_selector('#film:visible')
    p.evaluate("""()=>{Object.defineProperty(document,"hidden",{value:true,configurable:true});document.dispatchEvent(new Event("visibilitychange"))}""")
    p.wait_for_timeout(5100)
    check('Bonus survives tab suspension',p.is_visible('#film') and p.evaluate('resultsSeen.length===0'))
    p.evaluate("""()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))}""")
    r=finish(p)
    match(p,EX['moon3'],'Full film after tab recovery')
    p.close()
    p=prepare();p.goto((folder/'index.html').as_uri());p.wait_for_selector('dialog[open]')
    check('No unconfigured local fallback',p.is_disabled('#start'));p.close()
    check('No unhandled script errors',not errors)
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as d,sync_playwright() as w:
        folder=pathlib.Path(d)
        with zipfile.ZipFile(ROOT/'dist/frontend.zip') as z:z.extractall(folder)
        browser=w.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--disable-gpu','--disable-dev-shm-usage'])
        run()
        (ROOT/'qa/browser-results.json').write_text(json.dumps(dict(browser=browser.version,passed=len(checks),checks=checks,mock=True),indent=2,ensure_ascii=False),encoding='utf8')
        browser.close()
