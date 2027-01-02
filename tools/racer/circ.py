import json,gzip,math,random,heapq,collections
from PIL import Image,ImageDraw
T=2085.54497153589
IL=json.loads(gzip.open('../gta_my_city/il.json.gz').read())
c=[q for q in IL['cities'] if q[0]==599][0];print(c)
tx,ty=int(c[2]//T)+IL['x0'],int(c[3]//T)+IL['y0']
N={};A=collections.defaultdict(list);B=[];NM={}
def dec(a,X,Z):
    x=z=0;o=[]
    for i in range(0,len(a),2):x+=a[i];z+=a[i+1];o.append((x/10+X,z/10+Z))
    return o
for i in(-1,0,1):
    for j in(-1,0,1):
        try:d=json.loads(gzip.open(f'../gta_my_city/t/{tx+i}_{ty+j}.gz').read())
        except FileNotFoundError:continue
        X,Z=(tx+i-IL['x0'])*T,(ty+j-IL['y0'])*T
        for r in d['r']:
            if r[0]>7:continue
            P=dec(r[3],X,Z);P=[(round(a),round(b)) for a,b in P]
            for a,b in zip(P,P[1:]):
                if a==b:continue
                L=math.dist(a,b);A[a].append((b,L,r[0]));A[b].append((a,L,r[0]));NM[a,b]=NM[b,a]=d['n'][r[1]] if r[1]>=0 else ''
        for h,f in d['b']:B.append((dec(f,X,Z),h/33 if h else 0))
        for h in d['h']:
            x,z,w,dp,ro=h[0]/10+X,h[1]/10+Z,h[2]/10,h[3]/10,h[4]/100;cs,sn=math.cos(ro),math.sin(ro)
            B.append(([(x+a*w/2*cs-b*dp/2*sn,z+a*w/2*sn+b*dp/2*cs) for a,b in((1,1),(1,-1),(-1,-1),(-1,1))],h[5]))
ok=[n for n in A if math.hypot(n[0]-c[2],n[1]-c[3])<1100 and len(A[n])>2]
print(len(ok),len(B))
bg=collections.defaultdict(list)
for P,fl in B:
    for p in P:bg[int(p[0]//20),int(p[1]//20)].append((p,fl))
def sp(a,b,ban):
    D={a:0};F={};Q=[(0,a)]
    while Q:
        d,u=heapq.heappop(Q)
        if u==b:
            o=[b]
            while o[-1]!=a:o.append(F[o[-1]])
            return o[::-1]
        if d>D[u]:continue
        for v,L,k in A[u]:
            if v in ban and v!=b:continue
            nd=d+L*(1 if k>2 else 2)
            if nd<D.get(v,1e9) and nd<1300:D[v]=nd;F[v]=u;heapq.heappush(Q,(nd,v))
def res(P,st):
    P=P+[P[0]];o=[];acc=0
    for a,b in zip(P,P[1:]):
        L=math.dist(a,b);t=acc
        while t<L:o.append((a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L));t+=st
        acc=t-L
    return o
def smooth(P,n):
    for _ in range(n):P=[tuple((P[i-1][k]+2*P[i][k]+P[(i+1)%len(P)][k])/4 for k in(0,1)) for i in range(len(P))]
    return P
random.seed(3);best=[]
for it in range(60000):
    a=random.choice(ok);R=random.uniform(110,300);near=[n for n in ok if 60<math.dist(n,a)<R*1.6]
    if len(near)<6:continue
    w=random.sample(near,random.choice((2,3,3,4)));m=(sum(p[0] for p in w+[a])/(len(w)+1),sum(p[1] for p in w+[a])/(len(w)+1))
    w=sorted(w+[a],key=lambda p:math.atan2(p[1]-m[1],p[0]-m[0]));path=[];ban=set()
    for u,v in zip(w,w[1:]+w[:1]):
        s=sp(u,v,ban|{x for x in w if x not in(u,v)})
        if not s:path=None;break
        path+=s[:-1];ban|=set(s[:-1])
    if not path or len(set(path))!=len(path):continue
    L=sum(math.dist(p,q) for p,q in zip(path,path[1:]+path[:1]))
    if not 850<L<1350:continue
    P=res(path,4);P=smooth(P,22);n=len(P);bad=False;cs=0;mink=9
    for i in range(0,n,3):
        for j in range(i+12,n,3):
            if min(j-i,n-j+i)*4>75 and math.dist(P[i],P[j])<34:bad=True;break
        if bad:break
    if bad:continue
    H=[math.atan2(P[(i+1)%n][1]-P[i][1],P[(i+1)%n][0]-P[i][0]) for i in range(n)]
    dh=[math.atan2(math.sin(H[i]-H[i-1]),math.cos(H[i]-H[i-1])) for i in range(n)]
    tot=sum(map(abs,dh));mx=max(map(abs,dh));sgn=sum(1 for i in range(0,n,8) if 1)
    both=min(sum(d for d in dh if d>0),-sum(d for d in dh if d<0))
    con=0;tall=0
    for p in P[::2]:
        for x in(-1,0,1):
            for z in(-1,0,1):
                for q,fl in bg.get((int(p[0]//20)+x,int(p[1]//20)+z),()):
                    d=math.dist(p,q)
                    if d<8.5:con+=1
                    elif d<22 and fl>3:tall+=1
    sc=both*2.2+min(tot,16)*.35-con*.25-tall*.02-mx*3
    best.append((sc,round(L),round(both,1),con,tall,round(mx,2),path,P))
best.sort(key=lambda b:-b[0]);out=[]
for b in best:
    m=(sum(p[0] for p in b[7])/len(b[7]),sum(p[1] for p in b[7])/len(b[7]))
    if all(math.dist(m,o[1])>90 or abs(b[1]-o[0][1])>150 for o in out):out.append((b,m))
    if len(out)==6:break
W=Image.new('RGB',(1800,1200),'white')
for i,(b,m) in enumerate(out):
    im=Image.new('RGB',(600,600),'#e8e4d8');d=ImageDraw.Draw(im);k=600/620;f=lambda p:((p[0]-m[0])*k+300,(p[1]-m[1])*k+300)
    for n in A:
        if abs(n[0]-m[0])<400 and abs(n[1]-m[1])<400:
            for v,_,_ in A[n]:d.line([f(n),f(v)],fill='#999',width=6)
    for P,fl in B:
        if abs(P[0][0]-m[0])<330 and abs(P[0][1]-m[1])<330:d.polygon([f(p) for p in P],fill='#c88' if fl<=2 else '#855')
    d.line([f(p) for p in b[7]]+[f(b[7][0])],fill='#06f',width=12);d.text((5,5),f'{i} sc{b[0]:.1f} L{b[1]} both{b[2]} con{b[3]} tall{b[4]} mx{b[5]}',fill='black')
    W.paste(im,((i%3)*600,(i//3)*600));st=[]
    for p,q in zip(b[6],b[6][1:]+b[6][:1]):
        s=NM.get((p,q),'')
        if s and (not st or st[-1]!=s):st.append(s)
    print(i,b[:6],st)
W.save('/tmp/circ.png');json.dump([[list(map(list,b[6])),list(map(list,b[7]))] for b,m in out],open('circ.json','w'))
