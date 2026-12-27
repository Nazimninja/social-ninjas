"""record.py <url> <w|p> <out.mp4> <beats>   films the real page picture by picture, so the recording is as smooth as the page itself
beats: comma list of  wait:sec  move:x:y:sec  pick:id  tap"""
import sys,io,subprocess,time; from pathlib import Path; from PIL import Image; from playwright.sync_api import sync_playwright
url,s,out,beats=sys.argv[1:5]; W,H,D=(1440,900,4/3) if s=='w' else (390,780,1080/390); N=dict(open=168,idle=120,tap=48,clinic=420,car=420,restaurant=420,salon=420,realestate=420); HERE=Path(__file__).parent
INIT="""(()=>{let q=[],id=0;const V=new Set();let now=0;window.__born=new WeakMap();
const ct=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');const len=v=>LEN[v.dataset.clip]||(v.dataset.clip.endsWith('-loop')?60:1);
performance.now=()=>now;window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i)};
const pos=v=>v.__p==null?0:Math.min(v.loop?1e9:len(v)/30,v.__run?v.__p+(now-v.__s)/1000:v.__p);
Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{get(){let t=pos(this);return this.loop?t%(len(this)/30):t},set(t){this.__p=t;this.__s=now}});
HTMLMediaElement.prototype.play=function(){this.__p=pos(this);this.__s=now;this.__run=1;this.__e=0;V.add(this);return Promise.resolve()};
HTMLMediaElement.prototype.pause=function(){this.__p=pos(this);this.__run=0};
HTMLVideoElement.prototype.requestVideoFrameCallback=function(f){Promise.resolve().then(f)};
const T=WebGLRenderingContext.prototype.texImage2D;WebGLRenderingContext.prototype.texImage2D=function(...a){const v=a[a.length-1];if(v instanceof HTMLVideoElement&&v.__img)a[a.length-1]=v.__img;return T.apply(this,a)};
window.__step=async t=>{now=t;await 0;for(const v of V){if(!v.isConnected){V.delete(v);continue}if(v.style.visibility==='hidden'&&!v.__run)continue;
 const f=Math.min(len(v)-1,Math.floor(v.currentTime*30+.001)),n=v.dataset.clip+'/'+f;if(v.__f!==n){const i=new Image();i.src='/__fr/'+n+'.jpg';await i.decode();v.__img=i;v.__f=n;v.poster=i.src}
 if(v.__run&&!v.loop&&pos(v)>=len(v)/30&&!v.__e){v.__e=1;v.__run=0;v.__p=len(v)/30;v.dispatchEvent(new Event('ended'))}}
 const c=q;q=[];c.forEach(x=>x[1](now));await new Promise(r=>setTimeout(r,8));
 for(const a of document.getAnimations()){if(!__born.has(a))__born.set(a,now);const d=a.effect.getComputedTiming().endTime,u=now-__born.get(a);if(u>=d)a.finish();else{a.pause();a.currentTime=u}}
 await new Promise(r=>setTimeout(r,8))};})();""".replace('LEN','('+str(N)+')')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport=dict(width=W,height=H),device_scale_factor=D,has_touch=s=='p',is_mobile=s=='p'); g=c.new_page(); g.add_init_script(INIT)
    g.on('pageerror',lambda e:print('ERR',e))
    def fr(r):
        n,f=r.request.url.split('/__fr/')[1][:-4].split('/'); f=int(f); 
        if n.endswith('-loop'): n,f=n[:-5],f+420
        i=Image.open(HERE/f'final/{s}_{n}/{f:04d}.png').convert('RGB'); o=io.BytesIO(); i.save(o,'JPEG',quality=95,subsampling=0); r.fulfill(body=o.getvalue(),content_type='image/jpeg')
    g.route('**/__fr/**',fr); g.goto(url,wait_until='load'); g.wait_for_timeout(1500)
    g.evaluate("""()=>{const d=document.createElement('div');d.id='__c';d.style.cssText='position:fixed;z-index:99;left:-90px;top:-90px;pointer-events:none';d.innerHTML=%r;document.body.append(d);document.querySelector('#pause').style.display='none'}"""%('<svg width=26 height=30 viewBox="0 0 26 30"><path d="M3 2v21l5.500-5 3.700 8.500 3.800-1.700-3.700-8.300H20z" fill="#fff" stroke="#0B111D" stroke-width="1.500"/></svg>' if s=='w' else '<div style="width:46px;height:46px;margin:-23px;border-radius:50%;background:#ffffff66;border:2px solid #fff"></div>'))
    ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','17','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',out],stdin=subprocess.PIPE); n=0; mx,my=W*.62,H*.95
    def cur(x,y): g.evaluate("([x,y])=>{const c=document.getElementById('__c');c.style.left=x+'px';c.style.top=y+'px'}",[x,y])
    def step():
        global n; g.evaluate('t=>__step(t)',n*1000/30); ff.stdin.write(g.screenshot(type='jpeg',quality=96)); n+=1
    def go(x,y,sec):
        global mx,my; k=max(1,int(sec*30)); a,o=mx,my
        for i in range(1,k+1):
            u=i/k; u=u*u*(3-2*u); mx,my=a+(x-a)*u,o+(y-o)*u
            if s=='w': g.mouse.move(mx,my); cur(mx,my)
            step()
    for t in beats.split(','):
        k,*v=t.split(':'); print(n/30,t,flush=True)
        if k=='wait': [step() for _ in range(int(float(v[0])*30))]
        elif k=='move': go(W*float(v[0]),H*float(v[1]),float(v[2]))
        elif k in('pick','tap'):
            q=f'#ask button[data-id={v[0]}]' if k=='pick' else '#poke'
            if k=='pick' and s=='p':   # slide the row until the button is in view
                a,o=g.evaluate("q=>{const r=document.querySelector('#ask > div'),b=document.querySelector(q);return [r.scrollLeft,Math.max(0,Math.min(r.scrollWidth-r.clientWidth,b.offsetLeft-r.offsetLeft-(r.clientWidth-b.offsetWidth)/2))]}",q)
                for i in range(1,17 if abs(a-o)>4 else 1): u=i/16; u=u*u*(3-2*u); g.evaluate("x=>{document.querySelector('#ask > div').scrollLeft=x}",a+(o-a)*u); step()
            r=g.locator(q).bounding_box(); x,y=r['x']+r['width']/2,r['y']+r['height']/2
            if s=='w': go(x,y,.7)
            else: cur(x,y)
            step(); g.evaluate("q=>document.querySelector(q).click()",q)
            if s=='p': [step() for _ in range(6)]; cur(-90,-90)
    ff.stdin.close(); ff.wait(); b.close(); print('done',n/30)
