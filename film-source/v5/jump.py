"""jump.py <e|c> <width> <a:b:step> <tag>   test: he hops off the bottom edge of one section and lands in the next. See-through background.
The edge of the section is at 46% of the picture's height, the floor of the next one at 93%."""
import sys,os,time; from acts import *
cy=sys.argv[1]=='c'; w=int(sys.argv[2]); R_=range(*map(int,sys.argv[3].split(':'))); tag=sys.argv[4]; END=2.6; H0=.290
st=Stage(True,w,cycles=cy,paper=False); D=st.D; LA,LT,LB=solve_idle(D)
for o in bpy.data.objects:
    if o.type=='MESH' and o.name[:2]!='N_' and o.name not in('star',): o.hide_render=True
st.star.hide_render=True
fl=box((-1.2,-1,-.01),(1.2,.6,0),mat('fl',(.5,.5,.5),.8),0); fl.is_shadow_catcher=True; fl.hide_render=True
ed=box((-1.2,.0-.035,H0-.004),(1.2,.6,H0),mat('ed',(.5,.5,.5),.8),0); ed.is_shadow_catcher=True; ed.hide_render=True   # a page is flat: jumpview.py draws one soft shadow under his feet
a=rest0(Act(END)); a.k(0,z=H0)
# looks over the edge, crouches, hops
a.k(.30,'io',hpitch=.34,lean=.18,hy=-.004,brow=.6).k(.52,'io',sq=.90,hz=-.012,lh=(-.046,.026,.052),rh=(.046,.026,.052),lean=.22)
a.k(.66,'in',sq=1.08,hz=.003,lean=-.02,lh=(-.058,-.012,.104),rh=(.058,-.012,.104),hpitch=.10).hold(.64,'z','y').k(.86,'rise',z=H0+.034).k(.66,y=0).k(1.0,'lin',y=-.075)
a.k(1.20,'grav',z=0).k(.95,'io',tip=.16,fl=(-.006,.006,.010,.5),fr=(.006,-.004,.006,.2)).k(1.18,'io',tip=0,fl=(0,0,0,0),fr=(0,0,0,0),lh=(-.052,-.02,.108),rh=(.052,-.02,.108),hpitch=.16,sq=1.05)
a.hold(1.2,'blink').k(1.27,'out',sq=.86,hz=-.006,lh=(-.056,-.026,.050),rh=(.056,-.026,.050),lean=.16,hpitch=.24,blink=1).k(1.36,blink=0).k(1.52,'io',sq=1.035,hz=.002,lean=-.03,hpitch=-.05,brow=1).k(1.70,'io',sq=1,hz=0,lean=0,hy=0)
a.hold(1.62,'lh','rh').k(1.95,'back',rh=(.050,-.030,.112),lh=REST['lh'],hroll=.09).k(2.15,'io',rh=(.058,-.030,.114),hroll=.05).k(2.52,'io',rh=REST['rh'],brow=0,hroll=0,hpitch=0)
a.add.append(lambda A,t:breathe(A,t,np.where(t<.3,.4,np.where(t<1.7,0,1)))); blink(a,[2.1])
A=a.solve(); T,B=simulate(D,A,lim_=.085); T,B=ease_into(T,B,LT,LB,.5)
st.sc.render.film_transparent=True; os.makedirs(f'pv/{tag}',exist_ok=True); st.lights(1); st.L['sun'].data.energy=0; st.L['back'].data.energy=9; st.view(0,.262,.315,.05); st.cam.data.dof.use_dof=False
bpy.data.objects['gobo'].hide_render=True
np.save(f'pv/{tag}/z.npy',np.array([A[min(len(A)-1,f*SUB),IX['z']] for f in range(int(END*30)+1)]))
for f in R_:
    p=f'pv/{tag}/{f:04d}.png'
    if os.path.exists(p): continue
    t0=time.time(); st.doll(A,T,B,f*SUB,vel=cy); st.shot(p,24 if cy else 0,blur=cy); print('T',f,round(time.time()-t0,1),flush=True)
