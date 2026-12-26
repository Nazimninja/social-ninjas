"""Puts A, B or the old doll into the room. python scene.py <now|A|B> <shot> <out.png> <w> <h> <spp>"""
import sys,time,faulthandler; faulthandler.dump_traceback_later(25,repeat=True,file=open("trace.txt","w")); from acts import *; import acts,car as K
who,shot,out,W,H,spp=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6])
bright=shot in('car','cardark'); port=shot in('phone',); st=Stage(port,480,cycles=True,fz=who=='now',paper=True); s=st.sc; D=st.D; f0=39
A=opening().solve() if hasattr(opening(),'solve') else None; T,B=simulate(D,A); openframe(st,A,T,B,f0)
st.pu.hide_render=st.pl_.hide_render=bright; man=who!='now'; SC=.0945 if not bright else .0785*1.12
if man:
    for o in list(bpy.data.objects):
        if o.name[:2]=='N_' or o is st.star: o.hide_render=True
    for o in D.objs if hasattr(D,'objs') else []: o.hide_render=True
    old={o.name for o in bpy.data.objects}
    with bpy.data.libraries.load(os.path.abspath(f'{who}.blend')) as (a,b): b.objects=[n for n in a.objects]
    E=link(bpy.data.objects.new('man',None))
    for o in b.objects:
        if o is None or o.type in('ARMATURE','CAMERA','LIGHT'): continue
        link(o)
        if not o.parent: o.parent=E
    E.scale=(SC,)*3; E['man']=1
    for m in bpy.data.materials:
        if m.name in('navy','deep','blue','blue2','light','ray','cord','skin','steel','dsteel','lac') or m.name.split('.')[0] in('steel','lac','dsteel'):
            for n in m.node_tree.nodes:
                if n.type=='BUMP': n.inputs['Distance'].default_value*=SC
                if n.type=='BSDF_PRINCIPLED': n.inputs['Subsurface Scale'].default_value*=SC
L=st.L
def off(): [setattr(o.data,'energy',0) for o in L.values()]
def cam_(x,z,w,d=.70,fstop=5.6,px=0,pz=None,sx=0,fo=0,foy=0):
    """w: width of the picture at the ninja. px,pz: where the camera stands. sx: slides the picture sideways"""
    c=st.cam; c.data.sensor_fit='HORIZONTAL'; c.data.lens=36*d/w; pz=z if pz is None else pz; c.location=(px,-d,pz); c.rotation_euler=(math.pi/2,0,0); c.data.shift_x=(x-px)/w; c.data.shift_y=(z-pz)/w; c.data.dof.use_dof=True; c.data.dof.aperture_fstop=fstop; c.data.dof.focus_distance=d+foy; c.data.clip_start=.005
def tint(m,c):
    if not m: return
    nt=m.node_tree; p=nt.nodes['Principled BSDF']; s_=p.inputs['Base Color']; x=nt.nodes.new('ShaderNodeVectorMath'); x.operation='MULTIPLY'; x.inputs[1].default_value=c
    if s_.is_linked: nt.links.new(s_.links[0].from_socket,x.inputs[0])
    else: x.inputs[0].default_value=s_.default_value[:3]
    nt.links.new(x.outputs[0],s_); p.inputs['Roughness'].default_value=.42; print('TINT',m.name)
def dark(q=1):
    """one hard warm-white lamp high on the left, a cold edge from behind, almost nothing else"""
    off(); L['sun'].data.energy=.10; world((.45,.65,1.0),.008); s.view_settings.exposure=.80; hz=(1.68 if who=='A' else 1.60)*SC if man else .125
    for n in bpy.data.materials['paper'].node_tree.nodes:
        if n.type=='VALTORGB' and max(n.color_ramp.elements[1].color[:3])<.5:
            for e in n.color_ramp.elements: e.color=(e.color[0]*.42,e.color[1]*.46,e.color[2]*.50,1)
    for m in bpy.data.materials:
        if m.name.startswith('fw'): tint(m,(.13,.165,.225))
    if man: E.location.z=-.0009
    for p,t,sz,e,c,sp in(((-.46,-.20,.40),(0,0,.120),.045,.085,(1,.955,.90),40),((.30,.13,.30),(0,0,.125),.09,.34,(.62,.80,1),70),((-.24,.15,.30),(0,0,.125),.05,.16,(.62,.80,1),70),((.34,-.42,.14),(0,0,.10),.30,.004,(.50,.70,1),180),((-.03,-.05,.62),(.02,.205,.15),.05,.050,(.55,.76,1),34),((-.05,-.55,hz-.03),(0,-.01,hz),.035,.0036*(1 if man else .0),(.85,.93,1),9)): area(p,t,sz,e,c).data.spread=math.radians(sp)
def day():
    off(); L['sun'].data.energy=8.5; L['sun'].data.color=(1,.88,.74); L['back'].data.energy=1.6; L['key'].data.energy=3.2; L['fill'].data.energy=.8; L['fill'].data.color=(.6,.78,1); world((.62,.78,1.0),.16); s.view_settings.exposure=.05
    area((.62,.55,.42),(0,0,.10),.30,1.6,(.75,.88,1)); area((-.5,-.35,.5),(0,0,.12),.12,1.2,(1,.93,.84))
    m=bpy.data.materials['pl'].node_tree.nodes; 
    for n in m:
        if n.type=='VALTORGB' : 
            for e in n.color_ramp.elements:
                if max(e.color[:3])<.95 and min(e.color[:3])>.3: e.color=(e.color[0]*.60,e.color[1]*.63,e.color[2]*.68,1)
hd=(1.665 if who=='A' else 1.60)*SC
if shot=='full': dark(); cam_(.008,.088,.142,fstop=40)
elif shot=='hero': dark(); cam_(-.052,.1165,.228,.72,26)
elif shot=='phone': dark(); cam_(.004,.166,.128,.72,30)
elif shot=='head': dark(); cam_(.006,(1.585 if who=='A' else 1.50)*SC,.070,.60,64,pz=1.62*SC,foy=-.008)
elif shot=='car': day(); K.car((-.055,.34,0),math.radians(15)); E.location=(.095,-.03,0); cam_(-.005,.099,.44,.95,20,px=-.02)
r=s.render; r.resolution_x,r.resolution_y=W,H; r.use_persistent_data=False; s.cycles.max_bounces=6; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.01
if W*H>6e6: s.cycles.denoising_use_gpu=True
st.shot(out,spp,blur=False); print('DONE',out)
