# record_all.sh   both show videos. Waits until the Mac is awake and above 30%. The old videos are only replaced when the new ones are complete
cd "$(dirname "$0")"; O=../shots-v5; mkdir -p rec; e=wait:16.5
ok(){ { pmset -g batt | grep -q 'AC Power' || ioreg -r -k AppleClamshellState -d 4 | grep -m1 AppleClamshellState | grep -q No; } && [ "$(pmset -g batt | grep -oE '[0-9]+%' | tr -d %)" -ge 30 ]; }
R(){ [ -e rec/$1.ok ] && return; while :; do until ok; do sleep 20; done; echo "start $1 $(date +%H:%M)"; caffeinate -i nice -n 12 uv run -q --no-project --offline --with playwright --with pillow python record.py http://127.0.0.1:4391/ $2 rec/$1.mp4 "$3" > rec/$1.log 2>&1; grep -q ^done rec/$1.log && { touch rec/$1.ok; echo "$1 done $(date +%H:%M)"; return; }; tail -2 rec/$1.log; T=$((T+1)); [ $T -gt 8 ] && exit 1; sleep 20; done; }
R desktop w "wait:7,move:.25:.35:.9,wait:.6,move:.92:.75:.9,wait:.5,tap,wait:2,pick:clinic,$e,pick:car,$e,pick:restaurant,$e,pick:salon,$e,pick:realestate,$e"
R phone p "wait:7.5,tap,wait:2,pick:clinic,$e,pick:car,$e,pick:restaurant,$e,pick:salon,$e,pick:realestate,$e"
cp rec/desktop.mp4 rec/phone.mp4 $O/ && echo ALLDONE
