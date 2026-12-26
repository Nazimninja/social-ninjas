from doll import *
import doll, json
from bpy_extras.object_utils import world_to_camera_view
def ash(name,col=(.60,.50,.39),col2=(.44,.345,.25),ax=0,rough=.42):
    """pale wood with rings, streaks and fine pores; grain runs along axis ax"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.35
    tc=N.new('ShaderNodeTexCoord')
    def nz(sc,s,d,r,di=0):
        mp=N.new('ShaderNodeMapping'); v=[s,s,s]; v[ax]=sc; mp.inputs['Scale'].default_value=v; L.new(tc.outputs['Object'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=r; n.inputs['Distortion'].default_value=di; L.new(mp.outputs[0],n.inputs['Vector']); return n.outputs[0]
    def ma(op,a,b_=None,c=None):
        n=N.new('ShaderNodeMath'); n.operation=op
        for k,x in enumerate((a,b_,c)):
            if x is None: continue
            if hasattr(x,'is_output'): L.new(x,n.inputs[k])
            else: n.inputs[k].default_value=x
        return n.outputs[0]
    ring=nz(.7,7,2,.45,.4); ring=ma('FRACT',ma('MULTIPLY',ring,16)); ring=ma('POWER',ring,2.2)
    st=nz(4,260,6,.7); fl=nz(9,900,3,.6); po=nz(28,1500,2,.5); pores=ma('GREATER_THAN',po,.63)
    f=ma('ADD',ma('MULTIPLY',ring,.38),ma('MULTIPLY',st,.62)); f=ma('MULTIPLY_ADD',fl,.35,ma('SUBTRACT',f,.17)); f=ma('MAXIMUM',ma('MINIMUM',f,1),0)
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(f,mx.inputs[0]); mx.inputs[6].default_value=(*col,1); mx.inputs[7].default_value=(*col2,1)
    m2=N.new('ShaderNodeMix'); m2.data_type='RGBA'; L.new(ma('MULTIPLY',pores,.45),m2.inputs[0]); L.new(mx.outputs[2],m2.inputs[6]); m2.inputs[7].default_value=(*[c*.45 for c in col2],1); L.new(m2.outputs[2],b.inputs['Base Color'])
    L.new(ma('MULTIPLY_ADD',st,.2,rough-.1),b.inputs['Roughness'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.00025; L.new(ma('SUBTRACT',ma('MULTIPLY',fl,.5),pores),bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return m
PW,PH,PD,PR=.0745,.1565,.0078,.0118
def phone(loc,turn,tilt,scr=(.02,.03,.05),power=1,at=None):
    """phone standing in an oak block. returns screen material and the 4 screen corners in the world"""
    M4=Matrix.Translation(loc)@Matrix.Rotation(turn,4,'Z'); up=Matrix.Translation((0,0,.0085))@Matrix.Rotation(math.radians(90)-tilt,4,'X')@Matrix.Translation((0,PH/2,0))
    al=mat('alu',(.10,.125,.165),.24,metal=1); gl=mat('gl',(.003,.004,.006),.05,spec=.6); 
    sm=bpy.data.materials.new('screen'); sm.use_nodes=True; b=sm.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.002,.003,.005,1); b.inputs['Roughness'].default_value=.06; b.inputs['Emission Color'].default_value=(*scr,1); b.inputs['Emission Strength'].default_value=power
    a=rrect(PW,PH,PR,PD,al,.0011,16,'body'); g=rrect(PW-.0016,PH-.0016,PR-.0008,.0012,gl,.0005,16,'glass'); g.location.z=PD/2+.0001
    c=rrect(PW-.0052,PH-.0052,PR-.0026,.0002,sm,.00001,16,'scr'); c.location.z=PD/2+.00078
    b1=box((PW/2,.02,-.0011),(PW/2+.0006,.036,.0011),al,.0003)
    C.view_layer.update()
    if at is not None:
        cams=[]
        for (x,y,r) in((-.018,.058,.0068),(-.018,.040,.0068),(-.001,.049,.0068)): q=lathe([(0,0),(r,0),(r,.0016),(r*.86,.0019),(r*.8,.0009),(0,.0009)],al,(0,0,0),40); q.rotation_euler=(math.pi,0,0); q.location=(-x-.012,y+.005,-PD/2); cams.append(q)
        C.view_layer.update(); onto([a,g,c,b1]+cams,at); return sm,None
    onto([a,g,c,b1],M4@up)
    blk=box((-.031,-.026,0),(.031,.030,.0165),ash('blk',(.36,.25,.16),(.22,.145,.085),0,.38),.0022,seg=5); sl=box((-.05,-.0062,.0085),(.05,.0062,.03),al,0); sl.rotation_euler=(-tilt,0,0); q=blk.modifiers.new('bo','BOOLEAN'); q.object=sl; q.operation='DIFFERENCE'; blk.modifiers.move(len(blk.modifiers)-1,0); sl.hide_render=True; sl.hide_viewport=False
    C.view_layer.update(); onto([blk,sl],M4)
    w,h=PW-.0052,PH-.0052; cor=[(M4@up)@Vector((x*w/2,y*h/2,PD/2+.0009)) for x,y in((-1,1),(1,1),(1,-1),(-1,-1))]
    return sm,cor
def bell(loc,s=1):
    br=mat('steel',(.62,.66,.70),.16,metal=1); bk=mat('bk',(.02,.028,.04),.4)
    o=[lathe([(0,0),(.034,0),(.0355,.002),(.034,.006),(.028,.0075),(0,.0075)],bk,loc,96)]
    p=[(.0305,.0095),(.0312,.0098),(.0305,.0115)]+[(.0300*math.cos(a)**.9,.0110+.0235*math.sin(a)) for a in[math.radians(3+86*i/30) for i in range(31)]]+[(0,.0345)]; o.append(lathe(p,br,loc,128)); o.append(lathe([(0,.034),(.0022,.034),(.0022,.0385),(.0046,.0395),(.0052,.0415),(.0042,.0432),(0,.0436)],br,loc,48)); return o
def stem(b,R,m_s,m_l,n=9,h=.19,lean=(0,0,1),leaf=.030):
    p=Vector(b); d=Vector(lean).normalized(); pts=[p.copy()]; V=[];F=[]; U=[]
    for i in range(n*3):
        d=(d+Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-.2,.4)))*.055).normalized(); p=p+d*h/(n*3); pts.append(p.copy())
        if i>5 and i%2==0 and p.z>.155:
            for s in(0,1):
                an=R.uniform(0,6.28) if s==0 else an+math.pi; o_=Vector((math.cos(an),math.sin(an),R.uniform(.1,.9))).normalized(); q=(o_).to_track_quat('X','Z').to_matrix()@Matrix.Rotation(R.uniform(-1.2,1.2),3,'X'); L_=leaf*(1.15-.6*i/(n*3))*R.uniform(.8,1.15); bb=len(V); nu,nv=10,6
                for a in range(nu+1):
                    for c in range(nv+1):
                        u=a/nu;v=c/nv-.5; w=L_*1.05*math.sin(math.pi*min(1,u*.94+.05))**.62; V.append(p+q@Vector((L_*(.12+u),v*w,L_*(.22*v*v*2-.25*u*u)+.0006*nn(u*5,v*5,i))))
                for a in range(nu):
                    for c in range(nv): F.append((bb+a*(nv+1)+c,bb+(a+1)*(nv+1)+c,bb+(a+1)*(nv+1)+c+1,bb+a*(nv+1)+c+1))
    tube(pts,[.0013*(1-.6*i/len(pts)) for i in range(len(pts))],m_s,'stem',3); mesh('leaf',V,F,m_l,True)
def scene(portrait=False,fz=1,power=1):
    s=reset(); kit.C=doll.C=globals()['C']=bpy.context; bpy.context.scene.view_settings.look='AgX - Medium High Contrast'
    pl=mat('pl',(.71,.70,.675),.93,'plaster',1.6,.5,(.655,.645,.62)); wh=mat('wh',(.80,.80,.79),.45); fl=mat('fl',(.40,.385,.36),.5,'stone',1,.1,(.33,.32,.30))
    top=ash('ash')
    # counter
    box((-2.4,-.62,-.036),(2.4,.27,0),top,.006,seg=6); box((-2.4,-.58,-1.05),(2.4,.24,-.036),mat('front',(.075,.12,.19),.6,'fabric',.5,.1),0)
    # room behind
    W0,W1,Z0,Z1=(.02,1.75,-.35,1.55) if not portrait else (-.10,1.6,-.35,.50)
    box((-4,-3,-1.07),(4,3.4,-1.05),fl,0); wall('y',3.45,.3,rect(-4,4,-1.05,2.2),[rect(W0,W1,Z0,Z1)],pl); 
    for q in(box((-4.2,-3,-1.05),(-4,3.6,2.2),pl,0),box((4,-3,-1.05),(4.2,3.6,2.2),pl,0),box((-4.2,-3.3,2.2),(4.2,3.7,2.4),pl,0),box((-4.2,-3.3,-1.05),(4.2,-3.1,2.2),pl,0)): q.visible_shadow=False
    fr=mat('fr',(.055,.085,.13),.4)
    for x in(W0,(W0+W1)/2,W1): box((x-.022,3.36,Z0),(x+.022,3.41,Z1),fr,.004)
    for z in((Z0,.95,Z1) if not portrait else (Z0,Z1)): box((W0,3.36,z-.022),(W1,3.41,z+.022),fr,.004)
    box((W0-.1,3.12,Z0-.05),(W1+.1,3.4,Z0-.01),top,.004)
    # shelf wall: two shelves with towels, jars (left of the window, far from the words)
    lin2=mat('tow',(.74,.745,.74),.95,'boucle',1.4,.5,(.62,.63,.63),sheen=.3); blu=mat('towb',(.19,.31,.45),.95,'boucle',1.4,.5,(.13,.22,.34),sheen=.3)
    # bench, plant, lamp
    box((.35,2.45,-1.05),(1.9,2.95,-.62),mat('ben',(.13,.21,.31),.95,'fabric',.6,.4,(.10,.165,.25),sheen=.3),.06,seg=8)
    pot=mat('pot',(.70,.70,.69),.7,'plaster',6,.3); lathe([(0,-1.05),(.15,-1.05),(.19,-.72),(.18,-.70),(.165,-.72),(0,-.75)],pot,(2.12,2.75,0))
    tree((2.12,2.75,-.75),1.9,mat('bark',(.16,.12,.09),.9),mat('lv',(.075,.125,.075),.5,trans=.3),seed=7,leaves=1100,spread=.5,lsize=.055,trunk=.02,depth=3)
    globe=bpy.data.materials.new('globe'); globe.use_nodes=True; g=globe.node_tree.nodes['Principled BSDF']; g.inputs['Base Color'].default_value=(.85,.85,.84,1); g.inputs['Roughness'].default_value=.35; g.inputs['Emission Color'].default_value=(1,.83,.66,1)
    lx=-.42 if not portrait else .34
    lathe([(0.0001,-.11),*[(.11*math.cos(a),.11*math.sin(a)) for a in[math.radians(-88+176*i/40) for i in range(41)]],(0.0001,.11)],globe,(lx,2.3,1.6 if portrait else 1.02)); tube([(lx,2.3,1.7),(lx,2.3,2.2)],.004,fr)
    # outside: far lights of the street, sky plane
    sky=bpy.data.materials.new('sky'); sky.use_nodes=True; nt=sky.node_tree; e=nt.nodes.new('ShaderNodeEmission'); nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0]); 
    tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange'); nt.links.new(tc.outputs['Object'],sx.inputs[0]); nt.links.new(sx.outputs[2],mr.inputs[0]); mr.inputs[1].default_value=-2; mr.inputs[2].default_value=6; nt.links.new(mr.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],e.inputs[0])
    sk=mesh('skyp',[(-14,14,-5),(18,14,-5),(18,14,12),(-14,14,12)],[(0,1,2,3)],sky); sk.visible_shadow=False
    bld=mat('bld',(.30,.33,.37),.9); bb=bld.node_tree.nodes['Principled BSDF']; R=random.Random(11)
    for i in range(9): x=-3+i*1.35; box((x,11+R.uniform(0,1.5),-5),(x+R.uniform(1.1,1.5),13.4,R.uniform(-.6,1.7)),bld,0)
    st=bpy.data.materials.new('street'); st.use_nodes=True; se=st.node_tree.nodes.new('ShaderNodeEmission'); st.node_tree.links.new(se.outputs[0],st.node_tree.nodes['Material Output'].inputs[0]); se.inputs[0].default_value=(1,.86,.70,1)
    st2=st.copy(); st2.node_tree.nodes[-1].inputs[0].default_value=(.62,.80,1,1)
    for i in range(46):
        q=mesh('w',[(.045*math.cos(a*.524),0,.045*math.sin(a*.524)) for a in range(12)],[tuple(range(12))],R.choice([st,st,st2])); q.location=(R.uniform(-1,9),10.8,R.uniform(-1.2,1.1)); q.visible_shadow=False
    # on the counter
    px=.066 if not portrait else -.054; tilt=math.radians(9)
    sm,cor=phone((px,-.02 if not portrait else -.045,0),math.radians(-7 if not portrait else -4),tilt,power=power)
    nx=px+.098 if not portrait else px+.103
    ninja((nx,.004,0),math.radians(-20),fz=fz,arms={-1:[(-.0225,-.002,.0835),(-.037,-.006,.083),(-.0465,-.0150,.087)],1:[(.0225,-.001,.0835),(.0335,-.002,.071),(.0365,-.010,.0605)]})
    bell((px-.088,.085,0) if not portrait else (px+.148,-.125,0))
    # appointment book and pencil
    # glass vase with eucalyptus
    vx,vy=(px+.215,.175) if not portrait else (px+.215,.30)
    g=bpy.data.materials.new('glass'); g.use_nodes=True; q=g.node_tree.nodes['Principled BSDF']; q.inputs['Transmission Weight'].default_value=1; q.inputs['Roughness'].default_value=.02; q.inputs['IOR'].default_value=1.45; q.inputs['Base Color'].default_value=(.86,.93,.97,1)
    lathe([(0,0),(.030,0),(.034,.004),(.036,.03),(.034,.075),(.020,.105),(.0195,.125),(.022,.131),(.0205,.131),(.018,.125),(.0185,.105),(.032,.075),(.034,.03),(.031,.007),(0,.006)],g,(vx,vy,0),96)
    RR=random.Random(8); ms=mat('ms',(.16,.19,.13),.6); ml=mat('ml',(.23,.32,.29),.6,'plaster',30,.2,(.17,.25,.23),trans=.22)
    for i in range(6): a=i*1.05+.3; stem((vx+.006*math.cos(a),vy+.006*math.sin(a),.012),RR,ms,ml,9,RR.uniform(.19,.27),(.42*math.cos(a),.42*math.sin(a),1),.030)
    d=Vector((.60,.72,-.34)).normalized(); U=d.cross(Vector((0,0,1))).normalized(); V_=U.cross(d); p0=Vector((nx,0,.10)); org=p0-d*2.6
    gm=mat('gobo',(.02,.02,.02),1); pw,ph,ba=.46,.62,.05; W=pw+ba;Hh=ph+ba; xs=[i for i in range(-7,3)]
    R1=[(u,u+pw,v,v+ph) for u in[-.23+W*i for i in(-1,0,1)] for v in(-.36,-.36+Hh)]; R2=[(u,u+.34,v,v+.40) for u in[-3.72+.38*i for i in range(4)] for v in(.42,.86,1.30)]
    HO=(R1+R2) if not portrait else R1+[(u-.0,u1,v+.25,v1+.25) for u,u1,v,v1 in R2]
    us=sorted({-9,9,*[x for h in HO for x in h[:2]]}); vs=sorted({-9,9,*[x for h in HO for x in h[2:]]}); GV=[];GF=[]
    for u0,u1 in zip(us,us[1:]):
        for v0,v1 in zip(vs,vs[1:]):
            um,vm=(u0+u1)/2,(v0+v1)/2
            if any(h[0]<um<h[1] and h[2]<vm<h[3] for h in HO): continue
            GF.append(tuple(range(len(GV),len(GV)+4))); GV+=[org+U*a+V_*c for a,c in((u0,v0),(u1,v0),(u1,v1),(u0,v1))]
    q=mesh('gobo',GV,GF,gm); q.visible_camera=False; q.visible_glossy=False; q.visible_diffuse=False; q.visible_transmission=False
    S2=sun(); S2.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); S2.data.angle=math.radians(1.3)
    L=dict(sun=S2,sky=rp.color_ramp,skye=e,globe=g if 0 else globe.node_tree.nodes['Principled BSDF'],street=[st.node_tree.nodes[-1],st2.node_tree.nodes[-1]],bld=bb,scr=sm.node_tree.nodes['Principled BSDF'],
      key=area((-1.7,-1.1,1.15),(px,0,.08),1.1,1,(.93,.965,1),1.5), fill=area((.9,-1.5,.9),(px,0,.05),1.2,1,(1,.98,.95)), rim=area((1.5,1.3,1.1),(px+.05,0,.1),.9,1,(.9,.95,1)), glow=area((px-.10,-.42,.20),(px+.07,0,.09),.22,1,(.62,.80,1),.3), lamp=pt((lx,2.3,1.02),1,(1,.80,.60),.11), bounce=pt((-1.2,1.6,1.3),1,(.55,.72,1),.5))
    globals()['LL']=L
    if portrait: cam((.012,-.98,.170),(.012,0,.166),46,dof=(.94,6.3)); C.scene.camera.data.sensor_fit='VERTICAL'
    else: cam((.034,-.735,.128),(.034,0,.103),61,dof=(.715,5.6))
    return s,L,cor
KEYS=[ # t, sky low, sky high, sky power, sun e, sun col, az, el, key, fill, rim, glow, lamp, globe, street, bounce, exposure
 (0.0,(.035,.075,.15),(.010,.024,.06),1.0, 0,(1,1,1),0,0, 1.0,.10,2.6,.55, 1.6,7.0,22,6.5,.72),
 (0.45,(.06,.12,.22),(.016,.04,.10),1.0, 0,(1,1,1),0,0, 1.9,.3,2.8,.45, 1.5,3.0,16,8,.75),
 (0.68,(.42,.56,.80),(.12,.24,.50),1.3, 0,(1,1,1),0,0, 7,2.0,4,.03, 1.2,.8,4,14,.6),
 (0.84,(1.0,.86,.76),(.45,.64,.92),1.7, 1.6,(1,.80,.62),0,0, 14,6,5,.0, 0,.0,0,30,.5),
 (1.0,(.93,.97,1.0),(.45,.68,.98),2.1, 4.2,(1,.93,.84),0,0, 20,11,6,0, 0,.0,0,48,.45)]
def light(L,k,portrait=False):
    t,lo,hi,sp,se,sc,az,el,key,fill,rim,glow,lamp,glo,st,bo,ex=KEYS[k]
    L['sky'].elements[0].color=(*lo,1);L['sky'].elements[1].color=(*hi,1);L['skye'].inputs[1].default_value=sp
    L['sun'].data.energy=se;L['sun'].data.color=sc; L['key'].data.energy=key;L['fill'].data.energy=fill;L['rim'].data.energy=rim;L['glow'].data.energy=glow;L['lamp'].data.energy=lamp*(.45 if portrait else 1);L['bounce'].data.energy=bo; L['globe'].inputs['Emission Strength'].default_value=glo
    L['bld'].inputs['Emission Color'].default_value=(*[a*.55+c*.45 for a,c in zip(lo,hi)],1); L['bld'].inputs['Emission Strength'].default_value=sp*[.55,.5,.5,.5,.62][k]
    for q in L['street']: q.inputs[1].default_value=st
    for o in C.scene.objects:
        if o.name.split('.')[0]=='w': o.hide_render=(st==0)
    world([a*.6+b*.4 for a,b in zip(lo,hi)],.05*sp); C.scene.view_settings.exposure=ex
    n=1-min(1,t/.8); L['scr'].inputs['Emission Color'].default_value=(.10+.5*t,.17+.45*t,.30+.35*t,1); L['scr'].inputs['Emission Strength'].default_value=[2.2,1.8,1,.6,.55][k]
def corners(cor,w,h):
    s=C.scene; s.render.resolution_x=w; s.render.resolution_y=h; C.view_layer.update(); return [(round(p.x,5),round(1-p.y,5)) for p in [world_to_camera_view(s,s.camera,c) for c in cor]]
if __name__=='__main__':
    P=sys.argv[1]=='m'; ks=[int(x) for x in sys.argv[2].split(',')]; w=int(sys.argv[3]); spp=int(sys.argv[4]); fz=float(sys.argv[5]); tag=sys.argv[6]
    h=round(w*(2580/1290 if P else 1800/2880)); s,L,cor=scene(P,fz); print('COR',json.dumps(corners(cor,w,h)))
    for k in ks: light(L,k,P); shoot(f'out/{tag}{k}.png',w,h,spp)
