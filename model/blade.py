"""Run through MCP in Blender 4.5 with PROJECT pointing at the repository."""
import bpy
from pathlib import Path
from math import sin, pi

root = Path(PROJECT)
original = bpy.context.window.scene
scene = bpy.data.scenes.new("Prismatic blade")
bpy.context.window.scene = scene

def material(name, color, metallic=.8):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value=(*color,1)
    shader.inputs['Metallic'].default_value=metallic
    shader.inputs['Roughness'].default_value=.21
    m.diffuse_color=(*color,1)
    return m

alloys=[
    material("Sapphire",(.036,.054,.21)),
    material("Moonstone",(.14,.08,.28)),
    material("Glacier",(.17,.61,.89),.55),
    material("Gilt",(.9,.49,.135)),
    material("Spine",(.014,.019,.058)),
    material("Lightning",(.28,.11,.64),.53),
]

# The long edges and spine follow a shallow recurve. The reverse side has its own facets.
def cut(name,profile,faces):
    verts,polys=[],[]
    for i,(z,x,y,w,d) in enumerate(profile):
        for u,v in [(-1,0),(-.83,-.25),(-.39,-.55),(.12,-1),(.85,-.22),(1,0),(.4,.68),(-.25,1)]:
            verts.append((x+u*w,y+v*d,z))
        if i:
            for j in range(8):
                a=(i-1)*8+j
                b=(i-1)*8+(j+1)%8
                polys.append((a,b,b+8,a+8))
    polys += [tuple(reversed(range(8))),tuple(range(len(verts)-8,len(verts)))]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],polys)
    for m in alloys: mesh.materials.append(m)
    for i,p in enumerate(mesh.polygons): p.material_index=faces[i%8]
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj.select_set(True)
    return obj

cut('Blade',[
    (-.59,.07,0,.009,.01),(-.33,.012,0,.071,.036),(-.19,-.015,0,.105,.055),
    (.045,-.012,0,.072,.036),(.32,.008,0,.032,.018),(.55,.049,0,.0001,.0001)],
    [2,0,1,0,2,1,0,4])
for sign in [-1,1]:
    cut('Tine',[
        (-.41,.03,-.01,.003,.001),(-.23,-.022+sign*.083,-.003,.022,.03),
        (-.1,-.024+sign*.084,0,.012,.02),(.12,-.008+sign*.118,.03,.0002,.001)],
        [3,0,4,0,3,1,0,3])
    cut('Inlay',[
        (-.365,.037,-.04,.0001,.003),(-.18,-.005+sign*.056,-.03,.012,.02),
        (-.025,-.003+sign*.031,-.04,.006,.009),(.25,.013,-.024,.0001,.001)],
        [3,3,3,3,3,3,3,3])
cut('Lens',[(-.296,.014,-.052,.001,.005),(-.181,-.006,-.053,.035,.038),
    (-.105,-.003,-.052,.026,.027),(.035,.001,-.043,.0001,.001)], [5,2,0,2,5,0,0,2])
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=str(root/'public/blade.glb'),export_format='GLB',use_active_scene=True,
    export_animations=False,export_yup=True)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'model/blade.blend'),compress=True,copy=True)
bpy.context.window.scene=original
print("Exported six pieces")
