import pickle,json,math,collections,gzip,os
from c_tiles import *
OV=pickle.load(open('ov.pkl','rb'));dem=json.load(open('dem.json'));X0,Y0=dem['x0'],dem['y0'];OX,OZ=X0*T,Y0*T
g={};nodes=[]
def nid(p,tol):
    k=(int(p[0]//2.5),int(p[1]//2.5));b=None;bd=tol
    for i in(-1,0,1):
        for j in(-1,0,1):
            for n in g.get((k[0]+i,k[1]+j),()):
                d=math.dist(nodes[n],p)
                if d<=bd:bd=d;b=n
    if b is None:b=len(nodes);nodes.append(p);g.setdefault(k,[]).append(b)
    return b
E=[]
for k,o,n,rf,P in OV:
    I=[nid(p,2.2 if min(p[0]%T,T-p[0]%T,p[1]%T,T-p[1]%T)<.3 else .6) for p in P]
    I=[a for i,a in enumerate(I) if i==0 or a!=I[i-1]]
    if len(I)>1:E.append((k,o,n,rf,I))
deg=collections.Counter()
for e in E:
    for i,a in enumerate(e[4]):deg[a]+=1 if i in(0,len(e[4])-1) else 2
# split at junctions, then merge chains
S=[]
for k,o,n,rf,I in E:
    cur=[I[0]]
    for a in I[1:]:
        cur.append(a)
        if deg[a]!=2:S.append([k,o,n,rf,cur]);cur=[a]
    if len(cur)>1:S.append([k,o,n,rf,cur])
at=collections.defaultdict(list)
for i,s in enumerate(S):at[s[4][0]].append(i);at[s[4][-1]].append(i)
alive=[True]*len(S)
for n0 in list(at):
    L=[i for i in at[n0] if alive[i]]
    if len(L)!=2 or L[0]==L[1]:continue
    a,b=S[L[0]],S[L[1]]
    if a[0]!=b[0] or a[1]!=b[1] or a[3]!=b[3]:continue
    A,B=a[4],b[4]
    if a[1]:
        if A[-1]==n0 and B[0]==n0:M=A+B[1:]
        elif B[-1]==n0 and A[0]==n0:M=B+A[1:]
        else:continue
    else:
        if A[0]==n0:A=A[::-1]
        if B[-1]==n0:B=B[::-1]
        M=A+B[1:]
    if M[0]==M[-1]:continue
    S[L[0]]=[a[0],a[1],a[2] or b[2],a[3],M];alive[L[1]]=False
    e=M[-1] if M[0] in(S[L[0]][4][0],) else M[0]
    for q in(M[0],M[-1]):at[q]=[i for i in at[q] if alive[i] and i!=L[0]]+[L[0]]
S=[s for s,a in zip(S,alive) if a]
# weak components
par=list(range(len(nodes)))
def f(a):
    while par[a]!=a:par[a]=par[par[a]];a=par[a]
    return a
for s in S:par[f(s[4][0])]=f(s[4][-1])
C=collections.Counter()
for s in S:C[f(s[4][0])]+=len(s[4])
main=C.most_common(1)[0][0];print('comps',C.most_common(5),'segs',len(S))
S=[s for s in S if f(s[4][0])==main]
ren={};NN=[]
def rn(a):
    if a not in ren:ren[a]=len(NN);NN.append(nodes[a])
    return ren[a]
names=[];ni={}
def nm(s):
    if not s:return -1
    if s not in ni:ni[s]=len(names);names.append(s)
    return ni[s]
out=[];km=0
for k,o,n,rf,I in S:
    P=[nodes[a] for a in I];L=sum(math.dist(a,b) for a,b in zip(P,P[1:]));km+=L;Q=simp(P,14 if k in(0,1,2) else 20)
    pts=[]
    a0=[round((P[0][0]-OX)),round((P[0][1]-OZ))]
    for q in Q[1:-1]:
        u=[round(q[0]-OX),round(q[1]-OZ)];pts+=[u[0]-a0[0],u[1]-a0[1]];a0=u
    r=int(rf) if re.match(r'^\d{1,4}$',rf) else 0
    out.append([rn(I[0]),rn(I[-1]),k*2+o,nm(n),r,round(L),pts])
nd=[];a=b=0
for p in NN:
    u,v=round(p[0]-OX),round(p[1]-OZ);nd+=[u-a,v-b];a,b=u,v
# cities: snap to the closest named/local road point
ct=[]
for i,l in enumerate(LOC):
    X,Y=lonlat_to_tile(l['lon'],l['lat'],14);x,y=int(X),int(Y);px,pz=(X-x)*T,(Y-y)*T;best=(1e9,None)
    for u in(-1,0,1):
        for v in(-1,0,1):
            for r in hroads(x+u,y+v):
                if r['kc'] in(0,1,9) or r['tn']:continue
                for p in r['p']:
                    d=math.hypot(p[0]+u*T-px,p[1]+v*T-pz)
                    if d<best[0]:best=(d,(p[0]+(x+u)*T-OX,p[1]+(y+v)*T-OZ))
    if best[1] and inC(X,Y):ct.append([l['id'],l['n'],round(best[1][0]),round(best[1][1]),l['pop'] or 0,round((X-X0)*T),round((Y-Y0)*T)])
    else:print('no road',l['n'],best[0])
TS=sorted(tuple(map(int,f[:-3].split('_'))) for f in os.listdir('t'))
bm=collections.defaultdict(list)
for x,y in TS:bm[y].append(x)
rows=[]
for y,xs in sorted(bm.items()):
    xs.sort();rr=[];s=xs[0];p=s
    for q in xs[1:]+[None]:
        if q!=p+1 if q is not None else True:
            rr+=[s,p]
            s=q
        p=q
    rows.append([y,rr])
FX=[]
for a in json.loads(open('/tmp/ky_t.json').read()):
    X,Y=lonlat_to_tile(34.932+a['x']/(111320*math.cos(math.radians(32.318))),32.318-a['z']/110574,14)
    b={k:v for k,v in a.items() if v is not None and k not in('x','z')};b['X']=round((X-X0)*T,1);b['Z']=round((Y-Y0)*T,1);FX.append(b)
D={'fx':FX,'x0':X0,'y0':Y0,'T':T,'nodes':nd,'edges':out,'names':names,'cities':ct,'loc':[l['n'] for l in LOC],'tiles':rows}
s=json.dumps(D,ensure_ascii=False,separators=(',',':')).encode();open('il.json.gz','wb').write(gzip.compress(s,9));print('km',km/1000,'nodes',len(NN),'edges',len(out),'raw',len(s),'gz',os.path.getsize('il.json.gz'),'cities',len(ct))
