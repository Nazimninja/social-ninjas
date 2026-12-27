"""final.py <open|idle|tap|clinic|car> <w|p> [frames a:b:step] [--full] [--out dir] [--spp n]
Finished pictures, one PNG per frame. Frames that exist are skipped. While the camera stands still only the parts that move are drawn again and laid over the first picture of that shot.
Stops by itself when a file called STOP exists or the battery is under 30%."""
import sys,os,time,subprocess; import biz; from biz import *
import numpy as np
from PIL import Image
g,pt=sys.argv[1:3]; port=pt=='p'; full='--full' in sys.argv; out=sys.argv[sys.argv.index('--out')+1] if '--out' in sys.argv else f'final/{pt}_{g}'; spp=int(sys.argv[sys.argv.index('--spp')+1]) if '--spp' in sys.argv else 16
W,H=(1080,2160) if port else (1920,1200)
if '--big' in sys.argv: W,H=2880,1800
os.makedirs(out,exist_ok=True); FAR=[]
if g in('clinic','car','restaurant','salon','realestate'):
    s=Biz(g,port,W,cycles=True); st=s.st; N=s.N
    if g=='car': s.cloth(None)
    draw=s.frame; A,T,B=s.A,s.T,s.B; night=lambda f:0
else:
    st=Stage(port,W,cycles=True,paper=g=='open'); D=st.D; LA,LT,LB=solve_idle(D)
    if g=='open': A=opening().solve(); T,B=simulate(D,A); T,B=ease_into(T,B,LT,LB); N=168; draw=lambda f:openframe(st,A,T,B,f); night=lambda f:1 if f/30<FREE+1.1 else 0
    elif g=='idle':
        A,T,B=LA,LT,LB; N=120
        def draw(f): st.doll(A,T,B,f*SUB,vel=True); st.star.hide_render=True; st.lights(1); opencam(st,5.6)
        night=lambda f:0
    else:
        A=tapact().solve(); T,B=simulate(D,A,start=None); T,B=ease_into(T,B,LT,LB,.6); N=48
        def draw(f): st.doll(A,T,B,f*SUB,vel=True); st.star.hide_render=True; st.lights(1); opencam(st,5.6)
        night=lambda f:0
sc=st.sc; r=sc.render; r.resolution_x,r.resolution_y=W,H; c=sc.cycles; c.max_bounces=5; c.diffuse_bounces=3; c.glossy_bounces=2; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; r.image_settings.compression=30; r.use_persistent_data=False
SUN=Vector((.80,.52,-.42)).normalized()
from bpy_extras.object_utils import world_to_camera_view as wc
def project(P):
    c_=st.cam; M=np.array(c_.matrix_world.inverted()); p=np.c_[P,np.ones(len(P))]@M.T; f=c_.data.lens/c_.data.sensor_width; x=.5+f*p[:,0]/-p[:,2]-c_.data.shift_x; y=.5+(f*p[:,1]/-p[:,2])*W/H-c_.data.shift_y*W/H; return x,1-y
def movers(f):
    """corner points of everything that moves in this picture"""
    P=[]; dg=[o for o in bpy.data.objects if o.type in('MESH','CURVES','CURVE') and not o.hide_render]
    for o in dg:
        n=o.name
        if n[:2]=='N_':
            Q=np.empty(len(o.data.vertices)*3) if o.type=='MESH' else np.empty(len(o.data.position_data)*3)
            (o.data.vertices.foreach_get('co',Q) if o.type=='MESH' else o.data.position_data.foreach_get('vector',Q)); P.append(Q.reshape(-1,3)[::7])
        elif n in keep and (o.matrix_world!=keep[n]): P.append(np.array([o.matrix_world@Vector(q) for q in o.bound_box]))
        elif n[:4]=='star' or n=='scrp' or n[:4]=='tile': P.append(np.array([o.matrix_world@Vector(q) for q in o.bound_box]))
    P=np.concatenate(P); t_=np.maximum(P[:,2],0)/-SUN.z; S=P+np.outer(t_,np.array(SUN)); wall=S[:,1]>.98
    k=np.where(wall,(.98-P[:,1])/SUN.y,t_); S=P+np.outer(k,np.array(SUN)); return np.concatenate([P,S])
keep={}
def stable(f): return g not in('clinic','car','restaurant','salon','realestate') or f>=112   # before that the curtain, the car's cover and the lamp change
def box_(f):
    x,y=project(movers(f)); px,py=44/W,44/H; return np.array([max(0,x.min()-px),max(0,y.min()-py),min(1,x.max()+px),min(1,y.max()+py)])
def camkey(): c_=st.cam; return tuple(np.round([*c_.location,*c_.rotation_euler,c_.data.shift_x,c_.data.shift_y,c_.data.lens],6))
def battery():
    q=subprocess.run(['pmset','-g','batt'],capture_output=True,text=True).stdout; import re; m=re.search(r'(\d+)%',q); return ('AC Power' in q) or not m or int(m[1])>=30
R=range(N); a=[x for x in sys.argv[3:] if ':' in x]
if a: R=range(*map(int,a[0].split(':')))
plate=None; pk=None; pb=None; prevk=None
for f in R:
    pth=f'{out}/{f:04d}.png'
    if os.path.exists(pth) and os.path.getsize(pth)>1000 and not '--force' in sys.argv: continue
    if os.path.exists('STOP') or not battery(): print('STOPPED',f); break
    t0=time.time(); draw(f); C_().view_layer.update(); k=camkey(); part=False
    if not full and not night(f) and g!='open':
        # still camera: is it the same as in the picture we keep?
        if pk==k and stable(f): part=True
    r.use_border=False
    if part:
        b=box_(f); u=np.array([min(b[0],pb[0]),min(b[1],pb[1]),max(b[2],pb[2]),max(b[3],pb[3])])
        if (u[2]-u[0])*(u[3]-u[1])>.72: part=False
    if part:
        x0,x1=int(u[0]*W),int(np.ceil(u[2]*W)); y0,y1=int(u[1]*H),int(np.ceil(u[3]*H)); r.use_border=True; r.use_crop_to_border=True; r.border_min_x=x0/W; r.border_max_x=x1/W; r.border_min_y=1-y1/H; r.border_max_y=1-y0/H
        st.shot(out+f'/_{g}{pt}.png',spp,blur=True); q=np.asarray(Image.open(out+f'/_{g}{pt}.png').convert('RGB'),np.float32); h,w=q.shape[:2]; X,Y=x0,y0; e=22
        ax=np.ones(w); ay=np.ones(h); ra=np.linspace(0,1,e)
        if X>0: ax[:e]=ra
        if X+w<W: ax[-e:]=ra[::-1]
        if Y>0: ay[:e]=ra
        if Y+h<H: ay[-e:]=ra[::-1]
        al=(ay[:,None]*ax[None,:])[:,:,None]; F=plate.copy(); F[Y:Y+h,X:X+w]=F[Y:Y+h,X:X+w]*(1-al)+q*al; Image.fromarray(np.clip(F+.5,0,255).astype(np.uint8)).save(pth+'.tmp.png'); os.replace(pth+'.tmp.png',pth)
    else:
        st.shot(pth[:-4]+'.tmp.png',spp,blur=True); os.replace(pth[:-4]+'.tmp.png',pth)
        if not full and g!='open': keep={o.name:o.matrix_world.copy() for o in bpy.data.objects if o.type in('MESH','CURVE')}; plate=np.asarray(Image.open(pth).convert('RGB'),np.float32); pk=k; pb=box_(f)
    print('T',f,'part' if part else 'full',round(time.time()-t0,2),flush=True)
