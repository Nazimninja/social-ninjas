import time; from face import *
POSE=dict(root=(0,0,-.020),pel=(0,2,16),spn=(3,-2,-8),chs=(2,-1,-10),nck=(5,0,4),hed=(9,0,4),
 ual=((.40,-.36,-.88),0),fal=((-.74,-.60,.36),0),hal=((-.86,-.42,.26),0), uar=((-.40,.16,-.90),0),far=((-.18,-.34,-.92),0),har=((-.04,-.30,-.95),0),ftl=(.175,-.13,.42),ftr=(-.165,.075,-.38))
VAR=dict(A=dict(p=A,skirt=.18,sleeve=1.14,cuff=.42,grow=.14,bend=.35,leg=1.06,shin=.30,frown=.75,op=.80),
         B=dict(p=B,skirt=.30,sleeve=.98,cuff=.30,grow=.06,bend=1.4,leg=1.10,shin=.46,frown=1.0,op=.74))
def build(v='A'):
    q=VAR[v]; p=q['p']; T0=time.time(); M=looks(v); M['blue2']=fabric('blue2',(.014,.036,.070),(.032,.080,.145),pitch=.0011); M['light2']=fabric('ray',(.20,.21,.215),(.32,.33,.33),pitch=.002,bump=.8); M['skin']=skinmat(); M['eye']=eyemat(); s=Man(p,POSE,q); print('sim',round(time.time()-T0,1)); s.m=M
    s.jacket.data.materials.clear(); s.jacket.data.materials.append(M['navy']); s.pants.data.materials.clear(); s.pants.data.materials.append(M['deep']); s.body.data.materials.clear(); s.body.data.materials.append(M['deep']); tag(s.body,co(s.body))
    for o in(s.jacket,s.pants): z=o.modifiers.new('sol','SOLIDIFY'); z.thickness=.0026; z.offset=0; sub(o,1)
    k=p['head']; R,t=s.M['hed']; hc=headc(p,s.J); W=lambda P:(np.asarray(P)+hc)@R.T+t; s.W=W; up=R@V(0,0,1); fw=R@V(0,-1,0); sd=R@V(1,0,0)
    jt=bvh(s.jacket); 
    # ---- under wrap (tight), with a window for the eyes
    ez=.012*k; h=s.head; h.data.materials.clear(); h.data.materials.append(M['deep']); L=((co(h)-t)@R-hc)/k; tag(h,L); cutv(h,(L[:,1]<-.02)&(L[:,2]>-.020)&(L[:,2]<.046)&(abs(L[:,0])<.074))
    fy=-.0935; fc=eyes(lambda P:W(P+V(0,fy,.012)*k),M,k,q['frown'],q['op'],gaze=(-.03,.15)); print('eyes',round(time.time()-T0,1))
    # ---- mask: cloth over nose, mouth and neck
    MX=M['navy'] if v=='A' else M['deep']; E=lambda c,r:ell(hc+V(*c)*k,[x*k for x in r]); ck=hc+V(0,.004,.012)*k
    f1=fuse([E((0,.014,.036),(.0905,.112,.101)),E((0,-.036,.030),(.079,.073,.079)),E((0,.010,-.03),(.085,.104,.09))],.005,8,'form1'); t1=bvh(f1)
    f2=fuse([E((0,.012,.010),(.0905,.113,.100)),E((0,-.024,-.036),(.077,.083,.078)),E((0,-.074,-.030),(.040,.050,.046)),limb(hc+V(0,-.090,.020)*k,hc+V(0,-.113,-.030)*k,[(0,.022*k,.021*k,0),(1,.030*k,.026*k,0)]),E((0,-.052,-.076),(.046,.050,.036)),limb(hc+V(0,.010,-.05)*k,V(0,.016,p['neck']-.05),[(0,.080*k,.092*k,0),(.6,.080,.092,0),(1,.108,.112,0)])],.0050,9,'form2'); t2=bvh(f2)
    sm=lambda a,l,h:np.clip((a-l)/(h-l),0,1)**2*(3-2*np.clip((a-l)/(h-l),0,1)); aa=lambda a:abs(a)
    # mask: over the nose, a touch lower under the eyes, up again to the ears
    topm=lambda a:math.radians(-4.3+2.6*math.exp(-(a/.36)**2)+6.3*sm(aa(a),.52,1.05)); P,F=panel(t2,ck,lambda a:math.radians(-52-26*sm(aa(a),2.2,.6)*0),topm,220,46); 
    # the lower rim runs into the scarf
    nu,nv=360,90; P,F=panel(t2,ck,lambda a:math.radians(-52),topm,nu,nv); P=taut(P,ck,nu,nv,it=3); Q=(P-ck).reshape(nu,nv,3); az=np.linspace(-math.pi,math.pi,nu,endpoint=False)
    # nose to chin in one straight pull
    for i_ in range(nu):
        r=np.hypot(Q[i_,:,0],Q[i_,:,1]); z=Q[i_,:,2]; H=[]
        for q_ in sorted(zip(z,r)):
            while len(H)>1 and (H[-1][1]-H[-2][1])*(q_[0]-H[-2][0])<=(q_[1]-H[-2][1])*(H[-1][0]-H[-2][0]): H.pop()
            H.append(q_)
        r2_=np.interp(z,[h[0] for h in H],[h[1] for h in H]); w_=1-float(sm(abs(az[i_]),1.2,2.0)); f_=1+(r2_/r-1)*w_; Q[i_,:,0]*=f_; Q[i_,:,1]*=f_
    El=np.degrees(np.arctan2(Q[:,:,2],np.hypot(Q[:,:,0],Q[:,:,1]))); X=np.abs(az)[:,None]; Rn=random.Random(4 if v=='A' else 9); amp=1.0 if v=='A' else .55; h=np.zeros((nu,nv)); jj=np.tile(np.arange(nv),(nu,1))
    for side in(-1,1):
        on=(np.sign(az+1e-9)==side)[:,None]
        for e0 in((-7,-14,-21,-29,-38,-47) if v=='A' else(-9,-20,-33)):
            e1=e0+Rn.uniform(-2.5,2.5); c0=-13-.10*(e0+13)*-1; line=c0+(e1-c0)*np.clip(X/1.05,0,1)**.8+1.6*np.sin(X*3+Rn.uniform(0,6)); wd=1.1+1.5*np.clip(X,0,1.4); am=Rn.uniform(.0014,.0026)*np.clip((X-.10)/.35,0,1)*np.clip((2.3-X)/.9,0,1); d_=(El-line)/wd; h+=on*am*(np.exp(-np.where(d_>0,d_*1.9,d_*.8)**2)-.35*np.exp(-((d_-1.1)/.7)**2))
    nn_=np.array([[rnd(az[a]*2.2,El[a,q_]*.055,3)*.0018+rnd(az[a]*5,El[a,q_]*.16,7)*.0007 for q_ in range(nv)] for a in range(nu)]); h=(h+nn_)*amp*np.clip((nv-1-jj)/5,0.0,1); n0=Q/np.linalg.norm(Q,axis=2,keepdims=True); P=(Q+n0*h[:,:,None]).reshape(-1,3)+ck
    g=mesh('mask',P,F,MX,True); tag(g,P); s.move(g,'hed'); collider(s.head,.0025); collider(s.body,.004)
    # hood: a cap down to the brow in front and under the mask at the sides
    low=lambda a:math.radians(17.5-23*sm(aa(a),.56,1.0)); nu2,nv2=360,110; P,F=panel(t1,ck,low,None,nu2,nv2,cap=True,p=.92); Q=P-ck; n0=Q/np.linalg.norm(Q,axis=1,keepdims=True); am=1.0 if v=='A' else .5
    # the wrap goes round in layers that rise towards one side, each lying over the one below
    t_=(Q[:,2]/k+.30*Q[:,0]/k-.10*Q[:,1]/k); t_=t_+np.array([.006*rnd(q_[0]*9/k,q_[1]*9/k,q_[2]*9/k) for q_ in Q]); u_=(t_-.002)/.0235; fr=u_-np.floor(u_); step=.0030*(1-fr)**1.3*np.clip(fr/.10,0,1); cr=np.array([.0022*rnd(q_[0]*13/k,q_[1]*13/k,(q_[2]+.3*q_[0])*60/k)+.0011*rnd(q_[0]*30/k,q_[1]*30/k,(q_[2]+.3*q_[0])*110/k) for q_ in Q]); top_=np.clip((math.pi/2-np.arcsin(np.clip(n0[:,2],-1,1)))/.25,0,1)
    P=ck+Q+n0*((step+cr)*am*top_)[:,None]*k; g2=mesh('hood',P,F,M['navy'],True); tag(g2,P); hm=M['navy']; s.move(g2,'hed')
    ht=bvh(s.head); s.move(f1,'hed'); hform=bvh(f1); [bpy.data.objects.remove(o) for o in(f1,f2)]
    for o in(s.head,s.body): o.modifiers.clear()
    pushout(g,[ht,bvh(fc)],.0030,2); pushout(g,[ht],.0046,2); lap(g,nu,nv,34,60); lap(g,nu,nv,16,40); pushout(g,[bvh(fc)],.0018,1); lap(g,nu,nv,8,14); pushout(g,[bvh(fc)],.0012,1); lap(g,nu,nv,4,4); s.mask,s.hood=g,g2; pushout(g2,[ht],.003,1); print('hood',round(time.time()-T0,1))
    # ---- scarf bunched round the neck
    Rc,tc=s.M['chs']; jc=s.jacket.copy(); jc.data=s.jacket.data.copy(); jc.modifiers.clear(); link(jc); collider(jc,.004); hc_=g2.copy(); hc_.data=g2.data.copy(); link(hc_); collider(hc_,.003); sc=[]
    for j,(z0,Rx,Ry,rr,tl) in enumerate(((.012,.125,.128,.040,.10),(.052,.108,.118,.034,-.14)) if v=='A' else ((.050,.112,.122,.046,.06),)):
        nu,nv=170,34; VV=[];FF=[]
        for a in range(nu):
            for q2 in range(nv): th=2*math.pi*a/nu; f=2*math.pi*q2/nv; r=rr*(1+.35*rnd(math.cos(th)*2+j*5,math.sin(th)*2,1)); VV.append(((Rx+r*math.cos(f))*math.cos(th),.004+(Ry+r*math.cos(f))*math.sin(th),p['neck']+z0+r*1.15*math.sin(f)-math.sin(th)*-.030+tl*Rx*math.cos(th)))
        for a in range(nu):
            for q2 in range(nv): FF.append((a*nv+q2,((a+1)%nu)*nv+q2,((a+1)%nu)*nv+(q2+1)%nv,a*nv+(q2+1)%nv))
        o=mesh('scarf',VV,FF,M['blue'],True); tag(o,[(x[0]*1.0+j,x[1],x[2]) for x in VV]); setco(o,co(o)@Rc.T+tc); pf=np.cos(2*math.pi*np.tile(np.arange(nv),nu)/nv); cloth(o,np.where(pf<-.55,.55,0.),.34 if v=='A' else .10,bend=.10 if v=='A' else .9,q=8,dist=.003,mass=.3,selfc=True); sc.append(o)
        if j==0 and v=='A': pass
    bpy.context.scene.frame_set(0); run(26)
    for o in sc: bake(o); z=o.modifiers.new('s','SMOOTH'); z.iterations=2; z.factor=.4; sub(o,1)
    bpy.data.objects.remove(jc); bpy.data.objects.remove(hc_)
    Q=co(g2)[:nu2*nv2].reshape(nu2,nv2,3); w=np.clip((26-np.arange(nv2))/14,0,1)[None,:,None]
    for _ in range(26): Q=Q*(1-.6*w)+(np.roll(Q,1,0)+np.roll(Q,-1,0))/2*.6*w
    setco(g2,Q.reshape(-1,3)); pushout(g2,[ht],.0030,1)
    for o,th in((g,.0024),(g2,.0026)): z=o.modifiers.new('sol','SOLIDIFY'); z.thickness=th; z.offset=0; (sub(o,1) if o is g else None)
    hem(g,M['navy' if v=='A' else 'deep'],.0019)
    # ---- headband over the hood
    hb=hform; c=W(V(0,.010,.060)*k); ax=un(up+fw*.13)
    for j,(dz,li) in enumerate(((.0,.0018),(.004,.0050))): P,N=bandon(hb,c+ax*dz*k,un(ax+sd*(.03*j)),.036*k,M['light'],li,ref=-fw,clamp=g2 if j==0 else None,deep=.0028,th=.0022,nw=12,wrk=.0014,name='hband',seed=j*3,keep=20)
    hem(g2,hm,.0022)
    b=P[0]; N0=N[0]; kn=pillow(.040*k,.030*k,.026*k,M['light'],tuple(b+N0*.012),seed=2,n=20); kn.rotation_euler=Matrix(np.stack([sd,up,N0],1).tolist()).to_euler(); tag(kn,co(kn))
    wind=un(V(.94,.34,.0)); 
    for j,(ln,a,dn) in enumerate(((.62,.05,.10),(.50,-.12,.34)) if v=='A' else ((.86,.10,.02),(.74,-.10,.22))):
        P=[];N=[]
        for i in range(60): u=i/59; l=ln*u; P.append(b+N0*.018+wind*l*(.95)+V(0,0,1)*(-dn*l*.9+a*l+.055*math.sin(u*5.2+j*1.7)*u+.02*math.sin(u*11+j))+V(-.34,.94,0)*(.045*math.sin(u*6.1+j*2)*u)+N0*.05*math.sin(min(1,u*4)*math.pi/2)*(1-u)); tw=.5*math.sin(u*4.4+j*1.3)+.35*j; N.append(V(-.30,-.80,0)*math.cos(tw)+V(0,0,1)*math.sin(tw)+wind*0)
        band(P,N,.036*k,M['light'],.0011,22,.0030,'tail',seed=7+j,wid=lambda u:.62+.38*min(1,u*6))
    # ---- collar bands, crossed left over right
    for j,sg in enumerate((-1,1)):
        P=[];N=[]; Rc,tc=s.M['chs']; Rp,tp=s.M['pel']
        for i in range(46):
            u=i/45; x=sg*(.078-.118*u**1.15); z=p['shz']+.028-(p['shz']+.028-p['waist']-.02)*u; o=V(x,-.6,z); Rr,tt=(Rc,tc); w=u; o=(o@Rc.T+tc)*(1-w)+(o@Rp.T+tp)*w; dd=(V(0,1,0)@Rc.T)*(1-w)+(V(0,1,0)@Rp.T)*w; h=jt.ray_cast(Vector(o),Vector(dd),1.2)
            if h[0]: P.append(np.array(h[0])); N.append(-dd)
        P=np.array(P); 
        for _ in range(6): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
        band(P+np.array(N)*(.006+.004*j),N,.050 if v=='A' else .042,M['blue2'],.005,10,.0012,'lapel',seed=j)
    # ---- belt
    Rp,tp=s.M['spn']; c=V(0,0,p['waist']-.018)@Rp.T+tp; ax=un(Rp@V(0,0,1)); f=Rp@V(0,-1,0)
    for j,(dz,tl,li,w) in enumerate(((-.020,.02,.004,.046),(.018,-.03,.0068,.046),(-.004,.05,.0098,.040))):
        P,N=bandon(jt,c+ax*dz,un(ax+V(tl,0,0)),w,M['light'],li,ref=f,clamp=s.jacket if j<2 else None,keep=60,th=.0030,nw=10,wrk=.0020,name='belt',seed=20+j)
    i0=8; b=P[i0]; N0=N[i0]; kn=pillow(.058,.046,.034,M['light'],tuple(b+N0*.014),seed=5,n=24); e1=np.cross(ax,N0); kn.rotation_euler=(Matrix(np.stack([e1,ax,N0],1).tolist())@Matrix.Rotation(.35,3,'Z')).to_euler(); tag(kn,co(kn)); 
    for j,(dx,ln) in enumerate(((.05,.27),(-.035,.22))):
        Q=[];N=[]
        for i in range(40): u=i/39; a=b+N0*(.018+.022*math.sin(min(1,u*2.2)*math.pi/2)-.010*u)+e1*(dx*u+.008*math.sin(u*7+j))-V(0,0,1)*ln*u; h=jt.ray_cast(Vector(a+N0*.3),Vector(-N0),.33); a=a if not h[0] or (a-np.array(h[0]))@N0>.007 else np.array(h[0])+N0*.007; Q.append(a); tw=.35*math.sin(u*4+j); N.append(N0*math.cos(tw)+e1*math.sin(tw))
        Q=np.array(Q)
        for _ in range(5): Q[1:-1]=(Q[:-2]+2*Q[1:-1]+Q[2:])/4
        band(Q,N,.040,M['light'],.0026,10,.0024,'bend',seed=30+j)
    # ---- wraps, hands, boots
    q_=p['limb']
    for n,left in(('l',True),('r',False)):
        Rf,tf=s.M['fa'+n]; a,e=[Rf@x+tf for x in s.J['fa'+n]]; d=e-a; rad=lambda t:(np.interp(t,[0,.3,1],[.046,.044,.031])*q_+.001,np.interp(t,[0,.3,1],[.047,.045,.027])*q_+.001); st=q['cuff']-.10; wrapcloth(a+d*st,e+un(d)*.012,lambda t:rad(st+(1-st)*t),M['deep' if v=='A' else 'blue2'],.030,.40,seed=1 if left else 5,name='armwrap')
        Rs,ts=s.M['sh'+n]; a,e=[Rs@x+ts for x in s.J['sh'+n]]; d=e-a; st=q['shin']-.06; rs=lambda t:(np.interp(t,[0,.3,.7,1],[.056,.060,.047,.041])*q_,np.interp(t,[0,.3,.7,1],[.060,.063,.050,.046])*q_); wrapcloth(a+d*st+V(0,.004,0),e+un(d)*.0,lambda t:rs(st+(1-st)*t),M['navy'],.044,.38,seed=2 if left else 7,name='shinwrap')
        tabi(s.pose['ank'+n],s.pose['yaw'+n],p['foot']*(1 if v=='A' else .96),M['deep'],M['lac'],left)
        w=Rf@s.J['fa'+n][1]+tf; hd=p['hand']
        if left:
            dr=un(V(-.90,-.36,.25)); pn=V(.25,.95,.10); o,th,tp_,fr=hand(w,dr,pn,True,[(18,28,14),(42,62,34),(56,72,40),(62,74,42)],[(.80,.30,.55,.040,.0125),(.30,.42,.86,.030,.0105),(-.18,.30,.92,.026,.0092)],hd,M['deep']); x,nn_,z=fr; pin_=(th+tp_[0])/2; s.star=star4(.058*hd,M['steel']); c=pin_+z*.034*hd+x*.006; 
            Z=un(V(.10,-.97,.22)); X=un(z-Z*(z@Z)); X=np.array(Matrix.Rotation(.12,3,Vector(Z)))@X; s.star.matrix_world=Matrix.Translation(c)@Matrix(np.stack([X,np.cross(Z,X),Z],1).tolist()).to_4x4(); s.starc=c
        else: hand(w,un(V(-.04,-.24,-.96)),V(.92,.10,-.02),False,[(28,34,18),(34,40,22),(40,44,24),(44,46,26)],[(.62,.35,.75,.040,.0125),(.22,.40,.88,.030,.0105),(.05,.35,.92,.026,.0092)],hd,M['deep'],3)
        # plates on the back of the forearm
        a=Rf@s.J['fa'+n][0]+tf; d=w-a; u=un(d); bk=(-un(V(.25,.95,.10)) if left else un(V(-.92,-.35,0))); bk=un(bk-u*(bk@u)); sd_=np.cross(u,bk); rr=lambda t:rad(t)[0]
        plates(a,d,bk,rr,[.50,.615,.73,.845] if v=='A' else [.56,.78],M['lac'],.036 if v=='A' else .062,1.75,edge=M['dark'])
        for t in((.47,.70,.925) if v=='A' else(.50,.90)): c=a+d*t; r=rr(t)+.0125; P=[c+(bk*math.cos(y)+sd_*math.sin(y))*r for y in np.linspace(0,2*math.pi,40,endpoint=False)]; band(P,[(p_-c) for p_ in P],.011,M['cord'],.002,6,.0004,'strap',True)
        # shoulder plates
        Ru,tu=s.M['ua'+n]; a,e=[Ru@x+tu for x in s.J['ua'+n]]; d=e-a; sg=1 if left else -1; out=un(V(sg*.93,-.34,.22)); ru=lambda t:np.interp(t,[0,.3,.8],[.072,.080,.078])
        plates(a,d,out,ru,[.06,.20,.34,.48] if v=='A' else [.10,.36],M['lac'],.047 if v=='A' else .084,[2.05,2.0,1.9,1.75] if v=='A' else [2.2,1.9],gap=.013,flare=.005,th=.0036,edge=M['dark'])
    # ---- swords
    Rc,tc=s.M['chs']; bp=lambda x,y,z:V(x,y,z)@Rc.T+tc
    katana(bp(-.150,.150,p['shz']+.045),Rc@V(-.50,-.06,.86),Rc@V(0,-1,0),M,.74,.26)
    if v=='B': katana(bp(.150,.172,p['shz']+.045),Rc@V(.50,-.06,.86),Rc@V(0,-1,0),M,.70,.24)
    # strap across the chest
    P=[];N=[]
    for i in range(44):
        u=i/43; o=bp(-.150+.285*u,-.6,p['shz']+.012-(p['shz']-p['waist']-.05)*u); dd=Rc@V(0,1,0); h=jt.ray_cast(Vector(o),Vector(dd),1.2)
        if h[0]: P.append(np.array(h[0])-dd*.013); N.append(-dd)
    P=np.array(P)
    for _ in range(8): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    if v=='A': band(P,N,.024,M['cord'],.004,8,.0008,'strap2')
    print('all',round(time.time()-T0,1)); return s
def lap(o,nu,nv,rows,it):
    """evens out the last rows before the upper edge"""
    P=co(o).reshape(nu,nv,3); w=np.clip((np.arange(nv)-(nv-1-rows))/3,0,1)[None,:,None]
    for _ in range(it): S=(np.roll(P,1,0)+np.roll(P,-1,0))/2; P=P*(1-.6*w)+S*.6*w
    setco(o,P.reshape(-1,3))
def hem(o,m,r):
    """rolled edge along every open border"""
    dg=bpy.context.evaluated_depsgraph_get(); bm=bmesh.new(); bm.from_mesh(o.data); es=[e for e in bm.edges if e.is_boundary]; adj={}
    for e in es:
        a,b=e.verts; adj.setdefault(a.index,[]).append(b.index); adj.setdefault(b.index,[]).append(a.index)
    P=co(o); seen=set()
    for s in list(adj):
        if s in seen: continue
        L=[s]; seen.add(s); c=s
        while True:
            n=[x for x in adj[c] if x not in seen]
            if not n: break
            c=n[0]; seen.add(c); L.append(c)
        if len(L)<20: continue
        Q=P[L].copy()
        for _ in range(3): Q=(np.roll(Q,1,0)+2*Q+np.roll(Q,-1,0))/4
        t=tube(list(Q)+[Q[0]],r,m,'hem',4)
    bm.free()
