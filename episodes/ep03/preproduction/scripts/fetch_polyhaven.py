import json, os, sys, urllib.request
ROOT = sys.argv[1]
def get(u):
    req = urllib.request.Request(u, headers={"User-Agent": "storyboard-fetch/1.0"})
    return urllib.request.urlopen(req, timeout=120).read()
def save(u, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    if not os.path.exists(p):
        open(p, "wb").write(get(u))
MODELS = sys.argv[2].split(",")
HDRIS = sys.argv[3].split(",")
TEX = sys.argv[4].split(",")
for m in MODELS:
    f = json.loads(get(f"https://api.polyhaven.com/files/{m}"))
    g = f["gltf"]["2k"]["gltf"]
    d = f"{ROOT}/models/{m}"
    save(g["url"], f"{d}/{m}.gltf")
    for rel, inc in g.get("include", {}).items():
        save(inc["url"], f"{d}/{rel}")
    print("model", m)
for h in HDRIS:
    f = json.loads(get(f"https://api.polyhaven.com/files/{h}"))
    save(f["hdri"]["2k"]["hdr"]["url"], f"{ROOT}/hdri/{h}_2k.hdr")
    print("hdri", h)
for t in TEX:
    f = json.loads(get(f"https://api.polyhaven.com/files/{t}"))
    for k in ("Diffuse", "nor_gl", "Rough", "AO", "Displacement"):
        if k in f and "2k" in f[k]:
            save(f[k]["2k"]["jpg"]["url"] if "jpg" in f[k]["2k"] else f[k]["2k"]["png"]["url"], f"{ROOT}/textures/{t}/{t}_{k}.jpg")
    print("tex", t)
