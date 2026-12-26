"""Everything he wears on top: hood, mask, headband, eyes, hands, wraps, belt, sword, star. And the cloth look."""
from dress import *
def rnd(x,y=0,z=0): return mnoise.noise((x,y,z))
# ---- looks
def fabric(name,col,col2=None,pitch=.0012,bump=.5,rough=.86,sheen=.12,slub=.5,wear=.35):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.28; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.45; b.inputs['Sheen Tint'].default_value=(.55,.72,.9,1)
    at=N.new('ShaderNodeAttribute'); at.attribute_name='rest'; sp=N.new('ShaderNodeSeparateXYZ'); L.new(at.outputs['Vector'],sp.inputs[0])
    def M(op,a,b_=None,c=None):
        n=N.new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((a,b_,c)):
            if v is None: continue
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: L.new(v,n.inputs[i])
        return n.outputs[0]
    def nz(sc,vec=None,det=3,r=.6):
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=r; L.new(vec or at.outputs['Vector'],n.inputs['Vector']); return n.outputs[0]
    def mp(s): n=N.new('ShaderNodeMapping'); n.inputs['Scale'].default_value=s; L.new(at.outputs['Vector'],n.inputs[0]); return n.outputs[0]
    k=2*math.pi/pitch; u=M('ADD',sp.outputs[0],sp.outputs[1]); wob=M('MULTIPLY',nz(60),.0016); u=M('ADD',u,wob); w=M('ADD',sp.outputs[2],wob)
    su=M('SINE',M('MULTIPLY',u,k)); sw=M('SINE',M('MULTIPLY',w,k)); weave=M('MULTIPLY',su,sw); sl=M('ADD',nz(1,mp((900,900,40)),2),nz(1,mp((40,40,900)),2)); fine=nz(9000,None,1)
    h=M('ADD',M('ADD',M('MULTIPLY',weave,.20),M('MULTIPLY',sl,slub)),M('MULTIPLY',fine,.25)); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.0007; L.new(h,bp.inputs['Height'])
    cr=N.new('ShaderNodeBump'); cr.inputs['Strength'].default_value=.35; cr.inputs['Distance'].default_value=.006; L.new(M('ADD',nz(38,mp((1,1,.45)),5,.55),0),cr.inputs['Height']); L.new(cr.outputs[0],bp.inputs['Normal']); L.new(bp.outputs[0],b.inputs['Normal'])
    c2=col2 or [x*1.7+.004 for x in col]; r=N.new('ShaderNodeMix'); r.data_type='RGBA'; r.inputs[6].default_value=(*col,1); r.inputs[7].default_value=(*c2,1)
    ge=N.new('ShaderNodeNewGeometry'); pw=M('MULTIPLY',M('SUBTRACT',ge.outputs['Pointiness'],.5),wear*14); f=M('ADD',M('ADD',M('MULTIPLY',M('SUBTRACT',nz(5,None,6,.62),.42),1.1),M('MULTIPLY',M('SUBTRACT',sl,.95),.55)),pw); cp=N.new('ShaderNodeClamp'); L.new(f,cp.inputs[0]); L.new(cp.outputs[0],r.inputs[0]); L.new(r.outputs[2],b.inputs['Base Color']); return m
def looks(v='A'):
    s={}; s['navy']=fabric('navy',(.0075,.0145,.030),(.020,.040,.080)); s['deep']=fabric('deep',(.0040,.0070,.0135),(.010,.018,.034),pitch=.0009,bump=.35); s['blue']=fabric('blue',(.016,.046,.092),(.042,.108,.190),pitch=.0011); s['light']=fabric('light',(.40,.385,.355),(.58,.56,.52),pitch=.0011,bump=.55,sheen=.05,wear=.2)
    s['steel']=mat('steel',(.62,.66,.71),.24,'fabric',.35,.05,(.50,.54,.60),metal=1); s['dark']=mat('dsteel',(.055,.068,.088),.36,'fabric',.5,.10,(.035,.045,.06),metal=1); s['lac']=mat('lac',(.006,.010,.018),.40,'plaster',12,.05,(.010,.016,.028),spec=.5); s['cord']=fabric('cord',(.0065,.010,.018),(.02,.03,.05),pitch=.0016,bump=.8)
    return s
# ---- strips of cloth
def frames(P,Nn):
    P=np.array(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-12; Nn=np.array(Nn,float); Nn-=T*(Nn*T).sum(1,keepdims=True); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-12; return P,T,Nn,np.cross(T,Nn)
def band(P,Nn,w,m,th=.0022,nw=10,wrk=.0012,name='band',closed=False,seed=0,wid=None,stitch=False):
    """P: middle line, Nn: outward. Rounded edges, small creases along its length"""
    P,T,Nn,S=frames(P,Nn); n=len(P); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]); prof=[(x,1) for x in np.linspace(-1,1,nw)]+[(x,-1) for x in np.linspace(1,-1,nw)]; k=len(prof); VV=[];RR=[]
    for i in range(n):
        W=w*(wid(L[i]/L[-1]) if wid else 1)/2
        for x,sd in prof:
            e=(1-abs(x)**6)**.5 if abs(x)<1 else 0; h=sd*th/2*(.25+.75*e); 
            if sd>0: h+=wrk*(rnd(L[i]*22+seed,x*1.6,seed)+.5*rnd(L[i]*60+seed,x*3,seed))*(1-abs(x)**4)
            VV.append(P[i]+S[i]*x*W+Nn[i]*h); RR.append((L[i]+seed,x*W,0))
    F=[(i*k+j,i*k+(j+1)%k,((i+1)%n)*k+(j+1)%k,((i+1)%n)*k+j) for i in range(n if closed else n-1) for j in range(k)]
    if not closed: F+=[tuple(range(k))[::-1],tuple((n-1)*k+j for j in range(k))]
    o=mesh(name,VV,F,m,True); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth(); tag(o,[(r[0],0,r[1]) for r in RR]); sub(o,1); return o
def sub(o,n): m=o.modifiers.new('sub','SUBSURF'); m.levels=m.render_levels=n; return o
def ring_on(tree,c,ax,n,lift,rmax=.6,ref=V(0,-1,0),keep=0):
    """loop around axis ax through c, lying on the surface (seen from outside)"""
    ax=un(ax); f=un(ref-ax*(ref@ax)); g=np.cross(ax,f); D=[]; U=[]
    for i in range(n): a=2*math.pi*i/n; u=f*math.cos(a)+g*math.sin(a); q=tree.ray_cast(Vector(c),Vector(u),rmax); D.append(np.linalg.norm(np.array(q[0])-c) if q[0] else np.nan); U.append(u)
    D=np.array(D); D[np.isnan(D)]=np.nanmedian(D); U=np.array(U); S=D.copy()
    for _ in range(3): F_=np.fft.rfft(S); F_[6:]=0; S=np.fft.irfft(F_,n); S=np.minimum(D,S+.02)*.5+S*.5
    S=S+np.percentile(D-S,70)
    return c+U*(S+lift)[:,None],U
def bandon(tree,c,ax,w,m,lift=.003,n=120,keep=30,ref=V(0,-1,0),clamp=None,deep=.0030,**k):
    """strip that hugs the surface along both of its edges. clamp: cloth under it is pressed flat"""
    ax=un(ax); a,U=ring_on(tree,c+ax*w*.42,ax,n,lift,.5,ref,keep); b,_=ring_on(tree,c-ax*w*.42,ax,n,lift,.5,ref,keep); ra=((a-c-ax*w*.42)*U).sum(1); rb=((b-c+ax*w*.42)*U).sum(1)
    P=(a+b)/2; S=a-b; T=np.roll(P,-1,0)-np.roll(P,1,0); N=np.cross(T,S); N/=np.linalg.norm(N,axis=1,keepdims=True); N*=np.sign((N*U).sum(1))[:,None]; o=band(P,N,w,m,closed=True,**k)
    if clamp is not None:
        Q=co(clamp); h=(Q-c)@ax; R=Q-c-h[:,None]*ax; r=np.linalg.norm(R,axis=1); f=un(ref-ax*(ref@ax)); g=np.cross(ax,f); an=np.arctan2(R@g,R@f)%(2*math.pi); t=np.clip((h/(w*.42)+1)/2,0,1); x=np.linspace(0,2*math.pi,n+1); lim=np.interp(an,x,np.append(ra,ra[0]))*t+np.interp(an,x,np.append(rb,rb[0]))*(1-t)-lift-deep; i=(abs(h)<w*.62)&(r<lim*1.35)&(r>lim); Q[i]-=R[i]*(1-lim[i]/r[i])[:,None]; setco(clamp,Q)
    return P,N
def panel(tree,c,edge0,edge1,nu,nv,lift=.0,cap=False,p=1.0):
    """a clean cut of cloth on a form. edge0/edge1(az): lower and upper elevation from c, az 0 = front. cap: closes at the top"""
    G=[]
    for i in range(nu):
        a=2*math.pi*i/nu-math.pi; a0=edge0(a); a1=math.pi/2 if cap else edge1(a)
        for j in range(nv): e=a0+(a1-a0)*(j/(nv-1))**p; e=min(e,math.pi/2-.002); u=V(math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)); q=tree.ray_cast(Vector(c+u*.6),Vector(-u),.6); G.append(np.array(q[0])+u*lift if q[0] else c+u*.1)
    F=[(i*nv+j,((i+1)%nu)*nv+j,((i+1)%nu)*nv+j+1,i*nv+j+1) for i in range(nu) for j in range(nv-1)]
    if cap: F.append(tuple(i*nv+nv-1 for i in range(nu)))
    return np.array(G),F
def taut(P,c,nu,nv,j0=0,it=5):
    """cloth pulled tight round a form bridges the hollows: every level becomes its own outer hull"""
    Q=(P-c).reshape(nu,nv,3); az=np.arctan2(Q[:,:,1],Q[:,:,0]); r=np.hypot(Q[:,:,0],Q[:,:,1]); R=r.copy()
    for j in range(j0,nv):
        p=sorted(map(tuple,Q[:,j,:2])); hull=[]
        for pts in(p,p[::-1]):
            h=[]
            for a in pts:
                while len(h)>1 and (h[-1][0]-h[-2][0])*(a[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(a[0]-h[-2][0])<=0: h.pop()
                h.append(a)
            hull+=h[:-1]
        H=np.array(hull); G=np.roll(H,-1,0); d=np.stack([np.cos(az[:,j]),np.sin(az[:,j])],1); e=G-H
        den=d[:,None,0]*e[None,:,1]-d[:,None,1]*e[None,:,0]; den=np.where(abs(den)<1e-12,1e-12,den); t=(H[None,:,0]*e[None,:,1]-H[None,:,1]*e[None,:,0])/den; s=(H[None,:,0]*d[:,None,1]-H[None,:,1]*d[:,None,0])/den; t=np.where((s>=-1e-6)&(s<=1+1e-6)&(t>0),t,0); R[:,j]=np.maximum(r[:,j],t.max(1))
    for _ in range(it): R=(np.roll(R,1,0)+2*R+np.roll(R,-1,0))/4; S=R.copy(); S[:,1:-1]=(R[:,:-2]+2*R[:,1:-1]+R[:,2:])/4; R=S
    Q[:,:,0]*=R/r; Q[:,:,1]*=R/r; return Q.reshape(-1,3)+c
def wrapcloth(p0,p1,rad,m,w=.034,over=.42,th=.0016,seed=0,tilt=.10,front=V(0,-1,0),name='wrap'):
    """a long strip wound round a limb"""
    d=un(p1-p0); L=np.linalg.norm(p1-p0); f=un(front-d*(front@d)); g=np.cross(d,f); pitch=w*(1-over); turns=(L-w)/pitch; n=int(turns*56); nw=7; VV=[];RR=[]
    for i in range(n+1):
        ph=i/56*2*math.pi; t0=min(L-w,i/56*pitch); wob=.10*w*rnd(ph*.6,seed)
        for j in range(nw):
            x=j/(nw-1); ti=t0+x*w+wob+tilt*w*math.sin(ph+seed); u=f*math.cos(ph)+g*math.sin(ph); r=rad(np.clip(ti/L,0,1)); r=np.hypot(r[0]*math.sin(ph),r[1]*math.cos(ph)) if len(r)>1 else r[0]
            lift=.0008+.0034*(1-x)**1.0+.0009*rnd(ph*1.4,x*3,seed)+(.0009 if j in(1,2) else 0); VV.append(p0+d*ti+u*(r+lift)); RR.append((ph*r+seed,0,x*w))
    F=[(i*nw+j,(i+1)*nw+j,(i+1)*nw+j+1,i*nw+j+1) for i in range(n) for j in range(nw-1)]; o=mesh(name,VV,F,m,True); tag(o,RR); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; s.offset=0; return sub(o,1)
# ---- hands
def hand(w,dr,pn,left,curl,thumb,k,m,spread=.0):
    """w wrist, dr direction, pn where the palm looks, curl: per finger three bends in degrees"""
    z=un(dr); n=un(pn-z*(pn@z)); x=np.cross(z,n)*(-1 if left else 1); G=lambda a,b,c:w+(x*a+n*b+z*c)*k; P=[]
    P.append(loftm([(G(0,0,-.03),x,n,.027*k,.021*k),(G(0,0,.0),x,n,.0285*k,.021*k),(G(.003,-.001,.03),x,n,.036*k,.0205*k,2.4),(G(.003,-.002,.065),x,n,.0425*k,.0175*k,2.6),(G(.001,-.002,.092),x,n,.0415*k,.0135*k,2.6),(G(.0,-.001,.099),x,n,.036*k,.009*k,2.4)],28)); P.append(ell(G(.027,.010,.036),(.017*k,.015*k,.026*k),np.stack([x,n,z],1)))
    base=[(.0315,-.002,.092),(.0105,-.003,.097),(-.0105,-.002,.093),(-.0300,.000,.084)]; ln=[(.044,.026,.022),(.049,.030,.023),(.045,.028,.022),(.036,.021,.020)]; tips=[]
    for f in range(4):
        q=G(*base[f]); a=0; sp=(1.5-f)*spread
        for i in range(3):
            a+=math.radians(curl[f][i]); d=un(z*math.cos(a)+n*math.sin(a)+x*math.sin(math.radians(sp))*(i==0)); e=q+d*ln[f][i]*k; r0=(.0098,.0090,.0082)[i]*(.93 if f==3 else 1)*k; r1=(.0090,.0082,.0070)[i]*(.93 if f==3 else 1)*k; P.append(limb(q,e,[(0,r0*1.03,r0*1.03,0),(.5,r0*.95,r0*.95,0),(1,r1,r1,0)],n,14)); q=e
        tips.append(q)
    q=G(.026,.006,.026); 
    for i,(a,b,c,l,r) in enumerate(thumb): d=un(x*a+n*b+z*c); e=q+d*l*k; P.append(limb(q,e,[(0,r*1.05*k,r*k,0),(1,r*.88*k,r*.86*k,0)],n,14)); q=e
    o=fuse(P,.0021*k,5,'hand',m); tag(o,co(o)); return o,q,tips,(x,n,z)
def star4(R,m,t=.0036):
    V_=[];F=[]; K=4; out=[]
    for i in range(K):
        a=i*math.pi/2
        for da,r in((0,R),(.20,R*.52),(.50,R*.315),(math.pi/2-.50,R*.315),(math.pi/2-.20,R*.52)): out.append((r*math.cos(a+da),r*math.sin(a+da)))
    n=len(out); hole=[(R*.105*math.cos(2*math.pi*(i)/n),R*.105*math.sin(2*math.pi*i/n)) for i in range(n)]; inn=[]
    for x,y in out: r=math.hypot(x,y); q=max(.62,1-.012/r*1.0)*.86; inn.append((x*q,y*q))
    for z in(1,-1): V_+=[(x,y,0) for x,y in out]+[(x,y,z*t/2) for x,y in inn]+[(x,y,z*t/2) for x,y in hole]
    for s in(0,1):
        b=s*3*n
        for i in range(n):
            j=(i+1)%n
            for a in(0,n): q=(b+a+i,b+a+j,b+a+n+j,b+a+n+i); F.append(q if s==0 else q[::-1])
    for i in range(n): j=(i+1)%n; F.append((2*n+i,2*n+j,5*n+j,5*n+i))
    o=mesh('star',V_,F,m); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); e=o.modifiers.new('b','BEVEL'); e.width=.0004; e.segments=2; e.limit_method='ANGLE'; e.angle_limit=.3; return o
def tabi(an,yaw,k,m,sole,left):
    """split-toe boot, flat on the floor"""
    f=V(math.sin(yaw),-math.cos(yaw),0); s=V(math.cos(yaw),math.sin(yaw),0)*(1 if left else -1); u=V(0,0,1); o=V(an[0],an[1],0); G=lambda a,b,c:o+s*a*k+f*b*k+u*c*k; P=[]
    R=[(-.070,.0,.026,.020,.022),(-.058,.0,.034,.032,.034),(-.030,.0,.040,.036,.046),(.010,.001,.042,.037,.049),(.050,.003,.036,.040,.040),(.090,.005,.029,.045,.031),(.120,.006,.024,.046,.025)]
    P.append(loftm([(G(b,a,c),s,u,w*k,h*k,2.5) for a,b,c,w,h in R],28)); P.append(limb(G(-.018,.110,.021),G(-.022,.172,.018),[(0,.022*k,.021*k,0),(1,.017*k,.016*k,0)],u,20)); P.append(limb(G(.020,.105,.020),G(.016,.158,.016),[(0,.029*k,.020*k,0),(1,.023*k,.014*k,0)],u,20)); P.append(limb(G(0,-.012,.03),V(*an)+u*.035,[(0,.041*k,.048*k,0),(.6,.036,.041,0),(1,.036,.041,0)],f)); b=fuse(P,.0042*k,4,'boot',m); Q=co(b); Q[:,2]=np.maximum(Q[:,2],.004); setco(b,Q); tag(b,Q)
    sl=loftm([(G(b,a,.004),s,u,(w+.003)*k,.0055,2.8) for a,b,c,w,h in R]+[(G(-.002,.150,.004),s,u,.038*k,.0055,2.6),(G(-.004,.182,.004),s,u,.018*k,.004,2.4)],28); mesh('sole',*sl,sole,True); return b
def plates(a,d,out,rad,ts,m,h=.036,arc=1.75,gap=.0095,flare=.0035,th=.0030,edge=None):
    """overlapping lacquered plates along a limb"""
    u=un(d); bk=un(out-u*(out@u)); s=np.cross(u,bk); nA=21
    for i,t in enumerate(ts):
        c=a+d*t; r=rad(t)+gap; ar=arc if not hasattr(arc,'__len__') else arc[i]; P=[]
        for ii in range(7):
            for jj in range(nA): q=(jj/(nA-1)-.5)*2; an=q*ar/2*(1-.10*(ii/6)*abs(q)); x=(ii/6-.5)*h-.10*h*abs(q)**3*(ii/6); P.append(c+u*x+(bk*math.cos(an)+s*math.sin(an))*(r+flare*(ii/6)-.001))
        F=[(ii*nA+jj,ii*nA+jj+1,(ii+1)*nA+jj+1,(ii+1)*nA+jj) for ii in range(6) for jj in range(nA-1)]; p=mesh('plate',P,F,m,True); z=p.modifiers.new('s','SOLIDIFY'); z.thickness=th; z.offset=0; b=p.modifiers.new('b','BEVEL'); b.width=.0009; b.segments=3; b.limit_method='ANGLE'
        if edge: E=P[6*nA:]; tube([x+(un(x-c-u*((x-c)@u)))*.0005 for x in E],.0016,edge,'edge',4)
        for q in(-.55,0,.55):
            for e in(.18,.30): jj=int((q/2+.5)*(nA-1)); o=ell(P[int(e*6)*nA+jj]+(un(P[jj]-c))*(th/2+.0002),(.0022,.0022,.0014),n=8); mesh('rivet',*o,edge or m,True)
# ---- sword on the back
def katana(p0,d,face,m,L=.70,hl=.27,k=1.0,curve=.018):
    """p0: where handle meets guard, d: towards the handle end"""
    d=un(d); n=un(face-d*(face@d)); s=np.cross(d,n); c=lambda t:n*0+s*curve*(4*((t)*(1-t)))
    def rod(a,b,wd,th,mm,nm,q=2.3,seg=30): R=[(p0+d*(a+(b-a)*i/seg)+s*curve*3*((a+(b-a)*i/seg)**2),s,n,wd*k,th*k,q) for i in range(seg+1)]; o=mesh(nm,*loftm(R,24),mm,True); tag(o,co(o)); bev(o,.001,2); return o
    rod(-L,-.012,.0195,.0125,m['lac'],'saya'); rod(.006,hl,.0155,.0115,m['light2'],'tsuka'); rod(hl,hl+.012,.0165,.0125,m['dark'],'kashira',seg=3); rod(-.012,-.002,.0165,.013,m['dark'],'habaki',seg=3)
    g=mesh('tsuba',*loftm([(p0+d*z,s,n,r*k,r*.92*k,3.2) for z,r in((-.0005,.034),(.0005,.037),(.0045,.037),(.0055,.034))],48),m['dark'],True); 
    N_=11
    for i in range(N_):
        for sd in(-1,1):
            for fc in(1,-1):
                a=.012+(hl-.018)*i/N_; b=a+(hl-.018)/N_; P=[];Q=[]
                for t in np.linspace(0,1,9): h=a+(b-a)*t; x=sd*(1-2*t)*(1 if i%2==0 else -1); x=np.clip(x,-1,1); ang=x*math.pi/2; P.append(p0+d*h+s*(curve*3*h*h)+(s*math.sin(ang)*.0170+n*fc*math.cos(ang)*.0132)*k); Q.append(s*math.sin(ang)+n*fc*math.cos(ang))
                band(P,Q,.0095*k,m['cord'],.0022,5,.0003,'ito',seed=i)
    return p0+d*(-L)
