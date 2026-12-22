"""Build an offline viewer and a source and data archive."""
import base64,json,os,shutil,subprocess,sys,zipfile
from pathlib import Path
here=Path(__file__).resolve().parent
eu=here.parents[2]
site=eu/'public/vent/descent/builders'
def bundle(script):
    return subprocess.check_output([os.environ.get('ESBUILD','esbuild'),script,'--bundle','--minify','--format=iife','--target=es2020'],cwd=site,text=True)
def embed(name,mime):
    return 'data:'+mime+';base64,'+base64.b64encode((site/name).read_bytes()).decode('ascii')
def package(out):
    out.mkdir(parents=True,exist_ok=True)
    stem='Europa-976-living-wall'
    css=(site/'wall.css').read_text()
    for family in ('inter','mono'):
        path='../../../vendor/'+family+'.woff2'
        css=css.replace(path,embed(path,'font/woff2'))
    licenses=(site/'../../lib/LICENSE.txt').read_text()+'\n'+'\n'.join((site/('../../../vendor/'+f+'.txt')).read_text() for f in ['inter','mono'])
    html=(site/'index.html').read_text().replace('../../../mark.svg',embed('../../../mark.svg','image/svg+xml'))
    html=html.replace('href="wall-notes.pdf" target="_blank" rel="noopener"','download="'+stem+'.pdf" href="'+embed('wall-notes.pdf','application/pdf')+'"')
    html=html.replace('<link rel="stylesheet" href="wall.css">','<style>'+css+'</style>')
    js='window.inlineWorker='+json.dumps(bundle('worker.mjs'))+';\n'+bundle('app.mjs')
    html=html.replace('<script type="module" src="app.mjs"></script>',
        '<script>'+js.replace('</script','<\\/script')+'</script>\n<script type="text/plain" id="licenses">'+licenses+'</script>')
    app=out/(stem+'.html');app.write_text(html)
    pdf=out/(stem+'.pdf');shutil.copyfile(site/'wall-notes.pdf',pdf)
    print('Viewer',app,app.stat().st_size)
    archive=out/(stem+'.zip')
    with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for f in [app,pdf,out/(stem+'.mp4')]:
            if f.exists():z.write(f,f.name)
        z.write(here/'README.md','README.md')
        for folder in [site,site.parents[1]/'lib',here]:
            for f in sorted(folder.glob('*')):
                if f.is_file() and f.name not in ('trials.csv','pedigree.csv'):
                    z.write(f,'eu/'+f.relative_to(eu).as_posix())
        for f in [*[site.parents[1]/name for name in ('shape.mjs','carbonate.mjs','model.mjs')],here.parent/'survey/calcium.json',
                  eu/'public/mark.svg',eu/'public/share/wall.jpg',*[eu/'public/vendor'/f'{k}.{ext}' for k in ['inter','mono'] for ext in ['txt','woff2']]]:
            z.write(f,'eu/'+f.relative_to(eu).as_posix())
    with zipfile.ZipFile(archive) as z:assert z.testzip() is None
    print(archive,archive.stat().st_size)
if __name__=='__main__':package(Path(sys.argv[1]).resolve() if len(sys.argv)>1 else eu/'dist')
