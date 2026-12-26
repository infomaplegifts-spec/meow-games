"""Draw the Meow Games vector studio mark with no font dependency."""
from pathlib import Path
dest=Path("media/publisher")
def icon(cat,light,ink):
    return f'''<g fill="{cat}">
<path d="M7 9Q7 4 12 6L38 21Q50 19 62 21L88 6Q93 4 93 9L90 46L98 55L88 66L89 71L60 90Q50 96 40 90L11 71L12 66L2 55L10 46Z"/>
<path fill="{ink}" d="M14 16L31 26L16 34ZM86 16L69 26L84 34ZM26 29L40 32L50 43L60 32L74 29L64 43L76 39L63 51L50 55L37 51L24 39L36 43Z"/>
<path fill="{ink}" d="M15 47L39 54Q35 65 24 59Q18 56 15 47M85 47L61 54Q65 65 76 59Q82 56 85 47"/>
<path fill="{light}" d="M31 53L33 57L31 60L29 55ZM69 53L67 57L69 60L71 55ZM19 70L40 60L50 65L60 60L81 70L57 85Q50 90 43 85Z"/>
<path fill="{ink}" d="M43 64Q50 62 57 64L51 70L52 73L60 76L55 77L50 75L45 77L40 76L48 73L49 70Z"/>
<path fill="{light}" d="M50 2L53 12L61 15L53 18L50 30L47 18L39 15L47 12Z"/>
<path d="M3 65L32 64L4 68ZM5 77L34 69L10 79ZM97 65L68 64L96 68ZM95 77L66 69L90 79Z" fill="{ink}"/>
</g>'''
def word(col):
    return f'''<g fill="none" stroke="{col}" stroke-linejoin="miter" stroke-width="9">
<path d="M5 52V6H7L27 35L47 6H49V52M99 7H65V48H99M66 27H93"/>
<circle cx="132" cy="27.5" r="21.5"/><path d="M160 3L175 48H177L190 16L203 48H205L220 3"/>
<g stroke-width="4"><path d="M41 73A11 11 0 1 0 41 88V80H31M63 92L74 69L85 92M67 85H81M106 92V70L116 85L126 70V92M166 70H150V90H166M150 80H163M205 72Q190 65 189 75C189 82 205 78 205 86Q204 94 188 89"/></g></g>'''
for mode,cat,light,ink in [('colour','#ff963d','#fff0ce','#071d29'),('white','#fff','#fff','#071d29'),('ink','#061f2d','#061f2d','#fff')]:
 for form,box,svg in [('mark','0 0 100 100',icon(cat,light,ink)),('wide','0 0 346 104',icon(cat,light,ink)+'<g transform="translate(116 4)">'+word(light)+'</g>'),('square','0 0 250 250','<g transform="translate(59 5) scale(1.32)">'+icon(cat,light,ink)+'</g><g transform="translate(13 141)">'+word(light)+'</g>')]:
    if mode!='colour':
        svg=f'<defs><mask id="cut"><rect width="100%" height="100%" fill="white"/>'+svg.replace(ink,'black').replace(light,'white')+'</mask></defs><rect width="100%" height="100%" fill="'+light+'" mask="url(#cut)"/>'
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"><title>Meow Games</title>{svg}</svg>'
    (dest/f'Meow-Games-{form}-{mode}.svg').write_text(s)
    if mode=='colour' and form=='wide': Path('game/art/studio.svg').write_text(s)
    if mode=='colour' and form=='mark': Path('game/art/mark.svg').write_text(s)
