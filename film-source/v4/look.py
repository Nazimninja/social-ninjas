import sys; from kit import *
v=sys.argv[1]; bpy.ops.wm.open_mainfile(filepath=os.path.abspath(f'{v}.blend')); import kit; kit.C=globals()['C']=bpy.context; s=bpy.context.scene
p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',d.type=='METAL') for d in p.devices]
area((-1.6,-1.8,2.7),(0,0,1.3),.7,70,(1,.97,.92)); area((1.7,1.0,2.3),(0,0,1.3),.6,120,(.75,.87,1)); area((1.5,-2.2,1.2),(0,0,1.1),1.6,14,(.7,.85,1)); world((.5,.65,.9),.05); box((-4,-4,-.1),(4,4,0),mat('fl',(.05,.055,.065),.6),0); box((-4,1.5,0),(4,1.6,4),mat('bk',(.03,.045,.075),.9),0)
V={'full':((0,-5.4,1.25),(0,0,.93),80,560,900),'side':((3.6,-3.9,1.3),(0,0,.93),80,560,900),'head':((-.12,-2.4,1.62),(0,-.02,1.55),105,1100,900),'eyes':((0,-1.6,1.66),(0,-.05,1.665 if v=='A' else 1.60),190,1100,620),'hand':((-.1,-2.0,1.35),(.02,-.2,1.28),140,900,700)}
for n in sys.argv[2].split(','): a,b,l,w,h=V[n]; cam(a,b,l); shoot(f'q_{v}_{n}.png',w,h,40)
