"""Bundle the wardrobe as a local, dependency-free HTML tool."""
from pathlib import Path
from base64 import b64encode
root=Path(__file__).resolve().parent.parent
src=(root/'mascot/atelier.html').read_text(encoding='utf8')
for key,kind,path in [('normal','font/woff2','game/art/normal.woff2'),('bold','font/woff2','game/art/bold.woff2'),('brand','image/svg+xml','game/art/studio.svg'),('neutral','image/png','mascot/Meo-Neutre.png')]:
    src=src.replace('@'+key+'@','data:'+kind+';base64,'+b64encode((root/path).read_bytes()).decode())
src+='\n<!--\n'+(root/'game/art/OFL.txt').read_text(encoding='utf8')+'\n-->'
(root/'dist').mkdir(exist_ok=True)
(root/'dist/Meo-Atelier.html').write_text(src,encoding='utf8')
