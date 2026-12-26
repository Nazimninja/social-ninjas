import bpy, bmesh, math, random, sys, os
import numpy as np
from mathutils import Vector, Matrix, Euler, noise as mnoise
C=bpy.context
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global C; C=bpy.context
    s=C.scene; s.render.engine='CYCLES'
    p=C.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=(d.type=='METAL')
    s.cycles.device='GPU'; c=s.cycles
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.diffuse_bounces=3; c.denoising_use_gpu=True; c.glossy_bounces=4; c.transmission_bounces=8; c.transparent_max_bounces=16
    c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=False
    s.view_settings.view_transform='AgX'
    s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    return s
def link(o): C.scene.collection.objects.link(o); return o
def mat(name,col,rough=.8,kind=None,scale=1,bump=.2,col2=None,sheen=0,metal=0,trans=0,emit=None,spec=.35,objrand=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Specular IOR Level'].default_value=spec
    if sheen: b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.5
    if emit: b.inputs['Emission Color'].default_value=(*emit[0],1); b.inputs['Emission Strength'].default_value=emit[1]
    c=(*col,1); c2=(*(col2 or [x*.86 for x in col]),1)
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'],mp.inputs[0])
    def nz(sc,det=6,r=.6,src=None,dist=0):
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=r; n.inputs['Distortion'].default_value=dist
        L.new((src or mp).outputs[0],n.inputs['Vector']); return n
    def ramp(src,a,b_,ca,cb):
        r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=a; r.color_ramp.elements[1].position=b_; r.color_ramp.elements[0].color=ca; r.color_ramp.elements[1].color=cb; L.new(src,r.inputs[0]); return r
    out=None; h=None
    if kind=='plaster':
        n=nz(1.3*scale,9,.62,dist=.6); out=ramp(n.outputs[0],.3,.72,c2,c).outputs[0]
        h=nz(7*scale,10,.62,dist=1.2).outputs[0]
    elif kind=='wood':
        mp.inputs['Scale'].default_value=(1.0,14,14) if scale>0 else (14,14,1.0)
        n=nz(2.2*abs(scale),8,.62,dist=.9); out=ramp(n.outputs[0],.32,.7,c2,c).outputs[0]; h=n.outputs[0]
    elif kind=='stone':
        mp.inputs['Scale'].default_value=(1,1,5); n=nz(2.4*scale,12,.7,dist=1.4); out=ramp(n.outputs[0],.33,.68,c2,c).outputs[0]
        h=ramp(nz(16*scale,5,.7).outputs[0],.36,.42,(0,0,0,1),(1,1,1,1)).outputs[0]
    elif kind=='fabric':
        n=nz(160*scale,3,.7); n2=nz(3,3); out=ramp(n2.outputs[0],.3,.7,c2,c).outputs[0]; h=n.outputs[0]
    elif kind=='boucle':
        v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=70*scale; L.new(mp.outputs[0],v.inputs['Vector']); out=ramp(v.outputs[0],0,.8,c,c2).outputs[0]; h=v.outputs[0]
    elif kind=='marble':
        n=nz(1.1*scale,14,.62,dist=2.2); r=ramp(n.outputs[0],.47,.53,c,c); e=r.color_ramp.elements.new(.5); e.color=c2; out=r.outputs[0]
    if objrand and out:
        oi=N.new('ShaderNodeObjectInfo'); hs=N.new('ShaderNodeHueSaturation'); ma=N.new('ShaderNodeMapRange'); ma.inputs[3].default_value=1-objrand; ma.inputs[4].default_value=1+objrand
        L.new(oi.outputs['Random'],ma.inputs[0]); L.new(ma.outputs[0],hs.inputs['Value']); L.new(out,hs.inputs['Color']); out=hs.outputs[0]
        L.new(tc.outputs['Object'],mp.inputs[0])
        cb=N.new('ShaderNodeCombineXYZ'); mm=N.new('ShaderNodeMath'); mm.operation='MULTIPLY'; mm.inputs[1].default_value=57; L.new(oi.outputs['Random'],mm.inputs[0]); L.new(mm.outputs[0],cb.inputs[0]); L.new(mm.outputs[0],cb.inputs[1]); L.new(cb.outputs[0],mp.inputs['Location'])
    if out: L.new(out,b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=c
    if h:
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value={'plaster':.012,'wood':.003,'stone':.004,'fabric':.004,'boucle':.012}.get(kind,.003); L.new(h,bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    if trans:
        o=N['Material Output']; t=N.new('ShaderNodeBsdfTranslucent'); mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=trans; t.inputs[0].default_value=c
        L.new(b.outputs[0],mx.inputs[1]); L.new(t.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0])
    return m
def mesh(name,v,f,m=None,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v],[],f); me.update(); o=link(bpy.data.objects.new(name,me))
    if m: me.materials.append(m)
    if smooth: me.shade_smooth()
    return o
def bev(o,w=.01,seg=3):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; o.data.shade_smooth()
    n=o.modifiers.new('n','WEIGHTED_NORMAL'); return o
def box(a,b,m,w=.006,rot=0,seg=3,name='box'):
    cx=[(a[i]+b[i])/2 for i in range(3)]; h=[abs(b[i]-a[i])/2 for i in range(3)]
    v=[(x*h[0],y*h[1],z*h[2]) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    o=mesh(name,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m); o.location=cx; o.rotation_euler=(0,0,rot)
    return bev(o,w,seg) if w else o
def wall(axis,at,thick,outer,holes,m,name='wall'):
    """2D outline (u,z) extruded. axis 'x': plane at x=at spanning y; axis 'y': plane at y=at spanning x."""
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=thick/2
    for pts in [outer]+holes:
        s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
        for i,p in enumerate(pts): s.points[i].co=(p[0],p[1],0,1)
    o=link(bpy.data.objects.new(name,cu))
    o.matrix_world=Matrix.Translation((at,0,0))@Matrix(((0,0,1,0),(1,0,0,0),(0,1,0,0),(0,0,0,1))) if axis=='x' else Matrix.Translation((0,at,0))@Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
    dg=C.evaluated_depsgraph_get(); C.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); mw=o.matrix_world.copy(); bpy.data.objects.remove(o); me.transform(mw); me.materials.clear(); me.materials.append(m)
    o=link(bpy.data.objects.new(name,me)); return o
def rect(a,b,z0,z1): return [(a,z0),(b,z0),(b,z1),(a,z1)]
def arch(a,b,z0,z1,n=28):
    r=(b-a)/2; cx=(a+b)/2; return [(a,z0),(b,z0)]+[(cx+r*math.cos(t),z1-r+r*math.sin(t)) for t in [math.pi*i/n for i in range(n+1)]]
def lathe(prof,m,loc=(0,0,0),n=72,name='lathe',wob=0):
    v=[];f=[]; k=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof:
            rr=r*(1+wob*mnoise.noise((math.cos(a)*1.3,math.sin(a)*1.3,z*3))); v.append((rr*math.cos(a),rr*math.sin(a),z))
    for i in range(n):
        for j in range(k-1):
            a=i*k+j; b=((i+1)%n)*k+j; f.append((a,b,b+1,a+1))
    o=mesh(name,v,f,m,True); o.location=loc; return o
def pillow(w,d,t,m,loc,rot=(0,0,0),seed=0,n=36,name='pillow',p=4):
    v=[];f=[]
    for s in(1,-1):
        for i in range(n+1):
            for j in range(n+1):
                x=-1+2*i/n;y=-1+2*j/n; e=max(0,(1-abs(x)**p)*(1-abs(y)**p))**.5
                pull=1-.05*(abs(x*y)**2)*-1
                wr=.06*mnoise.noise((x*2.2+seed,y*2.2,seed*3.1))+.03*mnoise.noise((x*6+seed,y*6,1))
                v.append((x*w/2*(1-.05*(1-abs(y))**2*(abs(x)**6)),y*d/2*(1-.05*(1-abs(x))**2*(abs(y)**6)),s*t/2*e*(1+wr*2.2)))
    N=(n+1)**2
    for s in(0,1):
        for i in range(n):
            for j in range(n):
                a=s*N+i*(n+1)+j; q=(a,a+n+1,a+n+2,a+1); f.append(q if s==0 else q[::-1])
    o=mesh(name,v,f,m,True); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth(); o.location=loc; o.rotation_euler=rot; return o
def tube(pts,rad,m,name='tube',res=6):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=res; s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=rad[i] if hasattr(rad,'__len__') else rad
    cu.materials.append(m); s.use_smooth=True; return link(bpy.data.objects.new(name,cu))
def curtain(p0,p1,z0,z1,m,folds=9,amp=.05,seed=0,name='curtain'):
    p0=Vector(p0);p1=Vector(p1); d=(p1-p0); L=d.length; nrm=Vector((-d.y,d.x)).normalized(); n=folds*14; k=24; v=[];f=[]
    for i in range(n+1):
        for j in range(k+1):
            t=i/n; h=j/k; a=amp*(.75+.45*mnoise.noise((t*4+seed,h*1.2,2)))*(1.15-.3*h); ph=t*folds*2*math.pi+.8*mnoise.noise((t*3+seed,h*.7,5))
            q=p0+d*t+nrm*(math.sin(ph)*a); v.append((q.x,q.y,z0+(z1-z0)*h))
    for i in range(n):
        for j in range(k): a=i*(k+1)+j; f.append((a,a+k+1,a+k+2,a+1))
    return mesh(name,v,f,m,True)
def tree(base,h,bark,leaf,seed=1,leaves=900,spread=.55,lsize=.05,trunk=.05,depth=4,name='tree'):
    R=random.Random(seed); tips=[]
    def grow(p,d,l,r,k):
        pts=[p];n=5
        for i in range(n):
            d=(d+Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-.4,.7)))*.16).normalized(); p=p+d*l/n; pts.append(p)
            if k>=2: tips.append((p,d))
        tube(pts,[r*(1-.45*i/n) for i in range(n+1)],bark,name+'br',2)
        if k<depth:
            for _ in range(R.choice([2,3,3]) ):
                nd=(d+Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-.25,.8)))*spread*1.5).normalized(); grow(p,nd,l*R.uniform(.6,.85),r*.55,k+1)
    grow(Vector(base),Vector((.05,0,1)),h*.36,trunk,0)
    v=[];f=[]
    for _ in range(leaves):
        p,d=R.choice(tips); p=p+Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1)))*lsize*1.3
        q=Euler((R.uniform(0,6.3),R.uniform(-1,1),R.uniform(0,6.3))).to_matrix(); s=lsize*R.uniform(.7,1.3); b=len(v)
        for x,y,z in[(0,0,0),(.45,.17,.05),(1,.2,.1),(1.7,0,.02),(1,-.2,.1),(.45,-.17,.05),(1,0,.02)]: v.append(p+q@Vector((x*s,y*s,z*s)))
        f+= [(b,b+1,b+6),(b+1,b+2,b+6),(b+2,b+3,b+6),(b+3,b+4,b+6),(b+4,b+5,b+6),(b+5,b,b+6)]
    return mesh(name+'lv',v,f,leaf,True)
def cam(loc,to,lens=35,shift=(0,0),dof=None):
    cd=bpy.data.cameras.new('c'); cd.lens=lens; cd.shift_x,cd.shift_y=shift; cd.clip_start=.05; o=link(bpy.data.objects.new('cam',cd)); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); C.scene.camera=o
    if dof: cd.dof.use_dof=True; cd.dof.focus_distance=dof[0]; cd.dof.aperture_fstop=dof[1]
    return o
def area(loc,to,size,energy,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=energy; l.color=col; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=link(bpy.data.objects.new('area',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def pt(loc,energy,col=(1,.72,.45),r=.05):
    l=bpy.data.lights.new('p','POINT'); l.energy=energy; l.color=col; l.shadow_soft_size=r; o=link(bpy.data.objects.new('pt',l)); o.location=loc; return o
def sun(): 
    l=bpy.data.lights.new('sun','SUN'); l.angle=math.radians(.9); return link(bpy.data.objects.new('sun',l))
def aim_sun(o,az,el,e,col):
    """az: direction light travels, degrees from +x toward +y"""
    a=math.radians(az);b=math.radians(el); d=Vector((math.cos(a)*math.cos(b),math.sin(a)*math.cos(b),-math.sin(b))); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); o.data.energy=e; o.data.color=col
def world(col,s): n=C.scene.world.node_tree.nodes['Background']; n.inputs[0].default_value=(*col,1); n.inputs[1].default_value=s
def shoot(path,w,h,spp,q=92):
    s=C.scene; s.render.resolution_x=w; s.render.resolution_y=h; s.cycles.samples=spp; s.render.image_settings.file_format='PNG'; s.render.filepath=path; bpy.ops.render.render(write_still=True)
