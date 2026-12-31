"""ride.py <rooms folder> <out folder> [room...]   the pictures of his slide, one small file per room, for scroll-tied movement (ride.ts).
File: 4 bytes length, JSON {box,size,in,down,t,at:[[start,length]...]}, then the pictures."""
import sys,json,glob,struct,io,os; import numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as TP
src,out,*ks=sys.argv[1:]; os.makedirs(out,exist_ok=True); FPS=24
for k in ks or ['lobby','video','ads','replies','web','result','call']:
    M=json.load(open(f'{src}/{k}.json')); t=M['in']['m']['t']; n=round(t*FPS)+1; A=[f'{src}/{k}/in/{i:04d}.png' for i in range(n)]; B=sorted(glob.glob(f'{src}/{k}/down/*.png'))
    with TP(4) as ex: I=list(ex.map(lambda p:np.asarray(Image.open(p).convert('RGB')),A+B))
    sm=lambda a:np.asarray(Image.fromarray(a).resize((120,75),Image.BOX)).astype(np.int16)   # small pictures: grain does not count as movement
    S=[sm(a) for a in I]; d=np.zeros((75,120),bool)
    for i in range(1,n): d|=(np.abs(S[i]-S[0]).max(2)>7)
    for i in range(n,len(I)): d|=(np.abs(S[i]-S[-1]).max(2)>7)
    c=np.where(d.sum(0)>1)[0]; r=np.where(d.sum(1)>1)[0]; x0,x1,y0,y1=[int(v) for v in(max(0,c[0]*16-10),min(1920,c[-1]*16+26),max(0,r[0]*16-10),min(1200,r[-1]*16+26))]
    for s,(cx,cy,cw,ch,z,st) in dict(w=(0,0,1920,1200,.8,1),p=(946,126,974,1074,.8,2)).items():
        X0,X1,Y0,Y1=max(x0,cx),min(x1,cx+cw),max(y0,cy),min(y1,cy+ch); a=list(range(0,n,st)); a+=[n-1] if a[-1]!=n-1 else []; b=list(range(n,len(I),st)); b+=[len(I)-1] if b and b[-1]!=len(I)-1 else []
        def enc(i):
            q=Image.fromarray(I[i][Y0:Y1,X0:X1]).resize((round((X1-X0)*z),round((Y1-Y0)*z)),3); o=io.BytesIO(); q.save(o,'WEBP',quality=66,method=4); return o.getvalue()
        with TP(4) as ex: P=list(ex.map(enc,a+b))
        at=[];p=0
        for q in P: at.append([p,len(q)]); p+=len(q)
        h=json.dumps(dict(box=[(X0-cx)/cw,(Y0-cy)/ch,(X1-X0)/cw,(Y1-Y0)/ch],down=len(a),t=t,at=at),separators=(',',':')).encode(); h+=b' '*(-len(h)%4)
        open(f'{out}/{k}-{s}.bin','wb').write(struct.pack('<I',len(h))+h+b''.join(P)); print(k,s,len(a),len(b),(X1-X0,Y1-Y0),(p+len(h))//1000,'KB',flush=True)
