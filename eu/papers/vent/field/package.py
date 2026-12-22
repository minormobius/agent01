"""Generate the local lab and a source archive. Build the film first to include it."""
from pathlib import Path
import os,sys,zipfile,base64,json,subprocess,shutil
here=Path(__file__).resolve().parent
eu=here.parents[2]
site=eu/'public/vent/field'
stem='Europa-976-vent-field'
out=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
out.mkdir(parents=True,exist_ok=True)
def bundle(script):
    return subprocess.check_output([os.environ.get('ESBUILD','esbuild'),script,'--bundle','--minify','--format=iife','--target=es2020','--log-level=error'],cwd=site,text=True)
def embed(f,t):
    return 'data:'+t+';base64,'+base64.b64encode(f.read_bytes()).decode()
css=(site/'field.css').read_text()
licenses=(eu/'public/vent/lib/LICENSE.txt').read_text()
for name in ('mono','inter'):
    css=css.replace('../../vendor/'+name+'.woff2',embed(eu/'public/vendor'/(name+'.woff2'),'font/woff2'))
    licenses+='\n'+(eu/'public/vendor'/(name+'.txt')).read_text()
html=(site/'index.html').read_text().replace('../../mark.svg',embed(eu/'public/mark.svg','image/svg+xml'))
html=html.replace('<link rel="stylesheet" href="field.css">','<style>'+css+'</style>')
html=html.replace('href="field.pdf" target="_blank" rel="noopener"','download="'+stem+'.pdf" href="'+embed(site/'field.pdf','application/pdf')+'"')
html=html.replace('href="krill.pdf" target="_blank" rel="noopener"','download="Europa-976-krill.pdf" href="'+embed(site/'krill.pdf','application/pdf')+'"')
js='window.inlineWorker='+json.dumps(bundle('engine.mjs'))+';\n'+bundle('app.mjs')
html=html.replace('<script type="module" src="app.mjs"></script>','<script>'+js.replace('</script','<\\/script')+'</script>\n<script type="text/plain" id="licenses">'+licenses+'</script>')
(out/(stem+'.html')).write_text(html)
shutil.copyfile(site/'field.pdf',out/(stem+'.pdf'))
shutil.copyfile(site/'krill.pdf',out/'Europa-976-krill.pdf')
if not (here/'README.md').is_file():sys.exit()
archive=out/(stem+'.zip')
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=7) as z:
    for ext in ['html','pdf','mp4']:
        f=out/(stem+'.'+ext)
        if f.exists():z.write(f,f.name)
    z.write(out/'Europa-976-krill.pdf','Europa-976-krill.pdf')
    z.write(here/'README.md','README.md')
    folders=[site,eu/'public/vent/lib',here]
    files=[p for folder in folders for p in folder.iterdir() if p.is_file() and not p.name.startswith('Europa-')]
    public=eu/'public'
    files.extend([public/x for x in ('mark.svg','share/field.jpg','vent/carbonate.mjs','vent/shape.mjs','vent/model.mjs')])
    files.extend((public/'vendor').glob('*.woff2'))
    files.extend((public/'vendor').glob('*.txt'))
    w=public/'vent/descent/builders'
    files.extend([w/x for x in ('network.mjs','search.mjs','extra.mjs')])
    files.extend([w/'crowns'/x for x in ('circuit.mjs','growth.mjs','loads.mjs','sense.mjs','life.mjs')])
    for f in sorted(files):z.write(f,'eu/'+f.relative_to(eu).as_posix())
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
print(archive)
