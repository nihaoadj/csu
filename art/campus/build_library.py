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


def lining(zone, left, z, width, count, height):
    dx = width / count
    for i in range(count):
        part(zone, f"lining.{i}", "lining", left+(i+.5)*dx, height/2, z, dx, height, .32)


def stack(zone, x, front, base, w, height, depth, n, style="tile"):
    for i in range(n):
        part(zone, f"block.{i}", style, x, base+(i+.5)*height/n, front-depth/2, w, height/n, depth)


# Projecting reading rooms to the west. Deep piers frame a fine silver screen.
def reading(zone, x, z, bays, base, rows, pitch):
    width = pitch*bays
    height = rows*3.45
    lining(zone, x, z-3.6, width, bays, base+height)
    for i in range(bays):
        xx = x+(i+.5)*pitch
        for row in range(rows):
            y = base + row*3.45
            part(zone, f"pier.{i}.{row}", "pillar", x+i*pitch, y+1.725, z+.38, .36, 3.45, .96)
            part(zone, f"pane.{i}.{row}", "glass", xx, y+1.55, z-.24, pitch-.34, 2.56, .12)
            part(zone, f"apron.{i}.{row}", "tile", xx, y+3.06, z-.08, pitch-.36, .78, .48)
            if row < rows-1:
                part(zone, f"screen.{i}.{row}", "lattice", xx, y+1.56, z+.11, pitch-.36, 2.34, .12)
            else:
                part(zone, f"mullion.{i}", "aluminium", xx, y+1.55, z-.08, .095, 2.5, .16)
    stack(zone+"edge", x+width, z+.87, base, .38, height, .98, rows, "pillar")
    part(zone, "lintel", "tile", x+width/2, base+height, z, width+.44, .58, 1.82)


# At eye height the glazing, frame and inner wall are separate hits.
curtain("entry", -24, 1, 0, 21, 12, 4.8, 2)
lining("entry", -24, -4.8, 21, 12, 4.85)
for i in range(7):
    part("entry", f"slab.{i}", "soffit", -22.5+i*3, 5, -.28, 3, .44, 10.8)
    part("entry", f"fascia.{i}", "pillar", -22.5+i*3, 5.18, 5.05, 3, .76, .32)
for i in range(4):
    part("entry", f"portico.{i}", "pillar", -24+i*7, 2.39, 3.95, .64, 4.78, .72)
part("entry", "sign", "nameplate", -13.5, 5.21, 5.25, 13.2, 1.32, .22)
reading("west", -30, .8, 11, 5.5, 5, 2.45)
stack("westbase", -27, .9, 0, 6, 5.5, 6, 3)
curtain("crown", -30.4, .86, 23.16, 53, 35, 2.66, 1, "aluminium")
for i in range(14):
    x = -30.4+(i+.5)*53/14
    part("roof", f"cap.{i}", "tile", x, 26.62, .14, 53/14, 1.6, 2.5)
    part("roof", f"slab.{i}", "soffit", x, 25.7, -8, 53/14, .25, 18)
    part("roof", f"sill.{i}", "pillar", x, 23.13, .25, 53/14, .28, 2.94)

# Vertical blade, narrow glazed return and deeply recessed eastern atrium.
stack("blade", -.08, 4.75, 0, 3.18, 31.52, 10, 9)
curtain("edge", -3.09, 4.83, 0, 1.4, 1, 31.48, 9)
curtain("tower", 1.56, 4.97, 0, 3.22, 2, 25.8, 8)
lining("tower", 1.56, 1.2, 3.22, 2, 26)
stack("towercap", 3.14, 4.9, 25.8, 3.18, 5.72, 3.7, 2)
for i in range(2):
    part("blade", f"band.{i}", "aluminium", 1.28+i*.21, 15.72, 4.82, .072, 31.44, .14)
curtain("atrium", 4.8, -1.2, 0, 10.2, 6, 22.96, 7)
lining("atrium", 4.8, -6.4, 10.2, 6, 23)
for i in range(1, 7):
    part("atrium", f"belt.{i}", "aluminium", 9.9, 3.28*i, -.98, 10.2, .155, .27)
stack("eastpier", 15.8, 1.95, 0, 1.6, 23, 8.5, 7, "pillar")
stack("east", 19.68, .62, 0, 6.16, 23, 7.5, 7)

# Unequal wings, service walls and rear elevations.
reading("annex", -51.6, 8, 8, 0, 4, 2.65)
stack("westreturn", -52.85, 8.78, 0, 2.48, 14.85, 12.5, 5)
curtain("porch", -30.25, 5.4, 0, 7, 4, 13.94, 4)
for i in range(6):
    stack(f"colonnade{i}", -30.2+1.44*i, 9.75, 0, .58, 14.1, 1.22, 3, "pillar")
part("porch", "roof", "tile", -26.7, 14.36, 4, 7.9, 1.15, 12.5)
part("annex", "roof", "tile", -42, 14.4, 2, 22.3, 1.08, 13.8)
curtain("eastwing", 22.85, 2.6, 0, 28, 14, 10, 3)
lining("eastwing", 22.85, -2, 28, 14, 10.3)
for i in range(7):
    xx = 23+i*4
    stack(f"eastcolumn{i}", xx, 4.05, 0, .64, 10.8, 1.74, 3, "pillar")
    part("eastwing", f"band.{i}", "tile", xx+2, 5.22, 2.99, 3.76, 2.3, .8)
    part("eastwing", f"cap.{i}", "tile", xx+2, 10.84, 2.91, 4, 2, 2.25)
    part("eastwing", f"roof.{i}", "tile", xx+2, 11.74, -6, 4, .4, 15.82)
stack("eastreturn", 51.9, 3.72, 0, 2.2, 11.92, 18, 4)
for side, x, h in (("left", -30, 26), ("right", 22.45, 26)):
    for j in range(4):
        stack(side+str(j), x, 1-j*4.5, 0, .69, h, 4.5, 6)
for j in range(9):
    stack(f"back{j}", -27+j*5.85, -16.5, 0, 5.85, 26, .6, 6)

manifest = {"building": "library", "up": "Y", "unit": "m", "parts": parts}
with (OUT / "campus.json").open("w", encoding="utf-8", newline="\n") as file:
    json.dump(manifest, file, separators=(",", ":"))
    file.write("\n")
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "art/campus/library.blend"), compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT / "library.glb"), export_format='GLB',
                          export_extras=True, export_yup=True, export_animations=False)
print("Exported", len(parts), "parts")
