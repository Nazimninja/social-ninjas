"""moves.py <e|c> <move> [a:b:step] [width]   the small ninja that jumps through the pages. See-through pictures, 840 x 896, in mv/<move>/.
The camera goes up and down with him. How high he is in each picture is saved in mv/<move>.json, and the page does the travelling, so one film fits every screen.
Heights are parts of his own height (1 = as tall as he is). Every move ends in the first picture of 'idle', which loops."""
import sys,os,time,json; from acts import *
cy=sys.argv[1]=='c'; name=sys.argv[2]; TALL=.176; FW,FH,FZ=.30,.32,.120; w=int(sys.argv[4]) if len(sys.argv)>4 else 840
UP=dict(lh=(-.052,-.020,.108),rh=(.052,-.020,.108)); OUT=dict(lh=(-.056,-.026,.050),rh=(.056,-.026,.050)); spin=[]
def land(a,t,deep=.86):
    a.hold(t,'blink','lean','hroll'); a.k(t+.07,'out',sq=deep,hz=-.006,lean=.16,hpitch=.24,blink=1,fl=(0,0,0,0),fr=(0,0,0,0),**OUT).k(t+.16,blink=0).k(t+.32,'io',sq=1.035,hz=.002,lean=-.03,hpitch=-.05,brow=1).k(t+.50,'io',sq=1,hz=0,lean=0)
def wavehand(a,t):
    a.hold(t,'rh','hroll').k(t+.28,'back',rh=(.052,-.030,.114),hroll=.10)
    for i in range(3): a.k(t+.44+i*.16,'io',rh=(.052+(.011 if i%2==0 else -.006),-.030,.115-(.004 if i%2==0 else 0)))
    a.hold(t+.80,'hroll').k(t+1.15,'io',rh=REST['rh'],hroll=0,brow=0)
def make(n):
    if n=='idle': return idle()
    if n=='drop':      # falls in, lands, finds his feet, looks at the words, then at you
        a=rest0(Act(2.5)); a.k(0,z=.36,sq=1.05,hpitch=.18,fl=(-.007,.006,.004,.5),fr=(.007,-.004,.002,.2),brow=.6,**UP); 
        for k in('sq','hpitch','brow','lx','ly','lz','rx','ry','rz','flx','fly','flz','flp','frx','fry','frz','frp','z'): a.K[k][0]=(0,a.K[k][-1][1],'io')
        a.k(.40,'grav',z=0).hold(.27,'lh','rh'); land(a,.40); a.hold(.86,'hyaw','lh','rh').k(1.15,'io',**REST).k(1.12,'io',hyaw=-.50,hpitch=-.02).hold(1.55,'hyaw','hpitch','brow').k(1.88,'io',hyaw=0,hpitch=0,brow=.5).k(2.4,'io',brow=0); blink(a,[1.50]); return a
    if n=='pop':       # springs up from behind an edge and lands on it, arms up
        a=rest0(Act(2.2)); a.set0(z=-1.45*TALL,sq=1.10,hpitch=-.12,brow=1); 
        for k,v in zip(('lx','ly','lz','rx','ry','rz'),(*UP['lh'],*UP['rh'])): a.set0(**{k:v})
        a.k(.36,'rise',z=.30*TALL).k(.55,'grav',z=0).hold(.38,'lh','rh').hold(.30,'sq').k(.52,'io',sq=1.03,hpitch=.10); land(a,.55,.88)
        a.hold(1.02,'lh','rh').k(1.26,'back',lh=(-.055,-.012,.106),rh=(.055,-.012,.106),hpitch=-.08,brow=1.1).hold(1.55,'lh','rh','hpitch','brow').k(1.95,'io',hpitch=0,brow=0,**REST); blink(a,[1.72]); return a
    if n=='off':       # looks down, crouches, hops up and drops behind the edge
        a=rest0(Act(1.0)); a.k(.16,'io',hpitch=.30,lean=.14,brow=.5).k(.30,'io',sq=.88,hz=-.010,lean=.20,lh=(-.046,.026,.052),rh=(.046,.026,.052)).k(.42,'in',sq=1.08,hz=.003,lean=-.02,hpitch=.08,**UP).hold(.40,'z').k(.58,'rise',z=.24*TALL).k(1.0,'grav',z=-1.75*TALL).k(.72,'io',fl=(-.006,.006,.010,.5),fr=(.006,-.004,.006,.2),hpitch=.2); return a
    if n=='hop':       # looks over the edge, hops down to the next floor (2.1 of his heights below), waves
        a=rest0(Act(3.2)); H=2.1*TALL; a.set0(z=H).k(.30,'io',hpitch=.34,lean=.18,hy=-.004,brow=.6).k(.52,'io',sq=.88,hz=-.012,lh=(-.046,.026,.052),rh=(.046,.026,.052),lean=.22).k(.64,'in',sq=1.08,hz=.003,lean=-.02,hpitch=.10,**UP).hold(.62,'z').k(.82,'rise',z=H+.20*TALL).k(1.24,'grav',z=0)
        a.k(1.0,'io',fl=(-.006,.006,.010,.5),fr=(.006,-.004,.006,.2)).k(1.2,'io',hpitch=.18,hy=0,sq=1.05).hold(1.08,'lh','rh'); land(a,1.24); a.hold(1.62,'lh').k(1.95,'io',lh=REST['lh'],rh=(.040,-.016,.060)); wavehand(a,1.80); blink(a,[2.3]); return a
    if n=='flip':      # a somersault, lands low like a hero, stands up
        a=rest0(Act(2.6)); L=.52; a.set0(z=.40,sq=.94,hpitch=.45,lean=.3,lx=-.030,ly=-.040,lz=.060,rx=.030,ry=-.040,rz=.060,flz=.014,fly=-.012,frz=.014,fry=-.012); spin.append((0,L-.07))
        a.k(L,'grav',z=0).hold(.30,'lh','rh','fl','fr','sq').k(L-.02,'io',sq=1.04,lean=.05,hpitch=.12,fl=(-.004,0,0,0),fr=(.004,0,0,0),**UP).k(L+.09,'out',sq=.80,hz=-.010,lean=.42,hpitch=.12,lh=(-.056,.020,.078),rh=(.034,-.030,.040),fl=(-.008,.004,0,0),fr=(.008,-.006,0,0),frown=.5,brow=-.1)
        a.hold(L+.46,'sq','hz','lean','lh','rh','fl','fr','frown','hpitch').k(L+.80,'io',sq=1.02,hz=0,lean=-.03,frown=-.12,hpitch=-.06,brow=.8,lh=(-.044,-.026,.060),rh=(.044,-.026,.060),fl=(0,0,0,0),fr=(0,0,0,0)).k(L+1.02,'io',sq=1,lean=0).k(L+1.5,'io',hpitch=0,brow=0,**REST); blink(a,[L+.62,L+1.6]); return a
    if n=='wave':
        a=rest0(Act(2.1)); a.k(.2,'io',brow=.8,hyaw=.06).hold(1.0,'hyaw').k(1.6,'io',hyaw=0); wavehand(a,.18); blink(a,[1.25]); return a
    if n=='point':     # looks at the form on his right, shows it to you, nods
        a=rest0(Act(2.9)); a.k(.30,'io',hyaw=-.55,hroll=-.05,twist=-.10,brow=.6).hold(.16,'lh').k(.46,'back',lh=(-.064,-.026,.092),side=-.05)
        for i in range(2): a.k(.66+i*.30,'io',lh=(-.058,-.026,.089)).k(.80+i*.30,'io',lh=(-.066,-.026,.093))
        a.hold(1.0,'hyaw','hroll','hpitch').k(1.34,'io',hyaw=.02,hroll=.05,brow=.9).k(1.52,'io',hpitch=.16).k(1.72,'io',hpitch=-.03).k(1.90,'io',hpitch=0).hold(1.75,'lh','side','twist','hroll','brow').k(2.3,'io',lh=REST['lh'],side=0,twist=0,hroll=0,brow=0); blink(a,[1.12,2.4]); return a
st=Stage(True,w,cycles=cy,paper=False); D=st.D
for o in bpy.data.objects:
    if o.type=='MESH' and o.name[:2]!='N_': o.hide_render=True
r=st.sc.render; r.resolution_x=w; r.resolution_y=round(w*FH/FW); r.film_transparent=True; st.lights(1); st.L['sun'].data.energy=0; st.L['back'].data.energy=9; st.cam.data.dof.use_dof=False
LA,LT,LB=solve_idle(D); a=make(name)
if name=='idle': A,T,B=LA,LT,LB; N=int(IDLE*30)
else:
    first=name in('off','hop','wave','point')
    a.add.append(lambda A,t:breathe(A,t,np.clip((t-(a.t[-1]-.9))/.6,0,1)))
    A=a.solve(); path=A[:,IX['z']].copy(); up=A.copy(); up[:,IX['z']]+=1.0          # high up, so the floor does not stop the headband below an edge
    if spin:
        s0,s1=spin[0]; tm=np.clip((a.t-s0)/(s1-s0),0,1); th=-2*math.pi*(1-(tm*1.0)); c=.072; up[:,IX['tip']]+=th; dy=np.sin(th)*c; dz=c*(1-np.cos(th)); up[:,IX['y']]+=dy; up[:,IX['z']]+=dz; A[:,IX['tip']]+=th; A[:,IX['y']]+=dy; A[:,IX['z']]+=dz
    sh=np.array([0,0,1.0]); T,B=simulate(D,up,lim_=.085,start=((LT[0]+sh+[0,0,path[0]]),(LT[-2]+sh+[0,0,path[0]])) if first else None); T=T-sh
    if name!='off': T,B=ease_into(T,B,LT,LB,.6)
    N=int(a.t[-1]*30+.01)
if name=='idle': path=A[:,IX['z']]*0
os.makedirs(f'mv/{name}',exist_ok=True); json.dump(dict(n=N,z=[round(float(path[min(len(path)-1,f*SUB)])/TALL,4) for f in range(N)]),open(f'mv/{name}.json','w'))
q=sys.argv[3] if len(sys.argv)>3 and ':' in sys.argv[3] else '0:999:1'
for f in range(*map(int,q.split(':'))):
    if f>=N: break
    p=f'mv/{name}/{f:04d}.png' if cy else f'mv/{name}/e{f:04d}.png'
    if os.path.exists(p) and cy: continue
    if os.path.exists('mv/STOP'): sys.exit()
    t0=time.time(); st.view(0,FZ+float(path[min(len(path)-1,f*SUB)]),FW,.05); st.doll(A,T,B,f*SUB,vel=cy); st.shot(p,40 if cy else 0,blur=cy); print('T',name,f,round(time.time()-t0,2),flush=True)
