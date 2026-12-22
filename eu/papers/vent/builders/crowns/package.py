"""Offline viewer, illustrated notes, raw study outputs and source."""
import base64,json,os,shutil,subprocess,sys,zipfile
from pathlib import Path
here=Path(__file__).resolve().parent
eu=here.parents[3]
site=eu/'public/vent/descent/builders/crowns'
def bundle(script):
    return subprocess.check_output([os.environ.get('ESBUILD','esbuild'),script,'--bundle','--minify','--format=iife','--target=es2020'],cwd=site,text=True)
def embed(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode('ascii')
def package(out):
    out.mkdir(parents=True,exist_ok=True)
    stem='Europa-976-living-lattice'
    css=(site.parent/'wall.css').read_text()+'\n'+(site/'lattice.css').read_text()
    for family in ('inter','mono'):
        path='../../../vendor/'+family+'.woff2'
        css=css.replace(path,embed(site.parent/path,'font/woff2'))
    licenses=(eu/'public/vent/lib/LICENSE.txt').read_text()+'\n'+'\n'.join((eu/('public/vendor/'+f+'.txt')).read_text() for f in ['inter','mono'])
    html=(site/'index.html').read_text().replace('../../../../mark.svg',embed(eu/'public/mark.svg','image/svg+xml'))
    html=html.replace('href="lattice.pdf" target="_blank" rel="noopener"','download="'+stem+'.pdf" href="'+embed(site/'lattice.pdf','application/pdf')+'"')
    html=html.replace('<link rel="stylesheet" href="../wall.css">','<style>'+css+'</style>').replace('<link rel="stylesheet" href="lattice.css">','')
    js='window.inlineWorker='+json.dumps(bundle('worker.mjs'))+';\n'+bundle('app.mjs')
    html=html.replace('<script type="module" src="app.mjs"></script>',
        '<script>'+js.replace('</script','<\\/script')+'</script>\n<script type="text/plain" id="licenses">'+licenses+'</script>')
    app=out/(stem+'.html');app.write_text(html)
    pdf=out/(stem+'.pdf');shutil.copyfile(site/'lattice.pdf',pdf)
    archive=out/(stem+'.zip')
    if not (here/'README.md').exists():return
    with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for f in [app,pdf,out/(stem+'.mp4')]:
            if f.exists():z.write(f,f.name)
        z.write(here/'README.md','README.md')
        for folder in [site,eu/'public/vent/lib',here]:
            for f in sorted(folder.glob('*')):
                if f.is_file():z.write(f,'eu/'+f.relative_to(eu).as_posix())
        for f in [*[eu/'public/vent'/name for name in ('shape.mjs','carbonate.mjs','model.mjs')],
                  *[site.parent/name for name in ('network.mjs','search.mjs','reef.mjs','extra.mjs','wall.css')],
                  eu/'public/mark.svg',eu/'public/share/lattice.jpg',*[eu/'public/vendor'/f'{k}.{ext}' for k in ['inter','mono'] for ext in ['txt','woff2']]]:
            z.write(f,'eu/'+f.relative_to(eu).as_posix())
    with zipfile.ZipFile(archive) as z:assert z.testzip() is None
    print(archive,archive.stat().st_size)
if __name__=='__main__':package(Path(sys.argv[1]).resolve() if len(sys.argv)>1 else eu/'dist')
