import sys; from PIL import Image,ImageDraw
d,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]); fs=[int(x) for x in sys.argv[4].split(',')] if ',' in sys.argv[4] else list(range(*map(int,sys.argv[4].split(':'))))
W=int(sys.argv[5]) if len(sys.argv)>5 else 0; im=[Image.open(f'{d}/{f:04d}.jpg') for f in fs]; w,h=im[0].size
if W: h=h*W//w; w=W; im=[i.resize((w,h)) for i in im]
o=Image.new('RGB',(cols*(w+4),-(-len(im)//cols)*(h+4)),'white')
for k,i in enumerate(im): ImageDraw.Draw(i).text((4,4),f'{fs[k]/30:.2f}',fill=(255,120,0)); o.paste(i,((k%cols)*(w+4),(k//cols)*(h+4)))
o.save(out,quality=88)
