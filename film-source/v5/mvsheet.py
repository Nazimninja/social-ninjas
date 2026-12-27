"""mvsheet.py <out.jpg> <move> [prefix e]   all pictures of a move side by side, at their real heights"""
import sys,glob,json; from PIL import Image,ImageDraw
out=sys.argv[1]; rows=[]
for n in sys.argv[2:]:
    F=sorted(glob.glob(f'mv/{n}/e*.png')); z=json.load(open(f'mv/{n}.json'))['z']; s=150; W=Image.new('RGB',(s*len(F),430),(241,240,238)); d=ImageDraw.Draw(W); d.line((0,400,W.width,400),fill=(66,109,149))
    for i,f in enumerate(F):
        k=int(f[-8:-4]); a=Image.open(f).convert('RGBA'); a=a.resize((s,round(s*a.height/a.width))); y=400-round(a.height*.875)-round(z[k]*.176/.30*s); W.paste(a,(i*s,y),a); d.text((i*s+4,4),f'{n} {k}',fill=0)
    rows.append(W)
w=max(r.width for r in rows); O=Image.new('RGB',(w,430*len(rows)),'white')
for i,r in enumerate(rows): O.paste(r,(0,430*i))
O.save(out,quality=88)
