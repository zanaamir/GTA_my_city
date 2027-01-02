/* ---------- the circuit: real streets of Kfar Yona, widened into a race track ---------- */
const TRK=/*TRACK*/null;
const W2=8,CS_=1.5; // half width of the track, toy scale of the cars
const N=TRK.c.length/2,ORG=118,o_=i=>((i-ORG)%N+N)%N; // node 0 = start line
const TX=new Float32Array(N),TZ=new Float32Array(N),TY=new Float32Array(N),DX=new Float32Array(N),DZ=new Float32Array(N),KV=new Float32Array(N);
for(let i=0;i<N;i++){const j=(i+ORG)%N;TX[i]=TRK.c[j*2];TZ[i]=TRK.c[j*2+1]}
const wr=i=>((i%N)+N)%N,wa=a=>Math.atan2(Math.sin(a),Math.cos(a));
for(let i=0;i<N;i++){const a=wr(i-1),b=wr(i+1),l=Math.hypot(TX[b]-TX[a],TZ[b]-TZ[a]);DX[i]=(TX[b]-TX[a])/l;DZ[i]=(TZ[b]-TZ[a])/l}
const SEG=(()=>{let L=0;for(let i=0;i<N;i++)L+=Math.hypot(TX[wr(i+1)]-TX[i],TZ[wr(i+1)]-TZ[i]);return L/N})();
for(let i=0;i<N;i++)KV[i]=wa(Math.atan2(DX[wr(i+3)],DZ[wr(i+3)])-Math.atan2(DX[wr(i-3)],DZ[wr(i-3)]))/(6*SEG);
/* heights: [from,to,y0,y1] in original node numbers */
const GAP=new Uint8Array(N),WL=new Uint8Array(N).fill(3),DECK=new Uint8Array(N); // WL bit0 = wall on the -u side, bit1 = wall on the +u side
const span=(a,b,f)=>{const A=o_(a),n=((b-a)%N+N)%N;for(let k=0;k<=n;k++)f(wr(A+k),k/n)};
const ease=t=>t*t*(3-2*t);
const ramp=(a,b,y0,y1,e)=>span(a,b,(i,t)=>{TY[i]=y0+(y1-y0)*(e?ease(t):t*t*.45+t*.55)});
ramp(160,172,0,4.4);ramp(178,190,3.3,0,1);span(173,177,i=>{GAP[i]=1;TY[i]=0});
ramp(302,318,0,6,1);ramp(318,392,6,6);ramp(392,398,6,7.2);span(399,401,i=>{TY[i]=0});
ramp(446,458,0,5,1);ramp(458,470,5,5);ramp(470,7+N,5,0,1);
ramp(54,61,0,2.9);ramp(66,74,2.2,0,1);span(62,65,i=>{GAP[i]=1;TY[i]=0});
for(let i=0;i<N;i++){DECK[i]=TY[i]>.02||GAP[i]?1:0}
/* open edges: that is where you can be pushed off */
span(324,390,i=>WL[i]=0);span(328,338,i=>WL[i]=1);span(350,358,i=>WL[i]=1);span(370,380,i=>WL[i]=2);
span(459,1+N,i=>WL[i]=0);span(446,455,i=>WL[i]=1);span(470,478,i=>WL[i]=1);
span(171,179,i=>WL[i]=0);span(60,67,i=>WL[i]=0);span(392,401,i=>WL[i]=0);
/* frame at a float position p (nodes) and side offset u */
function at(p,u,o){const i=wr(Math.floor(p)),f=p-Math.floor(p),j=wr(i+1);o=o||{};const dx=DX[i]+(DX[j]-DX[i])*f,dz=DZ[i]+(DZ[j]-DZ[i])*f,l=Math.hypot(dx,dz);o.dx=dx/l;o.dz=dz/l;o.x=TX[i]+(TX[j]-TX[i])*f-o.dz*u;o.z=TZ[i]+(TZ[j]-TZ[i])*f+o.dx*u;o.y=hAt(i,f);o.i=i;return o}
function hAt(i,f){const j=wr(i+1);if(GAP[i])return 0;const a=TY[i],b=TY[j];return Math.abs(a-b)>1.5||GAP[j]?a:a+(b-a)*f}
/* project a point on the circuit, searching near node g */
function proj(x,z,g,R,o){let b=0,bd=1e9;for(let k=-R;k<=R;k++){const i=wr(g+k),d=(x-TX[i])**2+(z-TZ[i])**2;if(d<bd){bd=d;b=i}}let al=(x-TX[b])*DX[b]+(z-TZ[b])*DZ[b];if(al<0){b=wr(b-1);al=(x-TX[b])*DX[b]+(z-TZ[b])*DZ[b]}const f=clamp(al/SEG,0,.999),j=wr(b+1);let dx=DX[b]+(DX[j]-DX[b])*f,dz=DZ[b]+(DZ[j]-DZ[b])*f;const l=Math.hypot(dx,dz);dx/=l;dz/=l;const px=TX[b]+(TX[j]-TX[b])*f,pz=TZ[b]+(TZ[j]-TZ[b])*f;o.i=b;o.f=f;o.dx=dx;o.dz=dz;o.u=(x-px)*-dz+(z-pz)*dx;o.h=hAt(b,f);return o}
const nearTrk=(x,z)=>{let d=1e9;for(let i=0;i<N;i+=2)d=Math.min(d,(x-TX[i])**2+(z-TZ[i])**2);return Math.sqrt(d)};

/* ---------- materials ---------- */
const U={uP:{value:new THREE.Vector3(0,-99,0)},uT:{value:0}};
function PBR(o,cut,hook){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0,envMapIntensity:.62},o));if(o.color)m.color.convertSRGBToLinear();if(o.emissive)m.emissive.convertSRGBToLinear();
  if(cut||hook)m.onBeforeCompile=s=>{if(cut){s.uniforms.uP=U.uP;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;}');
    /* whatever stands between the camera and the player becomes see-through */
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform vec3 uP;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{vec3 a=uP-cameraPosition,b=vWp-cameraPosition;float t=dot(b,a)/dot(a,a);float q=length(b-a*t);if(t<.975&&q<8.){float k=smoothstep(3.5,8.,q);if(fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>k)discard;}}')}
    if(hook)hook(s)};
  m.customProgramCacheKey=()=>(cut?'c':'')+(hook?hook.key||hook.toString().length:'');return m}
let seed=77;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=a=>a[rnd()*a.length|0];

/* ---------- ground: one large painted picture of the neighbourhood ---------- */
const KW=[14.5,11,13,11,10.5,9,8,7,6,6.2];
const GP=Q===2?1536:1024,GX=2,GZ=4,LX=TRK.hx,LZ=TRK.hz,GARD=[],ROAD=TRK.r.filter(r=>r[0]<9);
const gA={residential:'#748046',farmland:'#a79a62',school:'#c0b28e',pitch:'#5d8b46',park:'#6f9a4b'};
function roadD(x,z){let d=1e9;for(const r of ROAD){const a=r[2],w=KW[r[0]]*.65;for(let i=0;i<a.length-2;i+=2){const ex=a[i+2]-a[i],ez=a[i+3]-a[i+1],l=ex*ex+ez*ez||1,t=clamp(((x-a[i])*ex+(z-a[i+1])*ez)/l,0,1);d=Math.min(d,Math.hypot(x-a[i]-ex*t,z-a[i+1]-ez*t)-w)}}return d}
function housD(x,z,sk){let d=1e9;for(const h of TRK.h){if(h===sk)continue;const c=Math.cos(h[4]),s=Math.sin(h[4]),q=Math.max(Math.abs((x-h[0])*c+(z-h[1])*s)-h[2]/2,Math.abs(-(x-h[0])*s+(z-h[1])*c)-h[3]/2);if(q<d)d=q}for(const b of TRK.b)for(let i=0,a=b[1];i<a.length;i+=2){const j=(i+2)%a.length,ex=a[j]-a[i],ez=a[j+1]-a[i+1],l=ex*ex+ez*ez||1,t=clamp(((x-a[i])*ex+(z-a[i+1])*ez)/l,0,1);d=Math.min(d,Math.hypot(x-a[i]-ex*t,z-a[i+1]-ez*t))}return d}
const inPoly=(x,z,a)=>{let c=false;for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)if((a[i+1]>z)!==(a[j+1]>z)&&x<(a[j]-a[i])*(z-a[i+1])/(a[j+1]-a[i+1])+a[i])c=!c;return c};
const inB=(x,z)=>TRK.b.some(b=>inPoly(x,z,b[1]));
const POOL=[];
function planGardens(){for(const h of TRK.h){const g={h,c:pick(['#6b8a44','#76924c','#60803f','#829252','#908d58']),p:pick(['#cdbfa6','#b9aa92','#c9b59a','#a99b88']),pw:5+rnd()*4};GARD.push(g);
    if(rnd()<.42){for(let k=0;k<14;k++){const a=rnd()*6.28,r=Math.max(h[2],h[3])/2+5+rnd()*6,x=h[0]+Math.cos(a)*r,z=h[1]+Math.sin(a)*r;if(housD(x,z)>4.2&&roadD(x,z)>5&&nearTrk(x,z)>W2+7&&!inB(x,z)&&POOL.every(p=>Math.hypot(p[0]-x,p[1]-z)>12)){POOL.push([x,z,h[4]+(rnd()<.5?0:1.571),3.2+rnd()*1.2,1.8+rnd()*.6]);break}}}}}
const grassC=mkC(256);{const g=grassC.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,256,256);speck(g,256,40,215,9000,2,.35);blotch(g,256,[[16,.5],[40,.5]],.6)}
function paintGround(g,x0,z0,k){ // g: 2d context, k: pixels per metre
  g.save();g.scale(k,k);g.translate(-x0,-z0);const rr=(x,z,w,d,ro,f)=>{g.save();g.translate(x,z);g.rotate(ro);f(w,d);g.restore()};
  g.fillStyle='#8d9a5c';g.fillRect(-LX-9,-LZ-9,LX*2+18,LZ*2+18);
  /* dry and green patches */{let sd=5;const q=()=>{sd=sd*16807%2147483647;return sd/2147483647};for(let i=0;i<900;i++){const x=(q()*2-1)*LX,z=(q()*2-1)*LZ,R0=4+q()*13,l=g.createRadialGradient(x,z,0,x,z,R0),c=['92,112,50','78,100,44','112,114,60','134,122,78','62,88,38'][q()*5|0];l.addColorStop(0,`rgba(${c},.62)`);l.addColorStop(.6,`rgba(${c},.34)`);l.addColorStop(1,`rgba(${c},0)`);paintGround.L=(paintGround.L||[]);if(paintGround.L.length<900)paintGround.L.push([x,z,R0,c])}}
  const patches=()=>{for(const[x,z,R0,c]of paintGround.L){const l=g.createRadialGradient(x,z,0,x,z,R0);l.addColorStop(0,`rgba(${c},.62)`);l.addColorStop(.6,`rgba(${c},.34)`);l.addColorStop(1,`rgba(${c},0)`);g.fillStyle=l;g.fillRect(x-R0,z-R0,R0*2,R0*2)}};
  const poly=a=>{g.beginPath();for(let i=0;i<a.length;i+=2)i?g.lineTo(a[i],a[i+1]):g.moveTo(a[i],a[i+1]);g.closePath()};
  for(const[t,a]of TRK.l){g.fillStyle=gA[t]||'#8f9b62';poly(a);g.fill();if(t==='pitch'){g.save();g.clip();let mx=0,mz=0;for(let i=0;i<a.length;i+=2){mx+=a[i]/a.length*2;mz+=a[i+1]/a.length*2}g.fillStyle='rgba(255,255,255,.08)';for(let q=-90;q<90;q+=14)g.fillRect(mx+q,mz-90,7,180);g.restore();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.35;g.stroke();g.beginPath();g.arc(mx,mz,6,0,7);g.stroke()}}
  patches();
  /* gardens */
  for(const q of GARD){const h=q.h;rr(h[0],h[1],h[2],h[3],h[4],(w,d)=>{g.fillStyle=q.c;g.fillRect(-w/2-8,-d/2-8,w+16,d+16);g.fillStyle=q.p;g.fillRect(-w/2-2.6,-d/2-2.6,w+5.2,d+5.2);g.fillRect(-w/2+1,-d/2-9,q.pw,d+18);g.strokeStyle='rgba(70,52,34,.16)';g.lineWidth=.12;g.beginPath();for(let a=-w/2-2;a<w/2+2.6;a+=1.3){g.moveTo(a,-d/2-2.6);g.lineTo(a,d/2+2.6)}for(let a=-d/2-2;a<d/2+2.6;a+=1.3){g.moveTo(-w/2-2.6,a);g.lineTo(w/2+2.6,a)}g.stroke()})}
  for(const p of POOL)rr(p[0],p[1],p[3],p[4],p[2],(w,d)=>{g.fillStyle='#e6dcc8';g.fillRect(-w-1.4,-d-1.4,w*2+2.8,d*2+2.8);g.fillStyle='#b98f5e';g.fillRect(w+1.4,-d-1.4,2.6,d*2+2.8)});
  /* streets */
  g.lineJoin=g.lineCap='round';const line=(a,w,c,ds)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(ds||[]);g.beginPath();for(let i=0;i<a.length;i+=2)i?g.lineTo(a[i],a[i+1]):g.moveTo(a[i],a[i+1]);g.stroke()};
  const T=[];for(let i=0;i<=N;i++)T.push(TX[i%N],TZ[i%N]);
  for(const r of ROAD)line(r[2],KW[r[0]]*1.3+(r[0]>6?1:6.4),'#b9afa0');line(T,W2*2+9,'#bcb1a1');
  for(const r of ROAD)line(r[2],KW[r[0]]*1.3+(r[0]>6?0:.7),'#e2ddd2');line(T,W2*2+1.6,'#d8d2c6');
  for(const r of ROAD)line(r[2],KW[r[0]]*1.3,'#4b4c50');line(T,W2*2+.6,'#434448');
  for(const r of ROAD)if(!r[3]&&r[0]<7)line(r[2],.22,'rgba(240,236,224,.75)',[2.4,2.6]);
  g.setLineDash([]);
  /* soft contact shadow around buildings */
  g.shadowColor='rgba(20,16,30,.8)';g.shadowBlur=3.2*k;g.fillStyle='#2b2732';
  for(const h of TRK.h)rr(h[0],h[1],h[2],h[3],h[4],(w,d)=>g.fillRect(-w/2,-d/2,w,d));for(const b of TRK.b){poly(b[1]);g.fill()}
  for(let i=0;i<N;i+=1)if(TY[i]>1.5&&!GAP[i]){g.fillStyle='rgba(20,18,30,.16)';g.beginPath();g.arc(TX[i],TZ[i],W2*.95,0,7);g.fill()}
  g.shadowBlur=0;g.restore();
  /* grain */
  g.globalCompositeOperation='overlay';g.globalAlpha=.42;const pt=g.createPattern(grassC,'repeat');g.fillStyle=pt;g.fillRect(0,0,GP,GP);g.globalAlpha=.3;g.save();g.scale(5.3,5.3);g.fillRect(0,0,GP,GP);g.restore();g.globalAlpha=1;g.globalCompositeOperation='source-over'}
const DET=rep((()=>{const t=new THREE.CanvasTexture(grassC);return t})());
function buildGround(){const w=LX*2/GX,d=LZ*2/GZ;const hook=s=>{s.uniforms.dt={value:DET};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D dt;').replace('#include <map_fragment>','#include <map_fragment>\n{float a=texture2D(dt,vUv*'+(w/7).toFixed(1)+').r,b=texture2D(dt,vUv*'+(w/2.3).toFixed(1)+').r;diffuseColor.rgb*=(.62+.76*a)*(.7+.6*b);}')};hook.key='gr';
  for(let i=0;i<GX;i++)for(let j=0;j<GZ;j++){const c=mkC(GP),g=c.getContext('2d');paintGround(g,-LX+i*w,-LZ+j*d,GP/w*1);const t=CTex(c);t.anisotropy=ANI;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w).rotateX(-PI/2),PBR({map:t,roughness:.95},0,hook));
    /* square texture per piece; pieces are w wide, d deep */
    m.geometry=new THREE.PlaneGeometry(w,d).rotateX(-PI/2);const uv=m.geometry.attributes.uv;for(let q=0;q<uv.count;q++)uv.setY(q,1-(1-uv.getY(q))*d/w);m.position.set(-LX+(i+.5)*w,0,-LZ+(j+.5)*d);m.receiveShadow=true;S.add(m);freeze(m);if(GP*d/w>GP+1)console.warn('ground piece')}
  const far=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400).rotateX(-PI/2),PBR({color:'#7d8750'}));far.position.y=-.3;S.add(far)}
const freeze=m=>{m.matrixAutoUpdate=false;m.updateMatrix()};

/* ---------- mesh batches ---------- */
function Batch(){return{p:[],n:[],c:[],u:[]}}
const hx=(h=>{const M=new Map();return s=>{if(Array.isArray(s))return s;let c=M.get(s);if(!c){const q=new THREE.Color(s).convertSRGBToLinear();c=[q.r,q.g,q.b];M.set(s,c)}return c}})();
function quad(B,a,b,c,d,col,uv){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;col=hx(col);const U4=uv||[0,0,1,0,1,1,0,1];const k=[a,b,c,a,c,d],q=[0,1,2,0,2,3];for(let i=0;i<6;i++){B.p.push(...k[i]);B.n.push(x,y,z);B.c.push(...col);B.u.push(U4[q[i]*2],U4[q[i]*2+1])}}
/* local frame: X along the building, Z across */
function frame_(x,z,ro){const c=Math.cos(ro),s=Math.sin(ro);return(a,y,b)=>[x+a*c-b*s,y,z+a*s+b*c]}
function bx(B,F,x0,x1,y0,y1,z0,z1,col,top){quad(B,F(x0,y0,z1),F(x1,y0,z1),F(x1,y1,z1),F(x0,y1,z1),col);quad(B,F(x1,y0,z0),F(x0,y0,z0),F(x0,y1,z0),F(x1,y1,z0),col);quad(B,F(x1,y0,z1),F(x1,y0,z0),F(x1,y1,z0),F(x1,y1,z1),col);quad(B,F(x0,y0,z0),F(x0,y0,z1),F(x0,y1,z1),F(x0,y1,z0),col);quad(B,F(x0,y1,z1),F(x1,y1,z1),F(x1,y1,z0),F(x0,y1,z0),top||col)}
function toMesh(B,mat,cast=true){if(!B.p.length)return null;const g=new THREE.BufferGeometry();for(const[k,n,s]of[['position',B.p,3],['normal',B.n,3],['color',B.c,3],['uv',B.u,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(n,s));const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;freeze(m);S.add(m);return m}

/* ---------- houses ---------- */
const TILT=(()=>{const n=256,c=mkC(n),g=c.getContext('2d');g.fillStyle='#b4553a';g.fillRect(0,0,n,n);for(let r=0;r<8;r++)for(let q=-1;q<8;q++){const x=q*32+(r&1?16:0),y=r*32,v=Math.random()*26-13,l=g.createLinearGradient(x,0,x+32,0);l.addColorStop(0,`rgb(${120+v|0},${48+v*.5|0},30)`);l.addColorStop(.45,`rgb(${214+v|0},${112+v|0},${74+v*.6|0})`);l.addColorStop(1,`rgb(${138+v|0},${58+v*.5|0},36)`);g.fillStyle=l;g.fillRect(x,y,32,32);g.fillStyle='rgba(40,10,5,.42)';g.fillRect(x,y+27,32,5);g.fillStyle='rgba(255,210,170,.14)';g.fillRect(x,y,32,4)}return rep(CTex(c))})();
const ROOF=(()=>{const n=256,c=mkC(n),g=c.getContext('2d');g.fillStyle='#e2ddd3';g.fillRect(0,0,n,n);speck(g,n,60,255,4200,2.4,.16);blotch(g,n,[[5,.7],[11,.6]],1);g.strokeStyle='rgba(70,60,50,.28)';g.lineWidth=2;g.strokeRect(0,0,n,n);return rep(CTex(c))})();
const WALLT=(()=>{const n=256,c=mkC(n),g=c.getContext('2d');g.fillStyle='#f4f1ea';g.fillRect(0,0,n,n);speck(g,n,120,255,5200,2,.12);blotch(g,n,[[6,.35],[18,.3]],.8);return rep(CTex(c))})();
let MT={};
function initMats(){MT={wall:PBR({vertexColors:true,map:WALLT,roughness:.92},1),tile:PBR({vertexColors:true,map:TILT,roughness:.72},1),roof:PBR({vertexColors:true,map:ROOF,roughness:.95},1),glass:PBR({color:'#16222c',roughness:.08,metalness:.5,envMapIntensity:1.6},1),trim:PBR({vertexColors:true,roughness:.62,metalness:.1},1),solid:PBR({vertexColors:true,roughness:.6,metalness:.15}),pool:PBR({color:'#25b5c9',roughness:.05,metalness:.1,envMapIntensity:1.3,emissive:'#0a5f70',emissiveIntensity:.5})}}
const WCOL=['#f0e6d2','#ead9bd','#f5efe2','#e2cba6','#efe0cc','#e9d3c0','#dfd9cc'];
function winRow(G,T,F,x0,x1,y,z,nz,floorH,side){ // windows on a wall lying on local z (side: swap axes)
  const L=x1-x0,n=Math.max(1,Math.floor(L/3.6)),st=L/n;const P=side?(a,y_,b)=>F(b,y_,a):F,s=side?-nz:nz;for(let i=0;i<n;i++){const c=x0+st*(i+.5),w=.72+((i*7+y*3|0)%3)*.16,hg=1.5,yb=y+1.05,zz=z+nz*.03,q=(a,b,ya,yb2,zq,B,col)=>s>0?quad(B,P(a,ya,zq),P(b,ya,zq),P(b,yb2,zq),P(a,yb2,zq),col):quad(B,P(b,ya,zq),P(a,ya,zq),P(a,yb2,zq),P(b,yb2,zq),col);
    q(c-w-.14,c+w+.14,yb-.14,yb+hg+.14,zz,T,'#fbf8f0');q(c-w,c+w,yb,yb+hg,z+nz*.06,G,'#ffffff');q(c-.05,c+.05,yb,yb+hg,z+nz*.08,T,'#eceae4');if(!side&&(i+(y|0))%3===0)bx(T,P,c-w-.2,c+w+.2,yb+hg+.14,yb+hg+.24,Math.min(z,z+nz*.55),Math.max(z,z+nz*.55),'#d8cfc0')}}
function buildHouses(){const ck=new Map(),K=(x,z)=>{const k=Math.floor((x+900)/95)+','+Math.floor((z+900)/95);let c=ck.get(k);if(!c)ck.set(k,c={wall:Batch(),tile:Batch(),roof:Batch(),glass:Batch(),trim:Batch()});return c};
  for(const h of TRK.h){const B=K(h[0],h[1]),F=frame_(h[0],h[1],h[4]),w=h[2]/2,d=h[3]/2,fl=clamp(h[5],1,3),FH=3.5,H=fl*FH+.3,col=pick(WCOL);
    const wl=(a,b,n)=>quad(B.wall,F(...a[0]),F(...a[1]),F(...a[2]),F(...a[3]),col,[0,0,n/5,0,n/5,H/5,0,H/5]);
    wl([[-w,0,d],[w,0,d],[w,H,d],[-w,H,d]],0,w*2);wl([[w,0,-d],[-w,0,-d],[-w,H,-d],[w,H,-d]],0,w*2);wl([[w,0,d],[w,0,-d],[w,H,-d],[w,H,d]],0,d*2);wl([[-w,0,-d],[-w,0,d],[-w,H,d],[-w,H,-d]],0,d*2);
    for(let f=0;f<fl;f++){const y=f*FH+.2;winRow(B.glass,B.trim,F,-w+.8,w-.8,y,d,1);winRow(B.glass,B.trim,F,-w+.8,w-.8,y,-d,-1);winRow(B.glass,B.trim,F,-d+.8,d-.8,y,w,1,0,1);winRow(B.glass,B.trim,F,-d+.8,d-.8,y,-w,-1,0,1);if(f)bx(B.trim,F,-w-.12,w+.12,f*FH+.12,f*FH+.34,-d-.12,d+.12,'#e9e2d4')}
    if(h[6]){ // red tile hip roof
      const e=1,rh=Math.min(w,d)*.52,a=w>d?w-d:0,b=d>w?d-w:0,E=(x,y,z)=>F(x,y,z),y0=H-.15,y1=H+rh,t=pick(['#ffffff','#f3dccb','#ffe9da','#e8c6b4']);const sl=(p,L)=>quad(B.tile,E(...p[0]),E(...p[1]),E(...p[2]),E(...p[3]),t,[0,0,L/3,0,L/3-(Math.min(w,d)+e)/3,(Math.min(w,d)*1.13)/3,(Math.min(w,d)+e)/3,(Math.min(w,d)*1.13)/3]);
      sl([[-w-e,y0,d+e],[w+e,y0,d+e],[a,y1,b],[-a,y1,b]],w*2+2);sl([[w+e,y0,-d-e],[-w-e,y0,-d-e],[-a,y1,-b],[a,y1,-b]],w*2+2);sl([[w+e,y0,d+e],[w+e,y0,-d-e],[a,y1,-b],[a,y1,b]],d*2+2);sl([[-w-e,y0,-d-e],[-w-e,y0,d+e],[-a,y1,b],[-a,y1,-b]],d*2+2);
      bx(B.trim,F,-w-e-.1,w+e+.1,y0-.32,y0,-d-e-.1,d+e+.1,'#f4eee0');bx(B.trim,F,w*.35,w*.35+1,H,H+rh*.8+1,d*.3,d*.3+1,'#d9c9b2','#5a4638')}
    else{quad(B.roof,F(-w,H,d),F(w,H,d),F(w,H,-d),F(-w,H,-d),pick(['#ffffff','#efe9de','#e3dfd6']),[0,0,w/3,0,w/3,d/3,0,d/3]);for(const q of[[-w,w,d-.3,d],[-w,w,-d,-d+.3],[-w,-w+.3,-d,d],[w-.3,w,-d,d]])bx(B.wall,F,q[0],q[1],H,H+.85,q[2],q[3],col);
      bx(B.wall,F,-w*.25,w*.15,H,H+2.5,-d*.5,-d*.1,col,'#d8d2c4');for(let i=0;i<2+(rnd()*2|0);i++){const x=-w+2+rnd()*(w*2-5),z=d*.25+rnd()*(d*.5);bx(B.trim,F,x,x+1.1,H+.1,H+.75,z,z+.8,'#dfe3e4','#8c9295')}}
    /* solar water heater: every Israeli roof has one */
    {const y=h[6]?H+Math.min(w,d)*.18:H,x=-w*.55,z=h[6]?d*.62:-d*.62;quad(B.glass,F(x,y+.5,z+1.1),F(x+2.1,y+.5,z+1.1),F(x+2.1,y+1.5,z-.7),F(x,y+1.5,z-.7),'#fff');bx(B.trim,F,x+.2,x+1.9,y+1.3,y+2.1,z-1.5,z-.7,'#f2f4f4')}
    if(fl>1&&rnd()<.7)bx(B.trim,F,-w*.5,w*.3,FH+.1,FH+.3,d,d+1.7,'#e9e2d4'),bx(B.trim,F,-w*.5,w*.3,FH+.3,FH+1.2,d+1.6,d+1.7,'#8fa3a8')}
  for(const b of TRK.b){const a=b[1],n=a.length/2;let x=0,z=0,A=0;for(let i=0;i<n;i++){const j=(i+1)%n;x+=a[i*2]/n;z+=a[i*2+1]/n;A+=a[i*2]*a[j*2+1]-a[j*2]*a[i*2+1]}const B=K(x,z),H=A&&Math.abs(A)>1400?9:clamp(Math.round(b[0]/33)||1,1,3)*3.5+.4,col=pick(WCOL),pts=[];for(let i=0;i<n;i++)pts.push([a[i*2],a[i*2+1]]);if(A<0)pts.reverse();
    for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.2)continue;quad(B.wall,[q[0],0,q[1]],[p[0],0,p[1]],[p[0],H+.8,p[1]],[q[0],H+.8,q[1]],col,[0,0,L/5,0,L/5,H/5,0,H/5]);quad(B.wall,[p[0],H,p[1]],[q[0],H,q[1]],[q[0],H+.8,q[1]],[p[0],H+.8,p[1]],col);
      if(L>3){const ro=Math.atan2(q[1]-p[1],q[0]-p[0]),F=frame_(p[0],p[1],ro);for(let f=0;f*3.5<H-2.5;f++)winRow(B.glass,B.trim,F,.6,L-.6,f*3.5+.2,0,-1)}}
    for(const t of THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(p[0],p[1])),[])){const q=t.map(i=>[pts[i][0],H,pts[i][1]]);const s=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[1][2]-q[0][2])*(q[2][0]-q[0][0]);const[p0,p1,p2]=s<0?q:[q[0],q[2],q[1]];for(const p of[p0,p1,p2]){B.roof.p.push(...p);B.roof.n.push(0,1,0);B.roof.c.push(.9,.87,.82);B.roof.u.push(p[0]/6,p[2]/6)}}
    for(let i=0;i<5;i++){const px=x+(rnd()-.5)*16,pz=z+(rnd()-.5)*16;if(inPoly(px,pz,a)){const F=frame_(px,pz,.3);bx(B.trim,F,-.8,.8,H,H+1.1,-.6,.6,'#d9dddd','#7f878a')}}}
  for(const c of ck.values())for(const k in c)toMesh(c[k],MT[k],k!=='glass');
  const pb=Batch(),pr=Batch();for(const p of POOL){const F=frame_(p[0],p[1],p[2]);quad(pb,F(-p[3],.06,p[4]),F(p[3],.06,p[4]),F(p[3],.06,-p[4]),F(-p[3],.06,-p[4]),'#fff');bx(pr,F,-p[3]-.3,p[3]+.3,0,.14,p[4],p[4]+.35,'#f7f1e4');bx(pr,F,-p[3]-.3,p[3]+.3,0,.14,-p[4]-.35,-p[4],'#f7f1e4');bx(pr,F,-p[3]-.35,-p[3],0,.14,-p[4],p[4],'#f7f1e4');bx(pr,F,p[3],p[3]+.35,0,.14,-p[4],p[4],'#f7f1e4');for(const s of[-1,1])bx(pr,F,p[3]+1.7,p[3]+3.6,.2,.45,s*1-.4,s*1+.4,pick(['#f2f2ee','#e85d3a','#ffc23d']))}toMesh(pb,MT.pool,false);toMesh(pr,MT.trim,false)}

/* ---------- trees, parked cars, crowd ---------- */
function inst(g,m,list,cast=true,raw=0){if(!list.length)return;const im=new THREE.InstancedMesh(g,m,list.length);const O=new THREE.Object3D();let c=null;list.forEach((l,i)=>{O.position.set(l.x,l.y||0,l.z);O.rotation.set(0,l.r||0,0);O.scale.set(l.s,(l.sy||l.s),l.s);O.updateMatrix();im.setMatrixAt(i,O.matrix);if(l.c)im.setColorAt(i,(c=c||new THREE.Color()).set(l.c));if(l.c&&!raw)c.convertSRGBToLinear(),im.setColorAt(i,c)});im.castShadow=cast;im.receiveShadow=true;S.add(im);im.frustumCulled=false;return im}
/* instances grouped in cells so that only the visible ones are drawn */
function instC(parts,list){const M=new Map();for(const l of list){const k=Math.floor(l.x/110)+','+Math.floor(l.z/110);(M.get(k)||M.set(k,[]).get(k)).push(l)}for(const L of M.values()){let x=0,z=0,r=0;for(const l of L){x+=l.x/L.length;z+=l.z/L.length}for(const l of L)r=Math.max(r,Math.hypot(l.x-x,l.z-z));for(const[g0,m,cast,tint]of parts){const g=g0.clone();const im=inst(g,m,tint?L:L.map(l=>({...l,c:0})),cast,m.alphaTest>0);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x,4,z),r+14);im.frustumCulled=true}}}
const crowd={m:null,L:[]};
function buildNature(){const bark=PBR({color:'#7a624c',roughness:.95},1),leaf=t=>{const m=PBR({map:t,alphaTest:.42,vertexColors:true,side:THREE.DoubleSide,roughness:.78},1);m.color.setRGB(1.75,1.85,1.45);return m};
  const A=[],P_=[],C_=[],Bq=[];const clear=(x,z,m)=>nearTrk(x,z)>W2+m&&roadD(x,z)>1.2&&housD(x,z)>1.6&&!inB(x,z)&&Math.abs(x)<LX&&Math.abs(z)<LZ&&POOL.every(p=>Math.hypot(p[0]-x,p[1]-z)>p[3]+2.5)&&!TRK.l.some(l=>l[0]==='pitch'&&inPoly(x,z,l[1]));
  const G=['#9db45f','#84a550','#adbd6c','#779a4c','#94a859'];
  const put=(x,z)=>{const k=rnd(),r=rnd()*6.28;if(k<.16)P_.push({x,z,r,s:1.15+rnd()*.35,c:pick(G)});else if(k<.27)C_.push({x,z,r,s:1+rnd()*.4,sy:1.2+rnd()*.7,c:pick(['#5f7a45','#6b844c'])});else A.push({x,z,r,s:.95+rnd()*.75,c:pick(G)})};
  for(const t of TRK.t)if(clear(t[0],t[1],3.6))put(t[0],t[1]);
  for(const h of TRK.h)for(let i=0;i<(Q?6:4);i++){const a=rnd()*6.28,r=Math.max(h[2],h[3])/2+2+rnd()*9,x=h[0]+Math.cos(a)*r,z=h[1]+Math.sin(a)*r;if(clear(x,z,4))i<3?put(x,z):Bq.push({x,z,r,s:.8+rnd()*.8,c:pick(['#7f9a4a','#6c8a44','#d1458c','#c2357d','#90a653','#e08a3a'])})}
  for(let i=0;i<(Q?620:380);i++){const x=(rnd()*2-1)*LX,z=(rnd()*2-1)*LZ,d=nearTrk(x,z);if(d<95&&clear(x,z,4.2))rnd()<.55?put(x,z):Bq.push({x,z,r:rnd()*6,s:.7+rnd(),c:pick(['#7f9a4a','#6c8a44','#90a653','#a3ad5e'])})}
  /* street trees along the track */
  for(let i=0;i<N;i+=7)for(const s of[-1,1]){const q=at(i,s*(W2+4.1+rnd()));if(roadD(q.x,q.z)>.8&&housD(q.x,q.z)>1.5&&!inB(q.x,q.z)&&nearTrk(q.x,q.z)>W2+3.2&&rnd()<.6)rnd()<.45?P_.push({x:q.x,z:q.z,r:rnd()*6,s:1.25+rnd()*.3,c:pick(G)}):A.push({x:q.x,z:q.z,r:rnd()*6,s:.8+rnd()*.3,c:pick(G)})}
  const n=Q?1:.6;
  instC([[mergeG([cylB([0,0,0],[.1,2.6,0],.24,.17),cylB([.1,2.3,0],[1.1,4,.5],.12,.05,5),cylB([.1,2.3,0],[-.9,4,-.6],.12,.05,5)]),bark,false],[crownGeo(120*n|0,2.5,2.3,4.3,1.9),leaf(leafTex),true,1]],A);
  instC([[mergeG([cylB([0,0,0],[.25,6.3,.1],.3,.2,7)]),bark,true],[palmGeo().translate(.25,6.3-(palmGeo.y||0),.1),leaf(frondTex),true,1]],P_);
  instC([[crownGeo(70*n|0,.95,3.6,3.7,1.25),leaf(leafTex),true,1]],C_);
  instC([[crownGeo(34*n|0,1,.75,.6,1.15),leaf(leafTex),true,1]],Bq);
  /* parked cars on the side streets */
  const pk=[];for(const r of ROAD){if(r[0]>6)continue;const a=r[2];for(let i=0;i<a.length-2;i+=2){const L=Math.hypot(a[i+2]-a[i],a[i+3]-a[i+1]),tx=(a[i+2]-a[i])/L,tz=(a[i+3]-a[i+1])/L;for(let d=7;d<L-7;d+=8.4)for(const s of[-1,1]){if(rnd()>.42)continue;const o=KW[r[0]]*.65-1.5,x=a[i]+tx*d-tz*o*s,z=a[i+1]+tz*d+tx*o*s;if(nearTrk(x,z)<W2+4.5||housD(x,z)<1||Math.abs(x)>LX||Math.abs(z)>LZ)continue;pk.push({x,z,r:Math.atan2(-tx*s,-tz*s),s:CS_*.94,c:pick(['#e6e7e8','#e6e7e8','#b9bdc2','#54585c','#22252a','#274a86','#9c2622','#c9bfa8'])})}}}
  const PC_={L:4.4,W:1.82,H:1.45,g:.2,top:[[-2.2,.78],[-2.05,.98],[-1.5,1],[1,.95],[1.7,.86],[2.05,.74],[2.2,.6]],cab:[1.05,.28,-.95,-1.72],ax:[1.36,-1.32],r:.33,ly:.68};const pg=carBase(PC_,1);
  instC([[pg.b,PBR({roughness:.3,metalness:.3}),true,1],[pg.g,MT.glass,false],[pg.t,MT.solid,true]],pk);
  /* spectators */
  const cg=mergeC([[new THREE.CylinderGeometry(.2,.26,.8,6).translate(0,1.15,0),'#ffffff'],[new THREE.CylinderGeometry(.2,.16,.8,6).translate(0,.4,0),'#3a4258'],[new THREE.SphereGeometry(.17,7,5).translate(0,1.72,0),'#d9a27c'],[boxAt(.1,.65,.1,.3,1.75,0),'#d9a27c'],[boxAt(.1,.65,.1,-.3,1.75,0),'#d9a27c']]);
  const add=(a,b,n_,d0)=>{for(let k=0;k<n_;k++){const s=rnd()<.5?-1:1,q=at(o_(a)+rnd()*(b-a),s*(W2+1.5+(d0||0)+rnd()*2.6));if(housD(q.x,q.z)<.6||inB(q.x,q.z)||nearTrk(q.x,q.z)<W2+1.3)continue;crowd.L.push({x:q.x,z:q.z,r:Math.atan2(q.dz*s,-q.dx*s)+rnd()*.6-.3,s:CS_*.95,p:rnd()*6.28,c:pick(['#ff7a2f','#ffd23f','#2ec4d6','#f2efe8','#d6336c','#5b6ee1','#3fae6a'])})}};
  add(106,140,Q?120:60);add(262,292,Q?50:24);add(406,424,Q?40:20);add(88,100,Q?30:14);crowd.m=inst(cg,PBR({vertexColors:true,roughness:.8}),crowd.L,Q>1)}

/* ---------- track surface, barriers, decks ---------- */
const ASPT=(()=>{const c=mkC(1024,1024),g=c.getContext('2d');g.fillStyle='#4a4b50';g.fillRect(0,0,1024,1024);speck(g,1024,30,190,26000,2.6,.2);blotch(g,1024,[[6,.2],[40,.2]],.6);
  for(const x of[330,690]){const l=g.createLinearGradient(x-120,0,x+120,0);l.addColorStop(0,'rgba(14,14,18,0)');l.addColorStop(.5,'rgba(14,14,18,.34)');l.addColorStop(1,'rgba(14,14,18,0)');g.fillStyle=l;g.fillRect(x-120,0,240,1024)}
  g.strokeStyle='rgba(20,20,24,.5)';g.lineWidth=2.5;for(let i=0;i<7;i++){let x=Math.random()*1024,y=Math.random()*1024;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){x+=Math.random()*70-35;y+=Math.random()*80;g.lineTo(x,y)}g.stroke()}
  g.fillStyle='#f3eee2';g.fillRect(30,0,12,1024);g.fillRect(982,0,12,1024);g.fillStyle='rgba(243,238,226,.8)';for(let y=0;y<1024;y+=256)g.fillRect(505,y+40,13,130);
  const t=CTex(c);t.wrapS=THREE.ClampToEdgeWrapping;t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t})();
const DECKT=(()=>{const c=mkC(1024,1024),g=c.getContext('2d');g.fillStyle='#6a6460';g.fillRect(0,0,1024,1024);for(let y=0;y<1024;y+=128){const v=88+Math.random()*26|0;g.fillStyle=`rgb(${v+10},${v+3},${v-3})`;g.fillRect(0,y,1024,126);g.fillStyle='rgba(10,8,12,.75)';g.fillRect(0,y+122,1024,6);g.fillStyle='rgba(255,240,220,.12)';g.fillRect(0,y,1024,4);for(let x=40;x<1024;x+=118){g.fillStyle='rgba(20,16,20,.7)';g.beginPath();g.arc(x,y+18,5,0,7);g.arc(x,y+104,5,0,7);g.fill()}}
  speck(g,1024,20,220,18000,2.4,.16);blotch(g,1024,[[5,.25],[17,.25]],.6);/* hazard stripes at the edges */for(const x of[0,964]){g.save();g.beginPath();g.rect(x,0,60,1024);g.clip();g.fillStyle='#16151a';g.fillRect(x,0,60,1024);g.fillStyle='#ffb020';for(let y=-64;y<1100;y+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x+60,y-44);g.lineTo(x+60,y-12);g.lineTo(x,y+32);g.fill()}g.restore()}
  const t=CTex(c);t.wrapS=THREE.ClampToEdgeWrapping;t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t})();
const brk=i=>{const j=wr(i+1);return GAP[i]||GAP[j]||Math.abs(TY[i]-TY[j])>1.5};
function buildTrack(){const A=Batch(),D=Batch(),W=Batch(),K=Batch();const P=(i,u,y)=>[TX[i]-DZ[i]*u,TY[i]+y,TZ[i]+DX[i]*u];
  const G=new Map(),grp=i=>{const k=(i/40|0);let g=G.get(k);if(!g)G.set(k,g=[Batch(),Batch(),Batch(),Batch(),Batch()]);return g};
  for(let i=0;i<N;i++){const j=wr(i+1),[A,D,W,K,E]=grp(i);if(!brk(i)){const dk=TY[i]>.02||TY[j]>.02,L=16,v0=(i*SEG%(L*64))/L,v1=v0+SEG/L;const M=dk?D:A;for(let k=0;k<4;k++){const u0=-W2+k*W2/2,u1=u0+W2/2;quad(M,P(i,u0,.05),P(i,u1,.05),P(j,u1,.05),P(j,u0,.05),'#ffffff',[k/4,v0,(k+1)/4,v0,(k+1)/4,v1,k/4,v1])}
      if(dk){const th=1.3;for(const s of[-1,1]){const a=P(i,s*W2,.05),b=P(j,s*W2,.05),c=[b[0],Math.max(-.2,b[1]-th),b[2]],d=[a[0],Math.max(-.2,a[1]-th),a[2]];s>0?quad(K,b,a,d,c,'#8a4a22'):quad(K,a,b,c,d,'#8a4a22');
          const r=.34;/* glowing edge rail */if(!(WL[i]&(s<0?1:2))){const o=W2-.18;const q0=P(i,s*o-r/2,.05),q1=P(i,s*o+r/2,.05),q2=P(j,s*o+r/2,.05),q3=P(j,s*o-r/2,.05);const up=(p,h)=>[p[0],p[1]+h,p[2]];quad(E,up(q0,.16),up(q1,.16),up(q2,.16),up(q3,.16),'#ffffff');quad(K,q0,q3,up(q3,.16),up(q0,.16),'#333');quad(K,q2,q1,up(q1,.16),up(q2,.16),'#333')}}
        if(i%9===0&&TY[i]>2.2)for(const s of[-1,1]){const c=P(i,s*(W2-1.6),0),F=frame_(c[0],c[2],Math.atan2(DZ[i],DX[i]));bx(K,F,-.55,.55,0,TY[i]-.9,-.55,.55,'#9a8f84');bx(K,F,-1,1,0,.5,-1,1,'#b8aea0')}}}
    if(brk(i)&&!GAP[i]&&TY[i]>.5){const a=P(i,-W2,.05),b=P(i,W2,.05);const dn=p=>[p[0],Math.max(0,p[1]-1.6),p[2]];for(let k=0;k<12;k++){const f=t=>P(i,-W2+t*W2*2/12,.05);quad(K,f(k+1),f(k),dn(f(k)),dn(f(k+1)),k&1?'#ffb020':'#17161b')}}
    if(GAP[i]&&TY[j]>.5){for(let k=0;k<12;k++){const f=t=>P(j,-W2+t*W2*2/12,.05),dn=p=>[p[0],p[1]-1.6,p[2]];quad(K,f(k),f(k+1),dn(f(k+1)),dn(f(k)),k&1?'#ffb020':'#17161b')}}
    /* barriers */
    for(const s of[-1,1]){if(!(WL[i]&(s<0?1:2))||!(WL[j]&(s<0?1:2))||brk(i))continue;const c=(i>>1)&1?'#d9351f':'#f4f1ea',o=W2,y=[[0,0],[.12,.35],[.3,1.15],[.62,1.15],[.8,.35],[.92,0]];for(let k=0;k<5;k++){const a=P(i,s*(o+y[k][0]),y[k][1]),b=P(i,s*(o+y[k+1][0]),y[k+1][1]),c1=P(j,s*(o+y[k+1][0]),y[k+1][1]),d=P(j,s*(o+y[k][0]),y[k][1]);s>0?quad(W,a,b,c1,d,c):quad(W,b,a,d,c1,c)}}}
  const mA=PBR({map:ASPT,roughness:.82,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),mD=PBR({map:DECKT,roughness:.6,metalness:.25}),mE=new THREE.MeshBasicMaterial({color:new THREE.Color(5,1.35,.18),toneMapped:false});
  for(const g of G.values()){toMesh(g[0],mA,false);toMesh(g[1],mD,true);toMesh(g[2],MT.solid,true);toMesh(g[3],MT.solid,true);toMesh(g[4],mE,false)}
  /* painted on the road: start line and the real street names */
  const decal=(p,w,l,draw,W_=512,H_=512)=>{const c=mkC(W_,H_),g=c.getContext('2d');draw(g,W_,H_);const t=CTex(c);t.anisotropy=ANI;const q=at(p,0),B=new THREE.PlaneGeometry(w,l,1,8).rotateX(-PI/2);const a=B.attributes.position;/* local -Z points along the track */for(let i=0;i<a.count;i++){const u=a.getX(i),f=-a.getZ(i),r=at(p+f/SEG,u);a.setXYZ(i,r.x,r.y+.085,r.z)}B.computeVertexNormals();const m=new THREE.Mesh(B,PBR({map:t,transparent:true,depthWrite:false,roughness:.8,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.receiveShadow=true;m.renderOrder=1;S.add(m);freeze(m)};
  decal(0,W2*2-1,4.5,(g,w,h)=>{const n=16;for(let i=0;i<n;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)&1?'#f6f3ea':'#15151a';g.fillRect(i*w/n,j*h/4,w/n+1,h/4+1)}});
  const nm=(p,t)=>decal(p,13,13*.3,(g,w,h)=>{g.font='900 150px Rubik,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(250,245,232,.9)';g.direction='rtl';g.fillText(t,w/2,h/2,w*.96)},1024,307);
  nm(14,'נחל זוויתן');nm(o_(228),'נחל זוויתן');nm(o_(286),'הברוש');nm(o_(308),'נחל פולג');nm(o_(345),'דן');nm(o_(412),'נחל משושים');nm(o_(40),'נחל פולג');
  for(const p of[o_(158),o_(390),o_(52)])decal(p,7,7,(g,w)=>{g.fillStyle='rgba(255,176,32,.95)';for(let k=0;k<3;k++){const y=90+k*140;g.beginPath();g.moveTo(w/2,y-70);g.lineTo(w-60,y+80);g.lineTo(w-60,y+140);g.lineTo(w/2,y-5);g.lineTo(60,y+140);g.lineTo(60,y+80);g.fill()}});
  /* start gantry */
  {const B=Batch(),q=at(0,0),F=frame_(q.x,q.z,Math.atan2(q.dx,-q.dz)+0);/* local X across the track */const X=W2+1.6;for(const s of[-1,1]){bx(B,F,s*X-.5,s*X+.5,0,10.5,-.5,.5,'#22232a');bx(B,F,s*X-.9,s*X+.9,0,1.2,-.9,.9,'#ffb020')}bx(B,F,-X-.5,X+.5,10.5,11.1,-.5,.5,'#22232a');bx(B,F,-X-.5,X+.5,7.9,8.3,-.35,.35,'#22232a');toMesh(B,PBR({vertexColors:true,roughness:.5,metalness:.3},1));
    const c=mkC(1024,160),g=c.getContext('2d');const l=g.createLinearGradient(0,0,1024,0);l.addColorStop(0,'#ff4d1c');l.addColorStop(1,'#ffae1a');g.fillStyle=l;g.fillRect(0,0,1024,160);g.font='900 118px Rubik,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1a0f0a';g.direction='rtl';g.fillText('טורבו יונה',512,88);for(let i=0;i<40;i++){g.fillStyle=i&1?'#15151a':'#f6f3ea';g.fillRect(i*26,0,26,12);g.fillRect(i*26,148,26,12)}
    const m=new THREE.MeshBasicMaterial({map:CTex(c),side:THREE.DoubleSide});const s=new THREE.Mesh(new THREE.PlaneGeometry(X*2,2.3),m);s.position.set(q.x-q.dx*.55,9.35,q.z-q.dz*.55);s.rotation.y=Math.atan2(-q.dx,-q.dz);S.add(s)}}
