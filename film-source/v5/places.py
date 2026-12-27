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
PLACES=dict(restaurant=restaurant)
if __name__=='__main__':
    from biz import *
    k,pt,w,out=sys.argv[1:5]; spp=int(sys.argv[5]) if len(sys.argv)>5 else 32; port=pt=='p'; st=Stage(port,int(w),cycles=True,paper=False); st.lay=LAY[pt]; st.lights(1); D=st.D; LA,LT,LB=solve_idle(D); L=st.lay; S=spot(st); LA=LA.copy(); LA[:,IX['x']]+=S[0]; LA[:,IX['y']]+=S[1]; LT=LT+np.array([S[0],S[1],0]); st.star.hide_render=True
    b=set(bpy.data.objects); e,r=grp('set',PLACES[k],0,0); e.location=(L['SX']-(.05 if not port else .03),L['SY'],0); e.scale=(1.2,1.2,1.2)
    st.doll(LA,LT,LB,10,vel=False); v=VB[pt][0]; st.view(v['cx'],v['cz'],v['w'],v['tilt'],fx=v['fx']); st.shot(out,spp,blur=False)
