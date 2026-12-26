from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess,os
out=Path('.capture')
out.mkdir(exist_ok=True)
stamps=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--disable-gpu','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1280,'height':720})
 page.add_init_script("""window.done=false;window.sfx=[];document.addEventListener('meow:done',()=>window.done=true);
 document.addEventListener('play',e=>sfx.push([e.target.id,Date.now()/1000]),true);""")
 page.goto(Path('dist/Moonlight-Express-V2.html').absolute().as_uri())
 page.wait_for_selector('#start:enabled')
 page.wait_for_timeout(1000)
 c=page.context.new_cdp_session(page)
 def frame(d):
  ts=d['metadata']['timestamp']
  c.send('Page.screencastFrameAck',{'sessionId':d['sessionId']})
  if stamps and ts-stamps[-1]<.032: return
  (out/f'f{len(stamps)}.jpg').write_bytes(base64.b64decode(d['data']))
  stamps.append(ts)
 c.on('Page.screencastFrame',frame)
 c.send('Page.startScreencast',{'format':'jpeg','quality':91,'maxWidth':1280,'maxHeight':720})
 page.wait_for_timeout(540)
 page.click('#sound')
 page.wait_for_timeout(1650)
 page.click('#showcase')
 page.wait_for_function('() => window.done',timeout=45000)
 page.wait_for_timeout(1500)
 c.send('Page.stopScreencast')
 cues=page.evaluate('sfx')
 b.close()
print('frames',len(stamps),stamps[-1]-stamps[0],flush=True)
with (out/'frames.txt').open('w') as f:
 for i,t in enumerate(stamps):
  f.write("file 'f%d.jpg'\nduration %.6f\n"%(i,stamps[i+1]-t if i+1<len(stamps) else .18))
 f.write("file 'f%d.jpg'\n"%(len(stamps)-1))
dur=stamps[-1]-stamps[0]+.16
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(out/'frames.txt'),'-i','game/audio/midnight.mp3']
parts=['[1:a]volume=0.66[music]']
mix='[music]'
for j,(a,ts) in enumerate([(a,t)for a,t in cues if a!='music']):
 key={'call':'meo','rail':'rail','punch':'ticket'}[a]
 cmd+=['-i','game/audio/'+key+'.mp3']
 delay=max(0,int(1000*(ts-stamps[0])))
 vol={'call':.45,'rail':.21,'punch':.5}[a]
 parts.append(f'[{j+2}:a]volume={vol},adelay={delay}:all=1[s{j}]')
 mix+=f'[s{j}]'
parts.append(mix+f'amix=inputs={mix.count("[")}:duration=longest:normalize=0,alimiter=limit=.95,afade=t=in:d=0.38,afade=t=out:st={dur-1.3:.2f}:d=1.2[aud]')
cmd+=['-filter_complex',';'.join(parts),'-map','0:v','-map','[aud]','-vf',f'fps=30,format=yuv420p,fade=t=in:d=0.35,fade=t=out:st={dur-.85:.2f}:d=.8'.replace('d=.8','d=0.8'),'-t',str(dur),'-c:v','libx264','-threads','4','-preset','fast','-crf','17','-c:a','aac','-b:a','160k','-movflags','+faststart','media/identity/Moonlight-Express.mp4']
subprocess.run(cmd,check=True)
