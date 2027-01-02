# bakes the Kfar Yona race track: centre line + real houses, streets and trees around it
import json,gzip,math,collections
T=2085.54497153589;SC=1.3
IL=json.loads(gzip.open('../gta_my_city/il.json.gz').read());c=[q for q in IL['cities'] if q[0]==599][0]
path,P=json.load(open('circ.json'))[0]
tx,ty=int(c[2]//T)+IL['x0'],int(c[3]//T)+IL['y0']
xs=[p[0] for p in P];zs=[p[1] for p in P];mx,mz=(min(xs)+max(xs))/2,(min(zs)+max(zs))/2
HX,HZ=(max(xs)-min(xs))/2+75,(max(zs)-min(zs))/2+75
print('half',HX*SC,HZ*SC)
inb=lambda p,m=0:abs(p[0]-mx)<HX+m and abs(p[1]-mz)<HZ+m
S=lambda p:[round((p[0]-mx)*SC,1),round((p[1]-mz)*SC,1)]
def dec(a,X,Z):
    x=z=0;o=[]
    for i in range(0,len(a),2):x+=a[i];z+=a[i+1];o.append((x/10+X,z/10+Z))
    return o
# arc-length resample every 3 m (scaled)
C=[S(p) for p in P];C=[((p[0]),(p[1])) for p in C]
def res(P,st):
    Q=P+[P[0]];L=sum(math.dist(a,b) for a,b in zip(Q,Q[1:]));n=round(L/st);st=L/n;o=[];acc=0
    for a,b in zip(Q,Q[1:]):
        l=math.dist(a,b);t=acc
        while t<l-1e-9:o.append((a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l));t+=st
        acc=t-l
    return o[:n],L
C,L=res(C,3);print('len',L,len(C))
def dist(p):return min(math.dist(p,q) for q in C[::2])
def pdist(Q):
    # distance from polygon outline to the track
    d=1e9
    for a,b in zip(Q,Q[1:]+Q[:1]):
        n=max(1,int(math.dist(a,b)/4))
        for i in range(n):d=min(d,dist((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)))
    return d
out=dict(c=[round(v,1) for p in C for v in p],hx=round(HX*SC),hz=round(HZ*SC),r=[],h=[],b=[],l=[],t=[]);drop=0
for i in(-1,0,1):
    for j in(-1,0,1):
        try:d=json.loads(gzip.open(f'../gta_my_city/t/{tx+i}_{ty+j}.gz').read())
        except FileNotFoundError:continue
        X,Z=(tx+i-IL['x0'])*T,(ty+j-IL['y0'])*T
        for r in d['r']:
            Q=dec(r[3],X,Z)
            if any(inb(p,40) for p in Q) and r[0]<=8:out['r'].append([r[0],d['n'][r[1]] if r[1]>=0 else '',[v for p in Q for v in S(p)],1 if r[2]&1 else 0])
        for h in d['h']:
            p=(h[0]/10+X,h[1]/10+Z)
            if not inb(p):continue
            q=S(p);w,dp,ro=h[2]/10*SC,h[3]/10*SC,h[4]/100
            cs,sn=math.cos(ro),math.sin(ro)
            Q=[(q[0]+a*w/2*cs-b*dp/2*sn,q[1]+a*w/2*sn+b*dp/2*cs) for a,b in((1,1),(1,-1),(-1,-1),(-1,1))]
            dd=pdist(Q)
            if dd<10.8:
                # pull the house back from the road instead of deleting it
                n=min(C,key=lambda p:math.dist(p,q));k=10.9-dd;l=math.dist(n,q)
                if l<4 or k>6:drop+=1;continue
                q=[round(q[0]+(q[0]-n[0])/l*k,1),round(q[1]+(q[1]-n[1])/l*k,1)]
            out['h'].append([*q,round(w,1),round(dp,1),round(ro,2),*h[5:]])
        for hh,f in d['b']:
            Q=dec(f,X,Z)
            if not any(inb(p) for p in Q):continue
            Q=[S(p) for p in Q]
            if pdist(Q)<10:drop+=1;continue
            out['b'].append([hh,[v for p in Q for v in p]])
        for k,f in d['l']:
            Q=dec(f,X,Z)
            if any(inb(p) for p in Q):out['l'].append([k,[v for p in Q for v in S(p)]])
        t=d['t']
        for k in range(0,len(t),4):
            p=(t[k]/10+X,t[k+1]/10+Z)
            if inb(p):out['t'].append([*S(p),t[k+2],t[k+3]])
print({k:len(v) if hasattr(v,'__len__') else v for k,v in out.items()},'dropped',drop)
print(out['h'][:5],out['b'][:1],[l[0] for l in out['l']],out['t'][:5]);print(sorted({r[1] for r in out['r']}))
json.dump(out,open('track.json','w'),ensure_ascii=False,separators=(',',':'));import os;print(os.path.getsize('track.json'))
