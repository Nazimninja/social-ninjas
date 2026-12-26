import sys,time; import biz; from biz import *
kind,port,w=sys.argv[1],sys.argv[2]=='p',int(sys.argv[3]); a,b,step=map(int,sys.argv[4].split(':')); tag=sys.argv[5]
s=Biz(kind,port,w); 
if kind=='car':
    if not os.path.exists(s.fn+'.npy') or '--sim' in sys.argv:
        import json; ts=np.arange(s.t0,3.5,1/60); np.save(s.fn+'_path.npy',np.array([s.path(t) for t in ts])); import subprocess
        subprocess.run([sys.executable,'-c',f"import numpy as np,cover; P=np.load('{s.fn}_path.npy'); cover.simcover(lambda t:P[min(len(P)-1,int(round((t-{s.t0})*60)))],{s.t0},3.45,{s.yaw},{s.ctr},'{s.fn}')"],check=True)
    s.cloth(None)
if '--still' in sys.argv:
    st=s.st; t=3.2 if kind=='clinic' else 3.6; s.frame(int(t*30)); r=st.sc.render; r.resolution_x,r.resolution_y=585,1245
    for o in bpy.data.objects:
        if o.name[:2]=='N_': o.hide_render=True
    for o in list(s.phone.children)+list(s.board.children)+s.stars: o.hide_render=True
    L=st.lay; c=st.cam; c.data.sensor_fit='VERTICAL'; c.data.lens=27; c.data.shift_x=0; tg=Vector((L['SX']+.0,L['SY'],.10 if kind=='clinic' else .055)); c.location=tg+Vector((-.20,-.62,.12) if kind=='clinic' else (-.30,-.66,.10)); c.rotation_euler=(tg-c.location).to_track_quat('-Z','Y').to_euler(); c.data.dof.focus_distance=.66
    st.shot(f'v_{kind}.jpg',32,blur=False); sys.exit()
os.makedirs(f'pv/{tag}',exist_ok=True); print('ENDT',s.st.endt,'of',END)
import time
for f in range(a,b,step):
    if os.path.exists(f'pv/{tag}/{f:04d}.jpg') and '--force' not in sys.argv: continue
    if os.path.exists('STOP'): break
    t0=time.time(); s.frame(f); s.st.shot(f'pv/{tag}/{f:04d}.jpg',0,blur='--blur' in sys.argv); print('T',f,round(time.time()-t0,2),flush=True)
