from kit import *
import kit
rnd=random.Random(3)
def nn(x,y,z): return mnoise.noise((x,y,z))
def grid(fn,nu,nv,m,thick=0,off=1,cu=False,cv=False,uv=None,name='sheet',sub=0):
    v=[];f=[];uvs=[]
    for i in range(nu+(0 if cu else 1)):
        for j in range(nv+(0 if cv else 1)): v.append(fn(i/nu,j/nv))
    W=nv+(0 if cv else 1); U=nu if cu else nu+1
    for i in range(nu):
        for j in range(nv): f.append((i*W+j,((i+1)%U)*W+j,((i+1)%U)*W+(j+1)%W,i*W+(j+1)%W)); uvs+= [(i/nu,j/nv),((i+1)/nu,j/nv),((i+1)/nu,(j+1)/nv),(i/nu,(j+1)/nv)]
    o=mesh(name,v,f,m,True); l=o.data.uv_layers.new(name='uv'); s=uv or (1,1)
    for k,(a,b) in enumerate(uvs): l.data[k].uv=(a*s[0],b*s[1])
    if thick:
        q=o.modifiers.new('s','SOLIDIFY'); q.thickness=thick; q.offset=off; q.use_rim=True
        b=o.modifiers.new('b','BEVEL'); b.width=thick*.42; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(50)
    if sub: q=o.modifiers.new('u','SUBSURF'); q.levels=sub; q.render_levels=sub
    return o
def felt(name,col,col2=None,bump=.55,sheen=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.15
    b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.45; b.inputs['Sheen Tint'].default_value=(*[min(1,c*1.6+.05) for c in col],1)
    tc=N.new('ShaderNodeTexCoord')
    def nz(s,d=6,r=.65,di=0): n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=d;n.inputs['Roughness'].default_value=r;n.inputs['Distortion'].default_value=di; L.new(tc.outputs['Object'],n.inputs['Vector']); return n
    a=nz(90,8,.7,.6); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[1].position=.68; c2=col2 or [x*.72 for x in col]; r.color_ramp.elements[0].color=(*c2,1); r.color_ramp.elements[1].color=(*col,1); L.new(a.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color'])
    h=nz(900,4,.75,1.2); h2=nz(260,3,.6,.8); mx=N.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=.8; L.new(h2.outputs[0],mx.inputs[0]); L.new(h.outputs[0],mx.inputs[2])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.0009; L.new(mx.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return m
def linen(name,col,pitch=.00055,bump=.8,sheen=.25):
    """woven cloth; needs UVs in metres"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=.9; b.inputs['Specular IOR Level'].default_value=.2; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.4
    uv=N.new('ShaderNodeUVMap'); 
    def M(op,a,b_=None,c=None):
        n=N.new('ShaderNodeMath'); n.operation=op
        for k,x in enumerate((a,b_,c)):
            if x is None: continue
            if hasattr(x,'links') or hasattr(x,'is_output'): L.new(x,n.inputs[k])
            else: n.inputs[k].default_value=x
        return n.outputs[0]
    dn=N.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value=420; dn.inputs['Detail'].default_value=3; L.new(uv.outputs[0],dn.inputs['Vector'])
    va=N.new('ShaderNodeVectorMath'); va.operation='MULTIPLY_ADD'; va.inputs[1].default_value=(.0005,)*3; L.new(dn.outputs[1],va.inputs[0]); L.new(uv.outputs[0],va.inputs[2])
    sp=N.new('ShaderNodeSeparateXYZ'); L.new(va.outputs[0],sp.inputs[0]); k=math.pi/pitch
    su=M('SINE',M('MULTIPLY',sp.outputs[0],k)); sv=M('SINE',M('MULTIPLY',sp.outputs[1],k))
    # over-under weave: two thread heights, alternate which is on top
    au=M('ABSOLUTE',su); av=M('ABSOLUTE',sv); cu_=M('SINE',M('MULTIPLY',sp.outputs[0],k)); chk=M('MULTIPLY',su,sv)
    t=M('GREATER_THAN',chk,0); hu=M('MULTIPLY',au,M('ADD',M('MULTIPLY',t,.45),.55)); hv=M('MULTIPLY',av,M('SUBTRACT',1,M('MULTIPLY',t,.45))); h=M('MAXIMUM',hu,hv)
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=3; mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(90,900,1); L.new(uv.outputs[0],mp.inputs[0]); L.new(mp.outputs[0],n.inputs['Vector'])
    f=M('ADD',M('MULTIPLY',h,.38),M('MULTIPLY_ADD',n.outputs[0],.35,.5)); mc=N.new('ShaderNodeVectorMath'); mc.operation='SCALE'; mc.inputs[0].default_value=col; L.new(f,mc.inputs[3]); L.new(mc.outputs[0],b.inputs['Base Color'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.00035; L.new(h,bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return m
def fuzz(obs,n,length,m,rad=.000026,parent=None,seed=1,name='fuzz'):
    """short wool fibres over the evaluated meshes"""
    rg=np.random.default_rng(seed); dg=C.evaluated_depsgraph_get(); C.view_layer.update(); P=[];Nn=[]
    ar=[]
    for o in obs:
        e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); T=np.empty(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('vertices',T); T=T.reshape(-1,3); V=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3); VN=np.empty(len(me.vertices)*3); me.vertices.foreach_get('normal',VN); VN=VN.reshape(-1,3); mw=np.array(o.matrix_world); V=V@mw[:3,:3].T+mw[:3,3]; VN=VN@mw[:3,:3].T
        A=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1); ar.append((V,VN,T,A)); e.to_mesh_clear()
    tot=sum(a[3].sum() for a in ar)
    for V,VN,T,A in ar:
        k=int(n*A.sum()/tot); i=rg.choice(len(T),k,p=A/A.sum()); r=rg.random((k,2)); r=np.where(r.sum(1,keepdims=True)>1,1-r,r); a,b=r[:,:1],r[:,1:]; w=1-a-b
        P.append(V[T[i,0]]*w+V[T[i,1]]*a+V[T[i,2]]*b); q=VN[T[i,0]]*w+VN[T[i,1]]*a+VN[T[i,2]]*b; Nn.append(q/np.maximum(1e-9,np.linalg.norm(q,axis=1,keepdims=True)))
    P=np.concatenate(P);Nn=np.concatenate(Nn);k=len(P); d=Nn+rg.normal(0,.75,(k,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); d=np.where((d*Nn).sum(1,keepdims=True)<.1,d+Nn*.5,d); L_=length*rg.gamma(2.2,.45,(k,1)); c=rg.normal(0,.55,(k,3))
    pts=np.stack([P-Nn*.0002,P+d*L_*.35+c*L_*.06,P+d*L_*.7+c*L_*.28,P+d*L_+c*L_*.62-np.array([0,0,1])*L_*.12],1).reshape(-1,3)
    hc=bpy.data.hair_curves.new(name); hc.add_curves([4]*k); hc.position_data.foreach_set('vector',pts.astype(np.float32).ravel()); a=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); a.data.foreach_set('value',np.tile(np.array([1,.9,.7,.3],np.float32)*rad,k)); hc.materials.append(m); return link(bpy.data.objects.new(name,hc))
def fibre(name,col):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=.7; b.inputs['Specular IOR Level'].default_value=.25; return m
def stitches(pts,nrm,m,L=.0021,gap=.0013,r=.00026,lift=.0002,skew=0):
    """little thread stitches along a line of points"""
    P=[Vector(p) for p in pts]; d=[0]
    for a,b in zip(P,P[1:]): d.append(d[-1]+(b-a).length)
    def at(t):
        for i in range(len(P)-1):
            if d[i+1]>=t: q=(t-d[i])/max(1e-9,d[i+1]-d[i]); return P[i].lerp(P[i+1],q),nrm[i].lerp(nrm[i+1],q).normalized()
        return P[-1],nrm[-1]
    t=gap; out=[]
    while t+L<d[-1]:
        (a,na),(b,nb),(c,nc)=at(t),at(t+L/2),at(t+L); s=na.cross(c-a).normalized()*skew*L
        jit=rnd.uniform(-.1,.1)*L; out.append(tube([a-na*r*1.3-s,a+na*lift*.6-s*.8,b+nb*(lift+r*.55),c+nc*lift*.6+s*.8,c-nc*r*1.3+s],[r*.7,r,r*1.08,r,r*.7],m,'st',2)); t+=L+gap+jit
    return out
def rrect(w,h,r,depth,m,bev=.0006,n=10,name='rr'):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth/2-bev; cu.bevel_depth=bev; cu.bevel_resolution=4; cu.offset=-bev
    s=cu.splines.new('POLY'); pts=[(sx*(w/2-r)+r*math.cos(a),sy*(h/2-r)+r*math.sin(a)) for sx,sy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for a in[math.radians(a0+90*i/n) for i in range(n+1)]]
    s.points.add(len(pts)-1); s.use_cyclic_u=True
    for i,p in enumerate(pts): s.points[i].co=(*p,0,1)
    cu.materials.append(m); return link(bpy.data.objects.new(name,cu))
def onto(objs,mat4):
    for o in objs: o.matrix_world=mat4@o.matrix_world
def ninja(where=(0,0,0),turn=0,reach=None,fz=1.0,look=(0,0),scale=1,arms=None):
    """felt and linen doll, 17 cm tall. looks toward -y"""
    before=set(C.scene.objects)
    BL=(.105,.205,.36); NV=(.028,.062,.125); SK=(.72,.50,.37); LI=(.80,.785,.745)
    hood=felt('hood',BL,(.075,.155,.285)); jack=felt('jack',NV,(.018,.042,.09)); skin=felt('skin',SK,(.66,.44,.32),.3,.3); lin=linen('lin',LI); dark=felt('darkf',(.012,.018,.03)); thr=fibre('thr',(.62,.72,.82)); thw=fibre('thw',(.20,.32,.48)); 
    hz=.1265; RX,RY,RZ=.0465,.044,.0435
    def head(d,off=0,wr=1):
        x,y,z=d; r=1/math.sqrt((x/RX)**2+(y/RY)**2+(z/RZ)**2)
        r*=1+.05*max(0,-z)*(1-abs(z))-.06*max(0,-z-.55)
        r+=wr*(.0009*nn(x*2.2+3,y*2.2,z*2.2)+.00035*nn(x*7,y*7,z*7+4)); return Vector((x,y,z))*(r+off)+Vector((0,0,hz))
    def dirn(az,el): return Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))
    H=[]
    # face under the hood
    face=grid(lambda u,v: head(dirn((u-.5)*2.3,-.62+v*1.24),-.0026,.4),60,40,skin,name='face')
    # hood: polar around the face opening
    f0=dirn(0,.06); X=Vector((1,0,0)); Z=X.cross(f0)*1; Z=Z if Z.z>0 else -Z
    ha,hb=math.radians(56),math.radians(17.5)
    def open_(a):
        n=2.7; c,s=math.cos(a),math.sin(a); return 1/((abs(c)/ha)**n+(abs(s)/hb)**n)**(1/n)
    def hoodf(u,v,off=0):
        a=u*2*math.pi; r0=open_(a); rho=r0+(math.pi-r0)*(v**1.0); d=(f0*math.cos(rho)+(X*math.cos(a)+Z*math.sin(a))*math.sin(rho)).normalized()
        p=head(d,.0012+off); 
        # soft folds that run out from the face and gather at the neck
        w=math.exp(-((d.z+.55)/.32)**2); p+=d*(.0011*w*math.sin(9*math.atan2(d.x,-d.y)+3*nn(d.x*2,d.y*2,1)))
        return p
    hd=grid(hoodf,160,90,hood,.0022,1,cu=True,name='hood'); H.append(hd)
    # rolled edge round the opening, with stitches
    N=120; rim=[hoodf(i/N,.004,.0008) for i in range(N+1)]; H.append(tube(rim,.0016,hood,'rim',4))
    line=[hoodf(i/N,.052,.0024) for i in range(N+1)]; nr=[(p-Vector((0,0,hz))).normalized() for p in line]; stitches(line,nr,thr,.0022,.0016,.00022)
    # seam over the top
    line=[head(dirn(0,.72+1.5*i/50),.0034) for i in range(51)]; nr=[(p-Vector((0,0,hz))).normalized() for p in line]; 
    for s in(-1,1): stitches([p+X*.0013*s for p in line],nr,thr,.0016,.0014,.00018)
    # headband: linen, slightly crumpled, thicker in the middle
    e0,e1=.335,.70
    def band(u,v,off=0):
        az=(u-.5)*2*math.pi; el=e0+(e1-e0)*v+.10*math.cos(az)*-.35+.035*nn(az*1.2,v,2)-.05*(1-math.cos(az))*.5; b=math.sin(v*math.pi)**.6
        p=head(dirn(az,el),.0024+.0009*b,.6); d=(p-Vector((0,0,hz))).normalized(); return p+d*(off+.0006*nn(az*4,v*5,7)*b+.0005*math.sin(v*12+2*nn(az*2.4,1,1))*b*max(0,abs(az)-.6))
    circ=2*math.pi*.047; bd=grid(band,260,22,lin,.0011,1,cu=True,uv=(circ,.0165),name='band')
    for vv in(.10,.90): 
        line=[band(i/160,vv,.0012) for i in range(161)]; nr=[(p-Vector((0,0,hz))).normalized() for p in line]; stitches(line,nr,thw,.0021,.0017,.0002)
    # knot and two tails at the back right
    kp=band(.5+.40,.5,.004); 
    kn=grid(lambda u,v:(lambda a,b: kp+Vector((.0062*math.cos(a)*math.cos(b),.0058*math.sin(a)*math.cos(b),.0078*math.sin(b)))*(1+.18*nn(math.cos(a)*2,math.sin(a)*2,b*2)))(u*2*math.pi,(v-.5)*math.pi),36,24,lin,cu=True,uv=(.035,.022),name='knot')
    for q,(L_,y1,dz,wv) in enumerate([(.078,.012,-.022,.0060),(.060,.020,-.046,.0045)]):
        def tail(u,v,L_=L_,y1=y1,dz=dz,q=q,wv=wv):
            t=u; w=.0135*(.5+.5*min(1,t*3.5)); tw=.25+.55*math.sin(t*4.2+q*1.9)*t
            x=kp.x+.002+L_*t*(1-.10*t); z=kp.z+wv*math.sin(t*5.2+.8*q)*(.35+.65*t)+dz*t**1.8; y=kp.y-.004+y1*t+.007*math.sin(t*5+q)*t
            c=math.cos(tw);s=math.sin(tw); a=(v-.5)*w; return Vector((x+a*.10,y+a*s+.0009*math.sin(v*6+t*7),z+a*c+.0006*nn(t*7,v*3,q)))
        grid(tail,110,14,lin,.0008,0,uv=(L_,.0135),name='tail')
        for vv in(.12,.88):
            l=[tail(i/60,vv) for i in range(3,60)]; stitches(l,[Vector((0,-1,.05)).normalized()]*len(l),thw,.0021,.0017,.0002,.0005)
    # eyes: polished beads, brows: satin stitch
    bead=mat('bead',(.004,.006,.01),.06,spec=.7)
    lx,ly=look
    for s in(-1,1):
        p=head(dirn(s*.36+lx,.045+ly),-.0022); e=lathe([(math.cos(a)*.0051 if abs(a)<1.57 else 0,math.sin(a)*.0051) for a in[math.radians(-90+180*i/24) for i in range(25)]],bead,p,48); e.scale=(.86,.62,1.12)
        for i in range(30):
            t=i/29; az=s*(.15+.50*t); el=.185+.062*t-.004*math.sin(t*3.1); h=.055*(math.sin(math.pi*min(1,.12+t*.88))**.6)
            a=head(dirn(az,el-h*.5),-.0024);b=head(dirn(az+s*.02,el+h*.5),-.0024); d=(a-Vector((0,0,hz))).normalized(); tube([a-d*.0003,a.lerp(b,.5)+d*.0009,b-d*.0003],[.00034,.00042,.00034],fibre('brow',(.02,.028,.045)) if i==0 and s==-1 else bpy.data.materials['brow'],'brow',2)
    # mask: second layer of felt over nose and mouth
    def maskf(u,v,off=0):
        az=(u-.5)*2*1.5; top=-.115+.045*math.exp(-(az/.22)**2)+.09*(abs(az)/1.5)**2; el=-1.02+(top+1.02)*v; p=head(dirn(az,el),.0042+.0022*math.exp(-(az/.3)**2-((el+.18)/.2)**2)); d=(p-Vector((0,0,hz))).normalized()
        return p+d*(off+.0009*math.sin(el*17+1.6*nn(az*1.4,el,3))*(1-v)*(.35+abs(az)*.5))
    mk=grid(maskf,120,50,hood,.0016,1,name='mask'); H.append(mk)
    line=[maskf(i/90,.955,.0016) for i in range(91)]; nr=[(p-Vector((0,0,hz))).normalized() for p in line]; stitches(line,nr,thr,.0022,.0016,.00022)
    # body
    B=[]
    pr=[(.036,.0330),(.045,.0305),(.056,.0270),(.068,.0278),(.079,.0272),(.087,.0215),(.094,.0150)]
    def prof(z):
        for (z0,r0),(z1,r1) in zip(pr,pr[1:]):
            if z<=z1: t=max(0,(z-z0)/(z1-z0)); t=t*t*(3-2*t); return r0+(r1-r0)*t
        return pr[-1][1]
    def bod(a,z,off=0):
        r=prof(z); sk=max(0,(.056-z)/.02); r+=.0011*sk*math.sin(a*11+2*nn(math.cos(a),math.sin(a),2))+.0010*nn(math.cos(a)*2.4,math.sin(a)*2.4,z*70)+.0005*math.sin(z*900+3*nn(math.cos(a)*2,math.sin(a)*2,3))*max(0,1-abs(z-.069)/.012)
        return Vector(((r+off)*math.sin(a),-(r+off)*.84*math.cos(a),z))
    B.append(grid(lambda u,v:bod(u*2*math.pi,.036+.058*v),150,60,jack,.0016,1,cu=True,name='jacket'))
    l=[bod(i/120*2*math.pi,.0385,.0019) for i in range(121)]; stitches(l,[Vector((p.x,p.y,0)).normalized() for p in l],thr,.0021,.0016,.0002)
    # crossed collar in linen, then jacket edge
    for s,o_ in((1,.0018),(-1,.0032)):
        def col(u,v,s=s,o_=o_):
            z=.0935-.0335*u; a=s*(.62-1.02*u)-.0; da=(v-.5)*.34*(1+.25*u); return bod(a+da,z+(v-.5)*.0035*s*-1,o_+.0009*math.sin(v*math.pi))
        grid(col,60,10,lin if s==1 else lin,.0009,1,uv=(.045,.0085),name='collar')
        for vv in(.14,.86):
            l=[col(i/40,vv)+Vector((0,-.0011,0)) for i in range(2,39)]; stitches(l,[Vector((p.x,p.y,0)).normalized() for p in l],thw,.0019,.0017,.00017)
    def belt(u,v,off=0):
        z=.0525+.0098*v+.0006*math.sin(u*2*math.pi+1); return bod(u*2*math.pi,z,.0026+.0010*math.sin(v*math.pi)+.0004*math.sin(v*9+nn(u*9,0,1)*3)+off)
    grid(belt,200,14,lin,.0010,1,cu=True,uv=(2*math.pi*.029,.0105),name='belt')
    k0=bod(.10,.0572,.0062)
    grid(lambda u,v:(lambda a,b:k0+Vector((.0056*math.cos(a)*math.cos(b),.0034*math.sin(a)*math.cos(b),.0050*math.sin(b)))*(1+.2*nn(math.cos(a)*2,math.sin(a)*2,b*2+5)))(u*2*math.pi,(v-.5)*math.pi),36,24,lin,cu=True,uv=(.032,.016),name='knot2')
    for q,(dx,L_) in enumerate([(-.010,.0265),(.007,.0225)]):
        def bt(u,v,dx=dx,L_=L_,q=q):
            w=.0082*(.5+.5*min(1,u*3)); return Vector((k0.x+dx*u**.8+(v-.5)*w,k0.y-.0006-.0032*math.sin(u*2.6)+.0009*math.sin(v*5+q),k0.z-.002-L_*u+(v-.5)*.002*(1 if q else -1)))
        grid(bt,40,10,lin,.0008,0,uv=(L_,.0082),name='btail')
    # legs and feet
    for s in(-1,1):
        def leg(u,v,s=s):
            a=u*2*math.pi; z=.012+.034*v; r=.0128+.0042*math.sin(math.pi*min(1,v*1.05))**.7+.0008*math.sin(z*620+2*nn(math.cos(a)*2,math.sin(a)*2,s)); return Vector((s*.0165+r*math.sin(a),-r*.95*math.cos(a),z))
        B.append(grid(leg,60,40,jack,cu=True,name='leg'))
        def wrap(u,v,s=s):
            a=u*2*math.pi; z=.0095+.0085*v; r=.0122+.0008*abs(math.sin(v*math.pi*3+u*math.pi)); return Vector((s*.0165+r*math.sin(a),-r*.95*math.cos(a),z))
        grid(wrap,60,30,lin,.0006,1,cu=True,uv=(.076,.0085),name='wrap')
        def foot(u,v,s=s):
            a=u*2*math.pi;b=(v-.5)*math.pi; x=math.cos(b)*math.sin(a);y=-math.cos(b)*math.cos(a);z=math.sin(b); return Vector((s*.0175+.0125*x*(1-.1*y),-.0065+.0205*y,.0076+(.0092 if z>0 else .0074)*z*(1+.25*max(0,y))))
        B.append(grid(foot,60,30,hood,cu=True,name='foot'))
    # arms: sleeve along a bent line, linen cuff, felt hand
    arms=arms or {-1:[(-.0225,-.002,.0835),(-.034,-.008,.0735),(-.0385,-.018,.066)],1:[(.0225,-.001,.0835),(.0335,-.004,.071),(.0365,-.013,.0605)]}
    for s in(-1,1):
        P=[Vector(p) for p in arms[s]]
        def bez(t): return P[0]*(1-t)**2+P[1]*2*t*(1-t)+P[2]*t*t
        def frame(t): d=(P[1]-P[0])*2*(1-t)+(P[2]-P[1])*2*t; d.normalize(); a=d.cross(Vector((0,0,1))).normalized(); return d,a,a.cross(d)
        def sl(u,v,t0=0,t1=1,r0=.0098,r1=.0138,k=1):
            t=t0+(t1-t0)*v; d,a,b=frame(t); w=u*2*math.pi; r=r0+(r1-r0)*v+k*(.0008*math.sin(t*26+3*nn(math.cos(w)*1.5,math.sin(w)*1.5,s))*(1-.5*v)+.0009*nn(math.cos(w)*2,math.sin(w)*2,t*6+s)); return bez(t)+(a*math.cos(w)+b*math.sin(w))*r
        B.append(grid(sl,60,50,jack,.0014,1,cu=True,name='sleeve'))
        l=[sl(i/60,.93)+(sl(i/60,.93)-bez(.93)).normalized()*.0016 for i in range(61)]; stitches(l,[(p-bez(.93)).normalized() for p in l],thr,.002,.0016,.0002)
        d,a,b=frame(1); e=P[2]
        def cuff(u,v): w=u*2*math.pi; r=.0088+.0006*abs(math.sin(v*9.4+u*3.14)); return e+d*(-.004+.0125*v)+(a*math.cos(w)+b*math.sin(w))*r
        grid(cuff,50,24,lin,.0006,1,cu=True,uv=(.055,.0125),name='cuff')
        def hand(u,v):
            w=u*2*math.pi;q=(v-.5)*math.pi; return e+d*(.0145+.0112*math.sin(q))+(a*math.cos(w)*1.0+b*math.sin(w))*.0096*math.cos(q)*(1+.06*nn(math.cos(w),math.sin(w),s))
        hs=grid(hand,40,26,skin,cu=True,name='hand')
        th=lathe([(max(0,math.cos(q))*.0036,math.sin(q)*.0062) for q in[math.radians(-90+180*i/20) for i in range(21)]],skin,e+d*.0125+b*.0078+a*(-s*.0022),30,'handth'); th.rotation_euler=(d+b*.45).to_track_quat('Z','Y').to_euler()
    new=[o for o in C.scene.objects if o not in before]
    M4=Matrix.Translation(where)@Matrix.Rotation(turn,4,'Z')@Matrix.Scale(scale,4)
    fo=[]
    if fz:
        fo.append(fuzz(H,int(170000*fz),.0014,fibre('fzh',(.17,.30,.48)),seed=1)); fo.append(fuzz(B,int(90000*fz),.0013,fibre('fzj',(.06,.11,.20)),seed=2)); fo.append(fuzz([o for o in new if o.name.startswith('hand') or o.name.startswith('face')],int(22000*fz),.0006,fibre('fzs',(.78,.58,.45)),rad=.000018,seed=3))
        fo.append(fuzz([o for o in new if o.name.split('.')[0] in('band','tail','belt','btail','knot','knot2')],int(9000*fz),.0013,fibre('fzl',(.85,.84,.80)),rad=.000018,seed=4))
    onto(new+fo,M4); return new+fo
if __name__=='__main__':
    s=reset(); kit.C=bpy.context; globals()['C']=bpy.context; s.view_settings.look='AgX - Medium High Contrast'
    ninja(fz=float(sys.argv[3]) if len(sys.argv)>3 else .4,turn=math.radians(float(sys.argv[2])) if len(sys.argv)>2 else 0)
    g=mat('g',(.72,.71,.68),.8); box((-2,-1,-.05),(2,2,0),g,0)
    world((.75,.82,.92),.55); area((-.45,-.35,.55),(0,0,.1),.35,5.5,(1,.96,.9)); area((.4,.45,.35),(0,0,.1),.25,3,(.8,.9,1))
    cam((0,-.62,.13),(0,0,.092),85,dof=(.6,8)); s.view_settings.exposure=.2
    shoot(sys.argv[1],900,900,64)
