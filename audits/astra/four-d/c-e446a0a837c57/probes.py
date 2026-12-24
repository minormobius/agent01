"""Optional, numerical attempts to falsify C1. The integer check is in exact.py."""
from exact import topology, base, grow, sides, edge, Path, sys, json, np
import scipy.linalg as la
import scipy.optimize as opt
import scipy.sparse as sp
import scipy.sparse.linalg as sla

lab = Path(sys.argv[1])
F,E,links = topology(lab)
q,V = base(lab,E)
u = np.array([V[e] for e in E])/np.sqrt(2)
B = np.zeros((56,84),int)
A = np.zeros((84,24),int)
for i,t in enumerate(F):
    for a,b in sides(t):
        B[i,E.index(edge(a,b))]=1 if a<b else -1
for i,(a,b) in enumerate(E):
    A[i,a],A[i,b]=-1,1
assert not (B@A).any()
rng=np.random.default_rng(4139)


def gram(M):
    d=M.shape[1]
    R=np.zeros((84*d,96*d),complex)
    for j,(a,b) in enumerate(E):
        rows=slice(j*d,j*d+d)
        R[rows,4*d*a:4*d*(a+1)]=-np.kron(np.eye(d),u[j])
        R[rows,4*d*b:4*d*(b+1)]=np.kron(M[j],u[j])
    return R@R.T.conj()


def modsolve(C,b,p):
    H=np.column_stack((C,b))%p
    piv=[]
    for col in range(C.shape[1]):
        k=len(piv)
        ids=np.flatnonzero(H[k:,col])
        if not len(ids): continue
        H[[k,k+ids[0]]]=H[[k+ids[0],k]]
        H[k]=H[k]*pow(int(H[k,col]),-1,p)%p
        h=H[:,col].copy()
        h[k]=0
        H=(H-h[:,None]*H[k])%p
        piv.append(col)
    if H[len(piv):,-1].any(): return None
    v=rng.integers(0,p,C.shape[1])
    v[piv]=0
    v[piv]=(H[:len(piv),-1]-H[:len(piv),:-1]@v)%p
    assert not ((C@v-b)%p).any()
    return v


def twist(p):
    # U_ab = omega^z X^x Z^y, ZX=omega XZ. Solve the face relation over F_p.
    x=modsolve(B,np.zeros(56,int),p)
    y=modsolve(B,np.zeros(56,int),p)
    rhs=[-y[E.index((a,b))]*x[E.index((b,c))] for a,b,c in F]
    z=modsolve(B,rhs,p)
    if z is None: return None
    # The two periods must be independent after quotienting out coboundaries.
    for j in range(p+1):
        t=(x+j*y) if j!=p else y
        if modsolve(A,t,p) is not None: return None
    w=np.exp(2j*np.pi/p)
    M=np.array([np.roll(np.diag(w**(r+s*np.arange(p))),k,axis=0) for k,s,r in zip(x,y,z)])
    for a,b,c in F:
        assert np.max(abs(M[E.index((a,b))]@M[E.index((b,c))]-M[E.index((a,c))]))<2e-14
    return M


def minimum(M):
    return float(np.sqrt(la.eigvalsh(gram(M),subset_by_index=[0,0])[0]))


H=la.null_space(np.vstack((B,A.T)))
assert H.shape==(84,6)
# Each character uses a phase of the edge at the terminal vertex.
fixed=np.zeros((84,96))
moving=np.zeros_like(fixed)
for i,(a,b) in enumerate(E):
    fixed[i,4*a:4*a+4]=-u[i]
    moving[i,4*b:4*b+4]=u[i]


def target(v):
    R1=np.exp(1j*(H@v))[:,None]*moving
    R=fixed+R1
    eig,w=la.eigh(R@R.T.conj(),subset_by_index=[0,0])
    w=w[:,0]
    return eig[0],-2*H.T@(w.conj()*(R1@(R.T.conj()@w))).imag


result=dict(trivial=minimum(np.ones((84,1,1))))
result['character_trials']=[float(np.sqrt(opt.minimize(target,rng.normal(0,12,6),jac=True,method='BFGS',
                                                options={'gtol':1e-10}).fun)) for _ in range(8)]
for p in [2,3]:
    samples=[]
    while len(samples)<20:
        M=twist(p)
        if M is not None: samples.append(minimum(M))
    result['nonabelian_dim_'+str(p)]=dict(n=len(samples),least=min(samples),largest=max(samples))

for depth in [4,6,8]:
    tag,T=grow(links,8,depth)
    L=sorted(set(edge(i,j) for t in T for i,j in sides(t)))
    R=sp.lil_matrix((len(L),4*len(tag)))
    for k,(i,j) in enumerate(L):
        e=np.array(V[tag[i],tag[j]])/np.sqrt(2)
        R[k,4*i:4*i+4]=-e
        R[k,4*j:4*j+4]=e
    R=R.tocsr()
    v=sla.eigsh(R@R.T,k=1,which='LM',sigma=0,v0=rng.normal(size=len(L)),return_eigenvectors=False)
    result['ball_'+str(depth)]=dict(edges=len(L),sigma=float(np.sqrt(v[0])))
print(json.dumps(result,indent=2))
