"""Clinic and car dealer: from an empty room to a full bookings board."""
from acts import *; from sets import *
P0=3.20; END=14.0
def hop(a,t0,t1,to,h=.030,yaw=None,ant=.13,rec=.22,arms=True):
    """a proper jump: sinks first, stretches on the way up, lands soft"""
    dx=to[0]-a.K['x'][-1][1]; d=t1-t0
    a.hold(t0-ant,'sq','hz','lean','z','x','y','fl','fr'); a.k(t0-.01,'s',sq=.89,hz=-.0055)
    a.hold(t0,'x','y','z').k(t1,'lin',x=to[0],y=to[1]); a.k(t0+d/2,'rise',z=h).k(t1,'grav',z=0)
    a.k(t0+.07,'out',sq=1.09,hz=.002).k(t1-.02,'s',sq=1.06,hz=0).k(t1+.07,'out',sq=.89,hz=-.004).k(t1+rec,'io',sq=1,hz=0)
    a.hold(t0,'fl','fr').k(t0+d*.45,'out',fl=(0,.004,.004,.55),fr=(0,.007,.006,.7)).k(t1-.01,'s',fl=(0,0,0,0),fr=(0,0,0,0))
    if yaw is not None: a.hold(t0-.03,'yaw').k(t1-.02,'s',yaw=yaw)
    if arms:
        a.hold(t0-ant,'lh','rh').k(t0-.01,'s',lh=(-.043,.006,.052),rh=(.043,.006,.052)).k(t0+d*.5,'out',lh=(-.054,-.006,.092),rh=(.054,-.006,.092)).k(t1+.08,'s',lh=(-.047,-.012,.058),rh=(.047,-.012,.058)).k(t1+rec+.1,'io',lh=REST['lh'],rh=REST['rh'])
    return a
def footlock(A,t):
    """feet stand still on the floor and take real steps when the body moves away from them"""
    dt=t[1]-t[0]; n=len(t); P=A[:,[IX['x'],IX['y']]]; Y=A[:,IX['yaw']]; Z=A[:,IX['z']]; V=np.gradient(P,axis=0)/dt; rest=np.array([[-.0165,0],[.0165,0]]); ks=(('flx','fly','flz','flp'),('frx','fry','frz','frp'))
    rot=lambda a,v:np.array([math.cos(a)*v[0]-math.sin(a)*v[1],math.sin(a)*v[0]+math.cos(a)*v[1]])
    home=lambda f,i:P[min(i,n-1)]+rot(Y[min(i,n-1)],rest[f]); an=[None,None]; ya=[0,0]; sw=[None,None]
    for i in range(n):
        if Z[i]>.0012:
            for f in(0,1):
                if an[f] is not None: an[f]=None; sw[f]=None
            continue
        for f in(0,1):
            if an[f] is None: o=A[i,[IX[ks[f][0]],IX[ks[f][1]]]]; an[f]=P[i]+rot(Y[i],rest[f]+o); ya[f]=Y[i]; sw[f]=None
        er=[np.linalg.norm(home(f,i)-an[f])+.022*max(0,abs(Y[i]-ya[f])-.10) if sw[f] is None else -1 for f in(0,1)]; sp=np.linalg.norm(V[i])
        if max(er)>.0085 and sw[0] is None and sw[1] is None or (sp>.25 and max(er)>.024):
            f=int(np.argmax(er)); d=float(np.clip(.17-.22*sp,.085,.17)); m=int(d/dt); i1=min(n-1,i+m); sw[f]=(i,m,an[f].copy(),home(f,i1)+V[i1]*d*.55,Y[i1],.0065+.008*min(1,sp*1.6))
        for f in(0,1):
            lift=0;pit=0
            if sw[f] is not None:
                i0,m,a0,a1,y1,h=sw[f]; u=(i-i0)/m; q=u*u*(3-2*u); pos=a0+(a1-a0)*q; lift=h*math.sin(math.pi*u); pit=.45*math.sin(2*math.pi*u)*min(1,np.linalg.norm(a1-a0)/.03)
                if u>=1: an[f]=a1; ya[f]=y1; sw[f]=None; pos=a1
            else: pos=an[f]
            o=rot(-Y[i],pos-P[i])-rest[f]; k_=ks[f]; A[i,IX[k_[0]]]=o[0]; A[i,IX[k_[1]]]=o[1]; A[i,IX[k_[2]]]+=lift; A[i,IX[k_[3]]]+=pit
        up=max((s_[5]*math.sin(math.pi*(i-s_[0])/s_[1]) if s_ else 0) for s_ in sw); A[i,IX['hz']]+=up*.22
        A[i,IX['side']]+=.05*((sw[1] is not None)*1.-(sw[0] is not None)*1.)*min(1,sp*6+.3)
def steps(*a,**k): pass
def spot(st): L=st.lay; return (L['PX']-(.118 if not st.port else .088),L['PY']+.010)
def act_clinic(st):
    L=st.lay; a=rest0(Act(END+1)); S=spot(st); x0=L['SX']-(.15 if st.port else .325); st.cx0=x0; g=(x0-.045,.150)
    a.k(.10,hyaw=0,hpitch=0,brow=0).k(.24,'io',lh=(-.052,-.030,.088),rh=(.052,-.030,.088),brow=.6,hpitch=-.05).k(.34,'in',lh=(-.009,-.052,.086),rh=(.009,-.052,.086),hz=-.002).k(.48,'out',lh=(-.047,-.034,.090),rh=(.047,-.034,.090),hz=0).k(.60,'in',lh=(-.009,-.052,.088),rh=(.009,-.052,.088),hz=-.003).k(.80,'io',lh=(-.043,-.024,.070),rh=(.043,-.024,.070),hz=0)
    a.hold(.58,'hyaw','hpitch').k(.82,'io',hyaw=.35,hpitch=-.28).hold(1.0,'hyaw','hpitch','brow').k(1.3,hyaw=-.05,hpitch=.05,brow=0)
    hop(a,1.16,1.46,g,.030,yaw=1.75)
    a.k(1.74,'io',lh=(-.014,-.054,.096),rh=(.014,-.056,.084),lean=.16,frown=.5).k(1.98,'io',lean=-.26,hy=.007,sq=.93,hpitch=-.05,lh=(-.013,-.058,.098),rh=(.013,-.060,.086),brow=-.3)
    a.hold(1.98,'x','y').k(2.62,'in',x=S[0]-.02,y=.150) if False else a.hold(1.98,'x','y').k(2.60,'s',x=S[0]-.010,y=.120)
    a.k(2.12,'in',lean=.36,hy=-.004,sq=1.03).hold(2.48,'lean','hy','sq','lh','rh').k(2.66,'out',lean=-.20,sq=.92,lh=(-.040,-.040,.095),rh=(.044,-.044,.095)).k(2.92,'io',lean=0,hy=0,sq=1,frown=-.12,brow=0)
    steps(a,2.0,2.56,5); hop(a,2.92,3.16,S,.022,yaw=0,ant=.10,rec=.2)
    st.grab=(1.74,2.52); return common(st,a,S)
def act_car(st):
    L=st.lay; a=rest0(Act(END+1)); S=spot(st); g=(L['SX']-.205,L['SY']-.245)
    a.k(.08,hyaw=0,hpitch=0).k(.30,'io',hyaw=.62,hpitch=-.05,brow=.5,twist=.15)
    a.k(.40,'back',rh=(.060,-.014,.104),lh=(-.040,-.012,.060)).k(.55,'s',rh=(.044,-.030,.118)).k(.70,'s',rh=(.062,-.014,.104)).k(.85,'s',rh=(.044,-.030,.118)).k(1.0,'s',rh=(.060,-.012,.100)).k(1.2,'io',rh=(.043,-.020,.066),twist=0)
    a.hold(1.0,'hyaw','hpitch').k(1.34,'io',hyaw=.10,hpitch=.05,brow=0); hop(a,1.42,1.72,g,.032,yaw=1.45)
    a.k(1.98,'io',lh=(-.020,-.050,.036),rh=(.022,-.054,.036),lean=.42,hz=-.010,hpitch=.18,frown=.5)
    a.k(2.24,'io',lh=(-.022,-.040,.100),rh=(.026,-.036,.108),lean=-.24,hz=-.004,sq=.92,hpitch=-.10,yaw=1.30,brow=-.3).k(2.32,'s',sq=.90)
    a.hold(2.24,'x','y').k(2.80,'s',x=S[0],y=S[1]); a.k(2.40,'in',lean=.34,sq=1.05,hz=0,yaw=1.15).k(2.42,'s',lh=(-.030,.010,.112),rh=(.036,.006,.118)); a.hold(2.66,'lean','sq','lh','rh','yaw')
    a.k(2.92,'in',rh=(.030,-.062,.094),lh=(-.020,-.052,.088),yaw=.75,lean=.24,twist=.5).k(3.04,'out',rh=(.058,-.030,.060),lh=(.004,-.050,.066),twist=.75,side=-.12).k(3.30,'io',yaw=0,twist=0,lean=0,side=0,sq=1,frown=-.12,brow=.2,hpitch=0,hyaw=0,**REST)
    steps(a,2.26,2.78,5); st.grab=(1.98,2.98); return common(st,a,S)
def mark(st,p):
    """the moments both stories share: phone lands, films, posts, first message, board"""
    st.M=dict(film=p+.95,post=p+2.35,msg=p+3.70); st.bd=p+6.05; return p+3.70,p+6.15
def after_clinic(st,a,S):
    p=P0; t,b=mark(st,p)
    # the phone lands beside him: he jumps
    a.k(p+.02,'io',hyaw=0,hpitch=0).hold(p+.18,'hyaw','hpitch','z','sq','brow','lh','rh','hz').k(p+.30,'rise',z=.013).k(p+.26,'out',sq=1.08,brow=1.1,lh=(-.052,-.012,.086),rh=(.046,-.004,.086),hyaw=.5).k(p+.42,'grav',z=0).k(p+.50,'out',sq=.90).k(p+.64,'io',sq=1,lh=REST['lh'],rh=REST['rh'],brow=.3)
    # steps over and starts the film
    a.hold(p+.50,'x').k(p+.86,'io',x=S[0]+.026); a.hold(p+.58,'yaw','side','twist').k(p+.84,'io',yaw=.30,side=.10,twist=.10,rh=(.044,-.034,.092),hyaw=.45,hpitch=.05).k(p+.95,'in',rh=(.068,-.032,.072)).k(p+1.08,'out',rh=(.050,-.034,.082)).k(p+1.36,'io',yaw=0,side=0,twist=0,hyaw=-.05,hpitch=0,brow=.2,**REST)
    a.hold(p+1.04,'x').k(p+1.40,'io',x=S[0])
    # directs: a big "and... go", then nods along
    a.k(p+1.52,'io',lh=(-.050,-.026,.112),lean=-.06,hyaw=-.20,brow=.6).k(p+1.66,'in',lh=(-.046,-.046,.070),lean=.10,hz=-.003).k(p+1.88,'io',hz=0,lean=0,lh=REST['lh'],hyaw=.35,brow=.1,hpitch=.03)
    a.hold(p+1.82,'x').k(p+2.14,'io',x=S[0]+.026); a.k(p+2.10,'io',yaw=.30,side=.10,twist=.10,rh=(.044,-.034,.092)).k(p+2.35,'in',rh=(.068,-.032,.072)).k(p+2.48,'out',rh=(.050,-.032,.084)).k(p+2.62,'io',yaw=.10,side=0,twist=0)
    # it is out there. fist pump
    a.k(p+2.62,'io',rh=(.050,-.026,.070),lh=REST['lh'],hyaw=.40,brow=.9); a.hold(p+2.60,'x')
    hop(a,p+2.86,p+3.14,S,.032,yaw=.0,arms=False); a.hold(p+2.74,'rh','lh').k(p+2.84,'s',rh=(.040,-.022,.052)).k(p+2.99,'out',rh=(.050,-.006,.132),lh=(-.050,-.014,.070)).k(p+3.26,'s',rh=(.047,-.020,.092)).k(p+3.5,'io',brow=.2,hyaw=.25,**REST)
    # a message comes in: he starts, leans in to read
    a.hold(t,'hyaw','hpitch','side','brow','lean','yaw').k(t+.13,'out',hyaw=.70,brow=1.0,sq=1.05,hpitch=-.05).k(t+.30,'s',sq=1).k(t+.55,'io',side=.13,hpitch=.12,yaw=.22,brow=.5)
    # the answer writes itself. he looks at you, folds his arms, nods
    a.hold(t+.86,'hyaw','hpitch','side','brow','yaw','lh','rh').k(t+1.16,'io',hyaw=-.08,hpitch=0,side=0,yaw=0,brow=.9).k(t+1.30,'io',lh=(-.034,-.030,.074),rh=(.034,-.030,.074)).k(t+1.56,'io',lh=(.010,-.048,.074),rh=(-.010,-.045,.066),lean=-.08,brow=.3)
    a.k(t+1.64,'io',hpitch=-.05).k(t+1.79,'io',hpitch=.15).k(t+1.97,'io',hpitch=0).k(t+2.12,'io',hpitch=.12).k(t+2.32,'io',hpitch=0).hold(t+2.44,'lh','rh','lean','brow','hyaw')
    # the bookings board drops in behind him; he turns three quarters and deals the stars over his shoulder
    a.hold(b,'hpitch','hroll').k(b+.16,'out',brow=1.0,hpitch=-.12,hyaw=-.30).k(b+.36,'io',lean=0,**REST)
    hop(a,b+.36,b+.58,S,.016,yaw=-.78,ant=.1,rec=.16,arms=False); a.hold(b+.34,'hyaw','hpitch','hroll').k(b+.62,'io',hyaw=-.18,hpitch=-.18,hroll=.05,brow=.2,frown=.35)
    st.thr=[]; n=b+.66
    for sd,dt in((1,.30),(-1,.40),(1,.42)):
        K,J=('rh','lh') if sd>0 else('lh','rh'); o=-sd; r0=n+dt-.12; hb=(-sd*.012,-.056,.086); hf=(sd*.034-.030,-.022,.128); he=(sd*.030-.030,-.030,.104)
        a.k(r0-.05,'io',**{K:hb},twist=-sd*.40,lean=.10,hz=-.005,sq=.94,side=-sd*.05); a.k(r0+.07,'in',**{K:hf},twist=sd*.40,lean=-.16,hz=.004,sq=1.06,side=sd*.08); a.k(r0+.20,'out',**{K:he},hz=0,sq=1); a.k(r0+.14,'io',**{J:(o*.044,-.018,.070)}); st.thr.append((r0+.045,sd)); n+=dt
    e=n+.10; a.k(e+.12,'io',twist=0,lean=0,side=0,**REST); a.hold(e+.16,'hyaw','hpitch','brow','frown','hroll')
    # hops back to you, hands on the hips, small bow
    hop(a,e+.36,e+.64,S,.028,yaw=0,arms=True); a.k(e+.50,'io',hpitch=0,hyaw=0,hroll=0,frown=-.12)
    a.hold(e+.76,'lean').k(e+1.12,'io',lh=(-.040,-.006,.058),rh=(.040,-.006,.058),lean=-.10,brow=.7,hpitch=-.04).hold(e+1.38,'lh','rh','lean','brow','hpitch').k(e+1.64,'io',lean=.24,hpitch=.24,brow=0,hyaw=0).k(e+2.0,'io',lean=0,hpitch=0,**REST)
    blink(a,[.95,2.80,p+1.22,p+1.94,p+3.5,p+5.0,b+.3,e+.72,e+1.62]); finish(st,a,e,p)
def after_car(st,a,S):
    p=P0; t,b=mark(st,p)
    # the phone comes down: he ducks with his hands over his head, then peeks
    a.hold(p-.06,'lh','rh','hyaw','hpitch','sq','hz','lean','side').k(p+.12,'out',hpitch=-.28,hyaw=.30,brow=1.0).k(p+.27,'in',lh=(-.034,-.018,.134),rh=(.036,-.018,.134),sq=.80,hz=-.010,hpitch=.16,side=-.10,lean=.10)
    a.hold(p+.02,'x').k(p+.40,'out',x=S[0]-.020); a.hold(p+.44,'lh','rh','sq','hz','hpitch','side').k(p+.62,'io',hyaw=.70,hroll=.10,hpitch=0,sq=.92).k(p+.80,'io',sq=1,hz=0,side=0,lean=0,hroll=0,brow=.4,lh=REST['lh'],rh=(.046,-.030,.088),yaw=.28)
    a.hold(p+.56,'x').k(p+.88,'io',x=S[0]+.026); a.k(p+.95,'in',rh=(.068,-.032,.074),twist=.18).k(p+1.07,'out',rh=(.050,-.034,.084)); a.hold(p+1.04,'x').k(p+1.36,'io',x=S[0]-.012)
    # looks at the car through a frame made with his hands, and pans along it
    a.k(p+1.34,'io',yaw=-.62,hyaw=-.10,twist=0,lh=(-.026,-.056,.116),rh=(.026,-.054,.098),lean=-.06,hroll=.08,brow=.3,frown=.25).k(p+1.60,'io',side=-.13,twist=-.16,hroll=.13).k(p+1.90,'io',side=.12,twist=.16,hroll=-.05,lean=.05)
    # swings his whole arm and sends it
    a.k(p+2.12,'io',yaw=.20,side=-.05,twist=-.30,lean=-.10,hroll=0,rh=(.052,.004,.126),lh=(-.050,-.020,.070),hyaw=.42,frown=-.12,hz=.002); a.hold(p+1.86,'x').k(p+2.24,'io',x=S[0]+.026)
    a.k(p+2.35,'in',rh=(.067,-.034,.076),twist=.35,lean=.12,hz=-.004).k(p+2.52,'out',rh=(.056,-.034,.066),hz=0).k(p+2.76,'io',yaw=0,twist=0,lean=0,hyaw=.20,brow=.9,lh=(-.026,-.056,.080),rh=(.026,-.056,.080)); a.hold(p+2.50,'x').k(p+2.80,'io',x=S[0])
    # people love it: he drives
    def drive(A,q):
        u=q-(p+2.72); w=sst(u/.16)*sst((.92-u)/.16); s_=np.sin(u*2*math.pi/.46)*w
        A[:,IX['lz']]+=.016*s_; A[:,IX['rz']]-=.016*s_; A[:,IX['lx']]+=.005*abs(s_); A[:,IX['rx']]-=.005*abs(s_); A[:,IX['side']]+=.16*s_; A[:,IX['hroll']]+=.12*s_; A[:,IX['twist']]+=.18*s_; A[:,IX['hz']]+=.0025*np.cos(u*4*math.pi/.46)*w
    a.add.append(drive); a.hold(p+3.52,'lh','rh').k(p+3.76,'io',**REST)
    # a message: hand behind the ear
    a.hold(t,'hyaw','hpitch','side','brow','lean','yaw').k(t+.14,'out',hyaw=.52,brow=1.1,sq=1.06).k(t+.30,'s',sq=1).k(t+.40,'io',rh=(.054,-.010,.116),side=.17,hroll=.14,yaw=.12,lean=.06).k(t+.62,'io',hpitch=.10,brow=.5)
    # the answer is already there: he points at it, then shrugs. not me
    a.hold(t+.86,'hyaw','hpitch','side','brow','yaw','rh','hroll','lean').k(t+1.10,'io',hroll=0,side=0,lean=0,hpitch=0,hyaw=-.10,brow=1.0,rh=(.046,-.034,.090)).k(t+1.22,'in',rh=(.068,-.024,.092),twist=.22).k(t+1.34,'out',rh=(.060,-.026,.090))
    a.hold(t+1.58,'rh','lh','twist','hroll','hz').k(t+1.84,'io',twist=0,yaw=0,lh=(-.058,-.026,.082),rh=(.058,-.026,.082),hz=.004,hroll=.15,brow=1.1,lean=-.05).hold(t+2.14,'lh','rh','hz','hroll','brow','lean').k(t+2.36,'io',hz=0,hroll=0,lean=0,brow=.3,**REST)
    # the board: two stars at once, then one from the air
    a.hold(b,'hpitch','hroll','hyaw').k(b+.16,'out',brow=1.0,hpitch=-.20,hyaw=-.34).k(b+.52,'io',yaw=-.72,hyaw=-.16,hpitch=-.14,brow=.1,frown=.40)
    r1=b+.98; st.thr=[(r1+.045,-1),(r1+.075,1)]; a.k(r1-.28,'io',lh=(.016,-.056,.080),rh=(-.014,-.054,.066),lean=.20,sq=.88,hz=-.007).hold(r1-.10,'lh','rh','lean','sq','hz').k(r1+.08,'in',lh=(-.056,-.012,.124),rh=(.036,-.010,.130),lean=-.20,sq=1.08,hz=.005).k(r1+.30,'out',sq=1,hz=0,lean=-.05,lh=(-.052,-.018,.090),rh=(.050,-.020,.090))
    r2=r1+.86; hop(a,r2-.16,r2+.16,S,.040,yaw=-.72,ant=.16,arms=False); a.k(r2-.18,'io',rh=(.046,.022,.110),twist=.50,lh=(-.046,-.030,.086)).k(r2+.05,'in',rh=(-.012,-.040,.130),twist=-.55,lean=.16).k(r2+.28,'out',rh=(-.010,-.054,.070),twist=-.40,hroll=0); st.thr.append((r2+.02,1))
    e=r2+.36; a.k(e+.22,'io',twist=0,lean=0); a.hold(e+.02,'hyaw','hpitch','brow','frown','yaw','rh','lh')
    # shows you the car, gives a wave
    a.k(e+.48,'io',yaw=-.20,hyaw=.16,hpitch=0,frown=-.12,brow=.8,lh=(-.062,-.012,.096),rh=(.034,-.040,.068),lean=-.06,side=-.08,hroll=.06).k(e+.60,'out',lh=(-.064,-.008,.104)).hold(e+1.02,'yaw','hyaw','lh','rh','lean','side','brow','hroll')
    a.k(e+1.30,'io',yaw=0,hyaw=0,lh=REST['lh'],rh=(.054,-.016,.118),lean=0,side=0,hroll=-.05).k(e+1.42,'s',rh=(.042,-.020,.122)).k(e+1.55,'s',rh=(.057,-.014,.116)).k(e+1.68,'s',rh=(.044,-.020,.120)).k(e+1.98,'io',brow=0,hroll=0,**REST)
    blink(a,[1.10,2.90,p+.60,p+1.28,p+2.6,p+4.95,b+.34,e+.40,e+1.36]); finish(st,a,e,p)
def act_restaurant(st):
    a=rest0(Act(END+1)); S=spot(st)
    # looks up, jumps out of the way, and the table lands where he was looking
    a.k(.06,hyaw=0,hpitch=0,brow=0).k(.28,'io',hpitch=-.32,hyaw=-.08,brow=1.0,lh=(-.044,-.020,.072),rh=(.044,-.020,.072)); hop(a,.56,.86,S,.030,yaw=-.42); a.hold(.44,'hpitch','hyaw','brow').k(.84,'io',hpitch=.02,hyaw=-.18,brow=.3)
    a.k(1.02,sq=1,hz=0).hold(1.02,'brow').k(1.11,'out',sq=1.07,hz=.002,brow=1.1).k(1.27,'io',sq=1,hz=0,brow=.3)
    # conducts the rest of the room in: chair, chair, lamps
    a.hold(1.16,'lean','twist','lh','rh').k(1.32,'io',lh=(-.038,-.030,.114),lean=-.07,twist=.10).k(1.47,'in',lh=(-.066,-.032,.068),lean=.13,twist=-.28).k(1.60,'out',lh=(-.056,-.034,.080),lean=.06)
    a.hold(1.44,'rh').k(1.64,'io',rh=(.038,-.030,.116),lean=-.07,twist=.18).k(1.79,'in',rh=(-.006,-.064,.078),lean=.14,twist=-.46).k(1.92,'out',rh=(.004,-.060,.086),lean=.05)
    a.hold(1.88,'hpitch','sq','hz').k(2.10,'io',lh=(-.040,-.032,.126),rh=(.036,-.034,.126),lean=-.10,twist=0,hpitch=-.22,sq=1.06,hz=.004,brow=.8).k(2.32,'in',lh=(-.034,-.050,.066),rh=(.032,-.050,.066),lean=.16,sq=.90,hz=-.005,hpitch=.06).k(2.50,'io',sq=1,hz=0,lean=0)
    # chef's kiss
    a.hold(2.44,'rh','lh','yaw','hyaw','hpitch','side','brow').k(2.66,'io',rh=(.006,-.062,.098),lh=(-.040,-.018,.060),yaw=-.10,hyaw=.02,hpitch=.10,lean=.08,brow=.1).k(2.72,hpitch=.12).k(2.86,'out',rh=(.060,-.040,.122),lean=-.14,hpitch=-.10,side=.07,brow=1.0).hold(3.00,'rh','lean','hpitch','side','brow','yaw').k(3.22,'io',lean=0,side=0,yaw=0,hpitch=0,brow=.2,**REST)
    return common(st,a,S)
def after_restaurant(st,a,S):
    p=P0; t,b=mark(st,p)
    # the phone lands: a start, then he puts it straight
    a.hold(p+.16,'hyaw','hpitch','sq','hz','brow','lh','rh').k(p+.30,'out',sq=1.08,brow=1.1,hyaw=.50,lh=(-.050,-.012,.080),rh=(.048,-.006,.080)).k(p+.48,'io',sq=.95).k(p+.64,'io',sq=1,brow=.5)
    a.hold(p+.50,'x').k(p+.86,'io',x=S[0]+.026); a.hold(p+.58,'yaw','side','twist').k(p+.82,'io',yaw=.30,side=.08,twist=-.12,rh=(.048,-.020,.112),hpitch=.03).k(p+.95,'in',rh=(.068,-.032,.074),twist=.16).k(p+1.08,'out',rh=(.050,-.034,.084)); a.hold(p+1.04,'x').k(p+1.38,'io',x=S[0])
    # steam rises: he sniffs, and rubs his belly
    a.k(p+1.32,'io',yaw=-.22,hyaw=-.22,hpitch=-.16,side=0,twist=0,lean=-.08,brow=.7,lh=REST['lh'],rh=(.010,-.054,.056))
    def rub(A,q):
        u=q-(p+1.34); w=sst(u/.14)*sst((.62-u)/.14); A[:,IX['rx']]+=.0095*np.cos(u*2*math.pi/.30)*w; A[:,IX['rz']]+=.0080*np.sin(u*2*math.pi/.30)*w; A[:,IX['hroll']]+=.07*np.sin(u*2*math.pi/.60)*w; A[:,IX['hz']]+=.0012*np.sin(u*2*math.pi/.30)*w
    a.add.append(rub); a.hold(p+1.90,'yaw','hyaw','hpitch','lean','brow','rh')
    a.hold(p+1.84,'x').k(p+2.20,'io',x=S[0]+.026,yaw=.28,side=.08,twist=-.10,hyaw=.42,hpitch=0,lean=0,brow=.3,rh=(.050,-.022,.108)).k(p+2.35,'in',rh=(.068,-.032,.074),twist=.16).k(p+2.48,'out',rh=(.052,-.032,.086)); a.hold(p+2.50,'x').k(p+2.82,'io',x=S[0])
    # it is out there: hands up, a little dance
    a.k(p+2.80,'io',yaw=0,side=0,twist=0,hyaw=.12,brow=.9,lh=(-.052,-.014,.112),rh=(.052,-.014,.112))
    def dance(A,q):
        u=q-(p+2.66); w=sst(u/.16)*sst((.94-u)/.16); s_=np.sin(u*2*math.pi/.52); c_=abs(np.sin(u*2*math.pi/.52)); A[:,IX['side']]+=.20*s_*w; A[:,IX['hroll']]-=.13*s_*w; A[:,IX['twist']]+=.16*s_*w; A[:,IX['hz']]+=(.0035*c_-.002)*w; A[:,IX['lz']]+=.010*c_*w; A[:,IX['rz']]+=.010*c_*w; A[:,IX['sq']]+=.05*(c_-.5)*w
    a.add.append(dance); a.hold(p+3.46,'lh','rh').k(p+3.70,'io',**REST)
    # a message. he jumps a little, reads it
    a.hold(t,'hyaw','hpitch','side','brow','lean','yaw','sq').k(t+.14,'out',hyaw=.62,brow=1.1,sq=1.07,lh=(-.048,-.014,.078),rh=(.046,-.014,.078)).k(t+.32,'s',sq=1).k(t+.58,'io',yaw=.24,side=.11,hpitch=.12,lean=.05,brow=.4,**REST)
    # answered already: he wipes his forehead, then stands like a waiter
    a.hold(t+.88,'hyaw','hpitch','side','brow','yaw','rh','lean').k(t+1.14,'io',yaw=0,side=0,lean=0,hyaw=-.06,hpitch=.02,brow=.8,rh=(.004,-.060,.142)).k(t+1.42,'io',rh=(.050,-.046,.130),hroll=.08,hpitch=-.06).k(t+1.54,'in',rh=(.062,-.026,.092),hroll=0,hpitch=0)
    a.hold(t+1.56,'lh','rh').k(t+1.86,'io',lh=(-.020,-.056,.066),rh=(.040,.016,.056),brow=.3,sq=1.02).k(t+2.06,'io',lean=.16,hpitch=.16).k(t+2.36,'io',lean=0,hpitch=0).hold(t+2.44,'lh','rh','sq','hyaw')
    # the board: a hand of stars, dealt like cards
    a.hold(b,'hpitch','hroll','hyaw').k(b+.16,'out',brow=1.0,hpitch=-.14,hyaw=-.32).k(b+.50,'io',yaw=-.66,hyaw=-.18,hpitch=-.16,brow=.2,frown=.35,sq=1); a.k(b+.62,'io',lh=(-.030,-.050,.086),rh=(-.008,-.058,.088),twist=-.14,lean=.06)
    st.thr=[]; n=b+.80
    for i in range(3):
        r=n+.14+i*.27; a.k(r+.02,'in',rh=(.044,-.034,.120),twist=.20,lean=-.06,hroll=.03).k(r+.08,'out',rh=(.050,-.028,.114)); st.thr.append((r,1))
        if i<2: a.k(r+.20,'io',rh=(-.008,-.058,.088),twist=-.14,lean=.06,hroll=0)
    e=n+.92; a.hold(e+.02,'rh','lh','twist','lean','hyaw','hpitch','hroll','brow','frown','yaw')
    # turns back, shows you to your table, nods
    a.k(e+.34,'io',yaw=0,hyaw=.02,hpitch=0,hroll=0,twist=0,lean=0,frown=-.12,brow=.6,**REST); a.k(e+.70,'io',lh=(-.066,-.022,.092),rh=(.020,-.052,.064),side=-.10,hroll=.08,hyaw=-.30,twist=-.14).hold(e+.92,'hyaw').k(e+1.12,'io',hyaw=.02).hold(e+1.20,'lh','rh','side','hroll','twist','lean','hpitch').k(e+1.42,'io',hpitch=.16,lean=.10).k(e+1.94,'io',hpitch=0,lean=0,side=0,hroll=0,twist=0,brow=0,**REST)
    blink(a,[.36,1.22,2.70,p+.56,p+1.62,p+2.6,p+5.0,b+.3,e+.30,e+1.44]); finish(st,a,e,p)
def act_salon(st):
    a=rest0(Act(END+1)); S=spot(st)
    # makes room, looks left and waves the chair in
    a.k(.06,hyaw=0,hpitch=0,brow=0).k(.26,'io',hyaw=-.50,brow=.7,lh=(-.044,-.020,.072),rh=(.044,-.020,.072)); hop(a,.50,.80,S,.028,yaw=-.40); a.hold(.40,'hyaw','brow').k(.80,'io',hyaw=-.30,brow=.5)
    a.k(1.04,'io',lh=(-.062,-.024,.100),lean=.04).k(1.18,'s',lh=(-.044,-.034,.092)).k(1.32,'s',lh=(-.062,-.024,.102)).k(1.46,'s',lh=(-.044,-.034,.092))
    # it comes in spinning. he stops it with one flat hand
    a.hold(1.44,'lean','twist','sq','hyaw').k(1.62,'io',lh=(-.034,-.034,.098),lean=-.08,brow=.9).k(1.84,'in',lh=(-.066,-.030,.090),lean=.13,twist=-.24,sq=.96).k(2.04,'out',lh=(-.060,-.030,.086),lean=.07,sq=1,hyaw=-.24)
    # snaps his fingers: the lights go round the mirror
    a.hold(1.78,'rh').k(2.06,'io',rh=(.050,-.030,.116),lean=.0,twist=0,lh=REST['lh'],brow=.4).hold(2.18,'rh','hroll','side').k(2.25,'in',rh=(.056,-.026,.106)).k(2.34,'out',rh=(.053,-.028,.114),brow=1.0)
    # looks in the mirror, smooths his headband, tosses his head
    a.k(2.62,'io',rh=(.040,-.040,.146),hroll=.14,hyaw=-.44 if not st.port else .44,side=.06,brow=.3).k(2.86,'io',rh=(.058,.000,.140),hroll=-.12,side=-.05,hpitch=-.10).k(3.02,'s',hpitch=.02).k(3.22,'io',hroll=0,side=0,yaw=0,hyaw=.05,brow=.2,**REST)
    return common(st,a,S)
def after_salon(st,a,S):
    p=P0; t,b=mark(st,p)
    # the phone lands: he jumps back half a step, then goes to it
    a.hold(p+.16,'hyaw','hpitch','sq','brow','lh','rh','lean').k(p+.30,'out',sq=1.06,brow=1.1,hyaw=.52,lean=-.10,lh=(-.052,-.022,.092),rh=(.046,-.028,.094)).k(p+.50,'io',sq=.96,lean=0).k(p+.62,'io',sq=1,brow=.4)
    a.hold(p+.50,'x').k(p+.86,'io',x=S[0]+.026); a.hold(p+.58,'yaw','side','twist').k(p+.82,'io',yaw=.30,side=.10,twist=-.10,rh=(.046,-.030,.100),lh=REST['lh'],hpitch=.04).k(p+.95,'in',rh=(.068,-.032,.074),twist=.14).k(p+1.08,'out',rh=(.050,-.034,.084)); a.hold(p+1.04,'x').k(p+1.38,'io',x=S[0])
    # snip, snip, snip
    a.k(p+1.32,'io',yaw=-.30,hyaw=-.16,side=-.06,twist=0,brow=.5,frown=.15,lh=(-.034,-.040,.104),rh=(.020,-.056,.104),hpitch=0)
    def snip(A,q):
        u=q-(p+1.36); w=sst(u/.10)*sst((.58-u)/.12); o=np.maximum(0,np.sin(u*2*math.pi/.19))**2; A[:,IX['rx']]+=(.010*o-.022*np.clip(u/.58,0,1))*w; A[:,IX['rz']]+=.006*o*w; A[:,IX['lz']]-=.005*o*w; A[:,IX['hroll']]+=.07*np.sin(u*2*math.pi/.58)*w
    a.add.append(snip); a.hold(p+1.88,'yaw','hyaw','side','brow','rh','lh','frown')
    a.hold(p+1.84,'x').k(p+2.20,'io',x=S[0]+.026,yaw=.28,side=.08,twist=-.10,hyaw=.42,brow=.3,frown=-.12,rh=(.050,-.024,.106),lh=REST['lh']).k(p+2.35,'in',rh=(.068,-.032,.074),twist=.16).k(p+2.48,'out',rh=(.052,-.032,.086)); a.hold(p+2.50,'x').k(p+2.80,'io',x=S[0])
    # it is out there: strikes a pose, then the other way
    a.k(p+2.80,'back',yaw=-.24,side=.15,hroll=.13,twist=.14,hyaw=.16,hpitch=-.06,brow=.8,lh=(-.040,-.004,.058),rh=(.052,.000,.142)).hold(p+3.04,'yaw','side','hroll','twist','hyaw','lh','rh','hpitch').k(p+3.26,'back',yaw=.24,side=-.15,hroll=-.13,twist=-.14,hyaw=-.12,lh=(-.052,.000,.142),rh=(.040,-.004,.058)).hold(p+3.48,'yaw','side','hroll','twist','hyaw','lh','rh','hpitch')
    # a message: turns to it, hand up in surprise
    a.k(t+.16,'io',yaw=.10,side=.02,hroll=0,twist=0,hyaw=.56,hpitch=0,brow=1.1,lh=REST['lh'],rh=(.044,-.026,.090)).k(t+.52,'io',yaw=.24,side=.12,hpitch=.12,brow=.4,**REST)
    # answered already: blows on his fingers and polishes them
    a.hold(t+.86,'hyaw','hpitch','side','brow','yaw','rh','lean').k(t+1.12,'io',yaw=0,side=0,hyaw=-.08,hpitch=.06,brow=.7,rh=(.014,-.064,.098)).k(t+1.30,'io',hpitch=.12,lean=.05).k(t+1.46,'io',hpitch=0,lean=-.03,rh=(.014,-.054,.066),brow=.2,hroll=.07)
    def rub(A,q): u=q-(t+1.46); w=sst(u/.10)*sst((.56-u)/.12); A[:,IX['rx']]+=.0075*np.sin(u*2*math.pi/.18)*w; A[:,IX['twist']]+=.04*np.sin(u*2*math.pi/.18)*w
    a.add.append(rub); a.hold(t+2.02,'rh','hroll','lean').k(t+2.30,'io',hroll=0,lean=0,**REST).hold(t+2.44,'lh','rh','hyaw','lean')
    # the board: one from below, one with the other hand, one over his head
    a.hold(b,'hpitch','hroll','hyaw').k(b+.16,'out',brow=1.0,hpitch=-.14,hyaw=-.32).k(b+.50,'io',yaw=-.68,hyaw=-.16,hpitch=-.15,brow=.2,frown=.35); n=b+.64; r1,r2,r3=n+.20,n+.44,n+.98
    a.k(n,'io',rh=(.048,.012,.046),lh=(-.044,-.004,.056),twist=.30,lean=.10,sq=.95).k(r1+.05,'in',rh=(.026,-.046,.116),twist=-.10,lean=-.05,sq=1.03).k(r1+.16,'out',rh=(.034,-.036,.108)); a.k(r2-.05,'io',lh=(-.052,.016,.110),twist=-.24).k(r2+.06,'in',lh=(-.016,-.056,.112),twist=.22,lean=.06,sq=1).k(r2+.18,'out',lh=(-.028,-.046,.096))
    a.k(r3-.16,'io',rh=(.036,.022,.140),lh=(-.040,-.036,.092),twist=.36,lean=-.14,sq=.95,hpitch=-.20).k(r3+.06,'in',rh=(.020,-.054,.122),twist=-.30,lean=.16,sq=1.05).k(r3+.20,'out',rh=(.026,-.050,.096),sq=1); st.thr=[(r1,1),(r2,-1),(r3,1)]
    e=r3+.24; a.hold(e+.02,'rh','lh','twist','lean','hyaw','hpitch','brow','frown','yaw','sq')
    # turns round with open arms, then a small wave
    a.k(e+.36,'io',yaw=0,hyaw=0,hpitch=0,twist=0,lean=0,frown=-.12,brow=.8,lh=(-.040,-.030,.072),rh=(.040,-.030,.072)).k(e+.56,'back',lh=(-.062,-.020,.100),rh=(.060,-.020,.100),sq=1.03,hroll=.05).hold(e+.92,'lh','rh','sq','hroll').k(e+1.14,'io',lh=REST['lh'],rh=(.056,-.018,.120),sq=1,hroll=-.05).k(e+1.26,'s',rh=(.043,-.022,.124)).k(e+1.38,'s',rh=(.057,-.016,.118)).k(e+1.72,'io',brow=0,hroll=0,**REST)
    blink(a,[.34,1.60,2.44,3.10,p+1.2,p+2.64,p+3.12,p+5.02,b+.3,e+.30,e+1.10]); finish(st,a,e,p)
def act_realestate(st):
    a=rest0(Act(END+1)); S=spot(st)
    # makes room, lifts his hands, and the wall comes up with them
    a.k(.06,hyaw=0,hpitch=0,brow=0).k(.24,'io',hyaw=-.34,brow=.6,lh=(-.044,-.020,.072),rh=(.044,-.020,.072)); hop(a,.46,.76,S,.028,yaw=-.34); a.hold(.38,'hyaw','brow').k(.80,'io',hyaw=-.26,brow=.8)
    a.k(1.02,'io',lh=(-.056,-.030,.064),rh=(.040,-.044,.064),lean=.07,sq=.97).k(1.66,'s',lh=(-.058,-.022,.136),rh=(.050,-.030,.136),lean=-.05,sq=1.03,hpitch=-.12)
    def wig(A,q): w=sst((q-1.02)/.15)*sst((1.72-q)/.12); A[:,IX['lx']]+=.004*np.sin(q*2*math.pi/.19)*w; A[:,IX['rx']]+=.004*np.sin(q*2*math.pi/.19+1.4)*w; A[:,IX['hroll']]+=.05*np.sin(q*2*math.pi/.62)*w
    a.add.append(wig)
    # both hands down: the roof lands, and he feels it
    a.hold(1.72,'lh','rh','lean','sq','hpitch').k(1.82,'s',lh=(-.056,-.014,.146),rh=(.050,-.022,.146),lean=-.09,sq=1.05).k(1.95,'in',lh=(-.052,-.046,.060),rh=(.040,-.054,.060),lean=.17,sq=.92,hpitch=.06).k(2.06,'out',sq=1.03,hz=.004).k(2.24,'io',sq=1,hz=0,lean=0,hpitch=0)
    # knock, knock
    a.k(2.26,'io',lh=(-.040,-.040,.104),rh=REST['rh'],hyaw=-.40,brow=.4).k(2.34,'s',lh=(-.058,-.044,.106)).k(2.43,'s',lh=(-.042,-.040,.104)).k(2.52,'s',lh=(-.058,-.044,.106)).k(2.62,'s',lh=(-.044,-.038,.098))
    # the door opens: after you
    a.hold(2.62,'hyaw','side','hroll').k(2.90,'back',lh=(-.066,-.022,.082),rh=(.020,-.050,.066),lean=.13,side=.05,hroll=.09,hpitch=.10,brow=.9).hold(3.00,'lh','rh','lean','side','hroll','hpitch').k(3.24,'io',hroll=0,side=0,lean=0,hpitch=0,yaw=0,hyaw=.05,brow=.2,**REST)
    return common(st,a,S)
def after_realestate(st,a,S):
    p=P0; t,b=mark(st,p)
    a.hold(p+.16,'hyaw','hpitch','sq','brow','lh','rh','lean').k(p+.30,'out',sq=1.05,brow=1.1,hyaw=.52,hpitch=-.05,lh=(-.046,-.026,.078),rh=(.046,-.026,.078)).k(p+.50,'io',sq=.97).k(p+.62,'io',sq=1,brow=.4)
    a.hold(p+.50,'x').k(p+.86,'io',x=S[0]+.026); a.hold(p+.58,'yaw','side','twist').k(p+.82,'io',yaw=.30,side=.10,twist=-.10,rh=(.046,-.030,.100),lh=REST['lh'],hpitch=.04).k(p+.95,'in',rh=(.068,-.032,.074),twist=.14).k(p+1.08,'out',rh=(.050,-.034,.084)); a.hold(p+1.04,'x').k(p+1.38,'io',x=S[0])
    # come in, come in: waves you over with both hands
    a.k(p+1.34,'io',yaw=0,hyaw=0,side=0,twist=0,brow=.8,frown=-.12,lh=(-.046,-.052,.070),rh=(.046,-.052,.070),hpitch=0,lean=.06)
    def come(A,q):
        u=q-(p+1.36); w=sst(u/.10)*sst((.56-u)/.12); o=(.5-.5*np.cos(u*2*math.pi/.28))
        for h in('l','r'): A[:,IX[h+'z']]+=.030*o*w; A[:,IX[h+'y']]+=.016*o*w
        A[:,IX['lean']]-=.10*o*w; A[:,IX['hpitch']]-=.05*o*w
    a.add.append(come); a.hold(p+1.88,'yaw','hyaw','side','brow','rh','lh','frown','lean')
    a.hold(p+1.84,'x').k(p+2.20,'io',x=S[0]+.026,yaw=.28,side=.08,twist=-.10,lean=0,hyaw=.42,brow=.3,frown=-.12,rh=(.050,-.024,.106),lh=REST['lh']).k(p+2.35,'in',rh=(.068,-.032,.074),twist=.16).k(p+2.48,'out',rh=(.052,-.032,.086)); a.hold(p+2.50,'x').k(p+2.80,'io',x=S[0])
    # it is out there: a little dance, one hand up, then the other
    a.k(p+2.80,'io',yaw=0,side=0,twist=0,hyaw=.06,hpitch=-.05,brow=.9,lh=(-.050,-.022,.098),rh=(.050,-.022,.098)).hold(p+3.42,'lh','rh','hyaw','hpitch','yaw','side')
    def dance(A,q): u=q-(p+2.72); w=sst(u/.14)*sst((.82-u)/.16); g=np.sin(u*2*math.pi/.40)*w; A[:,IX['lz']]+=.026*g; A[:,IX['rz']]-=.026*g; A[:,IX['side']]+=.08*g; A[:,IX['hroll']]+=.09*g; A[:,IX['twist']]+=.07*g; A[:,IX['hz']]+=.0025*np.abs(g)
    a.add.append(dance)
    # a message: leans over to read it
    a.k(t+.16,'io',yaw=.12,side=.02,hyaw=.56,hpitch=0,brow=1.1,sq=1,lh=REST['lh'],rh=(.042,-.030,.080)).k(t+.52,'io',yaw=.24,side=.13,hpitch=.12,brow=.4,**REST)
    # answered already: brushes the dust off his hands
    a.hold(t+.86,'hyaw','hpitch','side','brow','yaw','rh','lh').k(t+1.14,'io',yaw=0,side=0,hyaw=-.06,hpitch=.05,brow=.6,lh=(-.012,-.056,.074),rh=(.012,-.056,.086))
    def dust(A,q): u=q-(t+1.12); w=sst(u/.10)*sst((.66-u)/.12); g=np.cos(u*2*math.pi/.26)*w; A[:,IX['lz']]+=.012*g; A[:,IX['rz']]-=.012*g; A[:,IX['lx']]-=.004*np.abs(g); A[:,IX['rx']]+=.004*np.abs(g); A[:,IX['twist']]+=.05*g
    a.add.append(dust); a.hold(t+1.76,'rh','lh','hpitch').k(t+2.06,'io',hpitch=0,brow=.3,**REST).hold(t+2.40,'lh','rh','hyaw','lean')
    # the board: left, right, and a low one
    a.hold(b,'hpitch','hroll','hyaw').k(b+.16,'out',brow=1.0,hpitch=-.14,hyaw=-.32).k(b+.50,'io',yaw=-.60,hyaw=-.18,hpitch=-.15,brow=.2,frown=.35); n=b+.62; r1,r2,r3=n+.18,n+.48,n+.90
    a.k(n-.02,'io',lh=(-.052,.014,.116),rh=(.044,.000,.056),twist=-.28,lean=-.05,sq=1.02).k(r1+.05,'in',lh=(-.018,-.056,.114),twist=.24,lean=.10).k(r1+.18,'out',lh=(-.032,-.044,.090)); a.k(r2-.06,'io',rh=(.050,.018,.122),twist=.30).k(r2+.06,'in',rh=(.020,-.054,.116),twist=-.24,lean=.08).k(r2+.18,'out',rh=(.034,-.040,.090))
    a.k(r3-.14,'io',rh=(.056,.020,.036),lh=(-.044,-.030,.084),twist=.34,lean=.14,sq=.92).k(r3+.06,'in',rh=(.022,-.054,.128),twist=-.26,lean=-.07,sq=1.06).k(r3+.24,'out',rh=(.028,-.046,.120),sq=1,lean=-.02); st.thr=[(r1,-1),(r2,1),(r3,1)]
    e=r3+.28; a.hold(e+.06,'rh','lh','twist','lean','hyaw','hpitch','brow','frown','yaw','sq')
    # shows you the home, then a small bow
    a.k(e+.42,'back',yaw=-.12,hyaw=-.20,hpitch=0,twist=0,lean=0,frown=-.12,brow=.8,lh=(-.066,-.018,.090),rh=REST['rh'],side=-.03).hold(e+.72,'lh','yaw','hyaw','side').k(e+1.00,'io',yaw=0,hyaw=0,side=0,lh=(-.012,-.052,.062),rh=(.012,-.052,.062),lean=0).k(e+1.24,'io',lean=.17,hpitch=.14,brow=.2).k(e+1.72,'io',lean=0,hpitch=0,brow=0,**REST)
    blink(a,[.32,1.90,2.72,3.10,p+1.2,p+2.60,p+3.40,p+5.04,b+.3,e+.30,e+1.22]); finish(st,a,e,p)
def finish(st,a,e,p):
    st.endt=e+2.1; a.add.append(footlock); a.add.append(lambda A,t:breathe(A,t,np.where(t>e+1.9,sst((t-e-1.9)/.3),.35)))
def common(st,a,S): globals()['after_'+st.kind](st,a,S); return a
def sceneloop():
    a=rest0(Act(2.0))
    def f(A,t): breathe(A,t); u=(1-np.cos(math.pi*t))/2; A[:,IX['hyaw']]+=.03*np.sin(math.pi*t)*u; A[:,IX['hpitch']]+=.012*u
    a.add.append(f); blink(a,[1.15]); return a
VB=dict(w=[dict(cx=-.045,cz=.160,w=.80,fx=0,tilt=.05),dict(cx=.086,cz=.113,w=.535,fx=.05,tilt=.045),dict(cx=-.010,cz=.168,w=.77,fx=0,tilt=.05)],
        p=[dict(cx=.008,cz=.215,w=.400,fx=0,tilt=.20),dict(cx=.050,cz=.185,w=.315,fx=.03,tilt=.23),dict(cx=.022,cz=.205,w=.385,fx=0,tilt=.20)])
def bizcam(st,t):
    k='p' if st.port else 'w'; Q=[VA[k]]+VB[k]; n=('cx','cz','w','fx','tilt'); p=P0
    if st.port and st.kind in('salon','realestate'): Q[2]=dict(Q[2],cz=.160,w=.328)   # his feet stay above the buttons
    v=ek([(.28,[Q[0][q] for q in n]),(1.45,[Q[1][q] for q in n]),(p+.30,[Q[1][q] for q in n]),(p+1.50,[Q[2][q] for q in n]),(p+5.60,[Q[2][q] for q in n]),(p+6.60,[Q[3][q] for q in n])],t); st.view(v[0],v[1],v[2],v[4],fx=v[3])
class Biz:
    def __init__(s,kind,port,w,cycles=False):
        s.kind=kind; st=s.st=Stage(port,w,cycles=cycles,paper=False); st.kind=kind; st.lay=LAY['p' if port else 'w']; L=st.lay; st.lights(1); D=st.D; s.D=D
        s.ac=globals()['act_'+kind](st); s.A=s.ac.solve(); W_=L['PX']-.0745/2-.008; s.T,s.B=simulate(D,s.A,lim_=.036,drag=3.2,wall=W_); s.close(W_)
        st.star.hide_render=True; s.stars=[st.star]+[st.star.copy() for _ in range(2)]; [link(o) for o in s.stars[1:]]
        s.phone,_=grp('phone',phoneset,st); s.nor={o.name for o in s.phone.children if o.hide_render}; s.board,s.tiles=grp('board',board,kind); s.by=.93 if not port else .30
        rr=random.Random(5); off=set(rr.sample(range(24),5)); tg=[(1,1),(4,2),(2,3)] ; s.tg=[r*6+c for c,r in tg]; off-=set(s.tg); s.flip=[]
        for i in range(24):
            r,c=divmod(i,6); s.flip.append(None if i in off else min(st.thr[k][0]+.17+(0 if i==q else .05+.055*math.hypot(c-q%6,(r-q//6)*1.2)) for k,q in enumerate(s.tg) if math.hypot(c-q%6,r-q//6)<[2.0,2.3,9][k]))
        if kind=='clinic':
            s.setroot,s.fix=grp('set',clinic,0,0); s.nos=[]
            if port:
                C_().view_layer.update(); s.nos=[o.name for o in s.setroot.children if o.type in('MESH','CURVE') and min((o.matrix_world@Vector(c)).x for c in o.bound_box)>.150]
            s.setroot.location=(L['SX'],L['SY'],0); s.setroot.scale=(-1.2,1.2,1.2); s.cur=Curtain(st.cx0,L['SX']+.46,.235,.42)
        elif kind in('salon','realestate'):
            import places; s.setroot,s.fix=grp('set',getattr(places,kind),0,0,port); s.setroot.location=(L['SX']-(.05 if not port else .03),L['SY'],0); s.setroot.scale=(1.2,1.2,1.2); s.home={k:(o.location.copy(),o.rotation_euler.copy()) for k,o in s.fix['parts'].items()}
        elif kind=='restaurant':
            import places; s.setroot,s.fix=grp('set',places.restaurant,0,0); s.setroot.location=(L['SX']-(.05 if not port else .03),L['SY'],0); s.setroot.scale=(1.2,1.2,1.2); s.home={k:(o.location.copy(),o.rotation_euler.copy()) for k,o in s.fix['parts'].items()}
        else:
            s.yaw=math.radians(17); s.car,s.hull,s.wh=car((L['SX'],L['SY'],0),s.yaw); s.ctr=(L['SX'],L['SY']); import cover; fn=f"cov_{'p' if port else 'w'}"
            s.t0=1.98; 
            def path(t):
                g=2.90
                if t<=g: return s.grip(t)
                a=s.grip(g); u=t-g; return a+np.array([2.4*u+2.0*u*u,-.10*u,.16*u-.30*u*u])
            s.path=path; s.fn=fn
    def close(s,W_):
        """the clip ends exactly where its two second breathing loop begins"""
        S=spot(s.st); A=sceneloop().raw(); n=int(2*30*SUB); A=np.concatenate([A[:n],A[:1]]); A[:,IX['x']]=S[0]; A[:,IX['y']]=S[1]; T,B=simulate(s.D,A,loop=1,lim_=.036,drag=3.2,wall=W_)
        k=int(END*30)*SUB; m=int(.9*30*SUB); 
        for j in range(m): w=sst((j+1)/m); i=k-m+j; p=(j+1-m)%n; s.T[i]=s.T[i]*(1-w)+T[p]*w; s.B[i]=s.B[i]*(1-w)+B[p]*w; s.A[i]=s.A[i]*(1-w)+A[p]*w
        s.A=np.concatenate([s.A[:k],A[:n],A[:SUB*2]]); s.T=np.concatenate([s.T[:k],T[:n],T[:SUB*2]]); s.B=np.concatenate([s.B[:k],B[:n],B[:SUB*2]]); s.N=int(END*30)+60
    def c(s,t): return dict(zip(KEYS_,s.A[min(len(s.A)-1,max(0,int(round(t*30*SUB))))]))
    def grip(s,t): c=s.c(t); a,_=handpt(s.D,c,1,.022); b,_=handpt(s.D,c,-1,.022); return (a+b)/2
    def cloth(s,path):
        F=np.load(s.fn+'.npy'); R=np.load(s.fn+'_rest.npy'); nx,ny=84,48; m=mat('cover',(.16,.34,.54),.85,'fabric',.8,.10,(.14,.31,.50),sheen=.35); s.co=mesh('cover',R[0:],[(i*(ny+1)+j,(i+1)*(ny+1)+j,(i+1)*(ny+1)+j+1,i*(ny+1)+j+1) for i in range(nx) for j in range(ny)],m,True); s.F,s.R=F,R; s.co.data.attributes.new('velocity','FLOAT_VECTOR','POINT'); u=s.co.modifiers.new('u','SUBSURF'); u.levels=1;u.render_levels=1
    def frame(s,f):
        st=s.st; t=f/30; L=st.lay; c=st.doll(s.A,s.T,s.B,f*SUB,vel=st.cycles); bizcam(st,t); p=P0
        # phone
        u=t-p; z=ek([(0,.55),(.25,0,'grav'),(.33,.011,'rise'),(.41,0,'grav'),(.45,.003,'rise'),(.49,0,'grav')],u); w=.10*math.exp(-6*max(0,u-.25))*math.sin(34*(u-.25)) if u>.25 else .06
        for q in(3.70,): 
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
            z=float(ek([(.62,.62),(1.12,0,'back')],t))+float(ek([(2.86,0),(3.45,.8,'in')],t)); g0,g1=st.grab; s.gx=s.__dict__.get('gx') or [s.grip(k/60)[0] for k in range(int(g1*60)+4)]; xh=lambda t:float(np.interp(t*60,range(len(s.gx)),s.gx)); xe=L['SX']+.36
            def edge(t):
                if t<g0+.05: return st.cx0+.006*math.sin(max(0,t-1.0)*7)*math.exp(-max(0,t-1.1)*2)
                a=xh(min(t,g1)); a=st.cx0+(a-st.cx0)*sst((t-g0-.05)/.18) if t<g0+.23 else a
                return a if t<=g1 else xe-(xe-a)*math.exp(-(t-g1)*6.5)-.012*math.exp(-(t-g1)*3)*math.sin((t-g1)*13)
            s.cur.set(lambda d:s.cur.pts(lambda h:edge(t+d-.055*abs(h-.24)**.8*(1.4 if h<.24 else .6)),z),1/40); s.cur.rail.location.z=z; s.cur.o.hide_render=t<.6; s.cur.rail.hide_render=t<.6
            on=t>2.62 and not(2.70<t<2.75); s.fix['lamp'].data.energy=.55 if on else 0; s.fix['disc'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5 if on else 0; s.fix['sign'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.9*float(sst((t-2.8)/.15))
            for o in s.setroot.children_recursive: o.hide_render=t<.98 or o.name in s.nos
        elif s.kind=='realestate':
            # the wall builds itself, brick by brick, then the roof drops on it. (lands at, falls for, from, wobble)
            sh=lambda o,off:[setattr(c_,'hide_render',off) for c_ in o.children_recursive]; P=s.fix['parts']; T0,T1=.64,1.56; HT=.140
            for k,(t1,d,h,w) in dict(step=(.66,.22,.40,0),case=(.92,.26,.50,.012),window=(1.12,.24,.50,.010),coping=(1.80,.18,.35,0),porch=(1.95,.22,.45,.022),lantern=(2.10,.16,.30,0),bush0=(2.18,.22,.42,.07),bush1=(2.30,.22,.42,.07),sign=(2.44,.18,.40,.05)).items():
                l,r_=s.home[k]; u=t-t1; z=h*(1-max(0,min(1,(u+d)/d))**2) if u<0 else .006*max(0,4*(u/.10)*(1-u/.10)) if u<.10 and w else 0; q=w*math.exp(-9*(u-.04))*math.sin(32*(u-.04)) if .04<u<1.1 else 0
                P[k].location=l+Vector((0,0,z)); P[k].rotation_euler=(r_.x,r_.y+(q if k!='porch' else 0),r_.z); sh(P[k],u<-d)
            P['door'].location=s.home['door'][0]+Vector((0,0,P['case'].location.z)); sh(P['door'],t<.92-.26); P['door'].rotation_euler=(0,0,float(ek([(2.64,0),(3.22,1.25,'back')],t)))
            if not hasattr(s,'bk'):
                rr=random.Random(4); s.bk=[(o,T0+(T1-T0)*(z/HT)**.92+.10*abs(x-.036)/.16+rr.uniform(-.03,.03),o.location.copy()) for o,x,z in s.fix['bricks']]
            for o,t1,q in s.bk: u=(t-t1)/.17; v=max(0,min(1,u+1)); o.hide_render=u<-1; o.location=q+Vector((0,0,.11*(1-v*v)))
            v=max(0,min(1,(t-T0-.05)/(T1-T0+.06))); P['mortar'].scale=(1,1,max(.001,v)); sh(P['mortar'],v<=0)
            g=float(sst((t-2.52)/.12)); E=lambda m,v:setattr(m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'],'default_value',v*g); E(s.fix['lamp'],7); E(s.fix['warm'],1.1); s.fix['hall'].data.energy=.10*g; s.fix['spill'].data.energy=.10*g*float(sst((t-2.68)/.35))
        elif s.kind=='salon':
            # everything rolls in from the left. the chair spins and stops at his hand
            for k,(t0,t1,far) in dict(plant=(.10,.95,-.70),table=(.34,1.30,-.75),chair=(.95,1.86,-.72)).items():
                o=s.fix['parts'][k]; l,r_=s.home[k]; far=(.55 if k=='plant' else far) if not st.port else dict(plant=-.50,table=.55,chair=-.62)[k]; x=lambda t:float(ek([(t0,far),(t1,0,'out')],t)); v=(x(t+.02)-x(t-.02))/.04; u=t-t1; rock=.030*math.exp(-6*u)*math.sin(19*u)*(1 if k=='chair' else .35) if 0<u<1.3 else 0
                o.location=l+Vector((x(t),0,0)); o.rotation_euler=(0,(max(-.05,min(.05,-v*.02)) if k!='plant' else 0)+rock,r_.z+(float(ek([(t0,-4.25*math.pi),(t1+.10,.16),(t1+.55,0,'io')],t)) if k=='chair' else 0))
                for c_ in o.children_recursive: c_.hide_render=t<t0
            for i,q in enumerate(s.fix['bulbs']): q.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=9*float(sst((t-2.25-.034*i)/.05))
            s.fix['glow'].data.energy=.10*float(sst((t-2.25)/.45))
        elif s.kind=='restaurant':
            # everything comes from above and lands with weight. (lands at, falls for, wobble, from)
            for k,(t1,d,w,h) in dict(table=(1.02,.34,.020,.75),ch0=(1.52,.24,.06,.70),ch1=(1.84,.24,.055,.70),plant=(1.30,.28,.05,.75)).items():
                o=s.fix['parts'][k]; l,r_=s.home[k]; u=t-t1; z=h*(1-max(0,min(1,(u+d)/d))**2) if u<0 else (.016 if k!='table' else .007)*max(0,4*(u/.13)*(1-u/.13)) if u<.13 else 0
                q=w*math.exp(-9*(u-.05))*math.sin(30*(u-.05)) if .05<u<1.2 else 0; px=.24 if k=='plant' else 0; o.location=l+Vector((px*(1-math.cos(q)),0,z+px*math.sin(q))); o.rotation_euler=(r_.x+(q*.6 if k!='plant' else 0),r_.y+q,r_.z); 
                for c_ in o.children_recursive: c_.hide_render=u<-d
            for i in(0,1):
                o=s.fix['parts'][f'lamp{i}']; l,_=s.home[f'lamp{i}']; t0=2.12+.07*i; u=t-t0-.25; q=.05*math.exp(-3.2*u)*math.sin(9*u) if 0<u<1.35 else 0; px=(-.050,.055)[i]; o.location=l+Vector((px-px*math.cos(q)-1.1*math.sin(q),0,float(ek([(t0,.42),(t0+.34,0,'back'),(st.bd-.25,0),(st.bd+.40,.50,'in')],t))+1.1+px*math.sin(q)-1.1*math.cos(q))); o.rotation_euler=(0,q,0)
                for c_ in o.children_recursive: c_.hide_render=t<t0 or t>st.bd+.41
            on=(1. if t>2.56 and not 2.63<t<2.68 else 0.)*float(1-sst((t-st.bd+.25)/.6))
            for l_ in s.fix['lamps']: l_.data.energy=.55*on
            s.fix['bulb'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.05+7*on
        else:
            x=float(ek([(.45,.80),(1.62,0,'out')],t)); v=(float(ek([(.45,.80),(1.62,0,'out')],t+.02))-x)/.02; dr=np.array([math.cos(s.yaw),math.sin(s.yaw),0]); o=np.array([*s.ctr,0])+dr*x; s.car.location=o; rock=-.030*math.exp(-3.4*max(0,t-1.55))*math.sin(11*(t-1.55)) if t>1.55 else -.004*min(1,abs(v)); by=2.95; rock+=.020*math.exp(-4*max(0,t-by))*math.sin(12*(t-by)) if t>by else 0; s.hull.rotation_euler=(0,rock,0)
            for q in s.wh: q.rotation_euler=(-q['side']*math.pi/2,0,0); q.rotation_euler=(Matrix.Rotation(-(-x/(.352*.0785)),3,'Y')@Matrix.Rotation(-q['side']*math.pi/2,3,'X')).to_euler()
            for q in s.car.children_recursive: 
                if q.name[:3]!='cut': q.hide_render=t<.45 or (q.name[:3] in('mir','mst') and t<2.42)
            def pts(tt):
                if tt<s.t0: xx=float(ek([(.45,.80),(1.62,0,'out')],tt)); lag=.012*math.sin(9*tt)*math.exp(-abs(tt-1.7)*2); q=s.R+dr*xx; q=q+np.array([1,0,0])*lag*np.clip((.10-s.R[:,2:3])/.1,0,1); return q
                i=(tt-s.t0)*60; j=min(int(i),len(s.F)-2); return s.F[j]*(1-(i-j))+s.F[j+1]*(i-j) if i<len(s.F)-1 else s.F[-1]
            a=pts(t);b=pts(t+1/240); s.co.data.vertices.foreach_set('co',a.astype(np.float32).ravel()); s.co.data.attributes['velocity'].data.foreach_set('vector',((b-a)*240).astype(np.float32).ravel()); s.co.data.update(); s.co.hide_render=t<.45 or t>s.t0+(len(s.F)-1)/60
SCRN=289
