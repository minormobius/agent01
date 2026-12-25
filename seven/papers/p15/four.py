"""Exhaust all height types for ordinary charge to the higher end at distance four."""
from collections import Counter
from itertools import chain

def expand(w):
    return ''.join('AAB' if c=='A' else 'AB' for c in w)

def patterns():
    rows=set()
    for word in ('AA','AB','BA'):
        for _ in range(3):
            word=expand(word)
        rows.update(word[j:j+9] for j in range(len(word)-8))
    return sorted(rows)

def develop(word):
    # Only the nine base sites at height -4 and their descendants are needed.
    graph=[]
    def site():
        graph.append(set())
        return len(graph)-1
    def join(a,b):
        graph[a].add(b)
        graph[b].add(a)
    line=[site() for c in word]
    root=list(range(9))
    height=[]
    for level in range(-4,5):
        for a,b in zip(line,line[1:]):
            join(a,b)
        height.extend([level]*len(line))
        if level==0:
            centers=[i for i,j in zip(line,root) if j==4]
        if level==4:
            break
        children,indices=[],[]
        for k,parent in enumerate(line):
            for kind in expand(word[k]):
                c=site()
                join(c,parent)
                if kind=='B' and k+1<len(line):
                    join(c,line[k+1])
                children.append(c)
                indices.append(root[k])
        line,root,word=children,indices,expand(word)
    for i in centers:
        seen={i}
        front={i}
        for count in (7,21,56,147):
            assert all(len(graph[j])==7 for j in front)
            front=set(chain.from_iterable(graph[j] for j in front))-seen
            assert len(front)==count
            seen.update(front)
        row=Counter(height[j] for j in front)
        yield tuple(row[j] for j in range(-4,1))

if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    data=Counter(row for w in patterns() for row in develop(w))
    print('base words',len(patterns()),'centers',sum(data.values()))
    for r in sorted(data):
        print(*r,'charge',2*sum(r)-r[-1])
    assert max(2*sum(r)-r[-1] for r in data)==31
