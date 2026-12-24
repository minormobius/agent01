"""Put worker output in stable order, retaining the JavaScript number strings."""
import json,sys
def key(line):
    r=json.loads(line)
    if 'id' in r: return r['id']
    return ['one','lit','unlit'].index(r['mode']),r['nominal']
with open(sys.argv[1]) as f:
    sys.stdout.writelines(sorted(f,key=key))
