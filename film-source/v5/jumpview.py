"""lays the test jump over the real page, to judge how it would look between two sections"""
import sys,glob,math,subprocess,numpy as np; from PIL import Image
pg=Image.open(sys.argv[1]).convert('RGB'); A=np.asarray(pg).astype(int); col=A[:,20]; e=[y for y in range(2000,len(col)) if abs(col[y]-[0xf1,0xf0,0xee]).sum()<12 and abs(col[y-1]-255).sum()<6][0]; print('edge',e)
H=810; W=1440; top=e-int(H*.44); bg=np.asarray(pg.crop((0,top,W,top+H))).astype(float); ey=e-top; bg[ey:,650:]=[0xf1,0xf0,0xee]; bg[:ey,870:]=255; X=int(sys.argv[3])
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-framerate','30','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[2]],stdin=subprocess.PIPE)
D='pv/jump2'; F=sorted(glob.glob(D+'/0*.png')); Z=np.load(D+'/z.npy'); s=.5167; H0=.290; h0=int(Image.open(F[0]).height*s); PX=h0*.47/H0   # one unit of height on the page
ft=lambda p:np.nonzero((np.asarray(Image.open(p).convert('RGBA'))[...,3]>128).any(1))[0].max()*s   # the row of his feet
T0,T1=ft(F[0]),ft(F[-1]); PX=(T1-T0)/H0; Y0=int(ey+3-T0)
yy,xx=np.mgrid[0:H,0:W].astype(float)
def shade(o,cx,cy,up):
    """one soft shadow: small and dark when his feet touch, wide and faint when he is high"""
    r=1+up*5; d=((xx-cx)/(.050*PX*r))**2+((yy-cy)/(.0125*PX*r))**2; a=.52*math.exp(-up*13)*np.exp(-d*1.15); a2=(.30*math.exp(-up*30))*np.exp(-(((xx-cx)/(.036*PX))**2+((yy-cy)/(.006*PX))**2)*1.6); return o*(1-np.clip(a+a2,0,1)[...,None])+np.array([24,36,54])*np.clip(a+a2,0,1)[...,None]
def put(p,k):
    i=Image.open(p).convert('RGBA'); w,h=int(i.width*s),int(i.height*s); q=np.asarray(i.convert('RGBa').resize((w,h),3)).astype(float); al=q[...,3:]/255; z=Z[k]; y0=Y0; o=bg.copy(); t=k/30
    if t<.98: e=shade(o,X+w/2,ey-3,max(0,z-H0)); m=np.clip((ey-yy)/3,0,1)[...,None]*np.clip((.98-t)/.12,0,1); o=o*(1-m)+e*m
    if t>.86: v=shade(o,X+w/2,y0+T1-4,max(0,z)); m=np.clip((t-.86)/.10,0,1); o=o*(1-m)+v*m
    a,b=max(0,y0),min(H,y0+h); o[a:b,X:X+w]=o[a:b,X:X+w]*(1-al[a-y0:b-y0])+q[a-y0:b-y0,:,:3]; return np.clip(o+.5,0,255).astype(np.uint8)
b0=bg.astype(np.uint8)
for r in range(2):
    l=put(F[0],0); [ff.stdin.write(l.tobytes()) for _ in range(18)]
    for k,p in enumerate(F): l=put(p,k); ff.stdin.write(l.tobytes())
    for _ in range(30): ff.stdin.write(l.tobytes())
ff.stdin.close(); ff.wait()
