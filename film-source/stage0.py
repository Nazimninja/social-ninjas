import sys; from kit import *; import kit; from rig import *
def setup(w=480,h=480,eng='BLENDER_EEVEE'):
    s=reset(); kit.C=globals()['C']=bpy.context; s.render.engine=eng; s.view_settings.look='AgX - Medium High Contrast'; s.render.resolution_x=w; s.render.resolution_y=h
    return s
