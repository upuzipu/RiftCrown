"""Run in Blender 4.5 from the project directory via Blender MCP."""
import bpy
import math
from math import sin, cos, pi, tau
from pathlib import Path
from mathutils import Vector

root = Path(PROJECT)
crown_scene = scene = bpy.data.scenes.new("Rift Crown")
bpy.context.window.scene = scene

def metal(name, rgb, reflect=.87, rough=.26):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*rgb,1)
    b.inputs['Metallic'].default_value = reflect
    b.inputs['Roughness'].default_value = rough
    m.diffuse_color = (*rgb,1)
    return m

gold = metal('Imperial', (.82,.431,.11))
edge = metal('Champagne', (.99,.71,.3), .86,.18)
black = metal('Obsidian', (.024,.04,.095), .73)
violet = metal('Amethyst', (.075,.052,.17))
crystal = metal('Aether', (.006,.32,.49), .82,.135)
silver = metal('Platinum', (.59,.7,.92), .9,.21)

def mesh(name, verts, faces, mat, bevel=0):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.materials.append(mat)
    data.update()
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    if bevel:
        mod = obj.modifiers.new('Hand finished edges','BEVEL')
        mod.width = bevel
        mod.segments = 2
        obj.modifiers.new('Facet normals','WEIGHTED_NORMAL')
    return obj

def export(name):
    bpy.context.view_layer.update()
    for obj in scene.objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(root/'public'/f'{name}.glb'),export_format='GLB',use_selection=True,
        use_active_scene=True,export_animations=False,export_apply=(name=='crown'),
        export_morph=True,export_morph_normal=False,export_yup=True)
    print(name,len(scene.objects))

def polar(a,r,z):
    return r*sin(a), -r*cos(a), z

def band(profile, mat, name='Filigree', wave=0, segments=128):
    v, f = [], []
    m=len(profile)
    for i in range(segments):
        a=tau*i/segments
        for j,(r,z) in enumerate(profile):
            v.append(polar(a,r,z-wave*cos(8*a)))
            nxt=(i+1)%segments
            k=(j+1)%m
            f.append((i*m+j, nxt*m+j,nxt*m+k,i*m+k))
    return mesh(name,v,f,mat,.006)

def hoop(z,r,w,h,mat,wave=0):
    return band([(r-w,z-h),(r+w,z-h),(r+w,z+h),(r-w,z+h)], mat, wave=wave)

band([(1.13,-.54),(1.24,-.56),(1.27,-.48),(1.33,-.18),(1.35,-.12),(1.25,-.11)],black, wave=.048)
for z,r,w,h,mat in [(-.56,1.197,.084,.032,gold),(-.593,1.211,.062,.007,edge),(-.472,1.26,.027,.014,edge),
        (-.253,1.308,.028,.011,gold),(-.166,1.34,.033,.025,gold),(-.11,1.297,.071,.016,edge)]:
    hoop(z,r,w,h,mat,.048)

# Loft each blade over a ridged spine with a hollow between the inner and outer tines.
def blade(a, rows, material, name):
    v,f=[],[]
    for i,(side,r,z,width,depth) in enumerate(rows):
        for x,y in [(-width,0),(0,depth),(width,0),(0,-depth*.55)]:
            v.append(polar(a+(side+x)/r,r+y,z))
        if i:
            for j in range(4):
                k=(j+1)%4
                f.append(((i-1)*4+j,(i-1)*4+k,i*4+k,i*4+j))
    n=len(v)
    f.extend([(3,2,1,0),(n-4,n-3,n-2,n-1)])
    return mesh(name,v,f,material,.008)

def jewel(a,r,z,w,h,mat):
    if mat==crystal:
        # A beveled cut with six kites and a short table to catch thin highlights.
        return blade(a,[(0,r,z-h,.004,.004),(0,r+.01,z-h*.32,w*.76,w*.72),
            (0,r+.02,z,w,w*.82),(0,r+.005,z+h*.26,w*.8,w*.64),
            (0,r,z+h,.004,.004)],mat,'Aether stone')
    return blade(a,[(0,r,z-h,.004,.004),(0,r,z,w,w*.69),(0,r,z+h,.004,.004)],mat,'Cut crystal')

for i in range(8):
    a=tau*i/8
    s=1 if i%2==0 else .7
    blade(a,[(0,1.29,-.55,.09,.04),(0,1.32,-.17,.43,.09),(0,1.45,.17,.285,.12),(0,1.57,.82*s,.006,.007)],gold,'Sun ray')
    blade(a,[(0,1.24,-.17,.322,.042),(0,1.38,.14,.212,.074),
        (0,1.55,.69*s,.003,.006)],black,'Inner enamel')
    jewel(a,1.303,.14*s,.063,.193*s,edge)
    blade(a,[(0,1.39,-.27,.012,.02),(0,1.43,-.04,.246,.08),(0,1.54,.21*s,.17,.08),(0,1.59,.66*s,.002,.003)],black,'Onyx inlay')
    blade(a,[(0,1.52,-.09,.025,.02),(0,1.565,.14*s,.083,.05),(0,1.60,.53*s,.003,.003)],edge,'Light')
    for sign in [-1,1]:
        blade(a,[(sign*.02,1.27,-.66,.018,.02),(sign*.19,1.385,-.37,.096,.06),
            (sign*.34,1.427,-.14,.083,.09),(sign*.414,1.50,.12*s,.058,.046),
            (sign*.51,1.62,.45*s,.005,.006)],edge,'Wings')
        blade(a,[(sign*.10,1.42,-.34,.017,.024),(sign*.216,1.43,-.17,.078,.05),
            (sign*.25,1.517,.025,.056,.046),(sign*.172,1.59,.22*s,.003,.003)],silver,'Quill')
    jewel(a,1.51,-.196,.203,.337,edge)
    jewel(a,1.578,-.187,.15,.265,crystal)
    jewel(a+pi/8,1.325,-.31,.084,.092,gold)
    jewel(a+pi/8,1.355,-.31,.05,.058,violet)
    for j in range(1,8):
        if j==4: continue
        jewel(a+j*pi/32,1.294,-.366-.048*cos(j*pi/4),.027,.049,edge)
export('crown')

# A separate scene keeps the original portrait and all editable parts in the .blend file.
scene=bpy.data.scenes.new("Cameo")
bpy.context.window.scene = scene
paint=metal("Portrait",(1,1,1),0,1)
image=bpy.data.images.load(str(root/'model'/'portrait.png'))
image.pack()
tex=paint.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=image
shader=next(n for n in paint.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
paint.node_tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])

# Two traced hair boundaries. Each row partitions the relief into three UV-continuous meshes.
contour=[(28,138,150),(60,110,134),(92,86,120),(120,72,112),(150,61,113),(180,49,121),
    (215,42,119),(248,41,123),(275,48,135),(300,56,151),(330,61,162),(360,53,179),
    (380,38,179),(407,31,176),(433,30,172),(455,32,162),(480,48,145)]
def hair_edges(y):
    for (y0,l,r),(y1,l1,r1) in zip(contour,contour[1:]):
        if y<=y1:
            t=(y-y0)/(y1-y0)
            return l+(l1-l)*t,r+(r1-r)*t

for part,name in enumerate(['Ground','Hair','Face','Temple lock','Backing']):
    v,f,uv,moves=[],[],[],[]
    nx=[7,16,32,14,9][part]
    for j in range(83):
        y=33+j*444/82
        l,r=hair_edges(y)
        # The second lock follows the cheek and fans out below the ear.
        u=max(0,min(1,(y-223)/176))
        xl=297+43*u**4
        xr=xl+7+min(1,u*2.15)*(451-xl)
        bounds=[31,l,r,xl,xr,469]
        for i in range(nx+1):
            t=i/nx
            x=bounds[part]*(1-t)+bounds[part+1]*t
            X,Y=(x-250)/216,(255-y)/216
            z=.18*max(0,1-X*X-Y*Y)+.06*math.exp(-((X+.15)**2+(Y+.15)**2)*15)
            if part in [1,3]: z+=.042*sin(t*pi)
            z*=max(0,min(1,(.935-X*X-Y*Y)*9))
            v.append((X,Y,z))
            uv.append((x/500,1-y/510))
            # The root remains fixed while the ends drift. Adjacent edges share displacements.
            w=[t,1-t*.27,.73*max(0,1-7*t)**2,0,0][part]*max(0,(y-235)/240)**1.25
            tip=max(0,(x-300)/150)*max(0,1-abs(y-373)/105)
            moves.append(Vector((.105*w-.024*tip,.016*w+.09*tip,.009*(w+tip))))
            if i and j:
                k=len(v)-1
                f.append((k-nx-2,k-1,k,k-nx-1))
    o=mesh(name,v,f,paint)
    layer=o.data.uv_layers.new()
    for p in o.data.loops:
        layer.data[p.index].uv=uv[p.vertex_index]
    o.shape_key_add(name="Basis")
    for direction,key in [(1,'Breeze'),(-1,'Return')]:
        shape=o.shape_key_add(name=key)
        for vert,delta in zip(shape.data,moves):
            vert.co += direction*delta
for z,r,w,h,m in [(0,1,.026,.032,gold),(.022,.974,.009,.012,edge),(-.02,1.034,.008,.01,silver)]:
    hoop(z,r,w,h,m)
export('cameo')
scene=bpy.data.scenes.new("Splinters")
bpy.context.window.scene=scene
mesh("Splinter",[(0,0,.68),(.114,.012,.072),(.015,.072,-.015),(-.113,0,-.08),(-.011,-.107,.11),
    (0,.018,-.53)],[(0,1,2),(0,2,3),(0,3,4),(0,4,1),(5,2,1),(5,3,2),(5,4,3),(5,1,4)],crystal)
export('shard')
bpy.context.window.scene=crown_scene
bpy.ops.wm.save_as_mainfile(filepath=str(root/'model'/'rift.blend'),compress=True)
