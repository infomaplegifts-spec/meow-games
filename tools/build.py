"""Build isolated RGS and offline distributions. Run from any directory with Python 3.10+."""
import base64, re, json, zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
game=root/'game'
dist=root/'dist'
dist.mkdir(exist_ok=True)
def uri(filename):
    path=game/filename
    typ={'.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2'}[path.suffix]
    return 'data:'+typ+';base64,'+base64.b64encode(path.read_bytes()).decode()
def embed(text):
    return re.sub(r'(?:art|audio)/[\w.-]+\.(?:webp|svg|woff2|mp3)',lambda m:uri(m[0]),text)
def script(name):
    return '<script>\n'+(game/name).read_text(encoding='utf8')+'\n</script>'
def frontend():
    config=(game/'config.js').read_text(encoding='utf8')
    data=json.loads(config.split('=',1)[1].strip().rstrip(';'))
    static='const config='+json.dumps({k:data[k] for k in ('table','sizes','cap','tiers','rates')})+';\n'
    with zipfile.ZipFile(dist/'frontend.zip','w',8) as z:
        for p in sorted(game.rglob('*')):
            if p.is_file():
                if p.name=='config.js':z.writestr('config.js',static)
                elif p.name=='index.html':z.writestr('index.html',p.read_text(encoding='utf8').replace('<!-- ENV -->',''))
                elif p.name in ('session.js','game.js'):
                    js=re.sub(r'/\* OFFLINE BEGIN \*/.*?/\* OFFLINE END \*/','',p.read_text(encoding='utf8'),flags=re.S)
                    js=js.replace("typeof RailModel!=='undefined'","false")
                    assert 'RailModel' not in js
                    z.writestr(p.name,js)
                else:z.write(p,p.relative_to(game))
    with zipfile.ZipFile(dist/'math.zip','w',8) as z:
        for p in sorted((root/'math').glob('*')):
            if p.is_file(): z.write(p,p.name)
def standalone():
    html=(game/'index.html').read_text(encoding='utf8')
    html=embed(html.replace('<link rel="stylesheet" href="game.css">','<style>\n'+(game/'game.css').read_text(encoding='utf8')+'</style>'))
    symbols=json.dumps([uri('art/'+str(n)+'.webp') for n in range(9)])
    html=html.replace('<!-- ENV -->','<script>const symbols='+symbols+';</script>'+script('../tools/model.js'))
    for name in ['config.js','session.js','performer.js','cinema.js','game.js']:
        html=html.replace('<script src="'+name+'"></script>',script(name))
    html=html.replace('<head>','''<head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; media-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'">''')
    html=html.replace('</html>','<!--\n'+(game/'art/OFL.txt').read_text(encoding='utf8')+'\n--></html>')
    (dist/'Moonlight-Express-V2.html').write_text(html,encoding='utf8')
if __name__=='__main__':
    standalone()
    frontend()
