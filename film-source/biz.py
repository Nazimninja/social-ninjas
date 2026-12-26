"""Clinic and car dealer: from an empty room to a full bookings board."""
from acts import *; from sets import *
P0=3.30; END=P0+12.7
def hop(a,t0,t1,to,h=.030,yaw=None,ant=.13,rec=.22,arms=True):
    """a proper jump: sinks first, stretches on the way up, lands soft"""
    dx=to[0]-a.K['x'][-1][1]; d=t1-t0
    a.hold(t0-ant,'sq','hz','lean','z','x','y','fl','fr'); a.k(t0-.01,'s',sq=.86,hz=-.0055)
    a.hold(t0,'x','y','z').k(t1,'lin',x=to[0],y=to[1]); a.k(t0+d/2,'rise',z=h).k(t1,'grav',z=0)
    a.k(t0+.07,'out',sq=1.13,hz=.002).k(t1-.02,'s',sq=1.06,hz=0).k(t1+.07,'out',sq=.82,hz=-.004).k(t1+rec,'io',sq=1,hz=0)
    a.hold(t0,'fl','fr').k(t0+d*.45,'out',fl=(0,.004,.004,.55),fr=(0,.007,.006,.7)).k(t1-.01,'s',fl=(0,0,0,0),fr=(0,0,0,0))
    if yaw is not None: a.hold(t0-.03,'yaw').k(t1-.02,'s',yaw=yaw)
    if arms:
        a.hold(t0-ant,'lh','rh').k(t0-.01,'s',lh=(-.043,.006,.052),rh=(.043,.006,.052)).k(t0+d*.5,'out',lh=(-.054,-.006,.092),rh=(.054,-.006,.092)).k(t1+.08,'s',lh=(-.047,-.012,.058),rh=(.047,-.012,.058)).k(t1+rec+.1,'io',lh=REST['lh'],rh=REST['rh'])
    return a
def steps(a,t0,t1,n,h=.007,stride=.013):
    def f(A,t):
        u=(t-t0)/(t1-t0); m=(u>0)&(u<1); p=np.where(m,u,0)*n*math.pi
        A[:,IX['flz']]+=np.where(m,np.maximum(0,np.sin(p))*h,0); A[:,IX['frz']]+=np.where(m,np.maximum(0,-np.sin(p))*h,0); A[:,IX['fly']]+=np.where(m,np.cos(p)*stride,0)*sst(u*6)*sst((1-u)*6); A[:,IX['fry']]-=np.where(m,np.cos(p)*stride,0)*sst(u*6)*sst((1-u)*6)
        A[:,IX['z']]+=np.where(m,abs(np.sin(p))*.0035,0); A[:,IX['side']]+=np.where(m,np.sin(p)*.10,0); A[:,IX['twist']]+=np.where(m,np.cos(p)*.12,0)
    a.add.append(f)
def spot(st): L=st.lay; return (L['PX']-.084,L['PY']+.004)
def act_clinic(st):
    L=st.lay; a=rest0(Act(END)); S=spot(st); x0=L['SX']-(.15 if st.port else .325); st.cx0=x0; g=(x0-.045,.150)
    a.k(.10,hyaw=0,hpitch=0,brow=0).k(.24,'io',lh=(-.052,-.030,.088),rh=(.052,-.030,.088),brow=.6,hpitch=-.05).k(.34,'in',lh=(-.009,-.052,.086),rh=(.009,-.052,.086),hz=-.002).k(.48,'out',lh=(-.047,-.034,.090),rh=(.047,-.034,.090),hz=0).k(.60,'in',lh=(-.009,-.052,.088),rh=(.009,-.052,.088),hz=-.003).k(.80,'io',lh=(-.043,-.024,.070),rh=(.043,-.024,.070),hz=0)
    a.hold(.58,'hyaw','hpitch').k(.82,'io',hyaw=.35,hpitch=-.28).hold(1.0,'hyaw','hpitch','brow').k(1.3,hyaw=-.05,hpitch=.05,brow=0)
    hop(a,1.16,1.46,g,.030,yaw=1.75)
    a.k(1.74,'io',lh=(-.014,-.054,.096),rh=(.014,-.056,.084),lean=.16,frown=.5).k(1.98,'io',lean=-.26,hy=.007,sq=.93,hpitch=-.05,lh=(-.013,-.058,.098),rh=(.013,-.060,.086),brow=-.3)
    a.hold(1.98,'x','y').k(2.62,'in',x=S[0]-.02,y=.150) if False else a.hold(1.98,'x','y').k(2.60,'s',x=S[0]-.010,y=.120)
    a.k(2.12,'in',lean=.36,hy=-.004,sq=1.03).hold(2.48,'lean','hy','sq','lh','rh').k(2.66,'out',lean=-.20,sq=.92,lh=(-.040,-.040,.095),rh=(.044,-.044,.095)).k(2.92,'io',lean=0,hy=0,sq=1,frown=-.12,brow=0)
    steps(a,2.0,2.56,5); hop(a,2.92,3.16,S,.022,yaw=0,ant=.10,rec=.2)
    st.grab=(1.74,2.52); return common(st,a,S)
def act_car(st):
    L=st.lay; a=rest0(Act(END)); S=spot(st); g=(L['SX']-.205,L['SY']-.245)
    a.k(.08,hyaw=0,hpitch=0).k(.30,'io',hyaw=.62,hpitch=-.05,brow=.5,twist=.15)
    a.k(.40,'back',rh=(.060,-.014,.104),lh=(-.040,-.012,.060)).k(.55,'s',rh=(.044,-.030,.118)).k(.70,'s',rh=(.062,-.014,.104)).k(.85,'s',rh=(.044,-.030,.118)).k(1.0,'s',rh=(.060,-.012,.100)).k(1.2,'io',rh=(.043,-.020,.066),twist=0)
    a.hold(1.0,'hyaw','hpitch').k(1.34,'io',hyaw=.10,hpitch=.05,brow=0); hop(a,1.42,1.72,g,.032,yaw=1.45)
    a.k(1.98,'io',lh=(-.020,-.050,.036),rh=(.022,-.054,.036),lean=.42,hz=-.010,hpitch=.18,frown=.5)
    a.k(2.24,'io',lh=(-.022,-.040,.100),rh=(.026,-.036,.108),lean=-.24,hz=-.004,sq=.92,hpitch=-.10,yaw=1.30,brow=-.3).k(2.32,'s',sq=.90)
    a.hold(2.24,'x','y').k(2.80,'s',x=S[0],y=S[1]); a.k(2.40,'in',lean=.34,sq=1.05,hz=0,yaw=1.15).k(2.42,'s',lh=(-.030,.010,.112),rh=(.036,.006,.118)); a.hold(2.66,'lean','sq','lh','rh','yaw')
    a.k(2.92,'in',rh=(.030,-.062,.094),lh=(-.020,-.052,.088),yaw=.75,lean=.24,twist=.5).k(3.04,'out',rh=(.058,-.030,.060),lh=(.004,-.050,.066),twist=.75,side=-.12).k(3.30,'io',yaw=0,twist=0,lean=0,side=0,sq=1,frown=-.12,brow=.2,hpitch=0,hyaw=0,**REST)
    steps(a,2.26,2.78,5); st.grab=(1.98,2.98); return common(st,a,S)
def common(st,a,S):
    p=P0
    # the phone lands beside him: he jumps
    a.k(p+.02,'io',hyaw=0,hpitch=0).hold(p+.18,'hyaw','hpitch','z','sq','brow','lh','rh','hz').k(p+.30,'rise',z=.013).k(p+.26,'out',sq=1.08,brow=1.1,lh=(-.052,-.012,.086),rh=(.046,-.004,.086),hyaw=.5).k(p+.42,'grav',z=0).k(p+.50,'out',sq=.90).k(p+.68,'io',sq=1,lh=REST['lh'],rh=REST['rh'],brow=.3)
    # walks his hand over and starts the film
    a.hold(p+.66,'yaw','side','twist').k(p+.92,'io',yaw=.30,side=.13,twist=.10,rh=(.044,-.034,.092),hyaw=.45,hpitch=.05).k(p+1.02,'in',rh=(.066,-.032,.072)).k(p+1.16,'out',rh=(.050,-.034,.082)).k(p+1.46,'io',yaw=0,side=0,twist=0,hyaw=-.05,hpitch=0,brow=.2,**REST)
    # directs: a big "and... go", then nods along
    a.k(p+1.66,'io',lh=(-.050,-.026,.112),lean=-.06,hyaw=-.20,brow=.6).k(p+1.80,'in',lh=(-.046,-.046,.070),lean=.10,hz=-.003).k(p+2.02,'io',hz=0,lean=0).k(p+2.30,'io',lh=REST['lh'],hyaw=.35,brow=.1,hpitch=.03)
    a.k(p+2.42,'io',yaw=.30,side=.13,twist=.10,rh=(.044,-.034,.092)).k(p+2.72,'in',rh=(.066,-.032,.072)).k(p+2.86,'out',rh=(.050,-.032,.084)).k(p+3.0,'io',yaw=.10,side=0,twist=0)
    # it is out there. fist pump
    a.k(p+3.0,'io',rh=(.050,-.026,.070),lh=REST['lh'],hyaw=.40,brow=.9)
    hop(a,p+3.42,p+3.72,S,.034,yaw=.0,arms=False); a.hold(p+3.28,'rh','lh').k(p+3.40,'s',rh=(.040,-.022,.052)).k(p+3.55,'out',rh=(.050,-.006,.132),lh=(-.050,-.014,.070)).k(p+3.86,'s',rh=(.047,-.020,.092)).k(p+4.15,'io',brow=.2,hyaw=.25,**REST)
    # a message comes in: he starts, leans in to read
    t=p+4.62; a.hold(t,'hyaw','hpitch','side','brow','lean','yaw').k(t+.14,'out',hyaw=.78,brow=1.0,sq=1.05,hpitch=-.05).k(t+.32,'s',sq=1).k(t+.62,'io',side=.17,hpitch=.12,yaw=.25,brow=.5)
    # the answer writes itself. he looks at you, folds his arms, nods
    a.hold(t+1.2,'hyaw','hpitch','side','brow','yaw','lh','rh').k(t+1.52,'io',hyaw=-.10,hpitch=0,side=0,yaw=0,brow=.9).k(t+1.70,'io',lh=(-.034,-.030,.074),rh=(.034,-.030,.074)).k(t+1.98,'io',lh=(.010,-.048,.074),rh=(-.010,-.045,.066),lean=-.08,brow=.3)
    a.k(t+2.10,'io',hpitch=-.05).k(t+2.26,'io',hpitch=.15).k(t+2.46,'io',hpitch=0).k(t+2.62,'io',hpitch=.12).k(t+2.84,'io',hpitch=0).hold(t+3.1,'lh','rh','lean','brow','hyaw')
    # the bookings board drops in behind him
    b=p+7.75; st.bd=b-.10; a.hold(b,'hpitch','hroll').k(b+.18,'out',brow=1.0,hpitch=-.10).k(b+.40,'io',hyaw=.45,lean=0,**REST)
    hop(a,b+.46,b+.70,S,.018,yaw=-2.25,ant=.1,rec=.18,arms=False); a.hold(b+.40,'hyaw','hpitch').k(b+.74,'io',hyaw=.0,hpitch=-.20,brow=0,frown=.4)
    # three stars, one after the other
    st.thr=[]; n=b+.80
    for i,(sd,dt) in enumerate(((1,.36),(-1,.40),(1,.44))):
        o=-sd; hb=(sd*.052,.022,.126); hf=(sd*.018,-.062,.104); he=(sd*.026,-.052,.052); K,J=('rh','lh') if sd>0 else('lh','rh'); r0=n+dt-.12
        a.k(r0-.04,'io',**{K:hb},twist=-sd*.55,lean=-.16,hz=-.004,sq=.95); a.k(r0+.07,'in',**{K:hf},twist=sd*.55,lean=.26,hz=.003,sq=1.05); a.k(r0+.20,'out',**{K:he},hz=0,sq=1); a.k(r0+.12,'io',**{J:(o*.044,-.018,.074)}); st.thr.append((r0+.045,sd)); n+=dt+.06
    e=n+.12; a.k(e+.1,'io',twist=0,lean=0,**REST); a.hold(e+.34,'hyaw','hpitch','brow','frown')
    # spins back to you, hands on the hips, small bow
    hop(a,e+.56,e+.86,S,.036,yaw=0,arms=True); a.k(e+.70,'io',hpitch=0,frown=-.12)
    a.hold(e+1.0,'lean').k(e+1.42,'io',lh=(-.040,-.006,.058),rh=(.040,-.006,.058),lean=-.10,brow=.7,hpitch=-.04).hold(e+1.75,'lh','rh','lean','brow','hpitch').k(e+2.05,'io',lean=.26,hpitch=.26,brow=0,hyaw=0).k(e+2.45,'io',lean=0,hpitch=0,**REST)
    st.endt=e+2.7; a.add.append(lambda A,t:breathe(A,t,np.where(abs(t-(p+2.1))<.4,1,.35))); blink(a,[.95,2.80,p+1.32,p+2.2,p+4.2,p+6.30,p+7.3,e+.98,e+2.0]); return a
VB=dict(w=[dict(cx=-.045,cz=.160,w=.80,fx=0,tilt=.05),dict(cx=.088,cz=.112,w=.50,fx=.05,tilt=.045),dict(cx=-.045,cz=.182,w=.82,fx=0,tilt=.05)],
        p=[dict(cx=.008,cz=.255,w=.400,fx=0,tilt=.05),dict(cx=.062,cz=.190,w=.270,fx=.03,tilt=.035),dict(cx=.012,cz=.262,w=.410,fx=0,tilt=.05)])
def bizcam(st,t):
    k='p' if st.port else 'w'; Q=[VA[k]]+VB[k]; n=('cx','cz','w','fx','tilt'); p=P0
    v=ek([(.28,[Q[0][q] for q in n]),(1.45,[Q[1][q] for q in n]),(p+.45,[Q[1][q] for q in n]),(p+1.75,[Q[2][q] for q in n]),(p+7.45,[Q[2][q] for q in n]),(p+8.45,[Q[3][q] for q in n])],t); st.view(v[0],v[1],v[2],v[4],fx=v[3])
class Biz:
    def __init__(s,kind,port,w,cycles=False):
        s.kind=kind; st=s.st=Stage(port,w,cycles=cycles,paper=False); st.lay=LAY['p' if port else 'w']; L=st.lay; st.lights(1); D=st.D; s.D=D
        s.LA,s.LT,s.LB=solve_idle(D); s.ac=(act_clinic if kind=='clinic' else act_car)(st); s.A=s.ac.solve(); s.T,s.B=simulate(D,s.A)
        st.star.hide_render=True; s.stars=[st.star]+[st.star.copy() for _ in range(2)]; [link(o) for o in s.stars[1:]]
        s.phone,_=grp('phone',phoneset,st); s.nor={o.name for o in s.phone.children if o.hide_render}; s.board,s.tiles=grp('board',board,kind); s.by=.93 if not port else .62
        rr=random.Random(5); off=set(rr.sample(range(24),5)); tg=[(1,1),(4,2),(2,3)] ; s.tg=[r*6+c for c,r in tg]; off-=set(s.tg); s.flip=[]
        for i in range(24):
            r,c=divmod(i,6); s.flip.append(None if i in off else min(st.thr[k][0]+.17+(0 if i==q else .05+.055*math.hypot(c-q%6,(r-q//6)*1.2)) for k,q in enumerate(s.tg) if math.hypot(c-q%6,r-q//6)<[2.0,2.3,9][k]))
        if kind=='clinic':
            s.setroot,s.fix=grp('set',clinic,0,0); s.nos=[]
            if port:
                C_().view_layer.update(); s.nos=[o.name for o in s.setroot.children if o.type in('MESH','CURVE') and min((o.matrix_world@Vector(c)).x for c in o.bound_box)>.150]
            s.setroot.location=(L['SX'],L['SY'],0); s.setroot.scale=(-1.2,1.2,1.2); s.cur=Curtain(st.cx0,L['SX']+.46,.235,.42)
        else:
            s.yaw=math.radians(17); s.car,s.hull,s.wh=car((L['SX'],L['SY'],0),s.yaw); s.ctr=(L['SX'],L['SY']); import cover; fn=f"cov_{'p' if port else 'w'}"
            s.t0=1.98; 
            def path(t):
                g=2.90
                if t<=g: return s.grip(t)
                a=s.grip(g); u=t-g; return a+np.array([2.4*u+2.0*u*u,-.10*u,.16*u-.30*u*u])
            s.path=path; s.fn=fn
    def c(s,t): return dict(zip(KEYS_,s.A[min(len(s.A)-1,max(0,int(round(t*30*SUB))))]))
    def grip(s,t): c=s.c(t); a,_=handpt(s.D,c,1,.022); b,_=handpt(s.D,c,-1,.022); return (a+b)/2
    def cloth(s,path):
        F=np.load(s.fn+'.npy'); R=np.load(s.fn+'_rest.npy'); nx,ny=84,48; m=mat('cover',(.70,.69,.665),.85,'fabric',.8,.10,(.66,.65,.625),sheen=.35); s.co=mesh('cover',R[0:],[(i*(ny+1)+j,(i+1)*(ny+1)+j,(i+1)*(ny+1)+j+1,i*(ny+1)+j+1) for i in range(nx) for j in range(ny)],m,True); s.F,s.R=F,R; s.co.data.attributes.new('velocity','FLOAT_VECTOR','POINT'); u=s.co.modifiers.new('u','SUBSURF'); u.levels=1;u.render_levels=1
    def frame(s,f):
        st=s.st; t=f/30; L=st.lay; c=st.doll(s.A,s.T,s.B,f*SUB,vel=st.cycles); bizcam(st,t); p=P0
        # phone
        u=t-p; z=ek([(0,.55),(.25,0,'grav'),(.33,.011,'rise'),(.41,0,'grav'),(.45,.003,'rise'),(.49,0,'grav')],u); w=.10*math.exp(-6*max(0,u-.25))*math.sin(34*(u-.25)) if u>.25 else .06
        for q in(4.6,): 
            v=u-q; w+=.030*math.sin(v*95)*math.exp(-9*v) if v>0 else 0
        s.phone.location=(L['PX'],L['PY'],float(z)); s.phone.rotation_euler=(0,w*.7,math.radians(-9)); 
        for o in s.phone.children: o.hide_render=u<0 or o.name in s.nor
        if u>=0: setscreen(st,os.path.abspath(f'scr/{s.kind}/{min(int(u*30),SCRN):04d}.jpg'))
        # board
        u=t-st.bd; z=float(ek([(0,.62),(.52,0,'back')],u)); s.board.location=(L['CX'],s.by,L['CZ']+z); s.board.rotation_euler=(0,.05*math.exp(-2.4*max(0,u-.2))*math.sin(9*u) if u>0 else 0,0)
        for o in s.board.children: o.hide_render=u<0
        for o,h in zip(s.tiles,s.flip): v=0 if h is None else float(ek([(0,0),(.34,1,'back')],t-h)); o.rotation_euler=(-math.pi*v,0,0)
        # stars
        for k,(o,(r,sd)) in enumerate(zip(s.stars,st.thr)):
            o.hide_render=t<r-.42; o.rotation_mode='QUATERNION'
            if t<r: h,d=handpt(s.D,s.c(t),sd); q=h+d*.010; R=rodr([math.pi/2-.2,0,.5])
            else:
                h,d=handpt(s.D,s.c(r),sd); tl=s.tiles[s.tg[k]]; e=np.array([L['CX']+tl.location.x,s.by-.006,L['CZ']+tl.location.z]); v=min(1,(t-r)/.17); q=h+(e-h)*v+np.array([0,0,.03*math.sin(math.pi*v)]); R=rodr([math.pi/2-(.5 if v>=1 else 0),0,0])@rodr([0,0,-min(t-r,.17)*70])
            o.location=q; o.rotation_quaternion=Matrix(R.tolist()).to_quaternion()
        if s.kind=='clinic':
            z=float(ek([(.62,.62),(1.12,0,'back')],t)); g0,g1=st.grab; xh=lambda t:s.grip(t)[0]; xe=L['SX']+.36
            def edge(t):
                if t<g0+.05: return st.cx0+.006*math.sin(max(0,t-1.0)*7)*math.exp(-max(0,t-1.1)*2)
                a=xh(min(t,g1)); a=st.cx0+(a-st.cx0)*sst((t-g0-.05)/.18) if t<g0+.23 else a
                return a if t<=g1 else xe-(xe-a)*math.exp(-(t-g1)*6.5)-.012*math.exp(-(t-g1)*3)*math.sin((t-g1)*13)
            s.cur.set(lambda d:s.cur.pts(lambda h:edge(t+d-.055*abs(h-.24)**.8*(1.4 if h<.24 else .6)),z)); z+=float(ek([(st.bd-.05,0),(st.bd+.5,.7,'in')],t)); s.cur.rail.location.z=z; s.cur.o.hide_render=t<.6; s.cur.rail.hide_render=t<.6
            on=t>2.62 and not(2.70<t<2.75); s.fix['lamp'].data.energy=.55 if on else 0; s.fix['disc'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5 if on else 0; s.fix['sign'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.9*float(sst((t-2.8)/.15))
            for o in s.setroot.children_recursive: o.hide_render=t<.98 or o.name in s.nos
        else:
            x=float(ek([(.45,.80),(1.62,0,'out')],t)); v=(float(ek([(.45,.80),(1.62,0,'out')],t+.02))-x)/.02; dr=np.array([math.cos(s.yaw),math.sin(s.yaw),0]); o=np.array([*s.ctr,0])+dr*x; s.car.location=o; rock=-.030*math.exp(-3.4*max(0,t-1.55))*math.sin(11*(t-1.55)) if t>1.55 else -.004*min(1,abs(v)); by=2.95; rock+=.020*math.exp(-4*max(0,t-by))*math.sin(12*(t-by)) if t>by else 0; s.hull.rotation_euler=(0,rock,0)
            for q in s.wh: q.rotation_euler=(-q['side']*math.pi/2,0,0); q.rotation_euler=(Matrix.Rotation(-(-x/(.352*.0785)),3,'Y')@Matrix.Rotation(-q['side']*math.pi/2,3,'X')).to_euler()
            for q in s.car.children_recursive: 
                if q.name[:3]!='cut': q.hide_render=t<.45 or (q.name[:3] in('mir','mst') and t<2.42)
            def pts(tt):
                if tt<s.t0: xx=float(ek([(.45,.80),(1.62,0,'out')],tt)); lag=.012*math.sin(9*tt)*math.exp(-abs(tt-1.7)*2); q=s.R+dr*xx; q=q+np.array([1,0,0])*lag*np.clip((.10-s.R[:,2:3])/.1,0,1); return q
                i=(tt-s.t0)*60; j=min(int(i),len(s.F)-2); return s.F[j]*(1-(i-j))+s.F[j+1]*(i-j) if i<len(s.F)-1 else s.F[-1]
            a=pts(t);b=pts(t+1/240); s.co.data.vertices.foreach_set('co',a.astype(np.float32).ravel()); s.co.data.attributes['velocity'].data.foreach_set('vector',((b-a)*240).astype(np.float32).ravel()); s.co.data.update(); s.co.hide_render=t<.45 or t>s.t0+(len(s.F)-1)/60
SCRN=350
