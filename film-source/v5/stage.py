"""The room, the paper wall, the star, camera and light. Everything is at the ninja's size (he is 17 cm)."""
from stage0 import *
import stage0, desk
from desk import ash
from bpy_extras.object_utils import world_to_camera_view
def ek(L,t,ease='io'):
    """value at time t from [(t,value[,ease])], value may be a tuple"""
    if t<=L[0][0]: return np.array(L[0][1],float)
    for a,b in zip(L,L[1:]):
        if t<=b[0]: u=np.array((t-a[0])/max(1e-9,b[0]-a[0])); return np.array(a[1],float)+(np.array(b[1],float)-np.array(a[1],float))*E[b[2] if len(b)>2 else ease](u)
    return np.array(L[-1][1],float)
PY=.205
class Stage:
    def __init__(s,port=False,w=480,cycles=False,fz=True,paper=True):
        s.port=port; h=round(w*(2 if port else 10/16)); s.sc=setup(w,h,'CYCLES' if cycles else 'BLENDER_EEVEE'); globals()['C']=desk.C=doll_C(); s.cycles=cycles
        s.D=Doll(fz=fz and cycles); s.D.link(); s.room(); s.star=s.mkstar(); s.paper=None
        if paper: s.mkpaper()
        cd=bpy.data.cameras.new('c'); cd.sensor_width=36; cd.sensor_fit='HORIZONTAL'; cd.clip_start=.02; cd.dof.use_dof=cycles; s.cam=link(bpy.data.objects.new('cam',cd)); s.sc.camera=s.cam
    def room(s):
        pl=mat('pl',(.026,.070,.142),.9,'plaster',2.2,.10,(.022,.061,.127)); wh=mat('wh',(.030,.076,.150),.45); fr=mat('fr',(.012,.026,.052),.4)
        # floor boards, each with its own piece of grain
        fw=[ash(f'fw{i}',(.165*q,.130*q,.102*q),(.098*q,.076*q,.060*q),0,.36) for i,q in enumerate((1.02,.97,1.06))]; R=random.Random(4); y=-1.0; i=0
        while y<.98:
            x=-2.2-R.uniform(0,.8)
            while x<2.4:
                L_=R.uniform(.9,1.3); o=box((x,y,-.02),(x+L_-.0012,y+.0838,0),R.choice(fw),.0009,seg=2); off=Vector((R.uniform(-9,9),R.uniform(-9,9),R.uniform(-9,9)))
                for v in o.data.vertices: v.co+=off
                o.location-=off; x+=L_
            y+=.085; i+=1
        W=s.W=(.30,1.02,.13,.80) if not s.port else (.10,.52,.17,.74); x0,x1,z0,z1=W
        wall('y',1.0,.06,rect(-2.4,2.4,-.02,1.7),[rect(x0,x1,z0,z1)],pl); box((-2.4,.955,0),(2.4,.971,.052),wh,.003)
        for a in(box((-2.46,-1.6,0),(-2.4,1,1.7),pl,0),box((2.4,-1.6,0),(2.46,1,1.7),pl,0),box((-2.4,-1.66,0),(2.4,-1.6,1.7),pl,0),box((-2.4,-1.6,1.7),(2.4,1,1.76),pl,0)): a.visible_shadow=False
        n=4 if not s.port else 2
        for k in range(n+1): x=x0+(x1-x0)*k/n; box((x-.007,.985,z0),(x+.007,1.005,z1),fr,.0015)
        for z in(z0,z0+(z1-z0)*.72,z1): box((x0,.985,z-.007),(x1,1.005,z+.007),fr,.0015)
        box((x0-.03,.93,z0-.022),(x1+.03,1.0,z0-.004),wh,.003)
        sky=bpy.data.materials.new('sky'); sky.use_nodes=True; nt=sky.node_tree; e=nt.nodes.new('ShaderNodeEmission'); nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0]); tc=nt.nodes.new('ShaderNodeTexCoord'); no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.1; no.inputs['Detail'].default_value=1; rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Object'],no.inputs[0]); nt.links.new(no.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],e.inputs[0]); rp.color_ramp.elements[0].position=.35; rp.color_ramp.elements[1].position=.62; rp.color_ramp.elements[0].color=(.30,.47,.66,1); rp.color_ramp.elements[1].color=(.80,.86,.92,1); e.inputs[1].default_value=.75; q=mesh('sky',[(-3,2.6,-1),(5,2.6,-1),(5,2.6,3),(-3,2.6,3)],[(0,1,2,3)],sky); q.visible_shadow=False
        # sun through tall windows on the left, seen only as light on the wall and the floor
        d=Vector((.80,.52,-.42)).normalized(); U=d.cross(Vector((0,0,1))).normalized(); V_=U.cross(d); org=Vector((0,.6,.30))-d*2.3; gm=mat('gobo',(.02,.02,.02),1); HO=[(u,u+.20,v,v+.25) for u in[-.80+.225*i for i in range(9)] for v in(-.55,-.27,.01,.29)]
        HO=[h for h in HO if round((h[0]+.80)/.225)%4!=3]; us=sorted({-9,9,*[x for h in HO for x in h[:2]]}); vs=sorted({-9,9,*[x for h in HO for x in h[2:]]}); GV=[];GF=[]
        for u0,u1 in zip(us,us[1:]):
            for v0,v1 in zip(vs,vs[1:]):
                um,vm=(u0+u1)/2,(v0+v1)/2
                if any(h[0]<um<h[1] and h[2]<vm<h[3] for h in HO): continue
                GF.append(tuple(range(len(GV),len(GV)+4))); GV+=[org+U*a+V_*c for a,c in((u0,v0),(u1,v0),(u1,v1),(u0,v1))]
        q=mesh('gobo',GV,GF,gm)
        for a in('camera','glossy','diffuse','transmission'): setattr(q,'visible_'+a,False)
        S=sun(); S.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); S.data.angle=math.radians(1.6); S.data.color=(1,.94,.86)
        s.L=dict(sun=S,key=area((-1.0,-1.0,.95),(0,0,.09),.75,1,(1,.985,.96)),fill=area((.95,-1.2,.6),(0,0,.08),.9,1,(.86,.93,1)),rim=area((.75,.13,.62),(0,0,.12),.30,1,(.80,.90,1)),back=area((-.2,.35,1.5),(.1,.75,.1),1.0,1,(1,.99,.97)),spot=area((-.35,-.62,.85),(0,.03,.09),.16,1,(1,.97,.92)),pool=area((0,-.25,1.0),(0,PY,.20),.12,1,(.75,.87,1)))
        s.L['pool'].data.spread=math.radians(50); s.L['spot'].data.spread=math.radians(60)
    def lights(s,day):
        """day 0: only a lamp on him in front of the dark paper. 1: the whole room"""
        k=lambda a,b: a+(b-a)*day; L=s.L
        L['sun'].data.energy=k(.42,13.5); L['back'].data.energy=k(7,5); L['key'].data.energy=k(.22,3.6); L['fill'].data.energy=k(.10,.8); L['rim'].data.energy=k(1.5,3.4); L['spot'].data.energy=k(1.05,.95); L['pool'].data.energy=k(.42,0); world((.72,.84,1.0),k(.022,.13)); s.sc.view_settings.exposure=k(.22 if s.cycles else 1.2,.10)
    def mkstar(s,R=.0165,n=4):
        st=mat('star',(.70,.74,.79),.20,metal=1); V=[];F=[]; m=n*2; T=.0011; pts=[(R if i%2==0 else R*.36)*np.array([math.cos(i*math.pi/n),math.sin(i*math.pi/n)]) for i in range(m)]
        V=[(p[0],p[1],0) for p in pts]+[(0,0,T*1.6),(0,0,-T*1.6)]
        for i in range(m): F+=[(i,(i+1)%m,m),((i+1)%m,i,m+1)]
        o=mesh('star',V,F,st); b=o.modifiers.new('b','BEVEL'); b.width=.00035; b.segments=2; b.limit_method='ANGLE'; b.angle_limit=math.radians(20); o.rotation_mode='QUATERNION'; return o
    def mkpaper(s):
        m=mat('paper',(.030,.066,.130),.92,'plaster',14,.12,(.026,.058,.118)); s.NX=220; s.NZ=70; NX,NZ=s.NX,s.NZ
        for nm in('pu','pl_'):
            F=[(i*(NZ+1)+j,(i+1)*(NZ+1)+j,(i+1)*(NZ+1)+j+1,i*(NZ+1)+j+1) for i in range(NX) for j in range(NZ)]
            o=mesh(nm,np.zeros(((NX+1)*(NZ+1),3)),F,m,True); o.data.attributes.new('velocity','FLOAT_VECTOR','POINT'); setattr(s,nm,o)
        s.paper=True
    # the cut: u runs 0..1 from left to right
    def cutx(s,u): return (-.56+1.22*u) if not s.port else (-.27+.54*u)
    def cutz(s,x): 
        u=(x-s.cutx(0))/(s.cutx(1)-s.cutx(0)); return (.075+.21*np.clip(u,-1,3)+.02*np.sin(u*3)) if not s.port else (.10+.20*np.clip(u,-1,3)+.012*np.sin(u*3))
    def paperV(s,u,open_,t):
        """u: how far the star has cut (0..1.2). open_: seconds since the paper lets go (negative: still hanging)"""
        NX,NZ=s.NX,s.NZ; X=np.linspace(-1.3,1.5,NX+1) if not s.port else np.linspace(-.75,.75,NX+1); zc=s.cutz(X); xs=s.cutx(u); done=np.clip((xs-X)/(.16 if not s.port else .08),0,1) if u>0 else X*0; TOP=1.35
        g=done**.7*(.0035+.004*np.minimum(1,np.maximum(0,t))); w=np.linspace(0,1,NZ+1)
        # upper piece: hangs from the top, then rolls itself up
        sU=(w**1.5)[None,:]*(TOP-zc)[:,None]; r=.026; l=np.zeros(NX+1)+done*.012
        if open_>0: l=l+(.10*open_+2.6*open_**2.3)*(1+.12*np.sin(X*2+1))
        l=l[:,None]; ins=sU<l; th=(l-sU)/r; rr=r*(1-.10*np.minimum(1,th/9)); z0=(zc+g)[:,None]
        y=np.where(ins,-r+rr*np.cos(np.minimum(th,9)),0); z=np.where(ins,z0+l-rr*np.sin(np.minimum(th,9)),z0+sU)
        small=done[:,None]*(1 if open_<=0 else max(0,1-open_*6)); y=np.where(ins&(l<.02),-(l-sU)**2*26*small+0*y,y); z=np.where(ins&(l<.02),z0+sU,z)
        U=np.stack([np.repeat(X[:,None],NZ+1,1),PY+y+.0025*np.sin(X*7+2)[:,None],z],2)
        # lower piece: sags, folds forward and drops
        sL=(1-(1-w)**1.0)[None,:]*(zc)[:,None]; q=sL/zc[:,None]; o=max(0,open_-.05); D_=np.maximum(0,1.9*np.maximum(0,o-.02-.05*np.clip((X-xs*0)/1.2+.5,0,1))**2.0)[:,None]; lean=(done*(.006+.012*np.minimum(1,np.maximum(0,t)))+.55*o**1.5)[:,None]
        y=-lean*q**2.2-.02*np.minimum(1,o*5)*np.sin(q*7+X[:,None]*4-o*9)*q*(1-q*.5)*(o>0); z=sL-g[:,None]-D_-lean*lean*q*1.4
        Lw=np.stack([np.repeat(X[:,None],NZ+1,1),PY+y+.0025*np.sin(X*7+2)[:,None],z],2); return U.reshape(-1,3),Lw.reshape(-1,3)
    def setpaper(s,f,dt):
        a=f(0);b=f(dt)
        for o,p,q in zip((s.pu,s.pl_),a,b):
            o.data.vertices.foreach_set('co',p.astype(np.float32).ravel()); o.data.attributes['velocity'].data.foreach_set('vector',((q-p)/dt).astype(np.float32).ravel()); o.data.update()
    def view(s,cx,cz,w,tilt=0,x=None,fx=0,focus=0):
        """camera: middle of the picture at (cx,cz) in the ninja's plane, w metres wide there. fx: where the camera itself stands"""
        L=64 if not s.port else 58; c=s.cam; d=w*L/36; px=fx; H=w*(2 if s.port else .625); el=tilt
        c.data.lens=L; cz_=cz+d*math.sin(el)*1; c.location=(px,-d*math.cos(el),cz_); c.rotation_euler=(math.pi/2-el,0,0); c.data.shift_x=(cx-px)/w; c.data.shift_y=0; c.data.dof.focus_distance=d+focus; c.data.dof.aperture_fstop=(17 if s.port else 15)*(.36/max(w,.2))**.0; 
    def doll(s,A,T,B,i,vel=True):
        i=min(i,len(A)-2); c,t,b=at(A,T,B,i); P=s.D.pose(c,t,b); P2=None
        if vel: c2,t2,b2=at(A,T,B,i+1); P2=s.D.pose(c2,t2,b2)
        s.D.apply(P,P2,1/(30*SUB)); return c
    def proj(s,p): s.sc.view_layers[0].update(); q=world_to_camera_view(s.sc,s.cam,Vector(p)); return q.x,1-q.y
    def shot(s,path,spp=24,blur=True):
        r=s.sc.render; r.filepath=path; r.image_settings.file_format='PNG' if path.endswith('png') else 'JPEG'; r.use_motion_blur=blur
        if s.cycles: s.sc.cycles.samples=spp; s.sc.cycles.seed=7; r.motion_blur_shutter=.5
        bpy.ops.render.render(write_still=True)
def doll_C():
    import doll,kit; doll.C=kit.C=stage0.C=bpy.context; return bpy.context
def handpt(D,c,sd,ext=.0165):
    """where the palm is, in the room"""
    P=D.arm(c,sd); d=unit(P[2]-P[1]); return D.world(c,P[2]+d*ext),D.rootM(c)[1]@d
