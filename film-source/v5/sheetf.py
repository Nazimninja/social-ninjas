import sys; from PIL import Image,ImageDraw
d,out,c,w,fr=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),range(*map(int,sys.argv[5].split(':')))
I=[]
for f in fr: i=Image.open(f'{d}/{f:04d}.png').convert('RGB'); i=i.resize((w,i.height*w//i.width)); ImageDraw.Draw(i).text((5,5),str(f),fill=(255,80,80)); I.append(i)
h=I[0].height; W=Image.new('RGB',(c*w,-(-len(I)//c)*h))
for k,i in enumerate(I): W.paste(i,(k%c*w,k//c*h))
W.save(out,quality=88)
