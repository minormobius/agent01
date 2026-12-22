"""Self-contained local viewer, the read-only prints, and the replication archive."""
import base64,shutil,zipfile
from publish import site
from experiment import here,design,seeds,cache,subprocess,json,os,sys,Path
def encode(f):
    return base64.b64encode(f.read_bytes()).decode('ascii')
def embed(name,mime):
    return 'data:'+mime+';base64,'+encode(site/name)
def package(out):
    out.mkdir(parents=True,exist_ok=True)
    eu=here.parents[2]
    stem='Europa-976-vent-tree'
    js=subprocess.check_output([os.environ.get('ESBUILD','esbuild'),'app.mjs','--bundle','--minify','--format=iife','--target=es2020'],cwd=site,text=True)
    css=(site/'tree.css').read_text()
    for family in ('inter','mono'):
        path='../../vendor/'+family+'.woff2'
        css=css.replace(path,embed(path,'font/woff2'))
    licenses=(site/'../lib/LICENSE.txt').read_text()+'\n'+'\n'.join((site/('../../vendor/'+f+'.txt')).read_text() for f in ['inter','mono'])
    html=(site/'index.html').read_text().replace('../../mark.svg',embed('../../mark.svg','image/svg+xml'))
    html=html.replace('href="tree-notes.pdf" target="_blank" rel="noopener"','download="'+stem+'.pdf" href="'+embed('tree-notes.pdf','application/pdf')+'"')
    html=html.replace('<link rel="stylesheet" href="tree.css">','<style>'+css+'</style>')
    obj={f.name:encode(f) for f in [site/'descent.wasm',site/'simulate.mjs']}
    html=html.replace('<script type="module" src="app.mjs"></script>',
        '<script>window.archive='+json.dumps(obj)+';\n'+js.replace('</script','<\\/script')+'</script>\n<script type="text/plain" id="licenses">'+licenses+'</script>')
    app=out/(stem+'.html');app.write_text(html)
    pdf=out/(stem+'.pdf');shutil.copyfile(site/'tree-notes.pdf',pdf)
    print('Offline viewer',app,app.stat().st_size,flush=True)
    if '--viewer' in sys.argv:return
    archive=out/(stem+'.zip')
    with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
        for f in [app,pdf,out/(stem+'.svg'),out/(stem+'.mp4')]:
            if f.exists():z.write(f,f.name)
        z.write(here/'README.md','README.md')
        # Include the same static modules and fixtures as the live tree.
        for folder in [site,site.parent/'lib',here]:
            for f in sorted(folder.rglob('*')):
                if f.is_file() and not {'__pycache__','cache','node_modules','dist'}.intersection(f.relative_to(folder).parts) and f.name not in ('assay','run'):
                    z.write(f,'eu/'+f.relative_to(eu).as_posix())
        for f in [*[site.parent/name for name in ('shape.mjs','carbonate.mjs','model.mjs','view.mjs','survey/runner.mjs')],*[here.parent/'survey'/name for name in ('engine.cpp','tables.py','calcium.json','README.md')],
                  eu/'public/mark.svg',*[eu/'public/vendor'/f'{k}.{ext}' for k in ['inter','mono'] for ext in ['txt','woff2']]]:
            z.write(f,'eu/'+f.relative_to(eu).as_posix())
        for name in design:
            for seed in seeds:
                f=cache/f'{name}-{seed}.bin'
                z.write(f,'eu/papers/vent/descent/cache/'+f.name)
    with zipfile.ZipFile(archive) as z:assert z.testzip() is None
    print(archive,archive.stat().st_size)
if __name__=='__main__':package(Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parents[2]/'dist')
