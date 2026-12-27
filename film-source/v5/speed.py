from desk import *
import time
s,L,cor=scene(False,1); light(L,4)
print('fuzz etc built')
for w,h,spp in((1920,1200,24),(1920,1200,24),(1920,1200,64),(1080,1350,32)):
    t=time.time(); shoot(f'out/sp{w}_{spp}.png',w,h,spp); print('TIME',w,h,spp,round(time.time()-t,1),flush=True)
