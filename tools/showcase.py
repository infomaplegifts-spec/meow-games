"""Assemble the offline studio presentation after tools/build.py."""
from pathlib import Path
import base64
r=Path(__file__).resolve().parent.parent
def data(name):
 p=r/name
 kind={'.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4'}[p.suffix]
 return 'data:'+kind+';base64,'+base64.b64encode(p.read_bytes()).decode()
art={'regular':'normal.woff2','bold':'bold.woff2','brand':'studio.svg','mark':'mark.svg','heart':'0.webp','train':'6.webp','moon':'8.webp','meo':'meo.webp','lake':'lake.webp','title':'title.webp'}
assets={key:'game/art/'+v for key,v in art.items()}
assets.update(poster='media/identity/Meow-Games.jpg',board='media/identity/Grille.jpg',movie='media/identity/Moonlight-Express.mp4')
text=(r/'tools/studio.html').read_text(encoding='utf-8')
for key,name in assets.items():text=text.replace('@'+key+'@',data(name))
text=text.replace('@game@',base64.b64encode((r/'dist/Moonlight-Express-V2.html').read_bytes()).decode())
text=text.replace('@dress@',base64.b64encode((r/'dist/Meo-Atelier.html').read_bytes()).decode())
text+='\n<!--\n'+(r/'game/art/OFL.txt').read_text(encoding='utf8')+'\n-->'
(r/'dist/Meow-Games-Studio-V2.html').write_text(text,encoding='utf8')
