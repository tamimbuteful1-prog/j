"""يبني نسخة HTML واحدة مستقلة (كل الصور والخطوط والسكربتات مضمّنة) تعمل دون إنترنت."""
import base64, re, pathlib
R = pathlib.Path(__file__).parent
html = (R/'index.html').read_text(encoding='utf-8')
mime = {'.webp':'image/webp','.woff2':'font/woff2'}
def data(p):
    p = (R/p).resolve(); return f"data:{mime[p.suffix]};base64," + base64.b64encode(p.read_bytes()).decode()
css = (R/'css/style.css').read_text(encoding='utf-8')
css = re.sub(r'url\(\.\./(assets/fonts/[^)]+)\)', lambda m: f'url({data(m.group(1))})', css)
html = html.replace('<link rel="stylesheet" href="css/style.css">', f'<style>\n{css}\n</style>')
def js(m):
    src = (R/m.group(1)).read_text(encoding='utf-8')
    src = re.sub(r"assets/img/[\w.-]+\.webp", lambda k: data(k.group(0)), src)
    return f'<script>\n{src}\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', js, html)
html = re.sub(r'src="(assets/img/[^"]+)"', lambda m: f'src="{data(m.group(1))}"', html)
(R/'atom-journey-standalone.html').write_text(html, encoding='utf-8')
print('ok', len(html)//1024, 'KB')
