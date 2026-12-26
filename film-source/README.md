# Moving first screen: film source

Everything is made in code with Blender (Python package `bpy` 5.3.1, plus numpy and pillow, Python 3.13). No bought or downloaded models.
The working copy with the big files (doll, phone screens, rendered frames) is in `_hq/websites/social-ninjas-home/source-v3/`.

- `build.py` makes the ninja. `rig.py` moves him. `acts.py` opening and idle. `biz.py` clinic and car dealer. `sets.py`, `car.py`, `cover.py` places, car and cloth.
- `bash rough.sh w 640 W` (desktop) or `bash rough.sh p 400 P` (phone) renders the rough film. Finished frames are skipped, so run it again to continue. Make a file called `STOP` to stop after the current frame, delete it to go on.
- `bash mk.sh w W out.mp4` joins the frames and puts the words on top.
