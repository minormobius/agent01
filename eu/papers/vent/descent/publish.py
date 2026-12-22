"""Generate the native regression fixtures and the transplant panel."""
import gzip
from experiment import *
site=here.parents[2]/'public/vent/descent'
if __name__=='__main__':
    (here/'fixtures').mkdir(exist_ok=True)
    for case in design:
        f=cache/f'{case}-976.bin'
        (here/'fixtures'/f'{case}.dat').write_bytes(gzip.compress(f.read_bytes(),compresslevel=9,mtime=0))
    (here/'fixtures'/'rescue.dat').write_bytes(gzip.compress((cache/'reversal-32652.bin').read_bytes(),compresslevel=9,mtime=0))
    avg=pd.read_csv(here/'assay-means.csv').groupby('name')[['AshareOnA','AshareOnF']].mean()
    values={name:row.round(6).tolist() for name,row in avg.iterrows()}
    (site/'results.mjs').write_text('export default '+json.dumps(values)+';\n')
