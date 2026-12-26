from PIL import Image,ImageDraw,ImageFont
import subprocess
W=Image.new('RGB',(3840,1920),(5,10,20)); d=ImageDraw.Draw(W); f=ImageFont.truetype('f.ttf',52)
try: f.set_variation_by_axes([600,100])
except Exception:
    try: f.set_variation_by_axes([100,600])
    except Exception: pass
for i,(w,t) in enumerate((('now','Now'),('A','A'),('B','B'))): W.paste(Image.open(f'fin_full_{w}.png').convert('RGB'),(i*1280,0)); d.text((i*1280+72,64),t,font=f,fill=(255,255,255))
for i in(1,2): d.rectangle((i*1280-2,0,i*1280+1,1920),fill=(5,10,20))
W.save('../shots-v4/compare.png')
for w in 'AB': Image.open(f'fin_head_{w}.png').convert('RGB').save(f'../shots-v4/{w.lower()}-close-up.png')
