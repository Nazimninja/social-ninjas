"""The strip of face you see: brow, nose bridge, real eyelids over real eyeballs, lashes, brows. And hood, mask, headband."""
from gear import *
def skinmat():
    m=bpy.data.materials.new('skin'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=55; n.inputs['Detail'].default_value=6; L.new(tc.outputs['Object'],n.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.7; r.color_ramp.elements[0].color=(.120,.060,.038,1); r.color_ramp.elements[1].color=(.215,.118,.076,1); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.50; b.inputs['Specular IOR Level'].default_value=.38; b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Radius'].default_value=(.008,.003,.0015); b.inputs['Subsurface Scale'].default_value=.35
    v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=1100; L.new(tc.outputs['Object'],v.inputs['Vector']); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.22; bp.inputs['Distance'].default_value=.0004; L.new(v.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return m
def eyemat():
    m=bpy.data.materials.new('eye'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; a=N.new('ShaderNodeAttribute'); a.attribute_name='iris'; r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=0; e[0].color=(.002,.002,.003,1); e[1].position=1; e[1].color=(.40,.37,.345,1)
    for p,c in((.155,(.002,.002,.003)),(.185,(.060,.075,.085)),(.33,(.050,.070,.085)),(.40,(.012,.015,.020)),(.435,(.30,.275,.26)),(.60,(.50,.47,.445))): q=e.new(p); q.color=(*c,1)
    L.new(a.outputs['Fac'],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.25; b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.02; b.inputs['Subsurface Weight'].default_value=.0; return m
EX,ER=.0325,.0122
def lid(x,op=1.0):
    """upper and lower edge of the opening, x from the eye's middle towards the outside"""
    u=np.clip(x/.0148,-1,1); t=.0016*u; up=.0044*op*(1-np.abs(u-.08*(1-u*u))**2.3); lo=-.0034*op*(1-np.abs(u+.10*(1-u*u))**2.6); return up+t,lo+t
def depth(x,z,frown):
    a=np.abs(x); d=.0088*(a/.030)**1.75; d=d-.0085*np.exp(-(x/.0088)**2)*np.clip(1.0-(z-.002)*22,.55,1.9); bz=.0205+.10*(a-.03)-.45*np.maximum(0,.022-a)*frown; d=d-.0072*np.exp(-((z-bz)/.0082)**2)*np.exp(-((a-.032)/.026)**4)-.0025*frown*np.exp(-((a-.010)/.007)**2-((z-.017)/.008)**2); d=d+.0050*np.exp(-((a-.031)/.018)**2-((z-.0095)/.0062)**2)+.0045*np.exp(-((a-.0165)/.0065)**2-((z-.002)/.009)**2); d=d-.0030*np.exp(-((a-.036)/.017)**2-((z+.024)/.011)**2)+.0008*np.exp(-((a-.028-(z+.013)*.9)/.012)**2-((z+.0125)/.0022)**2); return d+46*np.maximum(0,a-.046)**2+14*np.maximum(0,z-.024)**2
def eyes(place,m,k=1,frown=.8,op=.86,gaze=(0,0),style=0):
    """place(P): from face space (x, -out, z) to the world"""
    sk,ey=m['skin'],m['eye']; nx,nz=620,300; X=np.linspace(-.067,.067,nx); Z=np.linspace(-.034,.037,nz); XX,ZZ=np.meshgrid(X,Z,indexing='ij'); D=depth(XX,ZZ,frown); a=np.abs(XX)-EX; ce=depth(np.array([EX]),np.array([0.]),frown)[0]+.0118; r=np.hypot(a,ZZ-.0002); RL=ER+.0024; ball=np.where(r<RL*.98,ce-np.sqrt(np.maximum(RL**2-r**2,0)),9.); 
    # lids swell over the eyeball and sink into the face around it
    K=.0032; h=np.clip(.5+.5*(D-ball)/K,0,1); mask=np.clip(1-(np.maximum(np.abs(a)/.0185,np.abs(ZZ)/.0105))**4,0,1); SM=D*(1-h)+ball*h-K*h*(1-h); D=np.where(ball<8,D*(1-mask)+SM*mask,D)
    up,lo=lid(a,op); cr=up+.0042+.0010*(1-(a/.015)**2); D=D+.0011*np.exp(-((ZZ-cr)/.00075)**2)*(np.abs(a)<.0165)*np.clip(1-(np.abs(a)/.0165)**6,0,1)
    rr=np.minimum(r,ER*.99); D=np.where(r<ER*.97,np.minimum(D,ce-np.sqrt((ER+.0013)**2-rr**2)),D)
    D+= .00025*np.vectorize(lambda x,z:rnd(x*160,z*160,3))(XX[::4,::4],ZZ[::4,::4]).repeat(4,0).repeat(4,1)[:nx,:nz]
    P=np.stack([XX,D,ZZ],2).reshape(-1,3); hole=((ZZ<up)&(ZZ>lo)&(np.abs(a)<.0148)).reshape(-1); F=[]; hh=hole.reshape(nx,nz); ii,jj=np.nonzero(~(hh[:-1,:-1]&hh[1:,:-1]&hh[1:,1:]&hh[:-1,1:])); F=[(i*nz+j,(i+1)*nz+j,(i+1)*nz+j+1,i*nz+j+1) for i,j in zip(ii.tolist(),jj.tolist())]
    # snap the rim of the hole to the exact lid edge
    zf=ZZ.reshape(-1); uf=up.reshape(-1); lf=lo.reshape(-1); mid=(uf+lf)/2; zf2=np.where(hole,np.where(zf>mid,uf,lf),zf); P[:,2]=zf2
    o=mesh('face',place(P*k),F,sk,True); fd=lambda x,z:np.array([ce-math.sqrt(max(1e-9,RL**2-min(RL**2*.98,(abs(x)-EX)**2+z*z)))])[0]
    lash=mat('lash',(.006,.005,.005),.6); wet=mat('wet',(.16,.075,.055),.22,spec=.5); R=random.Random(3)
    for s in(-1,1):
        T_=np.linspace(-.0148,.0148,40)
        for w,(col,rad) in enumerate(((lash,.00062),(wet,.00050))): e=lid(T_,op)[w]; tube([place(np.array([[s*(EX+t),fd(EX+t,z)-.0000,z]])*k)[0] for t,z in zip(T_,e)],[rad*k*(1 if abs(t)<.013 else .7) for t in T_],col,'rim',3)
        cv=bpy.data.curves.new('lashes','CURVE'); cv.dimensions='3D'; cv.bevel_depth=1; cv.bevel_resolution=1
        def hair(pts,r0):
            sp=cv.splines.new('POLY'); sp.points.add(len(pts)-1); W=place(np.array(pts)*k)
            for i,p in enumerate(W): sp.points[i].co=(*p,1); sp.points[i].radius=r0*k*(1-i/(len(pts)-.7))
        for _ in range(95): t=R.uniform(-.0132,.0147); z=lid(np.array([t]),op)[0][0]; y=fd(EX+t,z); l=R.uniform(.004,.0068)*(.75+.35*(t/.0148)); sw=(t/.0148)*.45+R.uniform(-.12,.12); hair([(s*(EX+t+sw*l*q),y-l*.85*q,z-l*.10*q+l*.42*q*q) for q in(0,.35,.7,1)],.00013)
        for _ in range(520):
            q=R.random(); xx=.0115+.040*q; bz=.0195+.11*(xx-.03)-.42*max(0,.022-xx)*frown+(.0022*math.sin(q*math.pi)); th=.0042*(1-q**2.2)*(.55+.45*min(1,q*5)); zz=bz+R.uniform(-1,1)*th; l=R.uniform(.005,.0085)*(1-.3*q); an=R.uniform(-.1,.25)+(.9*(1-q)**4)-.25*q*(1 if zz>bz else -.6); y=lambda x,z:depth(np.array([x]),np.array([z]),frown)[0]
            hair([(s*(xx+l*u*math.cos(an)),y(xx+l*u*math.cos(an),zz+l*u*math.sin(an))-.0002-.0010*math.sin(u*2.4),zz+l*u*math.sin(an)) for u in(0,.33,.66,1)],.00014)
        cv.materials.append(lash); link(bpy.data.objects.new('hairs',cv))
        # eyeball looking along gaze
        n=72; g=un(V(gaze[0],-1,gaze[1])); VV,FF=ell((0,0,0),(ER,ER,ER),n=n); VV=np.array(VV); c=VV@g/ER; bul=np.clip((c-math.cos(.50))/(1-math.cos(.50)),0,1); VV=VV+g*(bul**1.0)[:,None]*.0011; e=mesh('eyeball',place((VV+V(s*EX,ce,0))*k),FF,ey,True); at=e.data.attributes.new('iris','FLOAT','POINT'); at.data.foreach_set('value',(np.arccos(np.clip(c,-1,1))/1.0).astype(np.float32))
    return o
