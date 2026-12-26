"""Bakes the doll into plain arrays (rest shape + which part each point belongs to) so rig.py can bend it. Run once: writes doll.blend + doll.npz"""
from doll import *
import doll, kit
FZ=float(sys.argv[1]) if len(sys.argv)>1 else 1
s=reset(); kit.C=doll.C=globals()['C']=bpy.context
cur={'p':None,'n':{}}
g0,f0,t0,l0=doll.grid,doll.fuzz,doll.stitches,doll.lathe
def grid2(*a,**k):
    n=k.get('name','sheet'); c=cur['n']; c[n]=c.get(n,0)+1; o=g0(*a,**k); cur['p']=f"{n}{c[n]-1}" if n in('tail','btail') else n; o['part']=cur['p']; return o
def st2(*a,**k):
    r=t0(*a,**k)
    for o in r: o['part']=cur['p']
    return r
def la2(*a,**k):
    o=l0(*a,**k); o['part']='hand' if 'handth' in a else 'eye'
    return o
def fuzz2(obs,n,length,m,rad=.000026,parent=None,seed=1,name='fuzz'):
    rg=np.random.default_rng(seed); dg=C.evaluated_depsgraph_get(); C.view_layer.update(); ar=[]
    for o in obs:
        e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); T=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('vertices',T); T=T.reshape(-1,3); V=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3); VN=np.empty(len(me.vertices)*3); me.vertices.foreach_get('normal',VN); VN=VN.reshape(-1,3); mw=np.array(o.matrix_world); V=V@mw[:3,:3].T+mw[:3,3]; VN=VN@mw[:3,:3].T
        ar.append((V.copy(),VN.copy(),T,np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1),o.get('part') or NAMEPART[o.name.split('.')[0]])); e.to_mesh_clear()
    tot=sum(a[3].sum() for a in ar);P=[];Nn=[];lab=[]
    for V,VN,T,A,p in ar:
        k=int(n*A.sum()/tot); i=rg.choice(len(T),k,p=A/A.sum()); r=rg.random((k,2)); r=np.where(r.sum(1,keepdims=True)>1,1-r,r); a,b=r[:,:1],r[:,1:]; w=1-a-b
        P.append(V[T[i,0]]*w+V[T[i,1]]*a+V[T[i,2]]*b); q=VN[T[i,0]]*w+VN[T[i,1]]*a+VN[T[i,2]]*b; Nn.append(q/np.maximum(1e-9,np.linalg.norm(q,axis=1,keepdims=True))); lab+=[p]*k
    P=np.concatenate(P);Nn=np.concatenate(Nn);k=len(P); d=Nn+rg.normal(0,.75,(k,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); d=np.where((d*Nn).sum(1,keepdims=True)<.1,d+Nn*.5,d); L_=length*rg.gamma(2.2,.45,(k,1)); c=rg.normal(0,.55,(k,3))
    pts=np.stack([P-Nn*.0002,P+d*L_*.35+c*L_*.06,P+d*L_*.7+c*L_*.28,P+d*L_+c*L_*.62-np.array([0,0,1])*L_*.12],1).reshape(-1,3)
    hc=bpy.data.hair_curves.new(name); hc.add_curves([4]*k); hc.position_data.foreach_set('vector',pts.astype(np.float32).ravel()); a=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); a.data.foreach_set('value',np.tile(np.array([1,.9,.7,.3],np.float32)*rad,k)); hc.materials.append(m); o=link(bpy.data.objects.new(name,hc)); FU.append((o,pts,np.repeat(np.array(lab),4))); return o
FU=[]; NAMEPART={'rim':'hood','brow':'brow','handth':'hand'}
doll.grid,doll.fuzz,doll.stitches,doll.lathe=grid2,fuzz2,st2,la2
obs=doll.ninja(fz=FZ)
C.view_layer.update(); dg=C.evaluated_depsgraph_get()

groups={}
for o in obs:
    if any(o is f[0] for f in FU): continue
    p=o.get('part')
    if p in(None,'x'): p=NAMEPART.get(o.name.split('.')[0],p)
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); n=len(me.vertices)
    V=np.empty(n*3);me.vertices.foreach_get('co',V);V=V.reshape(-1,3); mw=np.array(o.matrix_world); V=V@mw[:3,:3].T+mw[:3,3]
    nl=len(me.loops); LV=np.empty(nl,int); me.loops.foreach_get('vertex_index',LV); PS=np.empty(len(me.polygons),int); me.polygons.foreach_get('loop_total',PS)
    uv=np.zeros(nl*2)
    if me.uv_layers: me.uv_layers[0].data.foreach_get('uv',uv)
    m=o.material_slots[0].material if o.material_slots else o.data.materials[0]
    groups.setdefault(m.name,[]).append((V,LV,PS,uv.reshape(-1,2),p)); assert p,o.name
arr={}; keep=[]
for mn,G in groups.items():
    off=0;Vs=[];Ls=[];Ps=[];Us=[];La=[]
    for V,LV,PS,uv,p in G: Vs.append(V);Ls.append(LV+off);Ps.append(PS);Us.append(uv);La+=[p]*len(V);off+=len(V)
    V=np.concatenate(Vs);LV=np.concatenate(Ls);PS=np.concatenate(Ps);U=np.concatenate(Us)
    me=bpy.data.meshes.new('N_'+mn); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(len(LV)); me.loops.foreach_set('vertex_index',LV); me.polygons.add(len(PS)); me.polygons.foreach_set('loop_start',np.concatenate([[0],np.cumsum(PS)[:-1]])); me.polygons.foreach_set('loop_total',PS); me.update(calc_edges=True); me.validate(); l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',U.ravel())
    a=me.attributes.new('rest','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',V.astype(np.float32).ravel()); me.attributes.new('velocity','FLOAT_VECTOR','POINT'); me.shade_smooth()
    m=bpy.data.materials[mn]; me.materials.append(m); keep.append(link(bpy.data.objects.new('N_'+mn,me))); arr['V_'+mn]=V; arr['L_'+mn]=np.array(La)
    # materials must stick to the cloth when it bends
    nt=m.node_tree
    for n in[n for n in nt.nodes if n.type=='TEX_COORD']:
        at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='rest'
        for lk in list(nt.links):
            if lk.from_node==n: nt.links.new(at.outputs['Vector'],lk.to_socket)
    print(mn,len(V),sorted(set(La)))
for i,(o,p,l) in enumerate(FU):
    o.name=f'N_fz{i}'; o.data.attributes.new('velocity','FLOAT_VECTOR','POINT'); keep.append(o); arr[f'V_fz{i}']=p; arr[f'L_fz{i}']=l; print('fz',i,len(p),sorted(set(l)))
for o in obs:
    if o not in keep and o.name in bpy.data.objects: bpy.data.objects.remove(o)
np.savez('doll.npz',**arr)
bpy.data.libraries.write('doll.blend',set(keep)); print('ok',len(keep))
