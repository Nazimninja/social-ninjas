"""The living doll. pose(channels) bends the baked arrays; Act holds the key poses; tails and belt ends swing by themselves."""
import numpy as np, math, bpy
SUB=4                                        # samples per frame at 30 fps
NECK=.0893; Z0,Z1=.036,.094
def rodr(w):
    """rotation matrices for rotation vectors (...,3)"""
    w=np.asarray(w,float); th=np.linalg.norm(w,axis=-1)[...,None,None]; K=np.zeros(w.shape[:-1]+(3,3)); K[...,0,1]=-w[...,2];K[...,0,2]=w[...,1];K[...,1,0]=w[...,2];K[...,1,2]=-w[...,0];K[...,2,0]=-w[...,1];K[...,2,1]=w[...,0]
    a=np.sinc(th/math.pi); b=.5*np.sinc(th/2/math.pi)**2; return np.eye(3)+a*K+b*(K@K)
def eul(yaw,pitch,roll): return rodr(np.array([0,0,yaw]))@rodr(np.array([pitch,0,0]))@rodr(np.array([0,roll,0]))   # pitch>0 = nod forward (face is -y)
def unit(v): return v/np.maximum(1e-12,np.linalg.norm(v,axis=-1,keepdims=True))
def sst(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def r2r(a,b):
    """rotation taking unit a to unit b"""
    c=np.cross(a,b); s=np.linalg.norm(c); d=float(a@b); 
    if s<1e-9: return np.eye(3) if d>0 else rodr(np.array([math.pi,0,0]))
    return rodr(c/s*math.atan2(s,d))
def frames(C0,ref=None,R0=None):
    """tangent + parallel transported normal along a polyline"""
    T=unit(np.gradient(C0,axis=0)); N=np.zeros_like(C0); n=ref-T[0]*(ref@T[0]); N[0]=n/np.linalg.norm(n)
    for i in range(1,len(C0)): N[i]=r2r(T[i-1],T[i])@N[i-1]
    N=unit(N-T*(N*T).sum(1,keepdims=True)); return T,N,np.cross(T,N)
def bez(P,t): t=np.asarray(t)[:,None]; return P[0]*(1-t)**2+P[1]*2*t*(1-t)+P[2]*t*t
# --- channels and their rest values
CH=dict(x=0,y=0,z=0,yaw=0,tip=0,sq=1, hx=0,hy=0,hz=0,lean=0,side=0,twist=0, hyaw=0,hpitch=0,hroll=0,hz2=0,hsq=1,
 lx=-.0385,ly=-.018,lz=.066,rx=.0365,ry=-.013,rz=.0605, lb=0,rb=0,
 flx=0,fly=0,flz=0,flp=0,frx=0,fry=0,frz=0,frp=0, blink=0,brow=0,frown=0,ex=0,ez=0,breath=0,wind=0)
KEYS_=list(CH); IX={k:i for i,k in enumerate(KEYS_)}
E={'io':lambda u:u*u*u*(u*(6*u-15)+10),'s':lambda u:u*u*(3-2*u),'out':lambda u:1-(1-u)**3,'in':lambda u:u**2.6,'lin':lambda u:u,'hold':lambda u:0*u+(u>=1),'expo':lambda u:np.where(u>=1,1,1-2**(-9*u)),'back':lambda u:1+2.4*(u-1)**3+1.4*(u-1)**2,'grav':lambda u:u*u,'rise':lambda u:1-(1-u)**2}
# spring follow: (frequency Hz, damping, response). r>1 overshoots, r<0 leans back first
FOL={'hyaw':(4.2,.62,1.0),'hpitch':(3.6,.5,.8),'hroll':(3.0,.45,.5),'lean':(4.5,.6,1.0),'side':(4,.55,.8),'twist':(5,.6,1.1),'sq':(5.5,.38,1.2),'hz':(6,.6,1.2),'hx':(4,.7,1),'hsq':(6,.4,1),
 'lx':(6,.62,1.2),'ly':(6,.62,1.2),'lz':(6,.55,1.2),'rx':(6,.62,1.2),'ry':(6,.62,1.2),'rz':(6,.55,1.2),'brow':(6,.6,1),'frown':(6,.6,1)}
def follow(a,dt,f,z,r):
    k1=z/(math.pi*f);k2=1/(2*math.pi*f)**2;k3=r*z/(2*math.pi*f); y=a[0];yd=0.;out=np.empty_like(a);xp=a[0]; n=4; h=dt/n; k2=max(k2,1.1*(h*h/4+h*k1/2))
    for i,x in enumerate(a):
        xd=(x-xp)/dt; 
        for q in range(n): xx=xp+(x-xp)*(q+1)/n; y=y+h*yd; yd=yd+h*(xx+k3*xd-y-k1*yd)/k2
        xp=x; out[i]=y
    return out
class Act:
    def __init__(s,dur,fps=30): s.fps=fps; s.n=int(round(dur*fps*SUB))+SUB+1; s.dt=1/(fps*SUB); s.t=np.arange(s.n)*s.dt; s.K={k:[(0,v,'io')] for k,v in CH.items()}; s.add=[]
    def k(s,t,ease='io',**kw):
        """by time t (seconds) these channels have arrived at these values. lh/rh/fl/fr take (x,y,z)"""
        for k,v in kw.items():
            if k in('lh','rh'): 
                for c,q in zip('xyz',v): s.K[k[0]+c].append((t,q,ease))
            elif k in('fl','fr'):
                for c,q in zip('xyzp',v): s.K[k+c].append((t,q,ease))
            else: s.K[k].append((t,v,ease))
        return s
    def hold(s,t,*names):
        for n in names:
            for k in({'lh':['lx','ly','lz'],'rh':['rx','ry','rz'],'fl':['flx','fly','flz','flp'],'fr':['frx','fry','frz','frp']}.get(n,[n])): s.K[k].append((t,s.K[k][-1][1],'lin'))
        return s
    def set0(s,**kw):
        for k,v in kw.items(): s.K[k][0]=(0,v,'io')
        return s
    def raw(s):
        A=np.zeros((s.n,len(CH)))
        for k,L in s.K.items():
            L=sorted(L,key=lambda q:q[0]); a=np.full(s.n,float(L[0][1]))
            for (t0,v0,_),(t1,v1,e) in zip(L,L[1:]):
                m=s.t>=t0; u=np.clip((s.t[m]-t0)/max(1e-6,t1-t0),0,1); a[m]=v0+(v1-v0)*E[e](u)
            A[:,IX[k]]=a
        for f in s.add: f(A,s.t)
        return A
    def solve(s,soft=1):
        A=s.raw()
        for k,(f,z,r) in FOL.items():
            if np.ptp(A[:,IX[k]])>1e-9: A[:,IX[k]]=follow(A[:,IX[k]],s.dt,f*soft,z,r)
        return A
def blink(A_,times,d=.17):
    def f(A,t):
        for b in times:
            u=(t-b)/d; A[:,IX['blink']]=np.maximum(A[:,IX['blink']],np.where((u>0)&(u<1),np.where(u<.35,sst(u/.35),1-sst((u-.35)/.65)),0))
    A_.add.append(f)
HEAD=['hood','mask','face','band','knot','brow','eye']; BODY=['jacket','collar','belt','knot2']
ARM={-1:[(-.0225,-.002,.0835),(-.034,-.008,.0735),(-.0385,-.018,.066)],1:[(.0225,-.001,.0835),(.0335,-.004,.071),(.0365,-.013,.0605)]}
KP=np.array((.0262,.0362,.1512))
TL=[(.078,.012,-.022,.0060),(.060,.020,-.046,.0045)]
def tailc(q,t):
    L_,y1,dz,wv=TL[q]; t=np.asarray(t,float); return np.stack([KP[0]+.002+L_*t*(1-.10*t),KP[1]-.004+y1*t+.007*np.sin(t*5+q)*t,KP[2]+wv*np.sin(t*5.2+.8*q)*(.35+.65*t)+dz*np.maximum(t,0)**1.8],1)
def body(c,x,y,z,yy=0):
    """jacket: a short soft spine. returns moved points and the rotation there"""
    t=np.clip((z-Z0)/(Z1-Z0),-.2,1.2)[:,None]; th=np.array([c['lean'],c['side'],c['twist']]); th=np.array([th[0],th[1],th[2]])
    R=rodr(th*t); Rm=rodr(th*t*.5); br=1+c['breath']*.03*np.sin(np.clip(t[:,0],0,1)*math.pi); q=np.stack([x*br,y*br,0*z],1); up=np.zeros((len(z),3)); up[:,2]=(z-Z0)*(1+c['breath']*.012)
    return np.array([c['hx'],c['hy'],Z0+c['hz']])+np.einsum('nij,nj->ni',Rm,up)+np.einsum('nij,nj->ni',R,q),R
class Doll:
    def __init__(s,fz=True,path='doll'):
        z=np.load(path+'.npz'); s.V={};s.G={}
        for k in z.files:
            if k[0]!='V' or (not fz and k[2:4]=='fz'): continue
            n=k[2:]; s.V[n]=z[k]; L=z['L_'+n]; s.G[n]=[(p,np.where(L==p)[0]) for p in sorted(set(L))]
        s.pre={}
        for n,G in s.G.items():
            for p,i in G: s.pre[n,p]=s.prep(p,s.V[n][i])
        s.ob={}
    def link(s,path='doll',scene=None,stitch=True):
        with bpy.data.libraries.load(path+'.blend') as (a,b): b.objects=[o for o in a.objects if o[2:] in s.V]
        for o in b.objects: (scene or bpy.context.scene).collection.objects.link(o); s.ob[o.name[2:]]=o
    def prep(s,p,V):
        if p in('sleeve','cuff','hand'):
            out=[]
            for sd in(-1,1):
                i=np.where(np.sign(V[:,0])==sd)[0]; P=np.array(ARM[sd]); tt=np.linspace(-.05,1,80); C0=bez(P,tt); d=unit(P[2]-P[1]); C0=np.concatenate([C0,P[2]+d*np.linspace(.0004,.030,40)[:,None]]); T,N,B=frames(C0,np.array([0,0,1.]))
                S=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C0,axis=0),axis=1))]); j=np.empty(len(i),int)
                for a in range(0,len(i),20000): j[a:a+20000]=((V[i[a:a+20000],None]-C0[None])**2).sum(2).argmin(1)
                q=V[i]-C0[j]; al=(q*T[j]).sum(1); out.append((sd,i,S[j]+al,(q*N[j]).sum(1),(q*B[j]).sum(1),S[np.searchsorted(tt,1)-0 if 0 else 79],S[int(np.argmin(abs(tt)))]))
            return out
        if p[:4]=='tail':
            q=int(p[4]); tt=np.linspace(-.12,1.06,120); C0=tailc(q,tt); W=np.stack([0*tt+.10,np.sin(.25+.55*np.sin(tt*4.2+q*1.9)*tt),np.cos(.25+.55*np.sin(tt*4.2+q*1.9)*tt)],1); T=unit(np.gradient(C0,axis=0)); N=unit(W-T*(W*T).sum(1,keepdims=True)); B=np.cross(T,N)
            j=np.empty(len(V),int)
            for a in range(0,len(V),20000): j[a:a+20000]=((V[a:a+20000,None]-C0[None])**2).sum(2).argmin(1)
            d=V-C0[j]; return tt[j],(d*T[j]).sum(1),(d*N[j]).sum(1),(d*B[j]).sum(1)
        return None
    def shoulders(s,c):
        x=np.array([-.0225,.0225]);y=np.array([-.002,-.001]);z=np.array([.0835,.0835]); return body(c,x,y,z)
    def headM(s,c):
        p,R=body(c,np.zeros(1),np.zeros(1),np.full(1,NECK)); return p[0]+np.array([0,0,c['hz2']]),eul(c['hyaw'],c['hpitch'],c['hroll'])
    def rootM(s,c): sq=c['sq']; return np.array([c['x'],c['y'],c['z']]),eul(c['yaw'],c['tip'],0),np.array([sq**-.5,sq**-.5,sq])
    def world(s,c,p):
        o,R,S=s.rootM(c); return o+(np.asarray(p)*S)@R.T
    def arm(s,c,sd):
        sh,R=s.shoulders(c); i=0 if sd<0 else 1; P0=sh[i]; k='l' if sd<0 else 'r'; P2=np.array([c[k+'x'],c[k+'y'],c[k+'z']]); rest=np.array(ARM[sd]); L=np.linalg.norm(rest[1]-rest[0])+np.linalg.norm(rest[2]-rest[1])
        D=np.linalg.norm(P2-P0); sl=math.sqrt(max(0,(L*.98)**2-D*D))/2 if D<L else 0; out=np.array([sd*.75,.25,-.62+.0]); out=R[i]@out; u=(P2-P0)/max(D,1e-6); out=out-u*(out@u); out=out/max(1e-6,np.linalg.norm(out)); return np.array([P0,(P0+P2)/2+out*(sl*1.05+.0022)*(1+c[k+'b']),P2])
    def pose(s,c,tails=None,bt=(0,0,0,0),want=None):
        out={}; hp,hR=s.headM(c); ro,rR,rS=s.rootM(c)
        for n,G in s.G.items():
            V=s.V[n]; W=np.empty_like(V)
            for p,i in G:
                v=V[i]
                if p in HEAD:
                    if p=='brow':
                        v=v.copy(); sd=np.sign(v[:,0]); q=(abs(v[:,0])-.0165); v[:,2]+=c['brow']*.0055+q*math.tan(c['frown']*.55)+.0022*c['frown']*-1
                    if p=='eye':
                        v=v.copy(); sd=np.sign(v[:,0]); b=c['blink']; v[:,2]=.1284+(v[:,2]-.1284)*(1-.86*b)-b*.0008-b*18*((abs(v[:,0])-.0153)**2)*-1; v[:,0]=sd*.0153+(v[:,0]-sd*.0153)*(1+.22*b)+c['ex']*.0032; v[:,2]+=c['ez']*.003
                    if p in('brow','eye'):
                        ell=lambda u:np.sqrt((u[:,0]/.0465)**2+(u[:,1]/.044)**2+((u[:,2]-.1265)/.0435)**2); k=ell(V[i])/ell(v); o_=np.array([0,0,.1265]); v=o_+(v-o_)*k[:,None]*np.array([1,1,1])
                    q=v-np.array([0,0,NECK]); hs=c['hsq']; q=q*np.array([hs**-.5,hs**-.5,hs]); w=hp+q@hR.T
                elif p in BODY: w,_=body(c,v[:,0],v[:,1],v[:,2])
                elif p[:5]=='btail':
                    q=int(p[5]); u=np.clip((.0555-v[:,2])/.026,0,1)[:,None]; a=np.array([bt[2*q],bt[2*q+1]]); 
                    v=v+np.concatenate([a[1]*u*.02,-abs(a[0])*u*.02*(a[0]>0)-a[0]*u*.008*(a[0]<0),(abs(a[1])+abs(a[0]))*u*u*.006],1); w,_=body(c,v[:,0],v[:,1],v[:,2])
                elif p in('leg','wrap','foot'):
                    w=np.empty_like(v)
                    for sd,k in((-1,'fl'),(1,'fr')):
                        j=np.where(np.sign(v[:,0])==sd)[0]; q=v[j]; piv=np.array([sd*.0165,.002,.012]); F=(q-piv)@eul(0,c[k+'p'],0).T+piv+np.array([c[k+'x'],c[k+'y'],c[k+'z']])
                        if p=='foot': w[j]=F
                        else:
                            H,_=body({**c,'breath':0},q[:,0],q[:,1],np.minimum(q[:,2],.05)); a=sst((q[:,2]-.0165)/.026)[:,None]; w[j]=F*(1-a)+H*a
                elif p in('sleeve','cuff','hand'):
                    w=np.empty_like(v)
                    for sd,j,S_,a,b,Se,S0 in s.pre[n,p]:
                        P=s.arm(c,sd); tt=np.linspace(-.05,1,80); C0=bez(P,tt); d=unit(P[2]-P[1]); C0=np.concatenate([C0,P[2]+d*np.linspace(.0004,.030,40)[:,None]]); rest=np.array(ARM[sd]); d0=unit(rest[1]-rest[0]); r0=np.array([0,0,1.]); r0=unit(r0-d0*(r0@d0)); T0=unit(C0[1]-C0[0]); ref=r2r(d0,T0)@r0
                        T,N,B=frames(C0,ref); S=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C0,axis=0),axis=1))]); k=S[79]/Se
                        s1=np.where(S_<Se,S_*k,S[79]+(S_-Se)); f=lambda X:np.stack([np.interp(s1,S,X[:,m]) for m in range(3)],1); th=np.clip(k,.8,1.5)**-.4*np.where(S_<Se,1,1)[:,None] if k>1 else 1
                        w[j]=f(C0)+(f(N)*a[:,None]+f(B)*b[:,None])*th
                elif p[:4]=='tail':
                    q=int(p[4]); tt,al,a,b=s.pre[n,p]
                    if tails is None: X=(tailc(q,np.linspace(0,1,12))-np.array([0,0,NECK]))@hR.T+hp; X=ro+(X*rS)@rR.T
                    else: X=tails[q]
                    # chain nodes at t=0..1 → smooth curve
                    m=len(X); tn=np.linspace(0,1,m); td=np.linspace(-.12,1.06,120); X2=catmull(X,td*(m-1)); W0=rR@hR@np.array([.10,math.sin(.25),math.cos(.25)]); T,N,B=frames(X2,W0); tw=.55*np.sin(td*4.2+q*1.9)*td; ca,sa=np.cos(tw)[:,None],np.sin(tw)[:,None]; N,B=N*ca-B*sa,B*ca+N*sa
                    f=lambda Y:np.stack([np.interp(tt,td,Y[:,k]) for k in range(3)],1); W[i]=f(X2)+f(T)*al[:,None]*.5+f(N)*a[:,None]+f(B)*b[:,None]; continue
                W[i]=ro+(w*rS)@rR.T
            out[n]=W
        return out
    def apply(s,P,P2=None,dt=None):
        for n,o in s.ob.items():
            W=P[n]; d=o.data
            if o.type=='MESH': d.vertices.foreach_set('co',W.astype(np.float32).ravel())
            else: d.position_data.foreach_set('vector',W.astype(np.float32).ravel())
            d.attributes['velocity'].data.foreach_set('vector',((P2[n]-W)/dt if P2 else W*0).astype(np.float32).ravel())
            d.update_tag() if hasattr(d,'update_tag') else None
            if o.type=='MESH': d.update()
def catmull(X,u):
    m=len(X); Y=np.concatenate([[2*X[0]-X[1]],X,[2*X[-1]-X[-2]]]); i=np.clip(np.floor(u).astype(int),0,m-2); f=(u-i)[:,None]; a,b,c,d=Y[i],Y[i+1],Y[i+2],Y[i+3]
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def simulate(D,A,seed=1,loop=0,m=12,g=3.2,stiff=26,drag=2.6,warm=60,start=None,lim_=.052,wall=None):
    """headband tails (two chains) and belt ends for every sample. Verlet with memory of the sewn shape."""
    n=len(A); cs=lambda i:dict(zip(KEYS_,A[i])); dt=1/(30*SUB); X=[None,None];Xp=[None,None]; T=np.empty((n,2,m,3)); B=np.zeros((n,4)); rest=[tailc(q,np.linspace(0,1,m)) for q in(0,1)]; seg=[np.linalg.norm(np.diff(r,axis=0),axis=1) for r in rest]
    ph=np.random.default_rng(seed).uniform(0,6.28,8); b=np.zeros(4);bv=np.zeros(4); lastc=None;lastv=np.zeros(3)
    period=(n-1)*dt
    def step(i,tm):
        nonlocal b,bv,lastc,lastv
        c=cs(i); hp,hR=D.headM(c); ro,rR,rS=D.rootM(c); hc=ro+rR@((hp+hR@np.array([0,0,.0375]))*rS)
        w=2*math.pi/period if loop else 1.0
        for q in(0,1):
            tgt=ro+(((rest[q]-np.array([0,0,NECK]))@hR.T+hp)*rS)@rR.T
            if X[q] is None: X[q]=tgt.copy();Xp[q]=tgt.copy()
            u=np.linspace(0,1,m)[:,None]
            if loop: wi=np.array([1.0,.5,.35])*(.55*np.sin(w*loop*tm-u*3.2+ph[q])+.3*np.sin(w*(loop+1)*tm-u*5+ph[q+2]))
            else: wi=np.array([1.0,.5,.35])*(.55*np.sin(2.2*tm-u*3.2+ph[q])+.3*np.sin(3.7*tm-u*5+ph[q+2]))
            acc=np.array([0,0,-g])*(.35+u*.65)*.45+wi*u*1.15+(tgt-X[q])*stiff*(1.35-u)**1.5*3.2+np.array([c['wind'],0,abs(c['wind'])*.25])*u
            v=(X[q]-Xp[q])*(1-drag*dt); new=X[q]+v+acc*dt*dt; new[0]=tgt[0]; new[1]=tgt[1]
            for _ in range(10):
                d=np.diff(new,axis=0); L=np.linalg.norm(d,axis=1); e=((L-seg[q])/np.maximum(L,1e-9))[:,None]*d
                for k in range(1,m-1): 
                    d_=new[k+1]-new[k]; l_=np.linalg.norm(d_); e_=d_*(l_-seg[q][k])/max(l_,1e-9); wa=0 if k==1 else .5; new[k]+=e_*wa; new[k+1]-=e_*(1-wa)
                r=new[2:]-hc; q_=r@(rR@hR)/np.array([.0535,.0515,.051]); l=np.linalg.norm(q_,axis=1); ins=l<1; 
                if ins.any(): new[2:][ins]=hc+(r[ins]/l[ins,None])
                new[2:,2]=np.maximum(new[2:,2],.004)
                if wall is not None: new[1:,0]=np.minimum(new[1:,0],wall)
            dv=new-tgt; l=np.linalg.norm(dv,axis=1,keepdims=True); lim=lim_*u**.8+1e-6; new=np.where(l>lim,tgt+dv/np.maximum(l,1e-9)*(lim+(l-lim)*.93),new)
            Xp[q],X[q]=X[q],new
        cp=ro+rR@(np.array([c['hx'],c['hy'],Z0+c['hz']])*rS)
        if lastc is not None:
            v=(cp-lastc)/dt; a=rR.T@((v-lastv)/dt); lastv=v
            for q in(0,1):
                F=np.array([a[1]*.9-c['lean']*20,-a[0]*.9-c['side']*20])
                for k in(0,1): f=F[k]*2.2-b[2*q+k]*(150-30*q)-bv[2*q+k]*(9+2*q); bv[2*q+k]+=f*dt; b[2*q+k]+=bv[2*q+k]*dt
            b=np.clip(b,-1.4,1.4)
        lastc=cp
    if start is not None: 
        for q in(0,1): X[q],Xp[q]=start[0][q].copy(),start[1][q].copy()
    elif loop:
        for r in range(4):
            for i in range(n-1): step(i,i*dt)
    else:
        for i in range(warm*SUB): step(0,(i-warm*SUB)*dt)
    for i in range(n):
        step(i,i*dt); T[i]=np.stack(X); B[i]=b
    if loop:   # close the ring exactly
        k=30; e=T[-1]-T[0]; 
        for j in range(k): T[n-1-j]-=e*sst(1-j/k)
    return T,B
def at(A,T,B,i): return dict(zip(KEYS_,A[i])),T[i],B[i]
