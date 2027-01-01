"""Can the layer order of a sheet or plan go on further out, and can it repeat?   goes_on.py BASE CENTRE RADIUS SECONDS OUT SEED   env PATCH=@big1|big2|big3.json (396, 964, 1,969 triangles), NAMES   (run it through goes_on.sh)
'locks left out' = without the locks that were never opened (9, 10, 13, 14, 15 d, 17, 26)."""
src=open('repeat.py').read();exec(src[:src.index("F0=sorted(")])
free=Solver(name='cadical153',bootstrap_with=R)
for n in os.environ['NAMES'].split():
    q=sorted(json.load(open(f'{n}.json'))['patch']);p=[(at[q[a]],at[q[b]]) for a,b in json.load(open(f'{n}_order.json'))['order']]
    print(f'{n}: on to {N} triangles | any order, all locks allowed: {free.solve(assumptions=[V[x] for x in p])} | locks left out: {s4.solve(assumptions=[V[x] for x in p])} | repeating too: {s3.solve(assumptions=[W[V[x]] for x in p])}',flush=True)
