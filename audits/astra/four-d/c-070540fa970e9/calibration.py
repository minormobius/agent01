"""Input for wave.cpp from the two one-light calibration runs."""
import json,sys
data={r['nominal']:r for r in map(json.loads,open(sys.argv[1])) if r['mode']=='one'}
for w in ['cold','warm']:
    print(w,sum(data[k][w]['grants'] for k in (.05,.08))/(2*48*1200))
