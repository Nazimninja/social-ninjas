"""Garments: each starts as a loose shell around the resting body, then real cloth simulation carries it into the pose."""
from body import *
from mathutils.bvhtree import BVHTree
def cloth(o,pin=None,grow=0,mass=.35,bend=.6,ten=30,q=8,fr=30,air=1,grav=1,selfc=False,dist=.004):
    m=o.modifiers.new('cloth','CLOTH'); c=m.settings; c.quality=q; c.mass=mass; c.air_damping=air; c.tension_stiffness=ten; c.compression_stiffness=ten; c.shear_stiffness=ten*.4; c.bending_stiffness=bend; c.tension_damping=6; c.compression_damping=6; c.shear_damping=6; c.bending_damping=.6; c.shrink_min=-grow; c.effector_weights.gravity=grav
    if pin is not None:
        g=o.vertex_groups.new(name='pin'); 
        for i in np.nonzero(pin>0)[0]: g.add([int(i)],float(pin[i]),'REPLACE')
        c.vertex_group_mass='pin'
    k=m.collision_settings; k.distance_min=dist; k.collision_quality=4; k.use_self_collision=selfc; k.self_distance_min=.004; m.point_cache.frame_start=1; m.point_cache.frame_end=400; return m
def collider(o,th=.004,fr=8):
    o.modifiers.new('col','COLLISION'); o.collision.thickness_outer=th; o.collision.thickness_inner=.02; o.collision.cloth_friction=fr
def run(n):
    s=bpy.context.scene
    for f in range(1,n+1): s.frame_set(f)
def tag(o,P):
    """remember where the cloth was cut, so the weave stays put when he moves"""
    a=o.data.attributes.new('rest','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.asarray(P,np.float32).ravel())
def bvh(o): return BVHTree.FromPolygons([tuple(v.co) for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons])
def pushout(o,trees,g=.003,it=2):
    """keep cloth outside what is under it"""
    P=co(o)
    for _ in range(it):
        for t in trees:
            for i,p in enumerate(P):
                q,n,_,d=t.find_nearest(Vector(p),.05)
                if q is not None:
                    s=(Vector(p)-q).dot(n)
                    if s<g: P[i]=np.array(q+n*g)
    setco(o,P)
class Man:
    def __init__(s,p,pose,var):
        s.p,s.var=p,var; J=s.J=rest(p); pose=s.pose=legs(J,pose,p); s.M=fk(J,pose,1); FR=s.FR=36
        s.arm=armature(J)
        for f in range(0,FR+1): u=f/FR; u=u*u*(3-2*u); key(s.arm,J,fk(J,pose,u),1+f+4)
        key(s.arm,J,fk(J,pose,0),1)
        s.body=body(p,J); s.sk=[b for b in ORD if b[:2] not in('ha','ft')]; skin(s.body,s.arm,J,s.sk); collider(s.body)
        s.jacket=s.mkjacket(); s.pants=s.mkpants(); run(FR+22)
        for o in(s.jacket,s.pants,s.body): bake(o)
        t=bvh(s.body); pushout(s.jacket,[t],.004); pushout(s.pants,[t],.003); [s.soft(o) for o in(s.jacket,s.pants)]; 
        if var['skirt']>.2: pushout(s.jacket,[bvh(s.pants)],.009,2); s.soft(s.jacket)
        s.head=headsolid(p,J,0); s.move(s.head,'hed'); s.ht=bvh(s.head)
    def soft(s,o): m=o.modifiers.new('s','SMOOTH'); m.iterations=2; m.factor=.5; bake(o)
    def move(s,o,b): R,t=s.M[b]; setco(o,co(o)@R.T+t)
    def T(s,b,P): R,t=s.M[b]; return np.asarray(P)@R.T+t
    def mkjacket(s):
        p,J,v=s.p,s.J,s.var; q=p['limb']; P=[trunk(p,J,1.10,skirt=v['skirt'])]
        for n,sg in(('l',1),('r',-1)):
            a,e=J['ua'+n]; w=v['sleeve']; P.append(ell(a+V(sg*-.004,0,-.022),(.068,.074,.072))); P.append(limb(a,e,[(-.02,.062,.068,0),(.4,.068*w,.074*w,0),(1,.062*w,.066*w,0)])); a,e=J['fa'+n]; P.append(limb(a,e,[(-.05,.062*w,.066*w,0),(v['cuff'],.056*w,.058*w,0),(v['cuff']+.1,.05*w,.05*w,0)]))
        o=fuse(P,.0105,4,'jacket'); C_=co(o); bad=(C_[:,2]<p['hip']-v['skirt']+.012)|((C_[:,2]>p['neck']+.004)&(abs(C_[:,0])<.09))
        for n in 'lr': a,e=J['fa'+n]; d=e-a; t=(C_-a)@d/(d@d); bad|=(t>v['cuff'])&(np.linalg.norm(C_-(a+t[:,None]*d),axis=1)<.13)&(abs(C_[:,0])>.24)
        # the front opens in a deep V
        cutv(o,bad); C_=co(o); tag(o,C_); skin(o,s.arm,s.J,[b for b in s.sk if b[:2] not in('sh','th')]+['thl','thr'],5)
        pin=np.zeros(len(C_)); pin[C_[:,2]>p['neck']-.02]=1; pin[(abs(C_[:,2]-p['waist']+.02)<.022)&(abs(C_[:,0])<.2)]=1
        for n in 'lr': a,e=J['fa'+n]; d=e-a; t=(C_-a)@d/(d@d); pin[(t>v['cuff']-.05)&(abs(C_[:,0])>.24)]=.9
        cloth(o,pin,v['grow'],bend=v['bend']); return o
    def mkpants(s):
        p,J,v=s.p,s.J,s.var; w=v['leg']; P=[trunk(p,J,1.05)]; end=v['shin']
        for n in 'lr': a,k=J['th'+n]; P.append(limb(a,k,[(-.05,.096,.108,0),(.4,.094*w,.104*w,0),(1,.088*w,.094*w,0)])); a,e=J['sh'+n]; P.append(limb(a,e,[(-.05,.086*w,.094*w,0),(end*.55,.086*w,.094*w,-.004),(end,.050,.054,-.012),(end+.1,.05,.054,-.01)]))
        o=fuse(P,.0115,4,'pants'); C_=co(o); bad=C_[:,2]>p['waist']-.0
        for n in 'lr': a,e=J['sh'+n]; d=e-a; t=(C_-a)@d/(d@d); bad|=(t>end+.05)&(C_[:,0]*a[0]>0)
        cutv(o,bad); C_=co(o); tag(o,C_); skin(o,s.arm,s.J,['pel','spn','thl','thr','shl','shr'],6); pin=np.zeros(len(C_)); pin[C_[:,2]>p['waist']-.05]=1
        for n in 'lr': a,e=J['sh'+n]; d=e-a; t=(C_-a)@d/(d@d); pin[(t>end-.03)&(C_[:,0]*a[0]>0)]=1
        cloth(o,pin,v['grow']*.8,bend=v['bend']); return o
