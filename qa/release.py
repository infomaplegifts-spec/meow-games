"""Integrity checks on distributions, local references and QA metrics, then export hashes."""
from pathlib import Path
import zipfile, re, json, hashlib
root=Path(__file__).resolve().parents[1]
game=root/'game'
def digest(p):
    with p.open('rb') as stream:return hashlib.file_digest(stream,'sha256').hexdigest()
def report(name): return json.loads((root/'qa'/name).read_text(encoding='utf-8'))
with zipfile.ZipFile(root/'dist/frontend.zip') as z:
    assert not z.testzip()
    names=set(z.namelist())
    assert {'index.html','game.js','session.js','performer.js','cinema.js','game.css','config.js','art/OFL.txt'}<=names
    assert all(x.startswith(('art/','audio/')) or x in {'index.html','game.js','session.js','performer.js','cinema.js','game.css','config.js'} for x in names)
    assert not any('..' in x or x.startswith('/') for x in names)
    code='\n'.join(z.read(k).decode() for k in names if k.endswith('.js'))
    for word in ('RailModel','missWeight','hitWeight','getRandomValues','TEST-ID','rgs.example.test'):
        assert word not in code
    assert all(x in names for x in re.findall('(?:href|src)="([^"]+)"',z.read('index.html').decode()))
    assert all(x in names for x in re.findall(r'url\(([^)]+)\)',z.read('game.css').decode()))
    assert all(f'art/{i}.webp' in names for i in range(9))
with zipfile.ZipFile(root/'dist/math.zip') as z:
    assert not z.testzip()
    assert set(z.namelist())=={'index.json','lookUpTable_base_0.csv','books_base.jsonl.zst'}
    for k in z.namelist():assert hashlib.sha256(z.read(k)).hexdigest()==digest(root/'math'/k)
for k in ['Meo-Atelier.html','Moonlight-Express-V2.html','Meow-Games-Studio-V2.html']:
    html=(root/'dist'/k).read_text(encoding='utf8')
    if k.startswith('Meow-Games-Studio') and 'f.src=data' in html:
        # The multi-file checkout uses only sibling release assets.
        for rel in re.findall(r'(?:src=|href=)"([^"]+)"|url\(([^)]+)\)',html):
            if rel[0].startswith("#"): continue
            item=(root/'dist'/next(x for x in rel if x)).resolve()
            assert root in item.parents and item.is_file()
    else:
        assert not re.search(r'(?:src|href)="(?!(?:data:|#))',re.sub(r'<script>.*?</script>', '', html,flags=re.S))
    assert 'SIL OPEN FONT LICENSE' in html.upper()
    assert not re.search(r'@[a-z]+@',html)
stats=report('stats.json')
assert stats['books']==stats['unique_first_boards']==200000
assert stats['frames']==341355 and stats['rtp']==.963 and stats['max_x']==60000
sdk=report('sdk-results.json')
assert not sdk['risk'] and not sdk['submission']
assert abs(sdk['measures']['rtp']-stats['rtp'])<1e-12
assert report('browser-results.json')['passed']>=75
assert report('studio-results.json')['passed']>=10
for name in ('sample','sample-large'):
    assert report(name+'.json')['credit_ledger_ok']
for k,minimum,maximum in [('0',0,200),('3',.3,20000),('4',.3,40000),('5',.3,60000)]:
    t=stats['tiers'][k]
    assert t['min_x']==minimum and t['max_x']==maximum and t['cap_probability']>0
assert abs(report('streaks.json')['zero']['one_run_10_in_100']-.17114945445650953)<.0000001
sums=[]
for p in sorted(root.rglob('*')):
    if not p.is_file() or p.name=='SHA256SUMS.txt' or '__pycache__' in p.parts or '.git' in p.parts or '.capture' in p.parts:continue
    assert p.suffix not in {'.env','.pem','.p12','.key','.log','.bak','.pyc'}
    sums.append(digest(p)+'  '+p.relative_to(root).as_posix())
(root/'SHA256SUMS.txt').write_text('\n'.join(sums)+'\n',encoding='utf8')
print('Complete:',len(sums),'files hashed')
