# The ninja films on the first screen (v5)

Everything is made by us in Blender (Python, no downloads). Big files are not in git: the doll (`doll.npz`), the frames and the finished films.
The working folder is `_hq/websites/social-ninjas-home/source-v5/`. The finished films go in `public/home-v3/` and must be there before the site is built. If they are missing the page still works, with still pictures.

- `doll.py` builds the ninja, `rig.py` moves him, `acts.py` holds his acting, `sets.py` the room and shared props, `biz.py` what differs per business, `places.py` the restaurant, salon and real estate sets, `jump.py` the test jump with a clear background.
- Make a film: `python final.py clinic w` (wide) or `p` (phone). One at a time: two together run out of memory.
- Pack it: `./enc.sh clinic w final/w_clinic 0 420` and the loop at the end: `./enc.sh clinic-loop w final/w_clinic 420 60`. Three formats: AV1, HEVC, H.264. The page picks one.
- Phone films must stay under 2 MB: if one is bigger, pack it with `CRF_AV1=43 CRF_HEVC=28 CRF_H264=28` in front (the restaurant and salon needed this; `pack.sh` does it by itself).
- Still pictures: `python posters.py ../../_real-site-copy/public/home-v3`
- Record the page: `python record.py http://127.0.0.1:4391/ w out.mp4 "wait:6,pick:clinic,wait:16"`

A new business: add its props and acting in `biz.py`, its phone screens in `screens.html`, make both films, then add one entry in `pages/home/demos.ts`. The button appears by itself.

A new business, step by step: write the set in `places.py`, the acting in `biz.py`, the words in `screens.html`. Then `mkbiz.sh <id>` (rough look, a few minutes), `render.sh <id>` (about 95 minutes), `damaged.py` and `seam.py` (checks), `pack.sh <id>` (films into the site), and last an entry in `pages/home/demos.ts`.
Never run two full renders at once: the Mac runs out of graphics memory and frames come out dark.

## The small ninja that jumps through the pages

- `moves.py` holds his eight acts (idle, drop, hop, pop, off, flip, wave, point), seen through a camera that goes up and down with him, on a clear background. `./moves.sh` renders all of them (about 20 minutes, one at a time; make a file `mv/STOP` to end it).
- `./packmoves.sh` packs them into `public/home-v3/mv-*.mp4` (colour on the left, shape on the right, a large and a small size each), makes the still picture and writes `components/site/moves.ts`, which says how high he is in every picture. Run it before the site is built.
- `components/site/actor.ts` plays them. There is only one ninja per page. Put `<Lane id="..." enter="drop|pop|flip" act="wave|point" />` where he may stand and give the lane a place in the page's CSS. Keep words and buttons out of it.
