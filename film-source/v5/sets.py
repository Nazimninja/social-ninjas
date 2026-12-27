"""The two places, the phone, and the bookings board."""
from car import *
from desk import phone as mkphone, PW,PH
import desk
LAY=dict(w=dict(PX=.262,PY=-.085,SX=.040,SY=.42,CX=.010,CZ=.330),p=dict(PX=.108,PY=-.085,SX=-.020,SY=.40,CX=-.012,CZ=.315))
def grp(name,f,*a):
    b=set(bpy.data.objects); r=f(*a); e=link(bpy.data.objects.new(name,None))
    for o in bpy.data.objects:
        if o not in b and o is not e and not o.parent: o.parent=e
    return e,r
def phoneset(st):
    sm,cor=mkphone((0,0,0),0,math.radians(8)); tl,tr,br,bl=[Vector(c) for c in cor]; n=(tr-tl).cross(bl-tl).normalized(); n=n if n.y<0 else -n
    m=bpy.data.materials.new('scrimg'); m.use_nodes=True; nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.002,.003,.005,1); b.inputs['Roughness'].default_value=.35; b.inputs['Specular IOR Level'].default_value=.12; nt.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.05; t.extension='EXTEND'; st.tex=t
    w_,h_=(br-bl).length,(tl-bl).length; R_=.0088; UV=[]
    for cx,cy,a0 in((w_-R_,R_,-90),(w_-R_,h_-R_,0),(R_,h_-R_,90),(R_,R_,180)):
        for k in range(13): a=math.radians(a0+90*k/12); UV.append(((cx+R_*math.cos(a))/w_,(cy+R_*math.sin(a))/h_))
    o=mesh('scrp',[bl+(br-bl)*u+(tl-bl)*v+n*.0004 for u,v in UV],[tuple(range(len(UV)))],m); l=o.data.uv_layers.new(name='uv')
    for i,q in enumerate(UV): l.data[i].uv=q
    return o
def setscreen(st,path):
    im=bpy.data.images.load(path); old=st.tex.image; st.tex.image=im
    if old: bpy.data.images.remove(old)
def board(kind):
    W,Hh=.27,.215; fr=mat('bfr',(.028,.062,.125),.6); wh=mat('bwh',(.80,.79,.77),.7); 
    def im(n):
        m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(f'scr/{n}.png')); b=m.node_tree.nodes['Principled BSDF']; m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.7; return m
    box((-W/2-.006,.004,-Hh/2-.006),(W/2+.006,.012,Hh/2+.006),fr,.003); hd=mesh('hd',[(-W/2,.0035,Hh/2-.057),(W/2,.0035,Hh/2-.057),(W/2,.0035,Hh/2),(-W/2,.0035,Hh/2)],[(0,1,2,3)],im('head')); l=hd.data.uv_layers.new(name='u')
    for i,q in enumerate(((0,0),(1,0),(1,1),(0,1))): l.data[i].uv=q
    on=im('cal_'+kind); T=[]; cw,ch=W/6,(Hh-.062)/4
    for r in range(4):
        for c in range(6):
            w,h=cw*.45,ch*.44; o=mesh('tile',[(-w,-.002,-h),(w,-.002,-h),(w,-.002,h),(-w,-.002,h),(-w,.002,-h),(w,.002,-h),(w,.002,h),(-w,.002,h)],[(0,1,2,3),(5,4,7,6),(4,5,1,0),(3,2,6,7),(1,5,6,2),(4,0,3,7)],wh); o.data.materials.append(on); o.data.polygons[1].material_index=1; l=o.data.uv_layers.new(name='u')
            u0,u1=c/6+.004,(c+1)/6-.004; v1=1-r*.25-.004; v0=v1-.242
            # the blue side is seen after turning about the level axis, so its picture is stored upside down
            for i,q in zip(range(4,8),((u1,v1),(u0,v1),(u0,v0),(u1,v0))): l.data[i].uv=q
            o.location=(-W/2+cw*(c+.5),0,Hh/2-.060-ch*(r+.5)); T.append(o)
    for s in(-1,1): tube([(s*.10,.008,Hh/2),(s*.10,.008,Hh/2+.6)],.0012,fr,'cord',2)
    return T
def clinic(SX,SY):
    wh=mat('c_wh',(.80,.80,.79),.45); pad=mat('c_pad',(.20,.36,.53),.55,'fabric',.6,.1); st_=mat('c_st',(.70,.73,.76),.22,metal=1); tow=mat('c_tow',(.82,.81,.78),.95,'boucle',3,.4,sheen=.3); nav=mat('c_nv',(.03,.07,.14),.5); gl=mat('c_gl',(.55,.72,.85),.08); lt=mat('c_lt',(1,1,1),.4,emit=((.96,.98,1),0)); sg=mat('c_sg',(.18,.38,.60),.4,emit=((.20,.42,.68),0))
    # treatment chair: base, column, seat, leg rest, back rest, head pillow, paper roll
    lathe([(0,0),(.052,0),(.052,.006),(.046,.010),(0,.010)],st_,(SX,SY,0),64); lathe([(.016,.01),(.016,.055),(0,.055)],wh,(SX,SY,0),40); box((SX-.062,SY-.034,.052),(SX+.058,SY+.034,.060),wh,.003)
    for (a,b,cz,ang,L_) in((SX-.004,0,.0705,0,.120),(SX-.108,0,.0625,-14,.100),(SX+.094,0,.106,54,.118)):
        o=pillow(L_,.076,.026,pad,(a,SY,cz),(0,math.radians(-ang) if ang>0 else math.radians(-ang*.0-8*1),0),seed=ang,p=10,n=28)
    o=pillow(.034,.062,.018,tow,(SX+.120,SY,.152),(0,math.radians(-54),0),seed=3,p=5,n=20); o=pillow(.062,.078,.006,tow,(SX-.118,SY,.080),(0,math.radians(-8),0),seed=5,p=12,n=20)
    for s in(-1,1): box((SX-.02,SY+s*.043-.005,.084),(SX+.055,SY+s*.043+.005,.092),nav,.003); box((SX+.012,SY+s*.043-.003,.055),(SX+.020,SY+s*.043+.003,.086),st_,.001)
    # lamp on an arm
    lx,ly=SX-.155,SY+.09; lathe([(0,0),(.034,0),(.034,.006),(0,.008)],st_,(lx,ly,0),48); tube([(lx,ly,.005),(lx,ly,.205)],.0035,st_,'pole'); P=[(lx,ly,.205),(lx+.055,ly-.02,.262),(lx+.125,ly-.05,.222)]; tube(P,.0032,st_,'arm'); 
    for p in P[:2]: lathe([(0,-.006),(.006,-.004),(.006,.004),(0,.006)],nav,p,24)
    h=lathe([(0,.012),(.018,.012),(.036,.004),(.038,-.004),(.034,-.004),(0,.002)],wh,(lx+.135,ly-.055,.212),64); h.rotation_euler=(.25,.35,0); d=lathe([(0,-.0035),(.032,-.0035)],lt,(lx+.135,ly-.055,.212),64); d.rotation_euler=(.25,.35,0); lp=area((lx+.142,ly-.062,.200),(SX,SY,.06),.05,0,(1,.98,.94))
    # trolley with tray and jars
    tx,ty=SX+.205,SY-.02
    for z in(.012,.052,.092): box((tx-.036,ty-.028,z),(tx+.036,ty+.028,z+.004),st_ if z>.09 else wh,.0015)
    for a in(-1,1):
        for b in(-1,1): tube([(tx+a*.034,ty+b*.026,.004),(tx+a*.034,ty+b*.026,.112)],.0018,st_,'leg')
    for i,(dx,hh,m) in enumerate(((-.022,.034,gl),(-.002,.026,wh),(.018,.040,nav))): lathe([(0,0),(.0085,0),(.009,.002),(.009,hh*.72),(.0055,hh*.8),(.0055,hh),(0,hh)],m,(tx+dx,ty,.096),40)
    for i in range(3): r=lathe([(0,-.022),(.0095,-.022),(.0105,-.018),(.0105,.018),(.0095,.022),(0,.022)],tow,(tx-.018+.018*i,ty,.066),32); r.rotation_euler=(math.pi/2,0,0)
    # sign: a plain plus
    sx,sz=SX+.10,.345
    lathe([(0,-.007),(.040,-.007),(.042,-.005),(.042,.007),(0,.007)],wh,(sx,.955,sz),64).rotation_euler=(math.pi/2,0,0); 
    for a,b in((.026,.0085),(.0085,.026)): box((sx-a,.940,sz-b),(sx+a,.950,sz+b),sg,.001)
    # plant
    pot=mat('c_pot',(.70,.70,.69),.7,'plaster',6,.3); px=SX-.190; lathe([(0,0),(.024,0),(.032,.052),(.030,.055),(.027,.050),(0,.046)],pot,(px,SY+.18,0),48); tree((px,SY+.18,.045),.26,mat('bark',(.16,.12,.09),.9),mat('lv',(.075,.14,.10),.5,trans=.3),seed=7,leaves=260,spread=.5,lsize=.013,trunk=.003,depth=3)
    return dict(lamp=lp,disc=lt,sign=sg)
class Curtain:
    """a clinic curtain on a rail"""
    def __init__(s,x0,x1,y,h):
        s.x0,s.x1,s.y,s.h=x0,x1,y,h; s.nu,s.nv=300,26; m=mat('cur',(.62,.64,.64),.92,'fabric',1.2,.15,(.55,.575,.585),sheen=.25,trans=.22); nu,nv=s.nu,s.nv
        s.o=mesh('curtain',np.zeros(((nu+1)*(nv+1),3)),[(i*(nv+1)+j,(i+1)*(nv+1)+j,(i+1)*(nv+1)+j+1,i*(nv+1)+j+1) for i in range(nu) for j in range(nv)],m,True); s.o.data.attributes.new('velocity','FLOAT_VECTOR','POINT')
        st_=mat('rail',(.70,.73,.76),.25,metal=1); s.rail=tube([(x0-.05,y,h+.006),(x1+.8,y,h+.006)],.0035,st_,'rail'); s.rings=[lathe([(.0058*math.cos(a)+.0,.0058*math.sin(a)) for a in np.linspace(0,6.28,20)],st_,(0,0,0),12,'ring') for _ in range(0)]
    def pts(s,L,dz):
        """L(h): x of the free edge at height h (0 floor..1 rail)"""
        u=np.linspace(0,1,s.nu+1)[:,None]; v=np.linspace(0,1,s.nv+1)[None,:]; xl=np.array([L(q) for q in v[0]])[None,:]; w=(s.x1-xl); W0=(s.x1-s.x0); sq=np.clip(w/W0,.12,1.05); amp=.0065+.020*(1-sq); ph=u*15*2*math.pi+.7*np.sin(u*9+v*1.3); x=xl+w*(u+.006*np.sin(ph*2)*sq); y=s.y+np.sin(ph)*amp*(1.12-.35*v)+.004*np.sin(u*5+v*3); z=.012+(s.h-.012)*v+dz; return np.stack([x+0*v,y,z+0*u],2).reshape(-1,3)
    def set(s,f,dt=1/240):
        a,b=f(0),f(dt); s.o.data.vertices.foreach_set('co',a.astype(np.float32).ravel()); s.o.data.attributes['velocity'].data.foreach_set('vector',((b-a)/dt).astype(np.float32).ravel()); s.o.data.update()
