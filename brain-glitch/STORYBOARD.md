# Brain Glitch: storyboard (5.0 s · 1080×1920 · 30 fps · no audio)

| # | Time | Shot | Camera / motion | Transition out |
|---|------|------|-----------------|----------------|
| 1 | 0.00–0.86 s | Shocked man on a vignetted yellow backdrop. The top of his skull is sliced off: the brain floats above his head and the scalp hangs to the right, rotated to show the cut. Two white UI cards ("›››" and "Glitch") sit behind him. Title: **YOUR BRAIN / HAS A GLITCH** (white 3D type, dark extrusion). | Parallax push-in. Background, cards, man, floating parts and text each scale at a different rate. The brain and scalp bob. | Whip-zoom: the scene rushes past camera with motion blur while the brain flies up and toward the lens to the center. |
| 2 | 0.86–3.30 s | Rotating yellow/white sunburst. Red extruded **MARKETERS** sits behind a turning brain; **found** then **it** pop in below. | Rays grow out from the center. MARKETERS drops in with a rack focus (blur to sharp). Slow push-in, the brain yaws and bobs, and the shot ends on an accelerating push. | Push-in into a hard cut with a light flash. |
| 3 | 3.30–5.00 s | Top-down desk flat-lay: laptop, latte, cutting mat, calculator, glasses, phone, earbuds and a spiral notebook. Dark-green type writes on, word by word: **THEY'VE BEEN / USING IT ON / YOU EVER SINCE**. | Camera settles from a tilted push (−8°), then drifts slowly. Each word appears light grey and darkens to ink. | End. |

Assets: AI-generated photoreal cut-outs (`assets/`) and Archivo Black (OFL).
Render: `python3 -I render.py <dir containing assets/ and fonts/> | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -c:v libx264 -crf 16 -pix_fmt yuv420p out.mp4`
