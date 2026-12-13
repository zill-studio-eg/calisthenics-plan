import base64, re, os
root=os.path.dirname(os.path.abspath(__file__))
def read(p): return open(os.path.join(root,p),encoding='utf-8').read()
s=read('standalone.html')
i=s.find('<style'); j=s.find('</style>')
k=s.find('<script>'); l=s.find('</script>')
prefix=s[:i]; body=s[j:k]; tail=s[l:]
css=read('app.css')
js='\n'.join(read(f) for f in ['data-days.js','data-ladders.js','data-food.js','data-videos.js','app.js'])
def b64(m):
    p=os.path.join(root,m.group(1))
    if not os.path.exists(p): return m.group(0)
    ext=os.path.splitext(p)[1].lstrip('.').replace('jpg','jpeg')
    return 'data:image/%s;base64,%s' % (ext, base64.b64encode(open(p,'rb').read()).decode())
js=re.sub(r"(img/[A-Za-z0-9_.-]+\.webp)", b64, js)
out=prefix+'<style>\n'+css+'\n</style>'+body+'<script>\n'+js+'\n</script>'+tail
open(os.path.join(root,'standalone.html'),'w',encoding='utf-8').write(out)
print('standalone rebuilt', len(out))
