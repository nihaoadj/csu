"""Rebuild the original, editable facade from the L1 reference proportions.
Run with Blender's Python or bpy 5.3 from the repository root.
"""
from pathlib import Path
import json
import bpy

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/assets/campus/xiaoxiang"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.render.fps = 60
bpy.context.preferences.filepaths.save_version = 0
finishes = {
    "tile": (0.77, 0.70, 0.59), "pillar": (0.88, 0.83, 0.71),
    "soffit": (0.44, 0.42, 0.39), "lining": (0.27, 0.30, 0.35),
    "lattice": (0.59, 0.64, 0.63), "glass": (0.04, 0.21, 0.31),
    "sash": (0.075, 0.13, 0.17), "aluminium": (0.42, 0.52, 0.55),
    "nameplate": (0.09, 0.13, 0.14),
}
parts = []
meshes = {}
zones = {}
bpy.ops.mesh.primitive_cube_add(size=1)
template = bpy.context.object
for name, color in finishes.items():
    mesh = template.data.copy()
    mesh.name = name
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mesh.materials.append(mat)
    meshes[name] = mesh
bpy.data.objects.remove(template, do_unlink=True)


def part(zone, key, style, x, y, z, w, h, d):
    """Dimensions in metres, centre in Y-up game space. Front faces positive Z."""
    if zone in ("rear", "rearedge"):
        z = -121.8 - z
    if zone not in zones:
        zones[zone] = bpy.data.collections.new(zone)
        scene.collection.children.link(zones[zone])
    uid = f"library.{zone}.{key}"
    obj = bpy.data.objects.new(uid, meshes[style])
    obj.location = (x, -z, y)
    obj.scale = (w, d, h)
    obj["partId"] = uid
    obj["finish"] = style
    zones[zone].objects.link(obj)
    material = "glass" if style == "glass" else (
        "metal" if style in ("aluminium", "sash", "lattice", "nameplate") else "stone")
    parts.append(dict(id=uid, material=material, finish=style,
                      center=[round(v, 4) for v in (x, y, z)],
                      size=[round(v, 4) for v in (w, h, d)]))


def curtain(zone, left, z, base, width, bays, height, rows, trim="sash"):
    dx, dy = width / bays, height / rows
    for i in range(bays + 1):
        part(zone, f"post.{i}", trim, left + i*dx, base + height/2, z, .105, height, .24)
        if i == bays:
            continue
        x = left + (i+.5)*dx
        for j in range(rows):
            part(zone, f"pane.{i}.{j}", "glass", x, base + (j+.5)*dy, z-.06, dx-.105, dy-.08, .074)
            part(zone, f"rail.{i}.{j}", trim, x, base + (j+1)*dy, z, dx-.105, .08, .19)


def lining(zone, left, z, width, count, height, base=0):
    dx = width / count
    for i in range(count):
        part(zone, f"lining.{i}", "lining", left+(i+.5)*dx, base+height/2, z, dx, height, .32)


def stack(zone, x, front, base, w, height, depth, n, style="tile"):
    for i in range(n):
        part(zone, f"block.{i}", style, x, base+(i+.5)*height/n, front-depth/2, w, height/n, depth)


# Exterior elevations in metres. Glass and metal screens sit on separate planes.
def reading(zone, x, z, bays, base, heights, width):
    pitch = width/bays
    height = sum(heights)
    lining(zone, x, z-4.2, width, bays, height, base)
    for i in range(bays):
        xx = x+(i+.5)*pitch
        y = base
        for j, dy in enumerate(heights):
            part(zone, f"pier.{i}.{j}", "pillar", x+i*pitch, y+dy/2, z+.32, .38, dy, 1.08)
            part(zone, f"pane.{i}.{j}", "glass", xx, y+(dy-.94)/2, z-.24, pitch-.37, dy-.94, .12)
            part(zone, f"apron.{i}.{j}", "tile", xx, y+dy-.47, z-.08, pitch-.38, .94, .48)
            trim = j == len(heights)-1
            part(zone, f"screen.{i}.{j}", "aluminium" if trim else "lattice",
                 xx, y+(dy-.94)/2, z+.11, .1 if trim else pitch-.38, dy-1.07, .12)
            y += dy
    stack(zone+"edge", x+width, z+.86, base, .38, height, 1.08, len(heights), "pillar")
    part(zone, "lintel", "tile", x+width/2, base+height, z, width+.44, .58, 1.82)


def side(zone, x, front, rear, bays, height, floors):
    dz = (front-rear)/bays
    dy = height/floors
    for i in range(bays):
        z = front-(i+.5)*dz
        part(zone, f"pier.{i}", "pillar", x, height/2, z+dz/2, .6, height, .34)
        for j in range(floors):
            y = j*dy
            part(zone, f"window.{i}.{j}", "glass", x, y+(dy-1)/2, z, .15, dy-1, dz-.3)
            part(zone, f"band.{i}.{j}", "tile", x, y+dy-.5, z, .45, 1, dz-.3)


def roof(zone, x, front, rear, width, top, count):
    for i in range(count):
        part(zone, f"roof.{i}", "tile", x+(i+.5)*width/count, top-.36,
             (front+rear)/2, width/count, .72, front-rear)


# Entrance court on the west. The central glazing is recessed relative to the north wing.
curtain("entry", -28.5, .3, 0, 25.5, 12, 5.15, 2)
lining("entry", -28.5, -6, 25.5, 12, 5.46)
for i in range(6):
    x = -28.5+(i+.5)*4.25
    part("entry", f"slab.{i}", "soffit", x, 5.28, -.6, 4.25, .32, 11)
    part("entry", f"fascia.{i}", "pillar", x, 5.4, 4.94, 4.25, .55, .28)
for i in range(4):
    part("entry", f"portico.{i}", "pillar", -28.5+i*8.5, 2.56, 3.95, .66, 5.12, .68)
part("entry", "sign", "nameplate", -15.75, 5.18, 5.12, 12.4, 1.22, .22)
reading("west", -37.5, -.9, 12, 5.48, [4.5]*4+[3.3], 34.5)
stack("westbase", -33, 0, 0, 9, 5.5, 6, 3)
curtain("crown", -37.8, -.1, 26.96, 66.4, 40, 3, 1, "aluminium")
for i in range(16):
    x = -37.8+(i+.5)*4.15
    part("roof", f"cap.{i}", "tile", x, 30.73, -.98, 4.15, 1.58, 2.52)
    part("roof", f"sill.{i}", "pillar", x, 26.84, -3.58, 4.15, .4, 8.4)
roof("main", -37.8, 0, -62.6, 66.4, 31.5, 16)

stack("blade", .32, 4, 0, 3.54, 33.6, 11.75, 8)
curtain("edge", -3, 4, 0, 1.55, 1, 33.56, 8)
curtain("tower", 2.1, 4.14, 0, 3.68, 2, 28.8, 7)
lining("tower", 2.1, -7.5, 3.68, 2, 28.8)
stack("towercap", 3.94, 4.05, 28.8, 3.68, 4.8, 4.6, 2)
for i in range(2):
    part("blade", f"band.{i}", "aluminium", 1.82+i*.21, 16.76, 4.07, .072, 33.52, .14)
curtain("atrium", 5.8, -7.4, 0, 13.3, 8, 26.8, 7)
lining("atrium", 5.8, -14, 13.3, 8, 26.8)
for i in range(1, 7):
    part("atrium", f"belt.{i}", "aluminium", 12.45, 26.8*i/7, -7.2, 13.3, .16, .28)
stack("eastpier", 20.1, -.2, 0, 2, 26.76, 9.5, 6, "pillar")
stack("east", 24.85, -1.2, 0, 7.5, 26.76, 8.5, 6)

# Four-storey north wing and the lower south auditorium.
reading("annex", -69.2, 7.55, 8, 0, [4.6,3.6,3.6,3.6], 29.3)
stack("westreturn", -70.75, 8.7, 0, 3.1, 16.6, 4, 4)
curtain("porch", -39.9, 4.6, 0, 11.4, 5, 15.8, 4)
for i in range(6):
    stack(f"colonnade{i}", -39.9+2.28*i, 9, 0, .64, 16, 1.22, 4, "pillar")
roof("annex", -72.3, 8.9, -29.2, 44.1, 16.6, 10)
side("north", -72, 6.36, -28.8, 11, 16, 4)
side("northinner", -28.56, 8.5, 0, 3, 16, 4)
curtain("northrear", -72.24, -28.8, 0, 34.74, 11, 16, 4)

curtain("eastwing", 28.6, -11.65, 0, 41, 21, 10.8, 3)
lining("eastwing", 28.6, -18, 41, 21, 10.8)
for i in range(8):
    xx = 29+i*5.1
    stack(f"eastcolumn{i}", xx, -10.34, 0, .7, 11.9, 1.76, 3, "pillar")
    part("eastwing", f"band.{i}", "tile", xx+2.55, 5.3, -11.33, 4.74, 2.3, .8)
    part("eastwing", f"cap.{i}", "tile", xx+2.55, 11.7, -11.2, 5.1, 1.95, 2.25)
stack("eastreturn", 70.95, -10.4, 0, 2.7, 12.66, 5.1, 4)
side("waterfront", 72, -15.4, -60.12, 12, 12, 3)
roof("eastwing", 28.6, -10.55, -60.55, 43.7, 12.66, 10)
curtain("lowrear", 28.6, -60, 0, 43.64, 14, 11.99, 3)

for zone, x in (("left", -37.5), ("right", 28.3)):
    side(zone, x, -.32, -62.4, 17, 31.2, 7)
reading("rear", -26, -60.9, 11, 0, [4.5]*6+[3.3], 43)
curtain("rearleft", -37.5, -62.88, 0, 11.4, 4, 30.6, 7)
curtain("rearright", 17, -62.88, 0, 11.6, 4, 30.6, 7)
for x in (-37.1, 27.86):
    stack("outer"+str(x), x, -62, 0, .8, 31.5, 1, 7)

manifest = {"building": "library", "up": "Y", "unit": "m", "parts": parts}
with (OUT / "campus.json").open("w", encoding="utf-8", newline="\n") as file:
    json.dump(manifest, file, separators=(",", ":"))
    file.write("\n")
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "art/campus/library.blend"), compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT / "library.glb"), export_format='GLB',
                          export_extras=True, export_yup=True, export_animations=False)
print("Exported", len(parts), "parts")
