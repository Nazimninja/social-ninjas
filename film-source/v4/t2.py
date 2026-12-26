import sys; from ninja import *
v=sys.argv[1]; s=reset(); m=build(v); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'{v}.blend'),compress=True)
