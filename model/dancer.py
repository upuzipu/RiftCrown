"""Run in Blender via MCP with PROJECT set to the repo root."""
import math
from pathlib import Path
import bpy
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt

root = Path(PROJECT)
previous = bpy.context.window.scene
scene = bpy.data.scenes.new("Rift portraits")
bpy.context.window.scene = scene


def piece(name, points, faces, pivot=(0, 0), keys=None):
    """Geometry and UVs share one 1920 x 1080 reference space."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x-pivot[0], pivot[1]-y, z) for x,y,z in points], [], faces)
    mesh.update()
    uv = mesh.uv_layers.new()
    for loop in mesh.loops:
        x,y,_ = points[loop.vertex_index]
        uv.data[loop.index].uv = (x/1920, 1-y/1080)
    ob = bpy.data.objects.new(name, mesh)
    ob.location = (pivot[0], -pivot[1], 0)
    scene.collection.objects.link(ob)
    if keys:
        ob.shape_key_add(name="Rest")
        for label, offsets in keys.items():
            shape = ob.shape_key_add(name=label)
            shape.slider_min = -1
            for v, delta in zip(shape.data, offsets, strict=True):
                v.co += Vector(delta)
    return ob


def outline(name, path, z=0, wrist=False):
    """Quadratic silhouette. Extra palm vertices keep the thumb and sleeve stitched."""
    pts = []
    for p in path:
        if len(p) == 2:
            if pts and wrist:
                start = pts[-1]
                steps = math.ceil((Vector(p)-start).length/7)
                pts.extend(start.lerp(Vector(p), k/steps) for k in range(1,steps))
            pts.append(Vector(p))
        else:
            start = pts[-1]
            control, end = Vector(p[:2]), Vector(p[2:])
            count = max(4, int(((control-start).length+(end-control).length)/5))
            for i in range(1, count+1):
                u = i/count
                pts.append((1-u)**2*start + 2*u*(1-u)*control + u*u*end)
    boundary = list(range(len(pts)))
    if wrist:
        pts.extend(Vector((x,y)) for x in range(375,1160,16) for y in range(400,815,16))
    coords,_,faces,*_ = delaunay_2d_cdt(pts, [], [boundary], 1, .001, False)
    keys = None
    if wrist:
        # A rigid pivot at the wrist fades only where it joins the sleeve.
        def ease(v):
            u = max(0, min(1, v))
            return u*u*(3-2*u)
        def delta(x,y):
            top = 470 + 92*ease((x-705)/240)
            bottom = 665 + 28*ease((x-956)/66)
            grip = ease((y-top+34)/42) * ease((1148-x)/48) * ease((bottom-y)/36)
            weight = max(ease((828-x)/145), grip)
            return ((y-658)*weight*.04, (x-808)*weight*.04, 0)
        keys = {'Wrist': [delta(x,y) for x,y in coords]}
    return piece(name, [(x,y,z) for x,y in coords], faces, keys=keys)


def smooth(rows):
    for j in range(len(rows)-1):
        a,b,c,d = rows[max(0,j-1)],rows[j],rows[j+1],rows[min(len(rows)-1,j+2)]
        for k in range(4):
            u = k/4
            yield tuple(v+(w-i)*u/2+(2*i-5*v+4*w-r)*u*u/2+
                        (3*v-i-3*w+r)*u*u*u/2 for i,v,w,r in zip(a,b,c,d))
    yield rows[-1]


def strand(name, rows, bend, hem=0, depth=18):
    """Loft a strand across paired painted edges. A hem connects it to fixed UVs.

    Interior hair and its highlights travel together. The outermost vertices
    and both ends of a hemmed patch stay registered with the original painting.
    No solid colour inserts, duplicate tips or exposed polygon edges.
    """
    pts, faces, sway, follow = [], [], [], []
    path = list(smooth(rows))
    for j, row in enumerate(path):
        if hem:
            x,a,b,weight = row
            x2 = x
            weight = max(0, min(1, weight))
        else:
            x,a,x2,b = row
            weight = (j/(len(path)-1))**1.8
        strip = [(x+(x2-x)*i/4, a+(b-a)*i/4, 1,
                  .12*math.hypot(x2-x,b-a)*math.sin(math.pi*i/4)) for i in range(5)]
        if hem:
            # Matching geometry at both borders, including where the hair tapers.
            edge = [(1,0), (.72,.14), (.39,.57), (.14,.91)]
            strip = ([(x, max(0,a-hem*t), w, 0) for t,w in edge]
                     + strip + [(x, min(1080,b+hem*t), w, 0) for t,w in reversed(edge)])
        for i,(px,py,fade,h) in enumerate(strip):
            pts.append((px,py,depth+h))
            sway.append(Vector(bend)*weight*fade)
            follow.append(Vector(bend)*math.sin(math.pi*weight)*.27*fade)
            if i and j:
                k = len(pts)-1
                faces.append((k-len(strip)-1,k-len(strip),k,k-1))
    piece(name, pts, faces, (rows[0][0],rows[0][1]), {'Sway':sway, 'Follow':follow})


# Pin the rim of the glow instead of sliding an opaque oval over the original star.
def lantern():
    cx,cy = 705,320
    pts,faces,lift,pulse = [(cx,cy,57)], [], [(0,5,0)], [(0,0,1)]
    count = 64
    for ring,(rx,ry,power) in enumerate([(39,51,1),(55,68,1),(61,75,.9),
                                          (68,81,.56),(78,88,.13),(87,93,0)]):
        for i in range(count):
            angle = 2*math.pi*i/count
            x,y = rx*math.cos(angle), ry*math.sin(angle)
            pts.append((cx+x,cy+y,43+power*7))
            lift.append((0,5*power,0))
            pulse.append((x*.023*power,-y*.023*power,power))
            a = 1+count*ring+i
            b = 1+count*ring+(i+1)%count
            faces.append((0,a,b) if not ring else (a-count,a,b,b-count))
    piece('DianaStar',pts,faces,(cx,cy),{'Lift':lift,'Pulse':pulse})


# Irelia. The arm is cut along the actual outer silhouette, including the spaces
# between fingers. Its inner seam sits on the chest outside the weighted region.
outline('IreliaBody', [
    (728,510),(753,471),(756,396,817,273),(831,310,869,353),
    (890,373,936,416),(956,406,982,403),(1006,372,1043,333),
    (1063,293,1077,196),(1069,178),(1095,159),(1093,140),
    (1103,136,1118,132),(1146,110,1185,103),
    (1228,56,1246,0),(1266,0),(1256,60,1226,109),
    (1263,117,1297,162),(1306,179,1308,204),(1320,219,1332,211),
    (1379,133,1403,42),(1413,58,1394,133),(1373,221,1320,281),
    (1313,267,1301,260),(1297,284,1288,316),(1306,314,1338,332),
    (1384,336,1396,345),(1490,330,1549,350),(1566,359,1536,397),
    (1509,432,1485,447),(1474,463,1459,469),(1439,494),
    (1444,478),(1422,507),(1423,486),(1396,488,1383,504),
    (1412,525),(1370,519),(1340,518),(1348,511),(1291,481),
    (1289,514,1279,531),(1322,576,1276,634),(1251,670),(1272,650),
    (1269,697),(1285,685),(1279,725,1263,743),(1290,762,1323,791),
    (1368,835,1351,931),(1340,868,1308,842),(1318,877,1331,901),
    (1314,883,1299,856),(1328,944,1252,1018),(1267,943,1260,881),
    (1226,924,1189,956),(1214,918,1218,883),(1160,904),
    (1035,1079),(896,1079),(946,977,966,887),(973,841,969,806),
    (969,776,996,740),(974,716,955,669),(846,624),(727,552)])
outline('IreliaHand', [
    (149,391),(206,452,291,481),(341,501,384,500),(450,505,552,489),
    (491,448,469,364),(468,339,460,315),(455,292,471,288),
    (494,288,538,343),(582,407,658,478),(693,475,752,487),
    (812,441),(871,420),(948,489),(1045,515),(1152,519),(1161,705),
    (1088,729),(995,699),(959,667),(916,682,890,715),
    (811,802,662,795),(641,886,612,931),(584,956,566,959),
    (596,893,607,830),(612,795,610,789),(559,857,501,898),
    (450,925,415,928),(412,904,458,855),(511,802,542,765),
    (491,752,429,719),(326,717,315,697),(307,682,359,665),
    (291,636,218,532),(168,456,149,392)], 8, wrist=True)

# Free strands have no baked-in sky. Keep their roots tucked under the iris,
# separate the thin silver tip and follow the hook at the end of the long lock.
strand('IreliaSilk', [
    (1259,481,1257,488),(1284,511,1280,517),(1320,540,1314,545),
    (1357,554,1346,567),(1395,568,1384,590),(1431,587,1413,610),
    (1453,609,1439,632),(1472,641,1456,657),(1480,670,1466,680),
    (1478,702,1469,706),(1471,724,1464,727),(1457,741,1456,742)], (20,17,6))
strand('IreliaWisp', [
    (1306,529,1303,534),(1338,547,1336,551),(1377,553,1375,562),
    (1417,551,1415,565),(1454,555,1450,570),(1483,565,1479,578),
    (1505,579,1502,588),(1526,604,1525,605)], (6,23,5))
strand('IreliaLock', [
    (1088,251,1091,327),(1057,254,1067,331),(1037,289,1042,335),
    (1012,312,1018,344),(987,327,988,346),(961,339,957,350),
    (939,344,933,358),(916,350,915,367),(895,363,895,373),
    (882,375,882,376)], (-3,15,4))
strand('IreliaThread', [
    (1040,318,1045,331),(1021,328,1025,341),(995,343,1005,349),
    (981,355,992,362),(967,374,978,376),(946,398,959,402),
    (926,409,933,418)], (-5,9,3), depth=5)


for name in ['Yone','Diana']:
    outline(name+'Body', [(0,0),(1920,0),(1920,1080),(0,1080)])
strand('YoneLeft', [
    (857,508,549,0),(826,512,561,.01),(782,504,568,.06),
    (726,487,564,.17),(661,455,546,.35),(603,424,518,.57),
    (545,430,488,.77),(506,431,475,.89),(464,435,477,.98),
    (426,439,483,1),(414,450,484,.93),(382,449,479,.31),
    (353,444,470,0)], (-2,23,6), hem=52)
strand('YoneRight', [
    (1360,609,630,0),(1383,619,646,.025),(1411,625,664,.1),
    (1449,629,680,.23),(1486,631,691,.42),(1512,635,695,.59),
    (1531,578,697,.71),(1553,582,696,.82),(1577,585,692,.94),
    (1600,599,683,1),(1626,630,674,.96),(1655,620,676,.31),
    (1680,627,681,0)], (1,-19,6), hem=49)
strand('DianaCurl', [
    (677,182,214,0),(653,187,224,.025),(625,190,228,.1),
    (582,185,221,.32),(544,177,208,.51),(501,158,192,.65),
    (458,134,168,.63),(430,111,146,.49),(409,83,115,.3),
    (396,58,96,.1),(383,36,68,0)], (-2,14,4), hem=37)
strand('DianaFlyaway', [
    (577,271,309,0),(559,278,314,.06),(528,305,319,.31),
    (479,312,320,.63),(431,309,320,.84),(387,296,315,1),
    (351,272,303,.95),(325,233,284,.84),(291,239,283,.24),
    (267,241,281,0)], (-5,16,6), hem=36)
strand('DianaRibbon', [
    (1158,550,577,0),(1193,566,596,.07),(1233,561,611,.2),
    (1269,546,618,.37),(1312,497,608,.58),(1361,444,575,.76),
    (1410,400,546,.92),(1468,349,483,1),(1516,297,404,.91),
    (1557,235,339,.65),(1590,166,255,.21),(1612,125,208,0)],
    (4,16,5), hem=44)
lantern()

bpy.ops.export_scene.gltf(filepath=str(root/'public/dancer.glb'), export_format='GLB',
    use_active_scene=True, export_animations=False, export_normals=False, export_morph_normal=False)
bpy.data.libraries.write(str(root/'model/dancer.blend'), {scene}, compress=True)
bpy.context.window.scene = previous
