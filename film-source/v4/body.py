"""A grown man, built from cross-sections in metres. Faces -y, his left is +x. Rest pose: arms out and down.
FK gives one matrix per bone, bones() makes a real armature so cloth can be simulated on him while he moves."""
from kit import *
import kit
def V(*a): return np.array(a,float)
def un(v): return v/np.linalg.norm(v)
A=dict(H=1.80,head=1.0,ank=.085,knee=.50,hip=.945,hx=.092,waist=1.09,chest=1.32,shz=1.475,shx=.176,neck=1.515,hc=1.672,ua=.285,fa=.255,limb=1.0,tor=1.0,hand=1.0,foot=1.0)
B=dict(H=1.80,head=1.33,ank=.10,knee=.475,hip=.885,hx=.088,waist=1.00,chest=1.21,shz=1.365,shx=.172,neck=1.40,hc=1.588,ua=.265,fa=.245,limb=.96,tor=1.0,hand=1.18,foot=1.22)
def rest(p):
    d=un(V(math.sin(math.radians(48)),0,-math.cos(math.radians(48)))); J={}
    J['pel']=(V(0,.005,p['hip']),V(0,.0,p['waist'])); J['spn']=(V(0,0,p['waist']),V(0,.01,p['chest'])); J['chs']=(V(0,.01,p['chest']),V(0,.02,p['neck'])); J['nck']=(V(0,.02,p['neck']),V(0,.005,p['neck']+.075)); J['hed']=(V(0,.005,p['neck']+.075),V(0,.0,p['H']))
    for s,n in((1,'l'),(-1,'r')):
        m=V(s,1,1); a=V(p['shx'],.02,p['shz']); e=a+d*p['ua']; w=e+un(d+V(.0,-.10,0))*p['fa']; h=w+un(d+V(0,-.10,0))*.10*p['hand']
        J['ua'+n]=(a*m,e*m); J['fa'+n]=(e*m,w*m); J['ha'+n]=(w*m,h*m)
        q=V(p['hx'],.005,p['hip']); k=V(p['hx']+.062,-.012,p['knee']+.004); an=V(p['hx']+.118,.018,p['ank']+.008); J['th'+n]=(q*m,k*m); J['sh'+n]=(k*m,an*m); J['ft'+n]=(an*m,an*m+V(s*.03,-.15,-.05))
    return J
PAR=dict(spn='pel',chs='spn',nck='chs',hed='nck'); 
for n in 'lr': PAR.update({'ua'+n:'chs','fa'+n:'ua'+n,'ha'+n:'fa'+n,'th'+n:'pel','sh'+n:'th'+n,'ft'+n:'sh'+n})
ORD=['pel','spn','chs','nck','hed']+[a+n for n in 'lr' for a in('ua','fa','ha','th','sh','ft')]
def rx(a): c,s=math.cos(a),math.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a): c,s=math.cos(a),math.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a): c,s=math.cos(a),math.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def r2(a,b):
    """shortest turn from direction a to b"""
    a,b=un(a),un(b); v=np.cross(a,b); c=a@b; 
    if c<-.9999: return rx(math.pi)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def slerp(R,u): q=Matrix(R.tolist()).to_quaternion(); return np.array(Quaternion_i(q,u).to_matrix())
def Quaternion_i(q,u): from mathutils import Quaternion; return Quaternion((1,0,0,0)).slerp(q,u)
def fk(J,P,u=1):
    """P: root=(x,y,z), bone:(rx,ry,rz) degrees for the trunk, bone:direction (world) for limbs, optional (direction,roll)"""
    M={}
    for b in ORD:
        p0,p1=J[b]; pr=PAR.get(b)
        if pr: Rp,tp=M[pr]; o=Rp@p0+tp
        else: Rp=np.eye(3); o=p0+np.array(P.get('root',(0,0,0)))*u
        g=P.get(b)
        if g is None: R=Rp
        elif b in('pel','spn','chs','nck','hed'): e=[math.radians(x) for x in g]; R=Rp@slerp(rz(e[2])@rx(e[0])@ry(e[1]),u)
        else:
            d,roll=(g if len(g)==2 else (g,0)); cur=Rp@(p1-p0); T=r2(cur,np.array(d,float)); ax=un(cur); K=Matrix.Rotation(math.radians(roll),3,Vector(ax)); R=slerp(T@np.array(K),u)@Rp
        M[b]=(R,o-R@p0)
    return M
def legs(J,P,p):
    """feet stand where P['ftl'], P['ftr']=(x,y,yaw) say; knees bend forward"""
    P=dict(P); M=fk(J,P)
    for n in 'lr':
        x,y,yaw=P['ft'+n][:3]; h=M['th'+n][0]@J['th'+n][0]+M['th'+n][1]; a=V(x,y,p['ank']); d=a-h; L=np.linalg.norm(d); a1=np.linalg.norm(J['th'+n][1]-J['th'+n][0]); a2=np.linalg.norm(J['sh'+n][1]-J['sh'+n][0]); L=min(L,a1+a2-.001); u=un(d); c=(a1*a1+L*L-a2*a2)/(2*a1*L); f=V(math.sin(yaw),-math.cos(yaw),0); f=un(f-u*(u@f)); k=h+u*a1*c+f*a1*math.sqrt(max(0,1-c*c)); P['th'+n]=(k-h,0); P['sh'+n]=(h+u*L-k,0); P['yaw'+n]=yaw; P['ank'+n]=h+u*L
        del P['ft'+n]
    return P
def weights(J,P,bones,sharp=7):
    D=[]
    for b in bones:
        a,c=J[b]; d=c-a; t=np.clip((P-a)@d/(d@d),0,1); D.append(np.linalg.norm(P-(a+t[:,None]*d),axis=1)+.004)
    D=np.array(D).T; w=(D.min(1,keepdims=True)/D)**sharp; w[w<.02]=0; return w/w.sum(1,keepdims=True)
def lbs(J,P,w,bones,M):
    Q=np.zeros_like(P)
    for i,b in enumerate(bones): R,t=M[b]; Q+=w[:,i:i+1]*(P@R.T+t)
    return Q
def armature(J):
    a=bpy.data.armatures.new('arm'); o=link(bpy.data.objects.new('arm',a)); kit.C.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    for b in ORD: e=a.edit_bones.new(b); e.head=J[b][0]; e.tail=J[b][1]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def key(o,J,M,f):
    for b in ORD:
        pb=o.pose.bones[b]; pb.rotation_mode='QUATERNION'; R,t=M[b]; X=Matrix(np.vstack([np.hstack([R,t[:,None]]),[0,0,0,1]]).tolist()); L=o.data.bones[b].matrix_local; B_=L.inverted()@X@L; pb.location,pb.rotation_quaternion,_=B_.decompose(); pb.keyframe_insert('location',frame=f); pb.keyframe_insert('rotation_quaternion',frame=f)
def skin(o,arm,J,bones,sharp=7):
    P=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',P); w=weights(J,P.reshape(-1,3),bones,sharp)
    for i,b in enumerate(bones):
        g=o.vertex_groups.new(name=b)
        for k in np.nonzero(w[:,i]>0)[0]: g.add([int(k)],float(w[k,i]),'REPLACE')
    m=o.modifiers.new('arm','ARMATURE'); m.object=arm; return m
# ---- shapes
def loftm(rings,n=32):
    """closed solid from rings (centre, axis u, axis v, a, b[,sq])"""
    VV=[];F=[]
    for r in rings:
        c,u,v,a,b=r[:5]; q=r[5] if len(r)>5 else 2
        for i in range(n): t=2*math.pi*i/n; x,y=math.cos(t),math.sin(t); k=(abs(x)**q+abs(y)**q)**(-1/q); VV.append(c+u*x*k*a+v*y*k*b)
    m=len(rings)
    for j in range(m-1):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    F.append(tuple(range(n))[::-1]); F.append(tuple((m-1)*n+i for i in range(n))); return VV,F
def limb(p0,p1,prof,front=V(0,-1,0),n=32):
    """prof: (t,a,b,shift front) along the limb; rounded ends"""
    d=un(p1-p0); L=np.linalg.norm(p1-p0); v=un(front-d*(front@d)); u=np.cross(d,v); t=[x[0] for x in prof]; R=[]
    def at(x): return [np.interp(x,t,[q[i] for q in prof]) for i in(1,2,3)]
    a0,b0,_=at(t[0]); a1,b1,_=at(t[-1])
    for q in(80,55,30): c=math.cos(math.radians(q)); R.append((p0+d*(t[0]*L-math.sin(math.radians(q))*(a0+b0)/2)+v*prof[0][3],u,v,a0*c,b0*c))
    for x in np.linspace(t[0],t[-1],18): a,b,s=at(x); R.append((p0+d*L*x+v*s,u,v,a,b))
    for q in(30,55,80): c=math.cos(math.radians(q)); R.append((p0+d*(t[-1]*L+math.sin(math.radians(q))*(a1+b1)/2)+v*prof[-1][3],u,v,a1*c,b1*c))
    return loftm(R,n)
def ell(c,r,R=np.eye(3),n=24):
    P=[];F=[]
    for i in range(n+1):
        for j in range(2*n): a=math.pi*i/n; b=math.pi*j/n; P.append(V(*c)+R@(V(math.sin(a)*math.cos(b),math.sin(a)*math.sin(b),math.cos(a))*V(*r)))
    for i in range(n):
        for j in range(2*n): F.append((i*2*n+j,(i+1)*2*n+j,(i+1)*2*n+(j+1)%(2*n),i*2*n+(j+1)%(2*n)))
    return P,F
def fuse(parts,vox,smooth=6,name='solid',m=None):
    P=[];F=[]
    for v,f in parts: b=len(P); P+=list(v); F+=[tuple(b+i for i in q) for q in f]
    o=mesh(name,P,F,m,True); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; s=o.modifiers.new('s','SMOOTH'); s.iterations=smooth; s.factor=.5; return bake(o)
def bake(o):
    dg=bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); old=o.data; ms=[m for m in old.materials]; o.modifiers.clear(); o.data=me; me.materials.clear(); [me.materials.append(m) for m in ms]; me.shade_smooth(); return o
def co(o): P=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',P); return P.reshape(-1,3)
def setco(o,P): o.data.vertices.foreach_set('co',np.asarray(P,np.float32).ravel()); o.data.update()
def cutv(o,bad):
    bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.verts[int(i)] for i in np.nonzero(bad)[0]],context='VERTS'); bm.to_mesh(o.data)
    bm.edges.ensure_lookup_table(); E=np.array([[e.verts[0].index,e.verts[1].index] for e in bm.edges if e.is_boundary]); bm.free(); o.data.update()
    if len(E):
        P=co(o); n=len(P); c=np.bincount(E.ravel(),minlength=n); i=c>=2
        for _ in range(14):
            S=np.zeros_like(P); np.add.at(S,E[:,0],P[E[:,1]]); np.add.at(S,E[:,1],P[E[:,0]]); P[i]=.4*P[i]+.6*S[i]/c[i][:,None]
        setco(o,P)
    return o
def trunk(p,J,g=1.0,lo=None,skirt=0):
    """hips to neck. g: how much bigger than the body"""
    h,w,c,s,k=p['hip'],p['waist'],p['chest'],p['shz'],p['tor']; Z=[(h-.075,.120,.095,.0),(h-.02,.163,.112,.004),(h+.045,.163,.108,.004),(w-.02,.134,.090,.0),(w+.05,.136,.090,-.002),(c-.06,.162,.108,.0),(c+.03,.181,.119,.002),(c+.10,.177,.110,.012),(s-.035,.166,.092,.016),(s-.005,.138,.076,.022),(s+.022,.096,.066,.024),(p['neck']+.03,.062,.060,.02)]
    if skirt: Z=[(h-skirt,.212+.22*max(0,skirt-.12),.172+.26*max(0,skirt-.12),0),(h-.06,.200,.155,.0),(h+.03,.180,.130,.003)]+Z[3:]
    return loftm([(V(0,y,z),V(1,0,0),V(0,1,0),a*k*g,b*k*g,2.35) for z,a,b,y in Z],48)
def body(p,J,vox=.010):
    q=p['limb']; P=[trunk(p,J)]; 
    for n,s in(('l',1),('r',-1)):
        a,e=J['ua'+n]; P.append(limb(a,e,[(-.02,.060*q,.062*q,0),(.18,.060*q,.062*q,.0),(.5,.048*q,.054*q,.002),(1,.038*q,.040*q,0)])); P.append(limb(*J['fa'+n],[(0,.039*q,.040*q,0),(.25,.043*q,.044*q,0),(.7,.033*q,.032*q,0),(1.0,.029*q,.024*q,0)]))
        a,k=J['th'+n]; P.append(limb(a+V(0,0,.0),k,[(-.02,.082*q,.095*q,0),(.25,.082*q,.092*q,.004),(.65,.064*q,.070*q,.004),(1,.054*q,.056*q,.0)])); P.append(limb(*J['sh'+n],[(0,.053*q,.055*q,.003),(.28,.054*q,.058*q,-.014),(.7,.040*q,.042*q,-.006),(1.0,.034*q,.040*q,0)]))
        P.append(ell(J['ua'+n][0]+V(s*-.004,0,-.022),(.058*q,.062*q,.060*q)))
    a,b=J['nck']; P.append(limb(a-V(0,0,.03),b+V(0,0,.05),[(0,.062,.062,0),(1,.056,.058,0)])); return fuse(P,vox,5,'body')
def headc(p,J): return V(0,-.004,p['hc'])
def headsolid(p,J,g=0,nose=True,vox=.006,name='head',brim=0):
    """head as the cloth sees it. g: grow in metres"""
    k=p['head']; c=headc(p,J); E=lambda q,r: ell(c+V(*q)*k,[x*k+g for x in r]); P=[E((0,.012,.030),(.077,.098,.094)),E((0,-.028,-.045),(.056,.062,.068)),E((0,-.050,-.088),(.030,.036,.026)),E((0,-.012,-.01),(.069,.080,.080))]
    if nose: P.append(limb(c+V(0,-.088,.012)*k,c+V(0,-.112,-.030)*k,[(0,.009*k+g*.7,.010*k+g*.7,0),(1,.015*k+g*.7,.013*k+g*.7,0)])); P.append(E((0,-.082,-.055),(.026,.024,.020)))
    return fuse(P,vox,5,name)
