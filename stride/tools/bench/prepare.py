"""Build the fixed-base MuJoCo model and an indexed visual mesh pack."""
import os, json, pathlib, xml.etree.ElementTree as et
import numpy as np
from scipy.spatial import ConvexHull
import trimesh

os.chdir(pathlib.Path(__file__).resolve().parent)
p = pathlib.Path('../../bench/assets')
p.mkdir(exist_ok=True)
root = et.parse('cache/g1_29dof_with_hand_rev_1_0.xml').getroot()
root.set('model', 'G1 fixed bench')
for old in root.findall('worldbody')[1:]+root.findall('asset')[1:]+root.findall('statistic')+root.findall('visual'): root.remove(old)
root.find("compiler").attrib.pop("meshdir")
root.find("compiler").set("usethread", "false")
et.SubElement(root,'option',timestep='0.002',integrator='implicitfast',iterations='24',cone='elliptic')
world = root.find("worldbody")
pelvis = world.find('body')
pelvis.set('pos','0 0 0')
pelvis.remove(pelvis.find('joint'))
for b in list(pelvis.findall('body')):
    if 'hip' in b.get('name'): pelvis.remove(b)
motors = root.find('actuator')
for a in list(motors):
    if any(k in a.get('name') for k in ['hip', 'ankle', 'knee']): motors.remove(a)
assert len(motors)==31
joints=[]
bodies=[]
visual = {}
for idx,b in enumerate(world.iter('body'),1):
    name=b.get('name')
    bodies.append(name)
    b.set('gravcomp','1')
    j=b.find('joint')
    if j is not None:
        joint=j.get('name')
        gear = ('hand' if '_hand_' in joint else 'wrist' if 'wrist' in joint else
                'waist' if 'waist' in joint else 'elbow' if 'elbow' in joint else 'shoulder')
        kp,kd,armature={'waist':(1650,85,.1),'shoulder':(980,30,.025),
                        'elbow':(650,16,.015),'wrist':(180,3,.006),'hand':(24,.29,.0005)}[gear]
        j.set('armature',str(armature))
        ai=motors.find("./motor[@joint='%s']"%joint)
        ai.tag='position'
        ai.set('kp',str(kp))
        ai.set('kv',str(kd))
        ai.set('forcerange',j.get('actuatorfrcrange'))
        joints.append(dict(name=joint,body=idx,range=list(map(float,j.get('range').split())),
                           limit=float(j.get('actuatorfrcrange').split()[1])))
    for g in b.findall("geom"):
        if g.get("contype") == "0":
            visual[g.get("mesh")] = dict(name=g.get("mesh"),body=idx,
                pos=list(map(float, g.get("pos","0 0 0").split())),
                quat=list(map(float, g.get("quat","1 0 0 0").split())),
                dark=g.get("rgba").startswith("0.2"))
            b.remove(g)
        elif '_hand_' in name:
            g.set('friction','1.05 0.003 0.0001')
            g.set('solref','.006 1')
motors[:] = [next(a for a in motors if a.get("joint")==j["name"]) for j in joints]
assert [j['name'] for j in joints]==[a.get('joint') for a in motors]
asset=root.find('asset')
collision={g.get("mesh") for g in root.iter('geom')}
with open(p/'forms.bin','wb') as out:
    for e in asset.findall('mesh'):
        name=e.get('name')
        if name not in visual and name not in collision:
            asset.remove(e)
            continue
        m=trimesh.load('cache/'+e.get('file'),force='mesh')
        if name in collision:
            # Bound the convex contact mesh complexity on handheld browsers.
            hull=m.convex_hull
            if len(hull.faces)>300:
                hull=hull.simplify_quadric_decimation(face_count=300)
            verts=hull.vertices[ConvexHull(hull.vertices).vertices]
            e.attrib.pop('file')
            e.set("vertex"," ".join("%.8g"%x for x in verts.flatten()))
        else: asset.remove(e)
        if name in visual:
            v=visual[name]
            count=6400 if ('torso' in name or 'head' in name) else 2400 if '_hand_' in name else 3700
            if len(m.faces)>count:
                m=m.simplify_quadric_decimation(face_count=count)
            m=trimesh.graph.smooth_shade(m,angle=np.pi/3.6)
            v.update(offset=out.tell(),nv=len(m.vertices),nf=len(m.faces))
            for arr,dtype in [(m.vertices,'<f4'),(m.vertex_normals,'<f4'),(m.faces,'<u2')]:
                out.write(np.asarray(arr,dtype=dtype).tobytes())
            if out.tell()%4:out.write(b'\0\0')
# The bench surface is 45 mm below the pelvis. The top of the unloaded button is at z=.082.
et.SubElement(world,'geom',name='bench',type='box',pos='.42 0 -.069',size='.32 .57 .024')
et.SubElement(world,'geom',name='fixture',type='box',pos='.415 -.175 -.035',size='.072 .072 .01')
et.SubElement(world,'geom',name='barrel',type='cylinder',pos='.415 -.175 .012',size='.029 .037')
cap=et.SubElement(world,'body',name='plunger',pos='.415 -.175 .075',gravcomp='1')
et.SubElement(cap,'joint',name='spring',type='slide',axis='0 0 1',range='-.020 0',stiffness='240',damping='4.5',solreflimit='.004 1')
et.SubElement(cap,'geom',name='button',type='cylinder',size='.025 .007',mass='.045',solref='.006 1',contype='2',conaffinity='0')
# Robot contacts the sliding head. The slide passes within its own fixed housing.
for b in pelvis.iter('body'):
    for g in b.findall('geom'): g.set('conaffinity','3')
cube=et.SubElement(world,'body',name='block',pos='.415 .175 -.014')
et.SubElement(cube,'freejoint',name='loose')
et.SubElement(cube,'geom',name='block',type='box',size='.03 .03 .03',mass='.105',friction='.57 .003 .0001',conaffinity='3',solref='.008 1')
et.indent(root)
et.ElementTree(root).write(p/'bench.xml')
(p/'forms.json').write_text(json.dumps(dict(forms=list(visual.values()),joints=joints,bodies=bodies),indent=1))
print(len(visual),'parts',len(joints),'servos')
