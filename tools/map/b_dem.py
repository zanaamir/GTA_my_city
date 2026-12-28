# elevation grid: interpolated from real elevations of ~1300 localities + known summits/lakes, ridges added only away from roads
import json,math,pickle,os,numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
from a_decode import *
import csv
TL=tiles();X0=min(t[0] for t in TL)-3;X1=max(t[0] for t in TL)+4;Y0=min(t[1] for t in TL)-3;Y1=max(t[1] for t in TL)+4
S=8;W=(X1-X0)*S;H=(Y1-Y0)*S
g=lambda lo,la:tuple((a-b)*S for a,b in zip(lonlat_to_tile(lo,la,14),(X0,Y0)))
P=[(p[1],p[0],p[2]) for p in json.load(open('/home/claude/dem_pts.json'))]
# summits, passes, valleys (lon,lat,m)
P+=[(35.414,32.998,1208),(35.05,32.745,530),(35.04,32.67,480),(34.985,32.80,280),(35.39,32.687,575),(35.41,32.60,500),(35.40,32.53,497),(35.28,32.235,881),(35.27,32.20,940),(35.27,31.98,1016),(35.06,31.58,1020),(35.105,31.583,1026),(35.18,31.77,820),(34.64,30.50,1037),(34.80,30.60,860),(34.90,30.58,500),(34.98,30.62,430),(35.02,30.99,530),(34.93,30.95,480),(34.91,30.99,650),(35.10,30.92,200),(34.85,30.93,450),(34.78,30.85,560),(34.63,30.83,420),(34.98,29.60,60),(34.90,29.62,650),(34.92,29.70,700),(34.93,29.78,600),(35.03,29.88,120),(34.90,30.0,480),(35.13,30.25,130),(34.90,30.25,420),(35.16,30.6,-60),(35.0,30.4,420),(35.27,30.85,-200),(35.38,31.02,-390),(35.36,31.10,-395),(35.39,31.20,-420),(35.35,31.315,55),(35.33,31.32,250),(35.385,31.46,-425),(35.35,31.46,150),(35.28,31.45,300),(35.45,31.75,-425),(35.40,31.75,-150),(35.33,31.8,200),(35.45,31.86,-270),(35.51,31.85,-380),(35.53,32.1,-320),(35.55,32.3,-280),(35.55,32.5,-245),(35.78,33.31,1500),(35.81,33.30,2000),(35.75,33.27,1200),(35.79,33.13,1100),(35.78,32.98,900),(35.72,32.85,500),(35.66,32.75,250),(35.64,33.0,300),(35.62,33.07,90),(35.58,33.15,70),(35.60,33.25,250),(35.56,32.98,60),(35.33,33.03,700),(35.13,33.08,60),(35.30,32.61,55),(35.2,32.68,60),(35.10,32.93,40),(34.83,31.05,360),(34.55,31.05,220),(34.75,31.15,320),(35.0,31.15,420),(35.25,31.05,350),(35.2,31.12,520),(34.45,30.9,260),(34.55,30.6,480),(34.60,30.35,900),(34.75,30.3,600),(34.80,30.1,600),(34.87,29.8,700),(34.75,30.45,650)]
P+=[(35.37,31.25,-390),(35.385,31.35,-390),(35.392,31.42,-400),(35.40,31.5,-395),(35.42,31.6,-400),(35.455,31.7,-400),(35.36,31.15,-392),(35.352,31.34,10),(35.365,31.42,40),(35.37,31.5,70),(35.388,31.6,10),(35.34,31.25,-20),(35.335,31.15,-30),(34.925,29.62,440),(34.93,29.7,500),(34.94,29.8,520),(34.965,29.56,20),(35.03,31.815,300),(35.04,31.838,540),(35.04,31.792,570),(35.06,31.81,390),(35.09,31.80,580),(35.075,31.83,640),(35.07,31.785,660)]
occ=np.zeros((H,W),bool);sea=np.zeros((H,W),bool);lake=np.full((H,W),np.nan);near=np.zeros((H,W),bool)
from PIL import Image,ImageDraw
im=Image.new('L',(W*2,H*2));dr=ImageDraw.Draw(im);im2=Image.new('L',(W*4,H*4));d2=ImageDraw.Draw(im2);have=set()
for t in TL:
    fn=f'a/{t[0]}_{t[1]}.pkl'
    if not os.path.exists(fn):continue
    o=pickle.load(open(fn,'rb'));have.add(t);ox,oy=(t[0]-X0)*S,(t[1]-Y0)*S;s=S/T
    for l in o['land']:
        if l[0]=='water' and l[1] in('ocean','lake','water') and l[2]>2e5:dr.polygon([((ox+x*s)*2,(oy+y*s)*2) for x,y in l[3]],fill=255)
    for r in o['roads']:
        if r['d'] in('service',) and not r['n']:continue
        d2.line([((ox+x*s)*4,(oy+y*s)*4) for x,y in r['p']],fill=255,width=1)
wat=np.asarray(im.resize((W,H),Image.BOX))>120
rd=np.asarray(im2.resize((W,H),Image.BOX))>2
lon0=np.array([(X0+(i+.5)/S)/16384*360-180 for i in range(W)]);lat0=np.array([math.degrees(math.atan(math.sinh(math.pi*(1-2*(Y0+(j+.5)/S)/16384)))) for j in range(H)])
LO,LA=np.meshgrid(lon0,lat0)
# sea west of the coast: water plus tiles without data to the west
coast=np.interp(LA,[31.2,31.33,31.6,31.8,32.07,32.4,32.7,32.83,32.9,33.1],[34.18,34.22,34.48,34.62,34.75,34.86,34.93,34.955,35.07,35.10])
sea=(LO<coast-.004)&(LA>31.2)|(wat&(LO<35.12)&(LA>31.5)&(LO<coast+.03))
eil=wat&(LA<29.6);sea|=eil
kin=wat&(LA>32.65)&(LA<32.95)&(LO>35.4);ds=wat&(LA<31.85)&(LA>30.95)&(LO>35.3)
print('sea',sea.sum(),'kin',kin.sum(),'ds',ds.sum(),W,H)
pt=[];vv=[]
for lo,la,h in P:
    x,y=g(lo,la)
    if -40<x<W+40 and -40<y<H+40:pt.append((x,y));vv.append(h)
def samp(m,val,n):
    ys,xs=np.nonzero(m);
    if len(ys)==0:return
    for i in np.random.RandomState(1).choice(len(ys),min(n,len(ys)),replace=False):pt.append((xs[i],ys[i]));vv.append(val)
# coastline control
cm=sea&(edt(sea)<2.0);samp(cm,1,400);samp(kin,-211,260);samp(ds,-432,700)
pt=np.array(pt,float);vv=np.array(vv,float)
key=np.round(pt/2).astype(int);_,ix=np.unique(key,axis=0,return_index=True);pt=pt[ix];vv=vv[ix]
gx,gy=np.meshgrid(np.arange(0,W+4,4),np.arange(0,H+4,4))
f=RBFInterpolator(pt,vv,neighbors=24,kernel='linear',smoothing=.25);Z=f(np.stack([gx.ravel(),gy.ravel()],1).astype(float)).reshape(gx.shape)
from scipy.ndimage import map_coordinates
yy,xx=np.mgrid[0:H,0:W];Z=map_coordinates(Z,[yy/4,xx/4],order=1);Z=gf(Z,2.2)
# ruggedness
rug=np.sqrt(np.maximum(0,gf(Z**2,14)-gf(Z,14)**2));rug=np.clip((rug-7)/75,0,1)
dr_=edt(~rd)  # cells (260 m)
rs=np.random.RandomState(7)
def noise(sc):
    n=rs.randn(H//sc+4,W//sc+4);return map_coordinates(n,[yy/sc+1,xx/sc+1],order=3)
def ridge(sc):
    a=np.abs(noise(sc));return 1-np.clip(a/1.3,0,1)
mask=np.clip((dr_-.5)/3.2,0,1)**1.1
R=(ridge(24)*.85+ridge(11)*.75+ridge(5)*.42)/2.02
amp=rug*np.where(LA<30.95,980,np.where(LO>35.25,820,680))
desert=(LA<31.35)|((LO>35.27)&(LA<32.3)&(LA>31.0))
Z2=Z+amp*mask*(R-.25)*np.where(desert,1.15,1.0)
# gentle undulation everywhere on land
Z2+=noise(9)*4*np.clip(rug*2+.25,0,1)
Z2=gf(Z2,.75)
Z2[kin]=-211;Z2[ds]=-432
k=np.clip(edt(~sea)/3,0,1);Z2=np.where(sea,0,Z2*k+np.maximum(Z2,1.5)*0*(1-k)) if False else np.where(sea,-1.0,np.where(LO<35.2,np.where(LA>31.2,np.maximum(Z2,2.0)*np.clip(edt(~sea)/2.5,0.25,1),Z2),Z2))
Z3=gf(Z2,.45);Z3[sea]=np.minimum(Z3[sea],0.5)
for _ in range(5):
    gy_,gx_=np.gradient(Z3,T/8);w=np.clip((np.hypot(gx_,gy_)-.075)/.05,0,1);w[edt(~rd)>1.5]=0;w=gf(w,1.5);Z3=Z3*(1-w)+gf(Z3,3)*w
A=np.round(Z3*4).astype(np.int16)   # quarter metres
np.save('dem.npy',Z3);json.dump({'x0':X0,'y0':Y0,'w':W,'h':H,'s':S,'T':T},open('dem.json','w'))
# delta-coded rows, split in lo/hi bytes, gz
D=np.diff(A.astype(np.int32),axis=1,prepend=0)
import gzip
zz=((D<<1)^(D>>31)).astype(np.uint16);raw=(zz&255).astype(np.uint8).tobytes()+(zz>>8).astype(np.uint8).tobytes()
hdr=np.array([X0,Y0,W,H,S],np.int32).tobytes()
open('dem.bin.gz','wb').write(gzip.compress(hdr+raw,9));print('dem size',os.path.getsize('dem.bin.gz'))
def at(lo,la):
    x,y=g(lo,la);return round(float(Z3[int(y),int(x)]))
for n,lo,la in [('TA',34.78,32.07),('Jeru',35.21,31.77),('KY',34.932,32.318),('Haifa carmel',35.0,32.78),('Tzfat',35.5,32.96),('Tiberias',35.53,32.79),('Eilat',34.948,29.558),('Ramon',34.80,30.61),('Latrun',34.98,31.83),('ShaarHagai',35.03,31.815),('Bet Shean',35.5,32.5),('DeadSea road',35.37,31.35)]:print(n,at(lo,la))
gy_,gx_=np.gradient(Z3,T/8);sl=np.hypot(gx_,gy_);print('slope on roads p50/90/99/max',[round(float(np.percentile(sl[rd],q)),3) for q in(50,90,99,100)],'all',[round(float(np.percentile(sl,q)),3) for q in(50,90,99,100)])
hs=np.clip(.5+(gx_-gy_)*1.6,0,1);img=np.stack([np.clip((Z3+450)/1700,0,1)*.5+hs*.5]*3,-1);img[sea|kin|ds]=[.2,.4,.7];img[rd]*=.75
Image.fromarray((img*255).astype(np.uint8)).save('/tmp/dem.png')
