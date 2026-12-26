import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--disable-gpu'])
 page=b.new_page()
 page.goto(Path("tools/tiles.html").absolute().as_uri())
 for label,x,y in [('3x4',1200,1600),('16x9',1920,1080),('2x3',1000,1500),('1x1',1200,1200),('2x1',1800,900),('Engine-portrait',408,546),('Engine-wide',640,360),('Studio',1920,1080)]:
  page.set_viewport_size({"width":x,"height":y})
  for cls in (['tribute'] if label=='Studio' else ['','hold'] if label in ['3x4','16x9'] else ['']):
   page.evaluate("name=>document.body.className=name",cls)
   file='media/tiles/'+label+('-art' if cls=='hold' else '')+'.jpg' if cls!='tribute' else 'media/identity/Meow-Games.jpg'
   page.screenshot(path=file,quality=95)
 b.close()
