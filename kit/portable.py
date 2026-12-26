"""Assemble a byte-identical copy of the full studio kit in a new directory.
Usage: python kit/portable.py ../Meow-V2-Portable
"""
from pathlib import Path
import sys,hashlib,shutil,subprocess
kit=Path(__file__).resolve().parent
root=kit.parent
dest=Path(sys.argv[1]).resolve() if len(sys.argv)==2 else root.parent/'Meow-V2-Portable'
dest.mkdir(parents=True,exist_ok=False)
manifest=(kit/'portable.sha256').read_text(encoding='utf8').splitlines()
for line in manifest:
    digest,name=line.split('  ',1)
    target=dest/name
    if dest not in target.resolve().parents:raise ValueError(name)
    target.parent.mkdir(parents=True,exist_ok=True)
    if name=='media/identity/Moonlight-Express.mp4':
        target.write_bytes((kit/'film.part01').read_bytes()+(kit/'film.part02').read_bytes())
    elif name=='dist/Meow-Games-Studio-V2.html':
        continue
    elif name=='README.md':
        shutil.copyfile(kit/'portable.md',target)
    elif name=='qa/release.py':
        shutil.copyfile(kit/'portable-release.py',target)
    else:
        shutil.copyfile(root/name,target)
# Normalize HTML line endings on Windows to keep the same binary hash.
subprocess.run([sys.executable,str(dest/'tools/showcase.py')],cwd=dest,check=True)
html=dest/'dist/Meow-Games-Studio-V2.html'
html.write_bytes(html.read_bytes().replace(b'\r\n',b'\n'))
shutil.copyfile(kit/'portable.sha256',dest/'SHA256SUMS.txt')
for line in manifest:
    digest,name=line.split('  ',1)
    if hashlib.sha256((dest/name).read_bytes()).hexdigest()!=digest:raise ValueError(name)
print('OK',len(manifest),'verified files + manifest in',dest)

