import re, os
root = os.path.dirname(os.path.abspath(__file__))
def read(p): return open(os.path.join(root, p), encoding='utf-8').read()
html = read('index.html')
css = read('app.css')
html = re.sub(r'<link rel="stylesheet" href="app\.css[^"]*">', lambda m: '<style>\n' + css + '\n</style>', html)
def inline(m):
    src = m.group(1).split('?')[0]
    return '<script>\n' + read(src) + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
open(os.path.join(root, 'standalone.html'), 'w', encoding='utf-8').write(html)
print('standalone rebuilt', len(html), 'chars')
