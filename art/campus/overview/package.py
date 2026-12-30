"""Package the checked campus export. Only allow generated, redistributable assets."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

here = Path(__file__).resolve().parent
web = here.parents[2] / "public/assets/campus/xiaoxiang/overview"
out = here.parent / "packs/xiaoxiang-campus-v0.10.0.zip"
assets = [
    web / "index.html", web / "湖畔全景.jpg", web / "建筑大门图册.html",
    here.parents[1] / "scratch/overview/xiaoxiang.glb",
    here / "Three-LICENSE.txt", here / "terrain.json", here / "使用说明.txt",
]
if any(not f.is_file() for f in assets):
    raise SystemExit("Run build.cjs, export.cjs and album.cjs before packaging")
with ZipFile(out, "w", compression=ZIP_DEFLATED, compresslevel=7) as archive:
    for item in assets:
        archive.write(item, item.name)
with ZipFile(out) as archive:
    if archive.testzip() or any(archive.read(f.name) != f.read_bytes() for f in assets):
        raise SystemExit("Archive verification failed")
if out.stat().st_size >= 100 * 1024 ** 2:
    raise SystemExit("Archive exceeds GitHub file size limit")
print(out, out.stat().st_size)
