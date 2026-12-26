import sys; from pathlib import Path; from playwright.sync_api import sync_playwright
ph=sys.argv[1]=='p'; N=dict(open=168,look=198,clinic=480,car=480)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); pg=b.new_page(viewport=dict(width=720,height=1440) if ph else dict(width=1440,height=900)); pg.goto(Path('over.html').resolve().as_uri()+('#p' if ph else '')); pg.evaluate("document.fonts.load('600 20px I')"); pg.wait_for_timeout(200)
    for g,n in N.items():
        d=Path(f'ov/{sys.argv[1]}_{g}'); d.mkdir(parents=True,exist_ok=True)
        for f in range(0,n,int(sys.argv[2])): pg.evaluate(f"draw('{g}',{f/30})"); pg.screenshot(path=str(d/f'{f:04d}.png'),omit_background=True)
    b.close()
