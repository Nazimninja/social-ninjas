# mkbiz.sh <id>   screens, the picture on the phone, and a rough look (pv/r<w|p>) before the slow render
cd "$(dirname "$0")"; k=$1; S(){ uv run -q --no-project --offline --with playwright python screens.py $1 $k 0 $2; cp run/scr/head.png scr/head.png; }
export V=v/bin/python; [ -e v_$k.jpg ] || cp v_restaurant.jpg v_$k.jpg
S 2 0; S 1.5 290; nice -n 15 $V r_biz.py $k w 960 0:1:1 rw --still 2>&1 | grep -A4 rror; S 1.5 290; S 2 0
rm -rf pv/rw pv/rp; for g in "w 960" "p 540"; do nice -n 15 $V r_biz.py $k $g 0:480:${STEP:-12} r${g%% *} 2>&1 | grep -E -A4 "rror|ENDT"; done
