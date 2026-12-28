import sys,math,pickle,os,json,gzip,random,re,csv,time,collections
from a_decode import *
import functools
OUT='/home/claude/nat/t'
LOC=json.load(open('/home/claude/localities.json'))
KS=['hmoto','mtrun','mprim','mseco','mterti','mresi','muncl','mlivi','mserv','link']
def kc(r):
    d=r['d']
    if d=='motorway' :return 0
    if d.endswith('_link'):return 9
    return {'trunk':1,'primary':2,'secondary':3,'tertiary':4,'residential':5,'unclassified':6,'living_street':7,'service':8}.get(d,0 if r['k']=='highway' else 4 if r['k']=='major_road' else 5)
def width(k,o):
    return [14.5,(11 if o else 13),(9.5 if o else 13),(8 if o else 11),(7.5 if o else 10.5),(6.5 if o else 9),(6.5 if o else 8),7,6,6.2][k]
def segd(px,pz,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1];L2=dx*dx+dz*dz;t=0 if L2==0 else max(0,min(1,((px-a[0])*dx+(pz-a[1])*dz)/L2))
    return math.hypot(px-a[0]-t*dx,pz-a[1]-t*dz)
def pip(x,z,P):
    c=False;x2,z2=P[-1]
    for x1,z1 in P:
        if (z1>z)!=(z2>z) and x<(x2-x1)*(z-z1)/(z2-z1)+x1:c=not c
        x2,z2=x1,z1
    return c
def bb(P):
    xs=[p[0] for p in P];zs=[p[1] for p in P];return min(xs),max(xs),min(zs),max(zs)
def clip(P,H=None):
    # polyline to [0,T]^2 ; keeps per-vertex heights
    out=[];cur=[]
    for i in range(len(P)-1):
        a,b=P[i],P[i+1];t0,t1=0.,1.;dx,dz=b[0]-a[0],b[1]-a[1];ok=True
        for p,q in((-dx,a[0]),(dx,T-a[0]),(-dz,a[1]),(dz,T-a[1])):
            if p==0:
                if q<0:ok=False;break
            else:
                r=q/p
                if p<0:t0=max(t0,r)
                else:t1=min(t1,r)
        if not ok or t0>=t1:
            if len(cur)>1:out.append(cur)
            cur=[];continue
        h=(lambda t:0) if not H else (lambda t,i=i:H[i]+(H[i+1]-H[i])*t)
        A=(a[0]+t0*dx,a[1]+t0*dz,h(t0));B=(a[0]+t1*dx,a[1]+t1*dz,h(t1))
        if not cur or t0>0:
            if len(cur)>1:out.append(cur)
            cur=[A]
        cur.append(B)
        if t1<1:out.append(cur);cur=[]
    if len(cur)>1:out.append(cur)
    return out
def clipP(P):
    for ax,lim,s in((0,0,1),(0,T,-1),(1,0,1),(1,T,-1)):
        o=[]
        for i in range(len(P)):
            a,b=P[i-1],P[i];ia=(a[ax]-lim)*s>=0;ib=(b[ax]-lim)*s>=0
            if ia!=ib:
                t=(lim-a[ax])/(b[ax]-a[ax]);q=[0,0];q[ax]=lim;q[1-ax]=a[1-ax]+(b[1-ax]-a[1-ax])*t;o.append(tuple(q))
            if ib:o.append(b)
        P=o
        if not P:return P
    return P
def simp(P,e):
    if len(P)<3:return P
    a,b=P[0],P[-1];m=0;k=0
    for i in range(1,len(P)-1):
        d=segd(P[i][0],P[i][1],a,b)
        if d>m:m=d;k=i
    if m<=e:return [a,b]
    return simp(P[:k+1],e)[:-1]+simp(P[k:],e)
@functools.lru_cache(maxsize=40)
def raw(x,y):
    fn=f'/home/claude/nat/a/{x}_{y}.pkl'
    if not os.path.exists(fn):return None
    return pickle.load(open(fn,'rb'))
HB=6.4;SL=.055
@functools.lru_cache(maxsize=40)
def hroads(x,y):
    """clipped roads of a tile + which bridge segments really cross something"""
    o=raw(x,y)
    if not o:return []
    R=[]
    for r in o['roads']:
        if r['d']=='service' and not r['n'] and sum(math.dist(r['p'][i],r['p'][i+1]) for i in range(len(r['p'])-1))<25:continue
        for P in clip(r['p']):
            P=[(p[0],p[1]) for p in P];R.append(dict(r,p=P,kc=kc(r),w=width(kc(r),r['o'])))
    # crossings: a bridge is raised only if another road/rail passes under it
    segs=[]
    for ri,r in enumerate(R):
        for i in range(len(r['p'])-1):segs.append((r['p'][i],r['p'][i+1],ri,r['br']))
    for P in o['rail']:
        for i in range(len(P)-1):segs.append((tuple(P[i]),tuple(P[i+1]),-1,0))
    G=60;g=collections.defaultdict(list)
    for s in segs:
        for i in range(int(min(s[0][0],s[1][0])//G),int(max(s[0][0],s[1][0])//G)+1):
            for j in range(int(min(s[0][1],s[1][1])//G),int(max(s[0][1],s[1][1])//G)+1):g[i,j].append(s)
    def X(a,b,c,d):
        f=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
        return f(a,b,c)*f(a,b,d)<0 and f(c,d,a)*f(c,d,b)<0
    for ri,r in enumerate(R):
        r['up']=0
        if not r['br']:continue
        L=sum(math.dist(r['p'][i],r['p'][i+1]) for i in range(len(r['p'])-1))
        for i in range(len(r['p'])-1):
            a,b=r['p'][i],r['p'][i+1]
            for gx in range(int(min(a[0],b[0])//G),int(max(a[0],b[0])//G)+1):
                for gz in range(int(min(a[1],b[1])//G),int(max(a[1],b[1])//G)+1):
                    for s in g[gx,gz]:
                        if s[2]!=ri and not s[3] and X(a,b,s[0],s[1]) :r['up']=1;break
                    if r['up']:break
                if r['up']:break
            if r['up']:break
        if L>140:r['up']=1
    return R
def heights(x,y):
    """height above ground for road vertices near raised bridges (3x3 neighbourhood)"""
    nodes={};adj=collections.defaultdict(list);src=[]
    for i in(-1,0,1):
        for j in(-1,0,1):
            for r in hroads(x+i,y+j):
                P=[(round(p[0]+i*T,1),round(p[1]+j*T,1)) for p in r['p']]
                for a,b in zip(P,P[1:]):
                    L=math.dist(a,b);adj[a].append((b,L));adj[b].append((a,L))
                if r['up']:src+=P
    import heapq
    # snap tile-border nodes together
    bd=collections.defaultdict(list)
    for p in list(adj):
        if min(abs(p[0]),abs(p[0]-T),abs(p[1]),abs(p[1]-T))<.15:bd[int(p[0]//3),int(p[1]//3)].append(p)
    for k,L in bd.items():
        for i in(0,1):
            for j in(-1,0,1):
                for a in L:
                    for b in bd.get((k[0]+i,k[1]+j),()) :
                        if a!=b and math.dist(a,b)<2.2:adj[a].append((b,0.));adj[b].append((a,0.))
    h={};Q=[(-HB,p) for p in set(src)]
    heapq.heapify(Q)
    while Q:
        v,p=heapq.heappop(Q);v=-v
        if p in h:continue
        h[p]=v
        for q,L in adj[p]:
            nv=v-L*SL
            if nv>.05 and q not in h:heapq.heappush(Q,(-nv,q))
    return h
AD=None
_n2=lambda t:re.sub(r'[\s\-–־\'"׳״()יו]','',t)
def loadA():
    global AD,LT
    AD=collections.defaultdict(list);idx={_n2(l['n']):i for i,l in enumerate(LOC)}
    for row in csv.reader(open('/home/claude/data/addr/with_wgs.csv',encoding='utf8')):
        if len(row)<5 or ',' not in row[0]:continue
        st,ct=row[0].rsplit(',',1);m=re.match(r'^(.*?)\s+(\d+)\s*([א-ת]?)\s*$',st.strip())
        if not m:continue
        X,Y=lonlat_to_tile(float(row[3]),float(row[4]),14);x,y=int(X),int(Y)
        AD[x,y].append((m.group(1).strip(),m.group(2)+m.group(3),idx.get(_n2(ct),-1),(X-x)*T,(Y-y)*T))
    LT=[(lonlat_to_tile(l['lon'],l['lat'],14),math.sqrt(max(l['pop'] or 300,300))) for l in LOC]
def nearLoc(X,Y):
    b=-1;bd=1e9
    for i,((a,c),w) in enumerate(LT):
        d=math.hypot(X-a,Y-c)*T/(1+w/60)
        if d<bd:bd=d;b=i
    return b
NO={'park','pitch','school','playground','cemetery','forest','kindergarten','dog_park','water','swimming_pool','grass','garden','village_green','recreation_ground','college','hospital','sand','scrub','military','farmland','meadow','university','stadium','golf_course','zoo','nature_reserve','wood'}
POIK={'school','supermarket','townhall','library','community_centre','post_office','pharmacy','fuel','park','mall','clinic','hospital','sports_centre','stadium','cafe','restaurant','fast_food','police','fire_station','university','museum','beach','station','attraction','viewpoint','marina','zoo','hotel'}
LK=[]
def tile(t):
    x,y=t;fn=f'{OUT}/{x}_{y}.gz';o=raw(x,y)
    if not o:return t,None
    rnd=random.Random(x*7919+y);R0=hroads(x,y)
    h=heights(x,y) if any(r['up'] for i in(-1,0,1) for j in(-1,0,1) for r in hroads(x+i,y+j)) else {}
    # context grid of raw road segments (with the tile buffer) for clearance tests
    G=40;sg=collections.defaultdict(list)
    def add(P,w):
        for a,b in zip(P,P[1:]):
            for i in range(int(min(a[0],b[0])//G)-1,int(max(a[0],b[0])//G)+2):
                for j in range(int(min(a[1],b[1])//G)-1,int(max(a[1],b[1])//G)+2):sg[i,j].append((a,b,w))
    tun=[]
    for r in o['roads']:
        add(r['p'],width(kc(r),r['o']))
        if r['tn']:tun.append(r['p'])
    for kd,P in o['paths']:add(P,3)
    for P in o['rail']:add(P,6)
    def clear(px,pz,m):
        for a,b,w in sg.get((int(px//G),int(pz//G)),()):
            if segd(px,pz,a,b)<w/2+m:return False
        return True
    land=[l+(bb(l[3]),) for l in o['land']]
    def inland(px,pz,ks):
        for k,kk,A,P,b in land:
            if k in ks and b[0]<=px<=b[1] and b[2]<=pz<=b[3] and pip(px,pz,P):return True
        return False
    hg=collections.defaultdict(list)
    def hok(px,pz,rad):
        i,j=int(px//30),int(pz//30)
        for a in(i-1,i,i+1):
            for c in(j-1,j,j+1):
                for hx,hz,hr in hg.get((a,c),()):
                    if math.hypot(hx-px,hz-pz)<hr+rad:return False
        return True
    def hadd(px,pz,rad):hg[int(px//30),int(pz//30)].append((px,pz,rad))
    B=[];BP=[]
    # points along the roads: a building standing on a street or over a tunnel would block it
    rg=collections.defaultdict(list)
    for r in o['roads']:
        if r['d'] in('service',) :continue
        w_=(width(kc(r),r['o'])/2-.6) if r['tn'] else 1.2
        for a,b in zip(r['p'],r['p'][1:]):
            L=math.dist(a,b);n=max(1,int(L/4))
            for k in range(n+1):
                q=(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,w_);rg[int(q[0]//40),int(q[1]//40)].append(q)
    def RS(b):
        for i in range(int((b[0]-8)//40),int((b[1]+8)//40)+1):
            for j in range(int((b[2]-8)//40),int((b[3]+8)//40)+1):yield from rg.get((i,j),())
    for hh,P in o['bld']:
        b=bb(P);cx,cz=(b[0]+b[1])/2,(b[2]+b[3])/2;hadd(cx,cz,max(b[1]-b[0],b[3]-b[2])/2);BP.append((b,P))
        if not(0<=cx<T and 0<=cz<T):continue
        if any(b[0]-4<=x_<=b[1]+4 and b[2]-4<=z_<=b[3]+4 and (pip(x_,z_,P) or min(segd(x_,z_,P[i-1],P[i]) for i in range(len(P)))<w_) for x_,z_,w_ in RS(b)):continue
        if sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P)))<16*1:continue
        P=simp(list(P)+[P[0]],.35)[:-1] if len(P)>6 else P
        if len(P)>=3:B.append((hh,P))
    def inb(px,pz):
        for b,P in BP:
            if b[0]<=px<=b[1] and b[2]<=pz<=b[3] and pip(px,pz,P):return True
        return False
    def corners(px,pz,w,d,rot):
        c,s=math.cos(rot),math.sin(rot);return[(px+a*w/2*c-e*d/2*s,pz+a*w/2*s+e*d/2*c) for a,e in((1,1),(1,-1),(-1,1),(-1,-1),(1,0),(-1,0),(0,1),(0,-1))]
    hs=[];ad=AD.get(t,[]);seen=set()
    M=11
    for st,num,ci,px,pz in ad:
        k=(int(px//5),int(pz//5))
        if k in seen or not(M<px<T-M and M<pz<T-M) or inb(px,pz):continue
        seen.add(k);best=None
        for a,b,w in sg.get((int(px//G),int(pz//G)),()):
            d=segd(px,pz,a,b)
            if best is None or d<best[0]:best=(d,a,b)
        rot=math.atan2(best[2][1]-best[1][1],best[2][0]-best[1][0]) if best else 0
        for w,d in((12+rnd.random()*3,11+rnd.random()*3),(10,9),(8,8)):
            rad=math.hypot(w,d)/2*.85
            if hok(px,pz,rad) and all(clear(a,b,1.2) for a,b in corners(px,pz,w,d,rot)):
                hs.append((px,pz,w,d,rot,1 if rnd.random()<.3 else 2,1 if rnd.random()<.5 else 0,rnd.randint(0,7)));hadd(px,pz,rad);break
    res=[l for l in land if l[0]=='residential'];ind=[l for l in land if l[0] in('industrial','commercial','retail')]
    if res:
      for r in R0:
        if r['kc'] not in(5,6,7):continue
        for a,b in zip(r['p'],r['p'][1:]):
            L=math.dist(a,b)
            if L<14:continue
            ux,uz=(b[0]-a[0])/L,(b[1]-a[1])/L;rot=math.atan2(uz,ux);s=8+rnd.random()*4
            while s<L-8:
                for sd in(1,-1):
                    w=11+rnd.random()*5;d=10+rnd.random()*5;big=rnd.random()<.05
                    if big:w,d=20+rnd.random()*6,14+rnd.random()*4
                    of=r['w']/2+6+rnd.random()*3+d/2;px=a[0]+ux*s-uz*of*sd;pz=a[1]+uz*s+ux*of*sd
                    if not(M<px<T-M and M<pz<T-M):continue
                    rad=math.hypot(w,d)/2*.92
                    if not hok(px,pz,rad):continue
                    if not any(l[4][0]<=px<=l[4][1] and l[4][2]<=pz<=l[4][3] and pip(px,pz,l[3]) for l in res):continue
                    if not all(clear(c,e,1.5) for c,e in corners(px,pz,w,d,rot)) or inland(px,pz,NO):continue
                    fl=3+rnd.randint(0,1) if big else(1 if rnd.random()<.3 else 2)
                    hs.append((px,pz,w,d,rot,fl,0 if big else(1 if rnd.random()<.5 else 0),rnd.randint(0,7)));hadd(px,pz,rad)
                s+=15+rnd.random()*6
    for l in ind:
        b=l[4];px=b[0]+20
        while px<b[1]-15:
            pz=b[2]+20
            while pz<b[3]-15:
                w,d=24+rnd.random()*14,18+rnd.random()*10
                if 20<px<T-20 and 20<pz<T-20 and pip(px,pz,l[3]) and hok(px,pz,math.hypot(w,d)/2*.9) and all(clear(c,e,2) for c,e in corners(px,pz,w,d,0)):
                    hs.append((px,pz,w,d,0,3,2,rnd.randint(0,7)));hadd(px,pz,math.hypot(w,d)/2*.9)
                pz+=42
            px+=46
    # density grid -> urban / rural road flag
    den=collections.Counter()
    for hh,P in B:den[int(P[0][0]//80),int(P[0][1]//80)]+=1
    for q in hs:den[int(q[0]//80),int(q[1]//80)]+=1
    def urban(P):
        n=0;c=0
        for a,b in zip(P,P[1:]):
            for f in(.25,.75):
                i,j=int((a[0]+(b[0]-a[0])*f)//80),int((a[1]+(b[1]-a[1])*f)//80);c+=1
                if sum(den.get((i+u,j+v),0) for u in(-1,0,1) for v in(-1,0,1))>=3:n+=1
        return n*2>=c
    # trees
    TR=[]
    for k,kk,A,P,b in land:
        if k in('park','forest','garden','village_green','cemetery','recreation_ground','dog_park','playground','orchard','wood','nature_reserve') :
            fo=k in('forest','wood');n=int(min(A/(110 if fo else 1500 if k=='nature_reserve' else 320),900 if fo else 300))
            if sum(1 for q in TR)>2600:break
            for _ in range(n):
                px=b[0]+rnd.random()*(b[1]-b[0]);pz=b[2]+rnd.random()*(b[3]-b[2])
                if 0<px<T and 0<pz<T and pip(px,pz,P) and clear(px,pz,2.5) and hok(px,pz,1.5):TR.append((px,pz,1.4+rnd.random()*1.6,(3 if rnd.random()<.8 else 2) if fo else 1 if rnd.random()<.15 else 0))
    for q in hs:
        if q[6]==2 or rnd.random()<.2:continue
        px,pz,w,d,rot=q[:5];c,s_=math.cos(rot),math.sin(rot)
        for sx in(-1,1):
            if rnd.random()<.45:continue
            lx,lz=sx*(w/2+3),(rnd.random()-.5)*d;a,b=px+lx*c-lz*s_,pz+lx*s_+lz*c
            if clear(a,b,2) and hok(a,b,1.2):TR.append((a,b,1.2+rnd.random(),1 if rnd.random()<.3 else 0))
    names=[];ni={}
    def nm(s):
        if not s:return -1
        if s not in ni:ni[s]=len(names);names.append(s)
        return ni[s]
    q10=lambda v:int(round(v*10))
    def enc(P):
        o_=[];a=b=0
        for p in P:
            u,v=q10(p[0]),q10(p[1]);o_+=[u-a,v-b];a,b=u,v
        return o_
    RR=[]
    for r in R0:
        P=r['p'];H=[h.get((round(p[0],1),round(p[1],1)),0) for p in P] if h and not r['tn'] else None
        k=r['kc'];ur=urban(P) if k!=0 else False
        rec=[k,nm(r['n']),(1 if r['o'] else 0)|(2 if ur else 0)|(4 if r['up'] else 0)|(8 if r['tn'] else 0),enc(P)]
        rf=r['ref'] if re.match(r'^\d{1,4}$',r['ref']) else ''
        if rf or(H and max(H)>.05):rec.append(int(rf) if rf else 0)
        if H and max(H)>.05:rec.append([q10(v) for v in H])
        RR.append(rec)
    LA=[]
    for k,kk,A,P,b in sorted(land,key=lambda l:-l[2]):
        if k=='earth':continue
        P=clipP(P)
        if len(P)<3:continue
        P=simp(P+[P[0]],1.2)[:-1] if len(P)>5 else P
        if len(P)>=3:LA.append([k,enc(P)])
    PA=[enc([(p[0],p[1]) for p in simp(Q,.8)]) for kd,P in o['paths'] for Q in clip(P)]
    RL=[enc(Q) for P in o['rail'] for Q in clip(P)]
    if not RR and not B and not LA:return t,None
    cset=sorted({a[2] for a in ad if a[2]>=0});dc=nearLoc(x+.5,y+.5)
    AA=[]
    if ad:AA=[[nm(a[0]),a[1],a[2],q10(a[3]),q10(a[4])] for a in ad]
    PO=[[p[0],p[1],q10(p[2]),q10(p[3])] for p in o['pois'] if p[1] in POIK and 0<=p[2]<T and 0<=p[3]<T]
    D={'c':dc,'n':names,'r':RR,'p':PA,'l':LA,'b':[[int(round(hh*10)) if hh!=7 else 0,enc(P)] for hh,P in B],'h':[[q10(q[0]),q10(q[1]),q10(q[2]),q10(q[3]),int(round(q[4]*100)),q[5],q[6],q[7]] for q in hs],'t':[v for q in TR for v in(q10(q[0]),q10(q[1]),q10(q[2]),q[3])],'a':AA,'o':PO,'w':RL}
    s=json.dumps(D,ensure_ascii=False,separators=(',',':')).encode();z=gzip.compress(s,9,mtime=0);open(fn,'wb').write(z)
    # major network for the national graph
    ov=[]
    for r in R0:
        if r['kc'] in(0,1,2,3,4,9):ov.append((r['kc'],r['o'],r['n'],r['ref'],[(round(x*T+p[0],1),round(y*T+p[1],1)) for p in r['p']]))
    return t,(len(s),len(z),len(RR),len(B),len(hs),len(TR),sum(1 for r in R0 if r['up']),ov)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);from multiprocessing import Pool
    TL=tiles()
    if len(sys.argv)>1:
        loadA()
        for a in sys.argv[1:]:
            x,y=map(int,a.split('_'));t0=time.time();r=tile((x,y));print(a,r[1][:7] if r[1] else None,round(time.time()-t0,2))
        sys.exit()
    TL.sort();t0=time.time();OV=[];st=[0]*7;n=0
    with Pool(2,loadA) as po:
        for i,(t,r) in enumerate(po.imap(tile,TL,chunksize=70)):
            if r:n+=1;OV+=r[7];st=[a+b for a,b in zip(st,r[:7])]
            if i%700==0:print(i,round(time.time()-t0),st,flush=True)
    pickle.dump(OV,open('ov.pkl','wb'));print('done',n,st,round(time.time()-t0))
