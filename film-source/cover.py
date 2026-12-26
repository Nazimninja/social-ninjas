"""Cloth that lies over the car and is pulled away by the ninja. Real cloth simulation at 10x size, saved as points per frame."""
import sys,json; from car import *
import car as K
def run(kind,grab,path,t0,t1,yaw,center,out,fps=60):
    """path(t) -> where the held corner is (room metres). t0: grab, t1: end"""
    s=reset(); kit.C=desk.C=globals()['C']=bpy.context; S=10; k=.0785*S; s.render.fps=fps; s.gravity=(0,0,-7.5*1.0)
    n=26; xs=np.concatenate([[F_,F_+.05,F_+.16],np.linspace(F_+.35,B_-.35,26),[B_-.16,B_-.05,B_]])
    a=loft(xs,section,None,16,'h1'); ys=np.linspace(-1.0,1.95,20); b=loft(ys,lambda x:[(gw(x)[0]+.02,.6),(gw(x)[0]*.95,roof(x)[0]*.8+.15),(gw(x)[0]*.8,roof(x)[0]-.03),(gw(x)[0]*.4,roof(x)[0]+.01),(0,roof(x)[0]+.016)],None,12,'h2')
    M=Matrix.Translation((center[0]*S,center[1]*S,0))@Matrix.Rotation(yaw,4,'Z')@Matrix.Scale(k,4)
    for o in(a,b): o.matrix_world=M; o.modifiers.new('c','COLLISION'); o.collision.thickness_outer=.02; o.collision.cloth_friction=2.5
    fl=mesh('fl',[(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[(0,1,2,3)]); fl.modifiers.new('c','COLLISION'); fl.collision.thickness_outer=.02; fl.collision.cloth_friction=8
    LX,LY=5.7*k,3.95*k; nx,ny=84,48; V=[M.to_3x3().normalized()@Vector((-LX/2+LX*i/nx,-LY/2+LY*j/ny,0))+Vector((center[0]*S,center[1]*S,1.46*k)) for i in range(nx+1) for j in range(ny+1)]
    c=mesh('cl',V,[(i*(ny+1)+j,(i+1)*(ny+1)+j,(i+1)*(ny+1)+j+1,i*(ny+1)+j+1) for i in range(nx) for j in range(ny)],None,True)
    # held corner: nose side, camera side
    held=[(i,j) for i in range(0,5) for j in range(0,5) if i+j<5]; idx=[i*(ny+1)+j for i,j in held]; vg=c.vertex_groups.new(name='pin')
    warm=int(1.3*fps); F0=1+warm; F1=F0+int((t1-t0)*fps)
    return s,c,vg,idx,F0,F1,S,(nx,ny),M,k
def simcover(path,t0,t1,yaw,center,out,fps=60):
    s,c,vg,idx,F0,F1,S,(nx,ny),M,k=run(0,0,path,t0,t1,yaw,center,out,fps)
    def cloth(o):
        m=o.modifiers.new('cloth','CLOTH'); q=m.settings; q.quality=7; q.mass=.18; q.air_damping=1.4; q.tension_stiffness=22;q.compression_stiffness=18;q.shear_stiffness=8;q.bending_stiffness=.35; q.tension_damping=8;q.compression_damping=8;q.shear_damping=8; m.collision_settings.distance_min=.02; m.collision_settings.collision_quality=3; m.collision_settings.use_self_collision=False; m.point_cache.frame_start=1; m.point_cache.frame_end=600; return m
    # 1. let it settle on the car
    m=cloth(c)
    for f in range(1,F0+1): s.frame_set(f)
    dg=C_().evaluated_depsgraph_get(); e=c.evaluated_get(dg).data; P=np.empty(len(e.vertices)*3); e.vertices.foreach_get('co',P); P=P.reshape(-1,3); np.save(out+'_rest.npy',P/S)
    c.modifiers.remove(m); c.data.vertices.foreach_set('co',P.ravel()); c.data.update()
    # 2. the held corner follows his hand
    vg.add(idx,1,'REPLACE'); h0=P[idx].mean(0); em=link(bpy.data.objects.new('hand',None)); em.location=h0; C_().view_layer.update(); hk=c.modifiers.new('hook','HOOK'); hk.object=em; hk.vertex_group='pin'; hk.falloff_type='NONE'; hk.matrix_inverse=em.matrix_world.inverted()
    n=int((t1-t0)*fps)
    for i in range(n+1):
        t=t0+i/fps; p=np.array(path(t))*S; w=sst(i/fps/.18); em.location=Vector(h0*(1-w)+p*w); em.keyframe_insert('location',frame=i+1)
    m=cloth(c); m.settings.vertex_group_mass='pin'; m.settings.effector_weights.gravity=1; R=[]
    for i in range(n+1):
        s.frame_set(i+1); e=c.evaluated_get(C_().evaluated_depsgraph_get()).data; e.vertices.foreach_get('co',(q:=np.empty(len(e.vertices)*3))); R.append(q.reshape(-1,3)/S)
    np.save(out+'.npy',np.array(R,np.float32)); print('COVER',np.array(R).shape,h0/S)
