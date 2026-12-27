# packmoves.sh   mv/<move> -> the small films (colour left, shape right), the still picture and moves.ts, into the site copy
cd "$(dirname "$0")"; R="../../_real-site-copy"; P="$R/public/home-v3"; mkdir -p mv/out
for m in ${*:-idle drop hop pop off flip wave point}; do for s in "" -s; do [ -z "$s" ] && { W=840; H=896; C=26; } || { W=640; H=682; C=25; }
nice -n 12 ffmpeg -y -v error -framerate 30 -i mv/$m/%04d.png -filter_complex "[0]format=rgba,scale=$W:$H:flags=lanczos,format=gbrap,split[a][b];[b]alphaextract,format=gray,format=gbrp[k];[a]premultiply=inplace=1,format=gbrp[c];[c][k]hstack,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" -c:v libx264 -preset slow -crf $C -profile:v high -x264-params "aq-mode=3:keyint=300" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -an -movflags +faststart mv/out/mv-$m$s.mp4 && cp mv/out/mv-$m$s.mp4 "$P/"; done; done
v/bin/python - "$P" "$R/components/site/moves.ts" <<'P'
import sys,json; from PIL import Image
Image.open('mv/idle/0000.png').save(sys.argv[1]+'/mv-stand.webp',quality=88,method=6)
L=['idle','drop','hop','pop','off','flip','wave','point']
open(sys.argv[2],'w').write("/* How high the small ninja is in every picture of his films, in his own heights. Made by film-source/v5/packmoves.sh, do not edit. */\nexport const MOVES = {\n"+''.join(f"  {n}: {json.dumps([round(v,3)+0 for v in json.load(open(f'mv/{n}.json'))['z']],separators=(',',':'))},\n" for n in L)+"} as const;\n")
P
ls -l mv/out | awk '{print $5,$NF}'
