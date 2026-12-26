import sys; from acts import *
port=sys.argv[1]=='p'; w=int(sys.argv[2]); a,b,step=map(int,sys.argv[3].split(':')); tag=sys.argv[4]; cy=len(sys.argv)>5 and sys.argv[5].isdigit()
look='--look' in sys.argv; st=Stage(port,w,cycles=cy,paper=not look); D=st.D; LA,LT,LB=solve_idle(D); ac=lookact() if look else opening(); A=ac.solve(); T,B=simulate(D,A); T,B=ease_into(T,B,LT,LB)
import os; os.makedirs(f'pv/{tag}',exist_ok=True)
import time
for f in ([int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else range(a,b,step)):
    if os.path.exists(f'pv/{tag}/{f:04d}.jpg') and '--force' not in sys.argv: continue
    if os.path.exists('STOP'): break
    t0=time.time(); (lookframe if look else openframe)(st,A,T,B,f); st.shot(f'pv/{tag}/{f:04d}.jpg',int(sys.argv[5]) if cy else 0,blur=cy); print('T',f,round(time.time()-t0,1),flush=True)
