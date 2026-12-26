"""A made-up car: no maker, no badge, no plate. Built in metres (4.6 m long, nose to -x), scaled down when placed."""
from stage import *
def spl(P,x):
    """smooth curve through points (x,y..) sampled at x"""
    P=np.array(P,float); X=P[:,0]; Y=P[:,1:]; n=len(X); h=np.diff(X); d=np.diff(Y,axis=0)/h[:,None]; m=np.zeros_like(Y); m[0]=d[0];m[-1]=d[-1]
    for i in range(1,n-1):
        w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1]; s=d[i-1]*d[i]; m[i]=np.where(s>0,(w1+w2)/(w1/np.where(d[i-1]==0,1e-9,d[i-1])+w2/np.where(d[i]==0,1e-9,d[i])),0)
    x=np.atleast_1d(np.clip(x,X[0],X[-1])); i=np.clip(np.searchsorted(X,x)-1,0,n-2); t=((x-X[i])/h[i])[:,None]; H=h[i][:,None]
    r=(2*t**3-3*t**2+1)*Y[i]+(t**3-2*t**2+t)*H*m[i]+(-2*t**3+3*t**2)*Y[i+1]+(t**3-t**2)*H*m[i+1]; return r[:,0] if r.shape[1]==1 else r
F_,B_=-2.30,2.32; WX=(-1.44,1.42); WR=.352
wid=lambda x:spl([(-2.30,.60),(-2.24,.73),(-2.08,.83),(-1.75,.895),(-1.35,.925),(-.6,.905),(.2,.905),(.9,.925),(1.4,.945),(1.85,.905),(2.15,.82),(2.32,.66)],x)
deck=lambda x:spl([(-2.30,.56),(-2.24,.635),(-2.1,.69),(-1.7,.775),(-1.2,.855),(-.8,.915),(0,.945),(.9,.965),(1.5,.985),(1.95,.985),(2.2,.955),(2.32,.86)],x)
sill=lambda x:spl([(-2.30,.30),(-2.2,.215),(-1.9,.185),(0,.20),(1.9,.215),(2.2,.27),(2.32,.40)],x)
roof=lambda x:spl([(-1.02,.885),(-.80,1.005),(-.45,1.185),(-.05,1.318),(.35,1.372),(.75,1.350),(1.2,1.255),(1.6,1.125),(1.98,.975)],x)
gw=lambda x:spl([(-1.02,.60),(-.8,.735),(-.3,.79),(.4,.80),(1.0,.775),(1.5,.70),(1.98,.50)],x)
def section(x):
    w,d,s=wid(x)[0],deck(x)[0],sill(x)[0]; m=s+(d-s)*.46; sh=s+(d-s)*.80
    return [(w*.90,s),(w*.955,s+(m-s)*.22),(w*.985,s+(m-s)*.55),(w*1.0,m),(w*.988,m+(sh-m)*.5),(w*.978,sh),(w*.93,d-.028),(w*.86,d-.004),(w*.70,d+.012),(w*.38,d+.026),(0,d+.030)]
def crv(P,n):
    P=np.array(P,float); L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]); return spl(np.concatenate([L[:,None],P],1),np.linspace(0,L[-1],n))
def bodypt(x,v,off=0,side=1):
    c=crv(section(x),120); i=min(118,max(1,int(v*119))); p=c[i]; t=c[i+1]-c[i-1]; n=np.array([-t[1],t[0]]); n=n/np.linalg.norm(n); n=n if n[0]>0 or n[1]>0 else -n; p=p+n*off; return Vector((x,side*p[0],p[1]))
def loft(xs,sec,m,n,name,cap=True):
    V=[];F=[]; k=2*n-1
    for x in xs:
        c=crv(sec(x),n); 
        for y,z in c: V.append((x,y,z))
        for y,z in c[-2::-1]: V.append((x,-y,z))
    for i in range(len(xs)-1):
        for j in range(k-1): F.append((i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j))
    if cap: F.append(tuple(range(k)));F.append(tuple(range((len(xs)-1)*k,len(xs)*k))[::-1])
    o=mesh(name,V,F,m,True); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth(); return o
def car(loc=(0,0,0),yaw=0,k=.0785,paint=(.012,.050,.135)):
    before=set(C_().scene.objects)
    P=bpy.data.materials.new('paint'); P.use_nodes=True; N=P.node_tree.nodes; b=N['Principled BSDF']; b.inputs['Base Color'].default_value=(*paint,1); b.inputs['Metallic'].default_value=0; b.inputs['Roughness'].default_value=.6; b.inputs['Specular IOR Level'].default_value=.1; b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.03
    gl=mat('cgl',(.008,.012,.018),.03,spec=.9); blk=mat('cbk',(.012,.013,.016),.55); trim=mat('ctr',(.03,.034,.04),.3); al=mat('cal',(.62,.65,.69),.24,metal=1); dal=mat('cda',(.20,.22,.25),.3,metal=1); rub=mat('crb',(.018,.018,.020),.8); led=mat('led',(.9,.95,1),.3,emit=((.86,.94,1),3.2)); red=mat('cred',(.10,.02,.03),.15); 
    e=np.concatenate([F_+.30*(1-np.cos(np.linspace(0,math.pi/2,14))),np.linspace(F_+.32,B_-.32,90),B_-.30*(1-np.cos(np.linspace(math.pi/2,0,14)))]); body=loft(e,section,P,40,'cbody'); body.data.materials.append(blk); body['x']=1
    # wheel arches cut out of the body
    for x in WX:
        cy=lathe([(0,-1.2),(.392,-1.2),(.392,1.2),(0,1.2)],blk,(0,0,0),72,'cut'); cy.rotation_euler=(math.pi/2,0,0); cy.location=(x,0,WR+.004); cy.hide_render=True; cy.display_type='WIRE'; cy.data.materials.clear(); cy.data.materials.append(P); cy.data.materials.append(blk); [setattr(f,'material_index',1) for f in cy.data.polygons]; md=body.modifiers.new('b','BOOLEAN'); md.object=cy; md.solver='EXACT'; md.material_mode='INDEX'
        w=lathe([(.0,-.72),(.391,-.72),(.391,.72),(0,.72)],blk,(0,0,0),64,'well'); w.rotation_euler=(math.pi/2,0,0); w.location=(x,0,WR+.004); w.scale=(1,1,1)
        lip=[]
        for q in range(41):
            a=math.radians(-12+204*q/40); xx=x+.394*math.cos(a);zz=WR+.004+.394*math.sin(a); lip.append((xx,zz))
        for s in(-1,1):
            pts=[]
            for xx,zz in lip:
                c=crv(section(xx),120); i=int(np.argmin(abs(c[:,1]-zz)[:90])); pts.append(Vector((xx,s*(c[i,0]+.002),zz)))
            tube(pts,.007,trim,'lip',3)
    # glass house, with a painted line over the windows
    def gsec(x):
        w,r,d=gw(x)[0],roof(x)[0],min(deck(x)[0],roof(x)[0])-.03; q=(r-d); return [(w+.02,d),(w,d+q*.10),(w*.945,d+q*.45),(w*.865,d+q*.80),(w*.78,d+q*.955),(w*.58,r),(w*.3,r+.012),(0,r+.016)]
    G=loft(np.linspace(-1.02,1.98,140),gsec,gl,60,'cglass'); G.data.materials.append(P); G.data.materials.append(trim); k_=2*60-1
    for f in G.data.polygons:
        if f.loop_total!=4: f.material_index=1; continue
        i=f.index//(k_-1); q=f.index%(k_-1); v=(min(q,k_-2-q)+.5)/59; x=-1.02+3.0*(i+.5)/139
        lo,hi=.655,.735+.03*sst((abs(x-.5)-.4)/.9); top=v>=hi; side=v<lo; ang=.22*(v/.65)
        if side: f.material_index=2 if abs(x-.40-ang*.35)<.035 else (0 if (-.93+ang*.0<x<1.52+.0*v) else 1)
        elif not top: f.material_index=1
        else: ws=-.10-.10*(1-v)*0+.10*((v-hi)/(1-hi)); rw=1.12-.06*((v-hi)/(1-hi)); f.material_index=0 if (x<ws-.03 or x>rw) else 1
    for s in(-1,1):
        # belt line
        tube([Vector((x,s*(gw(x)[0]+.022),deck(x)[0]+.004)) for x in np.linspace(-.86,1.85,40)],.009,al,'belt_',3)
        # doors: thin gaps
        def gap(pts): tube([bodypt(x,v,.0008,s) for x,v in pts],.0052,blk,'gap',2)
        L=lambda a,b,n=16:[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)]
        gap(L((-.80,.10),(-.86,.52))); gap(L((.38,.10),(.40,.53))); gap(L((1.16,.36),(1.24,.53)));gap(L((-.80,.10),(.92,.10),40)); gap(L((.92,.10),(1.16,.36)))
        for x0 in(.10,.96): tube([bodypt(x0+.16*t,.425,.004,s) for t in np.linspace(0,1,6)],.011,al,'hnd',3)
        # hood gap
        tube([bodypt(x,.70,.0008,s) for x in np.linspace(-2.02,-.95,24)],.0045,blk,'gap',2)
        # lights: slim dark glass with one line of light, flush with the body
        def patch(x0,x1,vc,hv,m_,off,n=26):
            V=[];F=[]
            for q in range(n+1):
                t=q/n; hh=hv*(.35+.65*math.sin(math.pi*min(1,.10+t*.80))**.8)
                for r in range(7): V.append(bodypt(x0+(x1-x0)*t,vc(t)+hh*(r/3-1),off,s))
            for q in range(n):
                for r in range(6): F.append((q*7+r,q*7+r+1,(q+1)*7+r+1,(q+1)*7+r))
            mesh('patch',V,F,m_,True).visible_shadow=False
        patch(-2.27,-1.86,lambda t:.545+.045*t,.040,gl,.0035); patch(-2.255,-1.90,lambda t:.562+.045*t,.0075,led,.0055)
        pts=[bodypt(2.27-.26*t,.56,-.006,s) for t in np.linspace(0,1,12)]; tube(pts,.020,red,'tail_',4)
        # mirror
        mv=lathe([(max(0,math.cos(q))*.075,math.sin(q)*.115) for q in[math.radians(-90+180*i/20) for i in range(21)]],P,(-.63,s*.965,1.0),32,'mir'); mv.rotation_euler=(math.radians(90)*1,0,math.radians(6*s)); mv.scale=(1,.85,1); tube([(-.62,s*.82,.955),(-.62,s*.92,.985)],.018,trim,'mst',3)
        tube([bodypt(x,.035,.004,s) for x in np.linspace(-.95,.95,24)],.016,trim,'side',3)
    # front: low air intake and a fine line, nothing that belongs to a maker
    tube([Vector((-2.285-.0+.10*(abs(y)/.62)**3,y,.335)) for y in np.linspace(-.62,.62,31)],[.052*(1-.55*(abs(y)/.62)**4) for y in np.linspace(-.62,.62,31)],blk,'int',5)
    tube([Vector((-2.292+.075*(abs(y)/.60)**3,y,.548)) for y in np.linspace(-.60,.60,31)],.0055,led,'ln',3)
    # wheels
    wh=[]
    for x in WX:
        for s in(-1,1):
            g=[]; y=s*.79
            g.append(lathe([(.245,-.105),(.30,-.115),(.335,-.108),(.350,-.085),(.352,0),(.350,.085),(.335,.108),(.30,.115),(.245,.105)],rub,(0,0,0),96,'ty')); g.append(lathe([(.250,-.10),(.262,-.104),(.262,.104),(.250,.10),(.236,.085),(.232,-.09)],al,(0,0,0),96,'rim')); g.append(lathe([(0,-.02),(.17,-.02),(.17,.0),(0,.0)],dal,(0,0,0),64,'disc'))
            for q in range(10):
                a=q*math.pi/5; n=9; V=[];F=[]
                for i in range(n):
                    t=i/(n-1); r=.045+.200*t; wd=.030-.010*t+.008*(t>.95); z=.072-.030*math.sin(math.pi*t*.9)+.012*t; tw=a+.10*t
                    for dx,dz in((-wd,0),(-wd*.7,.010),(wd*.7,.010),(wd,0),(wd*.6,-.03),(-wd*.6,-.03)): V.append((r*math.cos(tw)-dx*math.sin(tw),r*math.sin(tw)+dx*math.cos(tw),z+dz))
                for i in range(n-1):
                    for j in range(6): F.append((i*6+j,(i+1)*6+j,(i+1)*6+(j+1)%6,i*6+(j+1)%6))
                g.append(mesh('sp',V,F,al,True))
            g.append(lathe([(.056,.04),(.056,.078),(.046,.088),(0,.090)],dal,(0,0,0),40,'hub'))
            em=link(bpy.data.objects.new('wheel',None)); em.location=(x,y,WR); em.rotation_euler=(-s*math.pi/2,0,0); em['side']=s
            for o in g: o.parent=em
            wh.append(em)
    root=link(bpy.data.objects.new('car',None)); hull=link(bpy.data.objects.new('hull',None)); hull.parent=root
    for o in C_().scene.objects:
        if o in before or o in(root,hull) or o.parent: continue
        o.parent=root if o in wh else hull
    root.location=loc; root.rotation_euler=(0,0,yaw); root.scale=(k,)*3; root['wh']=1
    return root,hull,wh
def C_(): return bpy.context
if __name__=='__main__':
    st=Stage(False,1100,cycles=True,paper=False,fz=False); st.star.hide_render=True; st.lights(1)
    root,hull,wh=car((.10,.10,0),math.radians(24))
    for o in bpy.data.objects:
        if o.name.startswith('N_'): o.hide_render=True
    st.view(.10,.06,.46,.10,fx=.10,focus=.0); st.shot('out/car1.jpg',40,blur=False)
    root.rotation_euler=(0,0,math.radians(12)); st.view(.02,.045,.20,.16,fx=.02); st.shot('out/car2.jpg',40,blur=False)
