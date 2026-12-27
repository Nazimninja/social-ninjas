# pack.sh <id>   finished frames -> the films in three formats, the stills, into the site copy. A phone film over 2 MB is made again, a little smaller
cd "$(dirname "$0")"; k=$1; P="../../_real-site-copy/public/home-v3"
for s in w p; do nice -n 15 bash enc.sh $k $s final/${s}_$k 0 420; nice -n 15 bash enc.sh $k-loop $s final/${s}_$k 420 60; done
for a in "1 " ; do for f in enc/$k-p.*.mp4; do [ $(stat -f %z $f) -gt 2000000 ] && again=1; done; done
[ -n "$again" ] && { echo "phone film again, smaller"; CRF_AV1=43 CRF_HEVC=28 CRF_H264=28 nice -n 15 bash enc.sh $k p final/p_$k 0 420; }
cp enc/$k-[wp].*.mp4 enc/$k-loop-[wp].*.mp4 "$P/"; v/bin/python posters.py "$P" | grep $k
