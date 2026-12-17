"""Build an offline game and a static single-file web upload using esbuild 0.28."""
from pathlib import Path
from base64 import urlsafe_b64encode
import subprocess,re,json
root=Path(__file__).resolve().parents[1]
import os
os.chdir(root)
def get(name):return (root/name).read_text(encoding='utf-8')
def inline(name,mime):
    payload=urlsafe_b64encode((root/name).read_bytes()).decode()
    parts=[payload[i:i+512] for i in range(0,len(payload),512)]
    return '("data:'+mime+';base64,"+['+',\n'.join(map(json.dumps,parts))+'].join("").replace(/-/g,"+").replace(/_/g,"/"))'
js=subprocess.check_output(['esbuild','src/flight.js','--bundle','--format=esm','--minify','--legal-comments=none','--target=es2022'],text=True)
for filename,mime in [('assets/clouds.webp','image/webp'),('assets/raster.wasm','application/wasm')]:
    key='"./'+filename+'"'
    assert key in js
    js=js.replace(key,inline(filename,mime))
js=js.replace('</script','<\\/script')
html=get('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+get('style.css')+'</style>')
html=re.sub(r'<a class="offline".*?</a>','',html)
html=html.replace('<meta charset="UTF-8">',"""<meta charset="UTF-8"><link rel="icon" href="data:,"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; connect-src data:; base-uri 'none'; form-action 'none'">""")
html=html.replace('<script src="src/flight.js" type="module"></script>','<!-- Three.js\n'+get('LICENSE')+'\n'+get('vendor/LICENSE-three.txt')+'-->\n<script>\n(async function(){"use strict";\n'+js+'\n})();\n</script>')
(root/'njupt-flight.html').write_text(html,encoding='utf-8')
