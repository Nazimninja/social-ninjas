# bash mk.sh <w|p> <tag> <out.mp4>   joins the four parts, holds a neighbour frame where one is missing, lays the words on top
cd "$(dirname "$0")"; S=$([ $1 = p ] && echo 720:1440 || echo 1440:900); rm -rf mk_$1; mkdir -p mk_$1/a mk_$1/b
python3 - $1 $2 <<'P'
import os,sys; m,t=sys.argv[1:]; n=0
for g,N in(('open',168),('look',198),('clinic',480),('car',480)):
    last=None
    for f in range(N):
        p=f'pv/{t}_{g}/{f:04d}.jpg'; last=p if os.path.exists(p) and os.path.getsize(p) else last
        if not last: continue
        os.symlink(os.path.realpath(last),f'mk_{m}/a/{n:05d}.jpg'); os.symlink(os.path.abspath(f'ov/{m}_{g}/{f:04d}.png'),f'mk_{m}/b/{n:05d}.png'); n+=1
print(n,'frames',n/30,'s')
P
ffmpeg -y -v error -framerate 30 -i mk_$1/a/%05d.jpg -framerate 30 -i mk_$1/b/%05d.png -filter_complex "[0]scale=$S:flags=lanczos,format=gbrp[a];[a][1]overlay=format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" -map "[v]" -c:v libx264 -preset slow -crf 17 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$3"
