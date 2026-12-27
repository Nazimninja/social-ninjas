import sys; from pathlib import Path; from playwright.sync_api import sync_playwright
H=Path('screens.html').resolve().as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); pg=b.new_page(viewport={'width':390,'height':830},device_scale_factor=float(sys.argv[1]))
    for k in sys.argv[2].split(','):
        pg.goto(H); pg.evaluate("document.fonts.load('600 20px I').then(()=>document.fonts.load('400 20px I'))"); Path(f'scr/{k}').mkdir(parents=True,exist_ok=True)
        for f in range(int(sys.argv[3]),int(sys.argv[4])): pg.evaluate(f"draw('{k}',{f/30})"); pg.screenshot(path=f'scr/{k}/{f:04d}.jpg',type='jpeg',quality=92)
        pg.set_viewport_size({'width':1080,'height':760}); pg.evaluate(f"cal('{k}')"); pg.wait_for_timeout(400); pg.screenshot(path=f'scr/cal_{k}.png')
        pg.set_viewport_size({'width':1080,'height':230}); pg.evaluate("head()"); pg.wait_for_timeout(400); pg.screenshot(path='scr/head.png'); pg.set_viewport_size({'width':390,'height':830})
    b.close()
