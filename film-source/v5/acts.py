from stage import *
REST=dict(lh=(-.0385,-.018,.064),rh=(.0375,-.0165,.0625))
def rest0(a): return a.set0(lx=REST['lh'][0],ly=REST['lh'][1],lz=REST['lh'][2],rx=REST['rh'][0],ry=REST['rh'][1],rz=REST['rh'][2],frown=-.12)
IDLE=4.0
def breathe(A,t,amp=1):
    p=2*math.pi*t/2.0; b=.5-.5*np.cos(p); A[:,IX['breath']]+=b*amp; A[:,IX['hz2']]+=b*.0007*amp
    for k in('lz','rz'): A[:,IX[k]]+=b*.0011*amp
    A[:,IX['lx']]-=b*.0008*amp;A[:,IX['rx']]+=b*.0008*amp
def idle():
    a=rest0(Act(IDLE)); w=2*math.pi/IDLE
    def f(A,t):
        breathe(A,t); u=(1-np.cos(w*t))/2; s2=np.sin(w*t)*u
        A[:,IX['hx']]+=.0010*s2; A[:,IX['side']]+=.022*s2; A[:,IX['hroll']]+=-.03*s2; A[:,IX['hyaw']]+=.05*np.sin(w*t)*u; A[:,IX['hpitch']]+=.018*u
    a.add.append(f); blink(a,[1.25,2.9]); return a
def solve_idle(D):
    a=idle(); A=a.raw(); n=int(IDLE*30*SUB); A=np.concatenate([A[:n],A[:1]]); T,B=simulate(D,A,loop=2); return A,T,B
def ease_into(T,B,LT,LB,sec=.9):
    """last part of a clip: headband and belt drift into the exact state the breathing loop starts from"""
    n=len(T); k=int(sec*30*SUB); m=len(LT)-1
    for j in range(k):
        w=sst((j+1)/k); i=n-k+j; p=(j+1-k)%m; T[i]=T[i]*(1-w)+LT[p]*w; B[i]=B[i]*(1-w)+LB[p]*w
    return T,B
OPEN=5.6; REL=2.24; CUT0,CUT1=2.36,2.86; FREE=3.22; CATCH=3.98
def opening():
    a=rest0(Act(OPEN)); R=REST
    a.k(.45,**{}).k(.55,hyaw=0,hpitch=0)
    # reaches to his belt, looks down
    a.hold(.5,'rh','lh','hyaw','hpitch','hroll','twist','lean','hz','brow','side','hx').k(.92,rh=(.030,.020,.052),hyaw=.25,hpitch=.20,hroll=.05,twist=.22,side=.05)
    # brings out the star, lifts it, a small proud look
    a.k(1.30,'back',rh=(.046,-.034,.090),hyaw=.30,hpitch=-.02,hroll=-.08,twist=-.06,brow=.7,side=-.03).hold(1.5,'rh','hyaw','hpitch','twist','brow','lean','hroll','side','hz')
    # winds up: down and back, eyes on the target
    a.k(2.0,'io',rh=(.058,.030,.082),lh=(-.040,-.044,.088),twist=.85,lean=.10,hz=-.0085,hx=.006,side=.10,hyaw=-.50,hpitch=-.02,hroll=.06,brow=-.2,frown=.6,fl=(-.004,-.010,0,0),sq=.97)
    a.k(2.12,'s',rh=(.060,.036,.078),twist=.98,hz=-.0100,hx=.008)
    # and lets go with the whole body
    a.k(2.27,'in',rh=(-.030,-.060,.092),twist=-.90,lean=.26,hz=.0035,hx=-.007,side=-.12,lh=(-.046,.018,.060),hyaw=-.62,hroll=-.10,sq=1.05,fr=(.002,.006,.0,.35))
    a.k(2.50,'out',rh=(-.052,-.030,.058),twist=-1.05,lean=.30,hz=-.0060,sq=.97)
    a.k(2.36,'lin',hyaw=-.62,hpitch=-.10).k(2.93,'s',hyaw=.55,hpitch=-.22)
    a.k(2.62,'s',lh=(-.043,.004,.058)).hold(2.68,'rh','twist','lean','hz','side','hx','lh')
    # stands up and waits. nothing happens. looks at you
    a.k(3.05,'io',rh=(.036,-.018,.062),lh=(-.040,-.016,.061),twist=0,lean=0,hz=0,hx=0,side=0,sq=1,fl=(0,0,0,0),fr=(0,0,0,0)).k(3.10,'io',hyaw=0,hpitch=0,hroll=0,brow=0,frown=-.12)
    # the paper lets go behind him
    a.hold(3.30,'hz','hroll','brow','hpitch','lean','sq','lh').k(3.42,'out',hz=.003,brow=1.0,hpitch=-.08,sq=1.035,lh=(-.046,-.012,.070)).k(3.75,'io',hz=0,sq=1,hroll=.05,brow=.6)
    # hand out, catches without looking
    a.hold(3.45,'rh','twist','side').k(3.86,'io',rh=(.0610,-.004,.100),twist=.10,side=-.04).k(CATCH,'lin',rh=(.0615,-.004,.101)).k(CATCH+.11,'out',rh=(.0550,.008,.099),side=.09,hx=-.003,twist=.26,hroll=-.05).k(CATCH+.42,'io',rh=(.057,-.010,.096),side=-.01,hx=0,twist=.05,hroll=.0)
    a.hold(4.45,'rh','brow','lh').k(4.40,'io',hyaw=0,hpitch=0).k(4.62,'s',hpitch=.16,brow=.1).k(4.86,'io',hpitch=0)
    a.k(4.86,'io',rh=(.034,.018,.056),twist=.12).k(5.32,'io',rh=R['rh'],lh=R['lh'],twist=0,brow=0,frown=-.12)
    a.add.append(lambda A,t:breathe(A,t,np.where(t<.6,1,np.where(t<4.0,.25,0))*1.0)); blink(a,[.30,3.16,4.72]); pass
    def stepin(A,t):
        g=np.clip((t-2.02)/.24,0,1); h=np.clip((t-2.92)/.26,0,1); on=sst(g)*(1-sst(h))
        A[:,IX['fly']]-=.024*on; A[:,IX['flz']]+=.016*np.sin(math.pi*g)*(g<1)+.008*np.sin(math.pi*h)*(h<1); A[:,IX['flp']]+=.45*np.sin(math.pi*g)*(g<1); A[:,IX['y']]-=.010*on; A[:,IX['hz']]-=.004*on
    a.add.append(stepin)
    return a
def starpos(st,D,A,t):
    """place the star: in the hand, along the cut, gone, back in the hand"""
    c=dict(zip(KEYS_,A[min(len(A)-1,int(t*30*SUB))])); h,d=handpt(D,c,1); z=np.array([0,0,1.])
    if t<.80 or t>5.02: return None
    flat=rodr([math.pi/2-.25,0,0])
    if t<REL: return h+d*.010+np.array([0,-.004,0]),flat@rodr([0,0,.4])
    if t>=CATCH: return h+d*.008+np.array([0,-.004,0]),flat@rodr([0,0,.9])
    hr,_=handpt(D,dict(zip(KEYS_,A[int(REL*30*SUB)])),1); spin=rodr([0,0,-t*62])
    if t<CUT0:   # out to the left edge of the picture, through to the paper
        u=(t-REL)/(CUT0-REL); p1=np.array([st.cutx(0)-.10,PY-.02,st.cutz(st.cutx(0)-.1)]); m=np.array([(-.30 if not st.port else -.16),-.12,.12]); p=hr*(1-u)**2+m*2*u*(1-u)+p1*u*u; return p,rodr([.5,.3,0])@spin
    if t<CUT1+.12:
        u=(t-CUT0)/(CUT1-CUT0); x=st.cutx(-.08+1.13*u); return np.array([x,PY-.004,float(st.cutz(x))+.002]),rodr([.15,-.15,0])@spin
    hc,_=handpt(D,dict(zip(KEYS_,A[int(CATCH*30*SUB)])),1); T0=CATCH-.44
    if t<T0: return None
    u=(t-T0)/(CATCH-T0); a=np.array([(.75 if not st.port else .34),-.10,.30 if not st.port else .34]); m=np.array([(.30 if not st.port else .20),-.10,.17]); e=hc+np.array([.012,-.004,0]); p=a*(1-u)**2+m*2*u*(1-u)+e*u*u; return p,rodr([.9,.3,0])@spin
def putstar(st,D,A,t,fps=30):
    o=st.star; o.animation_data_clear(); s0=starpos(st,D,A,t)
    if s0 is None: o.hide_render=True; return
    o.hide_render=False; s1=starpos(st,D,A,t+.25/fps) or s0; q0=Matrix(s0[1].tolist()).to_quaternion(); q1=Matrix(s1[1].tolist()).to_quaternion()
    if q0.dot(q1)<0: q1.negate()
    f=bpy.context.scene.frame_current
    if np.linalg.norm(s1[0]-s0[0])>.0008:
        for ff,(p,q) in((f-1,(s0[0]*5-s1[0]*4,q0)),(f,(s0[0],q0)),(f+1,(s0[0]+(s1[0]-s0[0])*4,q0.slerp(q1,1)))): o.location=p;o.rotation_quaternion=q;o.keyframe_insert('location',frame=ff);o.keyframe_insert('rotation_quaternion',frame=ff)
        for ch in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves if hasattr(o.animation_data.action,'layers') else o.animation_data.action.fcurves:
            for k in ch.keyframe_points: k.interpolation='LINEAR'
        bpy.context.scene.frame_set(f)
    else: o.location=s0[0];o.rotation_quaternion=q0
VA=dict(w=dict(cx=-.093,cz=.113,w=.445,fx=-.03,tilt=.045),p=dict(cx=.004,cz=.205,w=.285,fx=0,tilt=.03))
def opencam(st,t):
    v=VA['p' if st.port else 'w']; k=ek([(0,1.055),(1.9,1.02),(2.15,1.0,'s'),(3.2,1.0),(4.3,1.0)],t); st.view(v['cx'],v['cz'],v['w']*float(k),v['tilt'],fx=v['fx'])
def openframe(st,A,T,B,f):
    t=f/30; st.doll(A,T,B,f*SUB,vel=st.cycles); putstar(st,st.D,A,t); u=(t-CUT0)/(CUT1-CUT0)*1.05; st.setpaper(lambda d:st.paperV(max(0,u+d/(CUT1-CUT0)),t+d-FREE,t+d-CUT1),1/240)
    st.lights(float(ek([(CUT0,0),(CUT1,.05),(FREE,.08),(FREE+.55,1,'s')],t))); opencam(st,t)
    if t>FREE+1: st.pu.hide_render=st.pl_.hide_render=True

LOOK=6.6
def lookact():
    """breathing, then his head follows the visitor's cursor, then the click"""
    a=rest0(Act(LOOK)); P=[(.55,0,0),(1.05,-.62,-.10),(1.75,-.62,-.12),(2.25,.55,-.20),(2.75,.58,-.16),(3.2,.10,.16),(3.7,.0,.04)]
    for t,y,p in P: a.k(t,'io',hyaw=y,hpitch=p,hroll=-y*.12,twist=y*.22,ex=y*.9,brow=.25*(p<-.1))
    c=CLICK
    a.hold(c,'blink','hyaw','hpitch','hroll','twist','brow','z','sq','lh','rh','lean','ex','hz','fl','fr','side').k(c+.07,'out',sq=.84,hpitch=.12,blink=1).k(c+.15,'out',sq=1.12,blink=0,brow=1.2,lh=(-.056,-.010,.098),rh=(.056,-.010,.098),lean=-.12,hpitch=-.10,fl=(-.004,.004,.004,.5),fr=(.004,.005,.005,.6)).k(c+.23,'rise',z=.026).k(c+.38,'grav',z=0).k(c+.38,'s',fl=(0,0,0,0),fr=(0,0,0,0)).k(c+.46,'out',sq=.86).k(c+.70,'io',sq=1,lean=0,hpitch=0,brow=.7,lh=(-.036,-.036,.082),rh=(.040,-.036,.088),hroll=.10)
    a.hold(c+1.15,'lh','rh','brow','hroll').k(c+1.45,'io',brow=.4,hroll=0,hyaw=-.35,**REST).hold(c+1.9,'hyaw','brow').k(LOOK-.15,'io',hyaw=0,brow=0,ex=0)
    a.add.append(lambda A,t:breathe(A,t,np.where(t<c,1,.3))); blink(a,[.30,1.95,3.45,c+1.1,c+1.75]); return a
CLICK=4.05

def lookframe(st,A,T,B,f):
    st.doll(A,T,B,f*SUB,vel=st.cycles); st.star.hide_render=True; st.lights(1); opencam(st,5.5)

def tapact():
    """a tap or a click: he starts, jumps, and is pleased to see you. 1.6 s, starts and ends in the breathing loop's first picture"""
    a=rest0(Act(1.7)); c=.02
    a.hold(c,'blink','hyaw','hpitch','hroll','brow','z','sq','lh','rh','lean','fl','fr').k(c+.09,'out',sq=.90,hpitch=.10,blink=1).k(c+.18,'out',sq=1.08,blink=0,brow=1.2,lh=(-.056,-.010,.098),rh=(.056,-.010,.098),lean=-.12,hpitch=-.10,fl=(-.004,.004,.004,.5),fr=(.004,.005,.005,.6)).k(c+.26,'rise',z=.026).k(c+.42,'grav',z=0).k(c+.42,'s',fl=(0,0,0,0),fr=(0,0,0,0)).k(c+.50,'out',sq=.90).k(c+.72,'io',sq=1,lean=0,hpitch=0,brow=.7,lh=(-.036,-.036,.082),rh=(.040,-.036,.088),hroll=.10)
    a.hold(c+.86,'lh','rh','brow','hroll').k(1.36,'io',brow=0,hroll=0,**REST); a.add.append(lambda A,t:breathe(A,t,np.where(t<1.1,.3,1))); blink(a,[1.0]); return a
