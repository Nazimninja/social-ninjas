"""posters.py <public folder>   the first pictures and the end pictures, from the finished frames"""
import sys,os; from PIL import Image
F=sys.argv[1]; L=lambda p:Image.open(p).convert('RGB')
def save(i,n,q): i.save(f'{F}/{n}.webp',quality=q,method=6); print(n,i.size,os.path.getsize(f'{F}/{n}.webp'))
def pair(small,big,n):
    s=L(small); save(s,n+'-1920',86); save(L(big) if os.path.exists(big) else s.resize((2880,1800),3),n+'-2880',82)
pair('final/w_open/0000.png','final/big_open/0000.png','first-w'); save(L('final/p_open/0000.png'),'first-p',84)
for k in('clinic','car','restaurant','salon','realestate'):
    if os.path.exists(f'final/w_{k}/0440.png'): pair(f'final/w_{k}/0440.png',f'final/big_{k}/0440.png',k+'-end-w')
    if os.path.exists(f'final/p_{k}/0440.png'): save(L(f'final/p_{k}/0440.png'),k+'-end-p',84)
