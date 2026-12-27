"""seam.py <id>   the joins: film end to loop start, loop end to loop start, and the damaged-frame check. Numbers are the mean pixel difference, next to a normal step"""
import sys,numpy as np; from PIL import Image
k=sys.argv[1]; A=lambda s,f:np.asarray(Image.open(f'final/{s}_{k}/{f:04d}.png').convert('RGB').resize((480,300) if s=='w' else (270,540))).astype(float)
for s in 'wp':
    d=lambda a,b:round(float(np.abs(A(s,a)-A(s,b)).mean()),2); print(s,'normal',d(440,441),'film>loop',d(419,420),'loop>loop',d(479,420),'first vs restaurant first',round(float(np.abs(A(s,0)-np.asarray(Image.open(f'final/{s}_restaurant/0000.png').convert('RGB').resize((480,300) if s=='w' else (270,540))).astype(float)).mean()),2))
