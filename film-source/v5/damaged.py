"""damaged.py <dir> [--fix]   finds frames where the light broke (two renders at once run out of memory): a tile that jumps in brightness against BOTH neighbours. --fix moves them away so the render makes them again"""
import sys,os,glob,numpy as np; from PIL import Image
d=sys.argv[1]; F=sorted(glob.glob(d+'/[0-9]*.png')); T=[]
for f in F:
    try: i=Image.open(f).convert('RGB'); T.append(np.asarray(i.resize((i.width//40,i.height//40),Image.BOX)).astype(float).mean(2))
    except Exception as e: print('bad file',f); T.append(None)
bad=[]
for k in range(len(F)):
    if T[k] is None: bad.append(k); continue
    n=[T[j] for j in(k-1,k+1) if 0<=j<len(F) and T[j] is not None]; s=min(np.mean(np.abs(T[k]-x)>14) for x in n); m=T[k].mean(); 
    if s>.10 or abs(m-np.median([t.mean() for t in T[max(0,k-9):k+10] if t is not None]))>9: bad.append(k); print(os.path.basename(F[k]),round(s,3),round(m,1))
print(len(F),'frames,',len(bad),'suspicious')
if '--fix' in sys.argv:
    os.makedirs(d+'/broken',exist_ok=True); [os.rename(F[k],f'{d}/broken/{os.path.basename(F[k])}') for k in bad]
