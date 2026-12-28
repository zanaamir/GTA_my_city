# phase A: decode every z14 tile inside the play area, fix junctions, keep local metric coords
import sys,math,pickle,os,time
sys.path.insert(0,'/home/claude/tools')
import pm
from pm import *
K=math.cos(math.radians(31.5));N=16384;T=40075016.686*K/N
POLY=[(34.955,29.49),(34.99,29.56),(35.03,29.7),(35.08,29.9),(35.13,29.98),(35.18,30.1),(35.20,30.4),(35.30,30.66),(35.34,30.8),(35.42,30.92),(35.45,31.05),(35.48,31.3),(35.5,31.6),(35.55,31.77),(35.54,31.9),(35.53,32.1),(35.575,32.3),(35.575,32.5),(35.59,32.645),(35.65,32.69),(35.76,32.75),(35.85,32.87),(35.87,33.0),(35.84,33.1),(35.81,33.2),(35.82,33.33),(35.77,33.34),(35.66,33.295),(35.62,33.285),(35.585,33.30),(35.54,33.29),(35.525,33.2),(35.51,33.11),(35.43,33.10),(35.33,33.105),(35.2,33.10),(35.10,33.10),(34.9,33.1),(34.3,31.9),(34.47,31.605),(34.57,31.54),(34.52,31.5),(34.37,31.36),(34.365,31.29),(34.26,31.222),(34.38,30.87),(34.51,30.4),(34.58,30.3),(34.68,30.1),(34.83,29.7),(34.88,29.49)]
def pipP(x,y,P):
    c=False
    for i in range(len(P)):
        x1,y1=P[i];x2,y2=P[i-1]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:c=not c
    return c
WP=[lonlat_to_tile(a,b,14) for a,b in POLY]
def inC(X,Y):return pipP(X,Y,WP)
def tiles():
    o=[]
    for x in range(int(min(p[0] for p in WP)),int(max(p[0] for p in WP))+1):
        for y in range(int(min(p[1] for p in WP)),int(max(p[1] for p in WP))+1):
            if any(inC(x+a,y+b) for a in(.02,.5,.98) for b in(.02,.5,.98)):o.append((x,y))
    return o
def fix(roads,tol=1.6):
    eps=[]
    for ri,r in enumerate(roads):eps+=[(ri,0),(ri,len(r['p'])-1)]
    g={}
    for ri,vi in eps:
        p=roads[ri]['p'][vi];k=(int(p[0]//3),int(p[1]//3));hit=None
        for i in(-1,0,1):
            for j in(-1,0,1):
                for q in g.get((k[0]+i,k[1]+j),()):
                    if math.hypot(p[0]-q[0],p[1]-q[1])<tol:hit=q;break
        if hit is not None:p[0],p[1]=hit
        else:g.setdefault(k,[]).append((p[0],p[1]))
    G=30;grid={}
    for ri,r in enumerate(roads):
        P=r['p']
        for i in range(len(P)-1):
            a,b=P[i],P[i+1]
            for gx in range(int(min(a[0],b[0])//G),int(max(a[0],b[0])//G)+1):
                for gz in range(int(min(a[1],b[1])//G),int(max(a[1],b[1])//G)+1):grid.setdefault((gx,gz),[]).append((ri,i))
    ins={};seen=set()
    for ri,vi in eps:
        p=roads[ri]['p'][vi];kk=(p[0],p[1]);c=set()
        if (ri,kk) in seen:continue
        seen.add((ri,kk))
        for dx in(-tol,tol):
            for dz in(-tol,tol):c.update(grid.get((int((p[0]+dx)//G),int((p[1]+dz)//G)),()))
        done=set()
        for rj,i in c:
            if rj==ri or rj in done:continue
            P=roads[rj]['p']
            if any(abs(q[0]-p[0])<.01 and abs(q[1]-p[1])<.01 for q in P):done.add(rj);continue
            a,b=P[i],P[i+1];dx,dz=b[0]-a[0],b[1]-a[1];L2=dx*dx+dz*dz
            if L2<1e-6:continue
            t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L2
            if 0<t<1 and math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1])<tol:ins.setdefault(rj,[]).append((i,t,kk));done.add(rj)
    for rj,L in ins.items():
        P=roads[rj]['p'];L.sort(key=lambda x:(-x[0],-x[1]))
        for i,t,q in L:P.insert(i+1,[q[0],q[1]])
KEEP={'highway','major_road','minor_road'}
def one(t):
    x,y=t;fn=f'/home/claude/nat/a/{x}_{y}.pkl'
    if os.path.exists(fn):return t,-1
    d=find(zxy_to_id(14,x,y))
    if not d:return t,0
    L=decode(d);o={'roads':[],'paths':[],'land':[],'bld':[],'pois':[],'rail':[]}
    for ln,(ext,fs) in L.items():
        s=T/ext
        for gt,p,rings in fs:
            k=p.get('kind');kd=p.get('kind_detail') or ''
            if ln=='roads' and gt==2:
                for r in rings:
                    P=[[a*s,b*s] for a,b in r]
                    P=[q for i,q in enumerate(P) if i==0 or q!=P[i-1]]
                    if len(P)<2:continue
                    if k=='rail':
                        if kd in('rail',) and not p.get('is_tunnel'):o['rail'].append(P)
                    elif k=='path' or kd in('footway','pedestrian','cycleway','steps','path','track','bridleway','sidewalk','crossing'):
                        if kd not in('sidewalk','crossing','steps'):o['paths'].append((kd,P))
                    elif k in KEEP or kd in('living_street','service'):
                        sv=p.get('service')
                        if sv in('parking_aisle','driveway'):continue
                        o['roads'].append({'k':k,'d':kd,'n':p.get('name:he') or p.get('name') or '','o':1 if p.get('oneway')=='yes' else 0,'br':1 if p.get('is_bridge') else 0,'tn':1 if p.get('is_tunnel') else 0,'ref':str(p.get('ref') or ''),'p':P})
            elif ln in('landuse','water') and gt==3:
                for r in rings:
                    P=[(a*s,b*s) for a,b in r]
                    if len(P)<4:continue
                    A=sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P)))/2
                    if A<30:continue   # holes have the opposite winding
                    o['land'].append(('water' if ln=='water' else k,k,A,P))
            elif ln=='buildings' and gt==3:
                for r in rings:
                    P=[(round(a*s,2),round(b*s,2)) for a,b in r]
                    if len(P)>=4:o['bld'].append((p.get('height') or 7,P[:-1] if P[0]==P[-1] else P))
            elif ln=='pois' and gt==1 and p.get('name'):o['pois'].append((p.get('name:he') or p['name'],k,rings[0][0][0]*s,rings[0][0][1]*s))
            elif ln=='places' and gt==1:o.setdefault('places',[]).append((p.get('name:he') or p.get('name'),k,kd,rings[0][0][0]*s,rings[0][0][1]*s))
    fix(o['roads']);pickle.dump(o,open(fn,'wb'),4);return t,len(o['roads'])
def init():pm.f=open(pm.PATH,'rb')
if __name__=='__main__':
    os.makedirs('/home/claude/nat/a',exist_ok=True);from multiprocessing import Pool
    TL=tiles();print('tiles',len(TL),'T',T,flush=True);t0=time.time();n=0
    with Pool(2,init) as po:
        for i,(t,c) in enumerate(po.imap_unordered(one,TL,8)):
            if i%500==0:print(i,round(time.time()-t0),flush=True)
    print('done',time.time()-t0)
