# bash rough.sh <w|p> <width> <tag>   (frames that already exist are skipped, so just run it again to continue)
cd "$(dirname "$0")"; PY=${PY:-v/bin/python}; P=$1; W=$2; T=$3
go(){ [ -e STOP ] || "$@"; }
go $PY r_open.py $P $W 0:168:1 ${T}_open
go $PY r_open.py $P $W 0:198:1 ${T}_look --look
for r in 0:480:2 1:480:2; do for k in car clinic; do go $PY r_biz.py $k $P $W $r ${T}_$k; done; done
echo ALLDONE
