import trimesh, numpy as np, pathlib, xml.etree.ElementTree as et, zipfile, json
from scipy.spatial import ConvexHull

p = pathlib.Path("rebuilt")
p.mkdir(exist_ok=True)
z = zipfile.ZipFile("source/motion.pt")
(p / "stride.f32").write_bytes(
    b"".join(z.read(f"policy_lstm_1/data/{i}") for i in range(10))
)
root = et.parse("source/g1_12dof.xml").getroot()
root.find("compiler").attrib.pop("meshdir")
root.find("compiler").set("usethread", "false")
world = root.find("worldbody")
world.insert(0, et.Element("geom", name="floor", type="plane", size="0 0 .05"))
data = []
filename = p / "forms.bin"
asset = root.find("asset")
visual = {}
for bodyi, body in enumerate(root.iter("body"), 1):
    for g in body.findall("geom"):
        if g.get("contype") != "0":
            continue
        visual[g.get("mesh")] = dict(
            name=g.get("mesh"),
            body=bodyi,
            pos=list(map(float, g.get("pos", "0 0 0").split())),
            quat=list(map(float, g.get("quat", "1 0 0 0").split())),
            dark=g.get("rgba").startswith("0.2"),
        )
        body.remove(g)
collision = set(g.get("mesh") for g in root.iter("geom"))
with open(filename, "wb") as fout:
    for e in asset.findall("mesh"):
        name = e.get("name")
        mesh = trimesh.load("source/" + e.get("file"), force="mesh")
        if name in collision:
            hull = ConvexHull(mesh.vertices)
            verts = mesh.vertices[hull.vertices]
            e.attrib.pop("file")
            e.set("vertex", " ".join("%.8g" % x for x in verts.flatten()))
        else:
            asset.remove(e)
        v = visual.get(name)
        if v:
            count = 6200 if name in ("torso_link_23dof_rev_1_0", "head_link") else 3500
            if len(mesh.faces) > count:
                mesh = mesh.simplify_quadric_decimation(face_count=count)
            mesh = trimesh.graph.smooth_shade(mesh, angle=np.pi / 3.6)
            v.update(offset=fout.tell(), nv=len(mesh.vertices), nf=len(mesh.faces))
            for arr, dtype in [
                (mesh.vertices, "<f4"),
                (mesh.vertex_normals, "<f4"),
                (mesh.faces, "<u2"),
            ]:
                fout.write(np.asarray(arr, dtype=dtype).tobytes())
            if fout.tell() % 4:
                fout.write(b"\0\0")
            data.append(v)
et.indent(root)
et.ElementTree(root).write(p / "g1.xml")
(p / "forms.json").write_text(json.dumps(data, indent=1))
print(len(data), set(visual) - set(x["name"] for x in data))
