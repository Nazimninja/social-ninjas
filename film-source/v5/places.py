"""New places for the next demos. Restaurant: a table for two under two lamps. Only the set, no acting yet.
python places.py restaurant <w|p> <width> <out.jpg> [spp]   one still, to judge the look"""
import sys; from sets import *
def part(b,name):
    e=link(bpy.data.objects.new(name,None))
    for o in list(bpy.data.objects):
        if o not in b and o is not e and not o.parent: o.parent=e
    return e
def restaurant(SX,SY):
    wood=mat('r_wd',(.26,.140,.070),.45); br=mat('r_br',(.62,.44,.22),.28,metal=1); cl=mat('r_cl',(.80,.79,.77),.9,'fabric',.9,.12,sheen=.2); wh=mat('r_wh',(.82,.82,.80),.18); nav=mat('r_nv',(.030,.070,.140),.35); gl=mat('r_gl',(.55,.68,.80),.0); q_=gl.node_tree.nodes['Principled BSDF']; q_.inputs['Alpha'].default_value=.09; q_.inputs['Roughness'].default_value=.04; leaf=mat('r_lf',(.05,.12,.05),.5,trans=.3); bulb=mat('r_bu',(1,1,1),.4,emit=((1,.80,.55),6)); seat=mat('r_se',(.13,.29,.47),.7,'fabric',.7,.1); nood=mat('r_no',(.72,.50,.22),.4);
    H=.098; R=.098; b0=set(bpy.data.objects)
    # table: foot, post, top, and a cloth that hangs in soft folds
    lathe([(0,0),(.045,0),(.045,.004),(.012,.010),(.007,.020),(.007,H),(0,H)],nav,(SX,SY,0),64); lathe([(0,H-.004),(R-.004,H-.004),(R-.004,H),(0,H)],wood,(SX,SY,0),96)
    n,m=240,30; V=[];F=[]
    for i in range(n):
        a=2*math.pi*i/n; fold=.5+.5*math.sin(a*9+.8*math.sin(a*2)); sq=1/max(abs(math.cos(a+.4)),abs(math.sin(a+.4))); drop=.026+.022*(sq-1)/.414
        for j in range(m+1):
            u=j/m; r=u*R*1.0/.70 if u<.70 else R; z=0
            if u>=.70: v=(u-.70)/.30; r=R+.0035+v**.8*(.010*fold*(.4+v)+.002); z=-drop*v
            V.append((SX+r*math.cos(a),SY+r*math.sin(a),H+.0022+z-(.0014 if u>=.70 else 0)))
    for i in range(n):
        for j in range(m): k=(i+1)%n; F.append((i*(m+1)+j,k*(m+1)+j,k*(m+1)+j+1,i*(m+1)+j+1))
    mesh('cloth',V,F,cl,True).modifiers.new('s','SOLIDIFY').thickness=.0007
    top=H+.0026
    P_={}
    # chairs: seat, four legs, bent back
    def chair(cx,cy,ang):
        b=set(bpy.data.objects); lathe([(0,.066),(.029,.066),(.032,.069),(.031,.075),(.022,.078),(0,.079)],seat,(0,0,0),64); lathe([(.027,.061),(.033,.061),(.033,.068),(.027,.068)],wood,(0,0,0),64)
        for s in(-1,1): tube([(s*.021,-.021,.064),(s*.027,-.029,0)],.0026,wood,'leg'); tube([(s*.024,.018,0),(s*.024,.020,.064),(s*.026,.030,.105),(s*.022,.036,.140),(s*.010,.039,.156),(0,.0395,.158)],.0028,wood,'bk')
        tube([(-.015,.026,.075),(-.016,.032,.110),(-.010,.036,.134),(0,.037,.140),(.010,.036,.134),(.016,.032,.110),(.015,.026,.075)],.0020,wood,'bk2'); lathe([(.0255,.028),(.0275,.028),(.0275,.031),(.0255,.031)],wood,(0,0,0),48)
        e=part(b,'ch'); e.location=(cx,cy,0); e.rotation_euler=(0,0,ang); return e
    # on the table: two bowls, glasses, a small vase with green, chopsticks
    for dx,dy in((-.046,-.022),(.040,-.030)):
        p=(SX+dx,SY+dy,top); lathe([(0,0),(.030,0),(.034,.0022),(.033,.0028),(0,.0016)],wh,p,64); lathe([(0,.0018),(.010,.0018),(.011,.004),(.021,.010),(.0245,.0180),(.0235,.0182),(.0200,.011),(0,.007)],nav,p,72); lathe([(0,.0142),(.0215,.0142)],mat('r_so',(.30,.12,.035),.12),p,48)
        rr=random.Random(3)
        for k in range(26):
            a=rr.uniform(0,6.28); q=rr.uniform(.003,.013); c=(p[0]+math.cos(a)*q*.7,p[1]+math.sin(a)*q*.7,top+.0150); tube([(c[0]+.010*math.cos(a+t_),c[1]+.007*math.sin(a+t_),c[2]+.0016*math.sin(t_*2+k)+.0008*(k%4)) for t_ in np.linspace(0,3.6,9)],.00072,nood,'nd',3)
        for k in range(7): pillow(.0042,.0030,.0012,leaf,(p[0]+rr.uniform(-.010,.010),p[1]+rr.uniform(-.009,.009),top+.0192),(rr.uniform(-.4,.4),rr.uniform(-.4,.4),rr.uniform(0,3)),seed=k,p=2,n=6)
        for s in(-1,1): tube([(p[0]+.036,p[1]-.024+s*.0016,top+.0012),(p[0]+.039,p[1]+.026+s*.0010,top+.0012)],.0008,wood,'cs',3)
    for dx,dy in((-.012,.028),(.062,.020)): p=(SX+dx,SY+dy,top); lathe([(0,0),(.0100,0),(.0102,.0006),(.0016,.0016),(.0010,.004),(.0010,.022),(.0040,.0245),(.0100,.034),(.0104,.043),(.0088,.054),(.0085,.054),(.0100,.043),(.0095,.0345),(.0030,.0252),(0,.0250)],gl,p,64)
    p=(SX+.012,SY+.052,top); lathe([(0,0),(.0085,0),(.0100,.003),(.0110,.008),(.0110,.013),(.0100,.018),(.0075,.0225),(.0050,.026),(.0048,.0285),(.0055,.031),(.0045,.031),(.0040,.026),(0,.024)],wh,p,48); tree((p[0],p[1],top+.026),.060,mat('r_bk',(.12,.13,.08),.9),leaf,seed=4,leaves=60,spread=.6,lsize=.0055,trunk=.0008,depth=2)
    P_['table']=part(b0,'tab'); P_['ch0']=chair(SX-.150,SY+.030,math.radians(82)); P_['ch1']=chair(SX+.135,SY+.075,math.radians(-62))
    # two lamps on cords above the table
    L=[]
    for i,(dx,h) in enumerate(((-.050,.245),(.055,.215))):
        b0=set(bpy.data.objects); p=(SX+dx,SY+.01,h); lathe([(.004,.030),(.010,.029),(.030,.012),(.036,0),(.0348,0),(.0290,.0108),(.0095,.0275),(0,.0282)],br,p,96); lathe([(0,-.001),(.006,.003),(.0075,.009),(.005,.015),(0,.018)],bulb,p,32); tube([(p[0],p[1],h+.029),(p[0],p[1],h+.9)],.0009,nav,'cord',2); L.append(area((p[0],p[1],h-.002),(p[0],p[1],0),.05,.35,(1,.78,.52))); P_[f'lamp{i}']=part(b0,'lmp')
    # plant and a slim shelf with bottles on the wall
    b0=set(bpy.data.objects); pot=mat('r_pt',(.70,.70,.69),.7,'plaster',6,.3); px=SX+.24; lathe([(0,0),(.024,0),(.032,.052),(.030,.055),(.027,.050),(0,.046)],pot,(px,SY+.20,0),48); tree((px,SY+.20,.045),.24,mat('bark',(.16,.12,.09),.9),mat('lv',(.075,.14,.10),.5,trans=.3),seed=11,leaves=240,spread=.5,lsize=.013,trunk=.003,depth=3)
    P_['plant']=part(b0,'pln'); return dict(lamps=L,bulb=bulb,parts=P_)
def salon(SX,SY,port=False):
    """a styling chair with a stitched round back, a dressing table and a round mirror with little lights"""
    cream=mat('s_cr',(.57,.52,.45),.82,'fabric',.8,.12,sheen=.35); navy=mat('s_nv',(.030,.070,.140),.4); br=mat('s_br',(.62,.44,.22),.26,metal=1); wal=mat('s_wl',(.21,.110,.055),.42); stone=mat('s_st',(.80,.79,.77),.16); wh=mat('s_wh',(.82,.82,.80),.18); sky=mat('s_sk',(.22,.42,.62),.18); mir=mat('s_mi',(.80,.86,.92),.05,metal=1,emit=((.20,.34,.50),.42)); leaf=mat('s_lf',(.075,.14,.10),.5,trans=.3); tow=mat('s_tw',(.82,.81,.78),.95,'boucle',3,.4,sheen=.3); br_=mat('s_bs',(.03,.03,.035),.6)
    P_={}
    # the chair, looking towards you
    b0=set(bpy.data.objects); lathe([(0,0),(.040,0),(.0405,.0022),(.036,.0046),(.013,.0070),(.0105,.0100),(0,.010)],br,(0,0,0),96); lathe([(.0095,.009),(.0095,.030),(.0062,.031),(.0062,.054),(0,.054)],br,(0,0,0),48)
    for q in(-1,1): tube([(q*.006,-.006,.026),(q*.016,-.030,.022),(q*.019,-.050,.019)],.0018,br,'ft')
    tube([(-.026,-.052,.019),(.026,-.052,.019)],.0030,br,'ft'); lathe([(0,.052),(.038,.052),(.041,.056),(.041,.060),(0,.060)],navy,(0,0,0),72)
    lathe([(0,.060),(.036,.0605),(.0405,.0635),(.0420,.0690),(.0415,.0750),(.0375,.0805),(.028,.0835),(.012,.0842),(0,.0838)],cream,(0,-.004,0),96,'seat',.012); tube([(.0405*math.cos(a),.0405*math.sin(a)-.003,.0715) for a in np.linspace(0,6.283,60)],.0007,navy,'pip',2)
    n,m=220,28; V=[];F=[]
    for i in range(n+1):
        a=-1.95+3.90*i/n; k=max(0,1-abs(a/1.95)**10)**.5; top=.103+.046*(.5+.5*math.cos(math.pi*min(1,abs(a)/1.62)))**.75; rib=abs(math.cos(a*7.0)); zc=(.058+top)/2; hz=(top-.058)/2
        for j in range(m):
            q=2*math.pi*j/m; cx,cz=math.cos(q),math.sin(q); ex=math.copysign(abs(cx)**.55,cx); ez=math.copysign(abs(cz)**.45,cz); r=.0455+(.0062+(.0028*rib if cx<0 else .0012*rib))*ex*(.35+.65*k); z=zc+hz*ez*(.80+.20*k); V.append((r*math.sin(a),r*math.cos(a)-.003,z))
    for i in range(n):
        for j in range(m): q=(j+1)%m; F.append((i*m+j,(i+1)*m+j,(i+1)*m+q,i*m+q))
    F+= [tuple(range(m)),tuple(reversed(range(n*m,n*m+m)))]; mesh('back',V,F,cream,True)
    P_['chair']=part(b0,'chr')
    # the dressing table: ribbed walnut front, stone top, thin brass legs
    b0=set(bpy.data.objects); w,d,H=.076,.026,.066; box((-w,-d,.034),(w,d,H-.006),wal,.002); box((-w-.004,-d-.004,H-.006),(w+.004,d+.004,H),stone,.0018)
    for i in range(33): x=-w+.003+(2*w-.006)*i/32; tube([(x,-d-.0006,.036),(x,-d-.0006,H-.008)],.0021,wal,'rib',3)
    for x in(-1,1):
        for y in(-1,1): tube([(x*(w-.006),y*(d-.005),.034),(x*(w-.004),y*(d-.003),0)],.0016,br,'leg')
    tube([(-.010,-d-.0034,.049),(.010,-d-.0034,.049)],.0009,br,'pull')
    # the mirror and its lights
    mz=.1185; R=.040; g=lathe([(0,0),(R,0)],mir,(0,-.0010,mz),96); g.rotation_euler=(math.pi/2,0,0); o=lathe([(R,-.0010),(R+.0015,.0010),(R+.0100,.0010),(R+.0110,-.0010),(R+.0110,-.0060),(0,-.0060)],cream,(0,-.0010,mz),96); o.rotation_euler=(math.pi/2,0,0)
    tube([((R+.0008)*math.cos(a),-.0030,mz+(R+.0008)*math.sin(a)) for a in np.linspace(0,6.283,80)],.0010,br,'ring',3); box((-.016,-.010,H),(.016,.014,H+.004),br,.001); B=[]
    for i in range(12):
        a=math.pi/2-2*math.pi*(i+.5)/12; q=mat(f's_b{i}',(.95,.93,.90),.35,emit=((1,.86,.68),0)); lathe([(0,-.0036),(.0022,-.0030),(.0036,-.0010),(.0036,.0010),(.0022,.0030),(0,.0036)],q,((R+.0058)*math.cos(a),-.0052,mz+(R+.0058)*math.sin(a)),24); B.append(q)
    gl=area((0,-.018,mz),(0,-.3,mz-.03),.075,0,(1,.87,.70))
    # on the table: bottles, brushes, a small dryer, towels
    for x,y,r,h,m_ in((-.066,.004,.0050,.030,sky),(-.054,.010,.0056,.022,wh),(-.056,-.010,.0042,.017,navy)): lathe([(0,0),(r,0),(r*1.03,.001),(r*1.03,h*.68),(r*.45,h*.78),(r*.45,h*.84),(r*.62,h*.84),(r*.62,h),(0,h)],m_,(x,y,H),40)
    lathe([(0,0),(.0070,0),(.0074,.001),(.0074,.017),(.0066,.017),(.0064,.003),(0,.003)],wh,(.060,.006,H),40)
    for i,(dx,dy,h) in enumerate(((-.003,0,.036),(.0025,.002,.041),(.001,-.003,.033),(-.001,.003,.038))): tube([(.060+dx*.6,.006+dy*.6,H+.003),(.060+dx*2.1,.006+dy*2,H+h)],.0009 if i<3 else .0014,wal if i%2 else br_,'brs',3); lathe([(0,-.004),(.0021,-.003),(.0024,.003),(0,.006)],br_ if i%2 else cream,(.060+dx*2.1,.006+dy*2,H+h),20)
    for i in range(2): pillow(.030-.002*i,.020,.0062,tow,(.036,.004,H+.0034+.0056*i),(0,0,.08*i),seed=i,p=6,n=20)
    P_['table']=part(b0,'tab')
    # a plant by the window
    b0=set(bpy.data.objects); pot=mat('s_pt',(.70,.70,.69),.7,'plaster',6,.3); lathe([(0,0),(.020,0),(.0225,.004),(.0225,.046),(.0205,.046),(.019,.040),(0,.040)],pot,(0,0,0),48); tree((0,0,.038),.25,mat('bark',(.16,.12,.09),.9),leaf,seed=21,leaves=230,spread=.5,lsize=.014,trunk=.003,depth=3); P_['plant']=part(b0,'pln')
    L=dict(chair=(.034,-.040,-.50),table=(-.088,.050,.16),plant=(.255,.20,0)) if not port else dict(chair=(.040,-.020,.30),table=(.245,.060,-.20),plant=(-.090,.160,0))
    for k,(x,y,a) in L.items(): P_[k].location=(x,y,0); P_[k].rotation_euler=(0,0,a)
    if port: P_['plant'].scale=(.62,)*3
    return dict(parts=P_,bulbs=B,glow=gl)
def txt(t,size,m,loc):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.0003
    try: c.font=bpy.data.fonts.load(os.path.abspath('sign.ttf'))
    except Exception as e: print('font',e)
    o=link(bpy.data.objects.new('t',c)); o.data.materials.append(m); o.rotation_euler=(math.pi/2,0,0); o.location=loc; return o
def realestate(SX,SY,port=False):
    """the front of a home: a brick wall, a sash window, a navy door under a small slate roof, and a hall behind it with the light on"""
    BR=[mat(f'h_b{i}',c,.88,'plaster',40,.5,tuple(x*.80 for x in c)) for i,c in enumerate(((.50,.46,.41),(.44,.40,.355),(.56,.525,.475),(.40,.37,.335)))]; mor=mat('h_mo',(.60,.58,.55),.95,'plaster',30,.4); wh=mat('h_wh',(.78,.77,.75),.38); nav=mat('h_nv',(.020,.055,.115),.20); bs=mat('h_bs',(.62,.44,.22),.24,metal=1); sto=mat('h_st',(.55,.54,.52),.7,'stone',14,.25); sl=mat('h_sl',(.075,.090,.115),.55,'plaster',30,.35); dk=mat('h_dk',(.035,.038,.045),.45); glass=mat('h_gl',(.55,.68,.80),.03); q=glass.node_tree.nodes['Principled BSDF']; q.inputs['Alpha'].default_value=.16; pot=mat('h_pt',(.70,.70,.69),.7,'plaster',6,.3); lf=mat('h_lf',(.050,.105,.055),.55,trans=.25); soil=mat('h_so',(.05,.035,.025),.95); cur=mat('h_cu',(.78,.76,.72),.9,'fabric',.9,.12,sheen=.2); hall=mat('h_ha',(.62,.58,.52),.9,'plaster',4,.2); wood=mat('h_wd',(.30,.17,.09),.45); lamp=mat('h_la',(1,1,1),.4,emit=((1,.80,.55),0)); wl=mat('h_wl',(.70,.52,.34),.9,emit=((1,.70,.42),0))
    P_={}; W0,W1,HT=-.128,.092,.138; D0=.036; Y=0; dw,dh,sz=.0245,.104,.010   # wall from, to, height / door centre, front face / half width, height, step
    wx,ww,wz0,wz1=-.068,.026,.052,.108
    # step and the door case
    b0=set(bpy.data.objects); box((D0-.043,-.034,0),(D0+.043,.030,.0052),sto,.0009); box((D0-.036,-.022,.0052),(D0+.036,.030,sz),sto,.0009); P_['step']=part(b0,'stp')
    b0=set(bpy.data.objects); a=dw+.0008
    for q in(-1,1): box((D0+q*(a+.0045)-.0045,-.0048,sz),(D0+q*(a+.0045)+.0045,.012,dh+sz+.001),wh,.0007); box((D0+q*(a+.0045)-.0056,-.0062,sz),(D0+q*(a+.0045)+.0056,.004,sz+.011),wh,.0007); box((D0+q*(a+.0045)-.0020,-.0056,sz+.014),(D0+q*(a+.0045)+.0020,.0,dh+sz-.006),wh,.0006)
    box((D0-a-.0095,-.0058,dh+sz+.001),(D0+a+.0095,.012,dh+sz+.0105),wh,.0008)
    # the hall: floor, walls, a picture, a small table with a lamp
    x0,x1,yb,zt=D0-dw-.003,D0+dw+.003,.066,dh+sz+.004; box((x0,.004,sz-.002),(x1,yb,sz),wood,.0002); box((x0-.004,yb,0),(x1+.004,yb+.004,zt),hall,.0004); box((x0-.004,.010,0),(x0,yb,zt),hall,.0004); box((x1,.010,0),(x1+.004,yb,zt),hall,.0004); box((x0-.004,.010,zt),(x1+.004,yb+.004,zt+.004),hall,.0004)
    box((D0-.004,yb-.003,.062),(D0+.016,yb-.001,.088),dk,.0004); box((D0-.0025,yb-.0036,.0635),(D0+.0145,yb-.0028,.0865),cur,.0002); box((D0-.012,yb-.014,.036),(D0+.022,yb-.002,.0385),wood,.0004)
    for q in(-.010,.020): tube([(D0+q,yb-.008,.0365),(D0+q,yb-.008,sz)],.0010,dk,'lg',3)
    lathe([(0,0),(.0035,0),(.0035,.001),(.0008,.002),(.0008,.012),(0,.012)],bs,(D0+.016,yb-.009,.0385),24); lathe([(.0060,.010),(.0040,.019),(.0037,.019),(.0057,.010)],lamp,(D0+.016,yb-.009,.0385),32)
    gl=area((D0,.028,zt-.004),(D0,.030,0),.030,0,(1,.78,.52)); spill=area((D0,.020,.070),(D0-.02,-.30,0),.045,0,(1,.78,.52)); P_['case']=part(b0,'cas')
    # the door, hung on its left edge: six panels, letter plate, knob, knocker
    b0=set(bpy.data.objects); w=2*dw; box((0,-.0024,0),(w,.0024,dh),nav,.0006)
    for (u0,u1),(z0,z1) in [((a_,b_),(c,d)) for a_,b_ in((.13,.46),(.54,.87)) for c,d in((.07,.34),(.45,.72),(.80,.94))]:
        x_0,x_1,z_0,z_1=u0*w,u1*w,z0*dh,z1*dh
        for A_,B_ in(((x_0,z_0),(x_1,z_0)),((x_1,z_0),(x_1,z_1)),((x_1,z_1),(x_0,z_1)),((x_0,z_1),(x_0,z_0))): tube([(A_[0],-.0026,A_[1]),(B_[0],-.0026,B_[1])],.00085,nav,'pn',3)
        box((x_0+.0026,-.0036,z_0+.0026),(x_1-.0026,-.0020,z_1-.0026),nav,.0007)
    box((w*.32,-.0034,dh*.385),(w*.68,-.0022,dh*.415),bs,.0003); lathe([(0,-.0050),(.0022,-.0042),(.0026,-.0022),(.0014,0),(.0011,.0022),(.0028,.0028),(.0028,.0034),(0,.0034)],bs,(w*.905,-.0058,dh*.40),28).rotation_euler=(-math.pi/2,0,0)
    tube([(w*.5+.0036*math.sin(a_),-.0040,dh*.765-.0036*math.cos(a_)) for a_ in np.linspace(0,6.283,24)],.0006,bs,'kn',3); P_['door']=part(b0,'dor'); P_['door'].location=(D0-dw,.0010,sz+.0006)
    # sash window: frame, bars, sill, curtains and a warm room behind
    b0=set(bpy.data.objects); h_=wz1-wz0; box((wx-ww,.0105,wz0),(wx+ww,.0125,wz1),wl,.0002)
    for q in(-1,1): box((wx+q*(ww-.0020)-.0020,-.0010,wz0),(wx+q*(ww-.0020)+.0020,.009,wz1),wh,.0005)
    for z in(wz0,wz1-.004): box((wx-ww,-.0010,z),(wx+ww,.009,z+.004),wh,.0005)
    box((wx-ww,.0005,wz0+h_*.5-.0012),(wx+ww,.0040,wz0+h_*.5+.0012),wh,.0004)
    for q in(-.33,.33): box((wx+q*ww-.0006,.0012,wz0),(wx+q*ww+.0006,.0030,wz1),wh,.0002)
    box((wx-ww,.0030,wz0),(wx+ww,.0034,wz1),glass,.0001); box((wx-ww-.005,-.0070,wz0-.0055),(wx+ww+.005,.006,wz0),sto,.0008); box((wx-ww-.004,-.0022,wz1),(wx+ww+.004,.006,wz1+.009),sto,.0008)
    for q in(-1,1):
        V=[];F=[]
        for i in range(41):
            u=i/40; x=wx+q*(ww-.001-u*.017); y=.0078+.0014*math.sin(u*28); V+=[(x,y,wz0+.003),(x-q*.0016*u*0,y,wz1-.003)]
        for i in range(40): F.append((2*i,2*i+2,2*i+3,2*i+1))
        mesh('cur',V,F,cur,True)
    P_['window']=part(b0,'win')
    # the bricks. each one is its own object so that the wall can build itself
    b0=set(bpy.data.objects); L_,H_,J=.0196,.0062,.0009; rr=random.Random(9); BK=[]; rows=int(round((HT)/(H_+J)))
    holes=[(D0-a-.0092,D0+a+.0092,-1,dh+sz+.0100),(wx-ww,wx+ww,wz0-.0050,wz1+.0088)]; meshes=[]
    for r in range(rows):
        z0=r*(H_+J); z1=z0+H_; x=W0-(0 if r%2==0 else (L_+J)/2)
        while x<W1-.001:
            p0,p1=max(W0,x),min(W1,x+L_); x+=L_+J; seg=[(p0,p1)]
            for a0,a1,c0,c1 in holes:
                if z0+H_*.5<c1 and z0+H_*.5>c0: seg=[s_ for p,q in seg for s_ in((p,min(q,a0-J*.6)),(max(p,a1+J*.6),q)) if s_[1]-s_[0]>.0022]
            for p,q in seg: o=box((p,-.0010+rr.uniform(-.0003,.0003),z0),(q,.0090,z1),rr.choice(BR),.0007,seg=2,name='brick'); BK.append((o,(p+q)/2,z0))
    HT=rows*(H_+J); P_['bricks']=part(b0,'brk')
    b0=set(bpy.data.objects)
    for A_,B_ in((W0+.0008,wx-ww),(wx+ww,D0-a-.0085),(D0+a+.0085,W1-.0008)): box((A_,.0004,0),(B_,.0086,HT-J),mor,.0002)
    box((wx-ww,.0004,0),(wx+ww,.0086,wz0-.003),mor,.0002); box((wx-ww,.0004,wz1+.003),(wx+ww,.0086,HT-J),mor,.0002); box((D0-a-.0085,.0004,dh+sz+.004),(D0+a+.0085,.0086,HT-J),mor,.0002); P_['mortar']=part(b0,'mor')
    b0=set(bpy.data.objects)
    for i in range(8): u=(W1-W0+.006)/8; box((W0-.003+i*u+.0003,-.0055,HT),(W0-.003+(i+1)*u-.0003,.0125,HT+.0055),sto,.0009)
    P_['coping']=part(b0,'cop')
    # the porch: brackets, a pediment and slate
    b0=set(bpy.data.objects); zb=dh+sz+.0125; hw,rz,dp=.0480,.0265,.040
    for q in(-1,1): x=D0+q*(a+.0045); tube([(x,-.004,zb-.030),(x,-.007,zb-.018),(x,-.016,zb-.007),(x,-dp+.013,zb-.0040)],.0022,wh,'bkt'); box((x-.0022,-.0080,zb-.032),(x+.0022,-.001,zb-.001),wh,.0006)
    box((D0-hw+.003,-dp+.002,zb-.002),(D0+hw-.003,.0,zb+.0025),wh,.0008); m_=mesh('ped',[(D0-hw+.001,y,zb+.0015) for y in(-dp+.005,0)]+[(D0+hw-.001,y,zb+.0015) for y in(-dp+.005,0)]+[(D0,y,zb+rz+.0002) for y in(-dp+.005,0)],[(0,2,4),(1,5,3),(0,1,3,2),(2,3,5,4),(4,5,1,0)],wh)
    an=math.atan2(rz,hw); Ls=math.hypot(hw,rz)+.003
    for q in(-1,1):
        def P(u,y,h,q=q): return (D0+q*(u*math.cos(an)+h*math.sin(an)),y,zb+rz-u*math.sin(an)+h*math.cos(an))
        def slab(u0,u1,y0,y1,h0,h1,m,t=0): mesh('sl',[P(u,y,h+(t if u==u0 else 0)*-1) for h in(h0,h1) for u,y in((u0,y0),(u1,y0),(u1,y1),(u0,y1))],[(0,1,2,3)[::-q],(4,5,6,7)[::q],(0,1,5,4)[::q],(1,2,6,5)[::q],(2,3,7,6)[::q],(3,0,4,7)[::q]],m)
        slab(0,Ls,-dp,.0,0,.0024,wh); n=6
        for i in range(n):
            u0=i*(Ls+.001)/n; yy=-dp-.0014-(.0045 if i%2 else 0); 
            while yy<-.0005: y1=min(.0,yy+.0088); slab(u0-.003,u0+(Ls+.001)/n,max(-dp-.0014,yy),y1,.0026,.0040,sl,.0010); yy+=.0091
    box((D0-.0024,-dp-.0020,zb+rz+.0022),(D0+.0024,.0,zb+rz+.0056),sl,.0009); P_['porch']=part(b0,'por')
    # a wall lantern
    b0=set(bpy.data.objects); lx,lz=D0-dw-.021,.082; box((lx-.0028,-.0024,lz-.002),(lx+.0028,-.0008,lz+.012),dk,.0005); tube([(lx,-.002,lz+.009),(lx,-.007,lz+.0125),(lx,-.0098,lz+.0100)],.0006,dk,'arm',3); lathe([(0,.0095),(.0012,.0090),(.0046,.0062),(.0046,.0056),(0,.0056)],dk,(lx,-.0098,lz-.001),4); lathe([(0,-.0062),(.0030,-.0062),(.0030,-.0054),(0,-.0054)],dk,(lx,-.0098,lz),4); lathe([(0,-.0048),(.0014,-.0044),(.0016,.0016),(.0008,.0040),(0,.0042)],lamp,(lx,-.0098,lz),16)
    for i in range(4): a_=math.pi/2*i; tube([(lx+.0029*math.cos(a_),-.0098+.0029*math.sin(a_),lz-.0054),(lx+.0042*math.cos(a_),-.0098+.0042*math.sin(a_),lz+.0050)],.0004,dk,'cg',3)
    P_['lantern']=part(b0,'lan')
    # two clipped bushes in pots
    for k,(x,y,sc) in enumerate(((D0-.0540,-.016,1),(D0+.0540,-.016,1))):
        b0=set(bpy.data.objects); lathe([(0,0),(.0120,0),(.0126,.002),(.0150,.024),(.0160,.0245),(.0160,.027),(.0140,.027),(.0135,.023),(0,.023)],pot,(0,0,0),64); lathe([(0,.0238),(.0136,.0238)],soil,(0,0,0),40); r=random.Random(20+k); V=[];F=[]; cz,R=.0425,.0168
        lathe([(0,-R*.90)]+[(R*.90*math.cos(b_),R*.90*math.sin(b_)) for b_ in np.linspace(-1.5,1.5,14)]+[(0,R*.90)],mat(f'h_in{k}',(.018,.040,.020),.9),(0,0,cz),32)
        for i in range(2600):
            u=2*(i+.5)/2600-1; ph=i*2.39996; nn=Vector((math.sqrt(1-u*u)*math.cos(ph),math.sqrt(1-u*u)*math.sin(ph),u)); p=nn*R*r.uniform(.90,1.05)+Vector((0,0,cz)); d=(nn+Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-1,1)))*.75).normalized(); s_=d.cross(Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-1,1)))).normalized(); l=r.uniform(.0018,.0028); j=len(V); V+=[p-d*l*.3,p+s_*l*.42+d*l*.3,p+d*l,p-s_*l*.42+d*l*.3]; F.append((j,j+1,j+2,j+3))
        mesh('box',V,F,lf); P_[f'bush{k}']=part(b0,'bsh'); P_[f'bush{k}'].location=(x,y,0)
    # the sign
    b0=set(bpy.data.objects); post=wh; box((-.0028,-.0028,0),(.0028,.0028,.112),post,.0006); lathe([(0,0),(.0040,0),(.0040,.0012),(0,.0052)],post,(0,0,.112),4); box((-.0400,-.0020,.0985),(.0024,.0020,.1030),post,.0005); box((-.0120,-.0100,0),(.0120,.0100,.0022),dk,.0004)
    for x in(-.0355,-.0085): tube([(x,0,.0985),(x,0,.0935)],.0004,bs,'hk',2)
    box((-.0400,-.0013,.0660),(-.0040,.0013,.0935),nav,.0004); txt('FOR SALE',.0074,wh,(-.0220,-.0016,.0797)); P_['sign']=part(b0,'sgn')
    if not port: P_['sign'].location=(-.138,-.062,0); P_['sign'].rotation_euler=(0,0,.10)
    else: P_['sign'].location=(-.060,-.070,0); P_['sign'].rotation_euler=(0,0,.12)
    root=dict(parts=P_,bricks=BK,lamp=lamp,warm=wl,hall=gl,spill=spill,door=P_['door'])
    ox,oy=(-.018,.010) if not port else (.090,.060)
    for k,o in P_.items(): o.location=o.location+Vector((ox if k!='sign' else ox*0+.0,oy,0))
    for g in(gl,spill): root[g.name]=g
    return root
PLACES=dict(restaurant=restaurant,salon=salon,realestate=realestate)
if __name__=='__main__':
    from biz import *
    k,pt,w,out=sys.argv[1:5]; spp=int(sys.argv[5]) if len(sys.argv)>5 else 32; port=pt=='p'; st=Stage(port,int(w),cycles=True,paper=False); st.lay=LAY[pt]; st.lights(1); D=st.D; LA,LT,LB=solve_idle(D); L=st.lay; S=spot(st); LA=LA.copy(); LA[:,IX['x']]+=S[0]; LA[:,IX['y']]+=S[1]; LT=LT+np.array([S[0],S[1],0]); st.star.hide_render=True
    b=set(bpy.data.objects); e,r=grp('set',PLACES[k],0,0,*([port] if k!='restaurant' else [])); e.location=(L['SX']-(.05 if not port else .03),L['SY'],0); e.scale=(1.2,1.2,1.2)
    if k=='salon':
        for q in r['bulbs']: q.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=9
        r['glow'].data.energy=.10
    if k=='realestate':
        r['door'].rotation_euler=(0,0,1.25)
        for m,v in((r['lamp'],7),(r['warm'],1.1)): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=v
        r['hall'].data.energy=.10; r['spill'].data.energy=.10
    st.doll(LA,LT,LB,10,vel=False); v=VB[pt][int(sys.argv[6]) if len(sys.argv)>6 else 0]; st.view(v['cx'],v['cz'],v['w'],v['tilt'],fx=v['fx']); st.shot(out,spp,blur=False)
