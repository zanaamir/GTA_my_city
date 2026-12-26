/* ---------- renderer ---------- */
const COARSE=matchMedia('(pointer:coarse)').matches;
/* quality: 2 = full (planar wet reflections, long view) · 1 = phones · 0 = economy (no post-processing) */
let Q=COARSE?1:2;{const q=QS.get('q');if(q!=null)Q=clamp(+q||0,0,2);else try{if(localStorage.getItem('ky-gfx')==='lo')Q=0;else{const s=localStorage.getItem('ky-q');if(s!=null)Q=clamp(+s,0,2)}}catch(e){}}
const QFIX=QS.has('q');
{const ss=THREE.Color.prototype.setStyle;THREE.Color.prototype.setStyle=function(s){ss.call(this,s);return this.convertSRGBToLinear()}}
const CTex=c=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t};
const R=new THREE.WebGLRenderer({antialias:Q===0,powerPreference:'high-performance'});
const DPR0=()=>Math.min(devicePixelRatio,Q===0?1:COARSE?1.35:Q===2?1.5:1.1);let dprK=1;
R.setPixelRatio(DPR0());$('#stage').appendChild(R.domElement);R.shadowMap.enabled=Q>0;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;R.info.autoReset=false;
const ANI=Math.min(COARSE?4:8,R.capabilities.getMaxAnisotropy());
const S=new THREE.Scene();S.fog=new THREE.FogExp2('#cfd6dc',.0019);
const C=new THREE.PerspectiveCamera(58,1,.25,4200);C.layers.enable(1); // layer 1 = things that must not appear in the wet-road mirror
const VIEW=()=>Q===2?540:Q===1?360:270;
const hemi=new THREE.HemisphereLight('#cfe0f2','#8b7a63',.35);S.add(hemi);
const sun=new THREE.DirectionalLight('#ffe2bd',2.6);sun.castShadow=true;{const sm=Q===2?2048:1024;sun.shadow.mapSize.set(sm,sm);const sc=sun.shadow.camera;sc.near=10;sc.far=700;sun.shadow.bias=-.0005;sun.shadow.normalBias=.06;sun.shadow.radius=1.6}S.add(sun,sun.target);
const SUND=new THREE.Vector3(-.6,.6,.45).normalize();
function shadowFollow(x,z,r){const sc=sun.shadow.camera;r=clamp(r,Q===2?70:48,300);if(Math.abs(sc.right-r)>r*.1){sc.left=-r;sc.right=r;sc.top=r;sc.bottom=-r;sc.updateProjectionMatrix()}const q=r/(sun.shadow.mapSize.x/2)*4;x=Math.round(x/q)*q;z=Math.round(z/q)*q;sun.target.position.set(x,0,z);sun.position.set(x+SUND.x*320,SUND.y*320,z+SUND.z*320)}

/* shared uniforms: nearest street lamps, player's headlight, wetness, mirror */
const NL=Q===2?8:Q===1?5:4;
const U={uCD:{value:0},uL:{value:Array.from({length:NL},()=>new THREE.Vector4(0,-99,0,0))},uLc:{value:new THREE.Color(1,.66,.36)},uHp:{value:new THREE.Vector4(0,-99,0,0)},uHd:{value:new THREE.Vector3(0,0,-1)},uN:{value:0},uWet:{value:0},uNoise:{value:null},uRf:{value:null},uRM:{value:new THREE.Matrix4()},uRk:{value:0},uTm:{value:0}};
const LIGHT_PARS=`#define NL ${NL}
uniform vec4 uL[NL];uniform vec3 uLc;uniform vec4 uHp;uniform vec3 uHd;uniform float uN,uWet;varying vec3 vWP;`;
const LIGHT_LOOP=`
if(uN>.01){IncidentLight dl;dl.visible=true;
for(int i=0;i<NL;i++){vec3 d=(viewMatrix*vec4(uL[i].xyz,1.)).xyz-geometry.position;float r2=dot(d,d);float at=uL[i].w/(1.+r2*.03)*smoothstep(1100.,250.,r2);if(at>.004){dl.direction=normalize(d);dl.color=uLc*at*uN;RE_Direct(dl,geometry,material,reflectedLight);}}
if(uHp.w>.01){vec3 dw=uHp.xyz-vWP;float r=length(dw);dw/=r;float cn=smoothstep(.72,.95,dot(-dw,uHd));float at=uHp.w*cn/(1.+r*r*.012)*smoothstep(75.,30.,r);if(at>.003){dl.direction=normalize((viewMatrix*vec4(dw,0.)).xyz);dl.color=vec3(1.,.93,.8)*at;RE_Direct(dl,geometry,material,reflectedLight);}}}
`;
/* physically-based material with the shared night lighting; hook = extra shader patches */
function PBR(o,hook,key){const m=new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));
  m.onBeforeCompile=s=>{for(const k in U)s.uniforms[k]=U[k];
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <fog_vertex>',`#include <fog_vertex>
{vec4 wpG=vec4(transformed,1.);
#ifdef USE_INSTANCING
wpG=instanceMatrix*wpG;
#endif
vWP=(modelMatrix*wpG).xyz;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+LIGHT_PARS).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+LIGHT_LOOP);
    if(hook)hook(s)};
  m.customProgramCacheKey=()=>'pbr'+NL+(key||'');return m}
const LM=o=>PBR(o);

/* ---------- procedural textures ---------- */
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
function rep(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t}
function cvs(n,f){const c=mkC(n);f(c.getContext('2d'),n);return rep(CTex(c))}
function speck(g,n,a,b,cnt,sz,al=.12){for(let i=0;i<cnt;i++){const v=a+Math.random()*(b-a)|0;g.fillStyle=`rgba(${v},${v},${v},${.04+Math.random()*al})`;const s=sz*(.4+Math.random());g.fillRect(Math.random()*n,Math.random()*n,s,s)}}
/* soft tileable value noise painted at several octaves */
function blotch(g,n,oct,al){for(const[k,a]of oct){const c=mkC(k),q=c.getContext('2d'),d=q.createImageData(k,k);for(let i=0;i<k*k;i++){const v=Math.random()*255|0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}q.putImageData(d,0,0);g.globalAlpha=a*al;g.globalCompositeOperation='overlay';const w3=mkC(k*3),wq=w3.getContext('2d');for(let i=0;i<9;i++)wq.drawImage(c,(i%3)*k,(i/3|0)*k);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(w3,-n,-n,3*n,3*n)}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function normalFrom(c,str){const w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data,o=mkC(w,h),g=o.getContext('2d'),d=g.createImageData(w,h),q=d.data;const H=(x,y)=>s[(((y+h)%h)*w+(x+w)%w)*4];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(H(x-1,y)-H(x+1,y))/255*str,ny=(H(x,y+1)-H(x,y-1))/255*str,l=1/Math.sqrt(nx*nx+ny*ny+1),i=(y*w+x)*4;q[i]=(nx*l*.5+.5)*255;q[i+1]=(ny*l*.5+.5)*255;q[i+2]=(l*.5+.5)*255;q[i+3]=255}g.putImageData(d,0,0);return rep(new THREE.CanvasTexture(o))}
const NOISE=(()=>{const n=256,c=mkC(n),g=c.getContext('2d'),d=g.createImageData(n,n);const lat=(k)=>{const a=new Float32Array(k*k);for(let i=0;i<a.length;i++)a[i]=Math.random();return(x,y)=>{x*=k;y*=k;const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const A=a[(j%k)*k+i%k],B=a[(j%k)*k+(i+1)%k],D2=a[((j+1)%k)*k+i%k],E=a[((j+1)%k)*k+(i+1)%k];return(A+(B-A)*u)*(1-v)+(D2+(E-D2)*u)*v}};
  for(let ch=0;ch<3;ch++){const L=[4,8,16,32,64].map(lat);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=0,a=.5;for(const l of L){v+=l(x/n,y/n)*a;a*=.5}d.data[(y*n+x)*4+ch]=clamp((v-.25)*2,0,1)*255}}
  for(let i=3;i<d.data.length;i+=4)d.data[i]=255;g.putImageData(d,0,0);return rep(new THREE.CanvasTexture(c))})();U.uNoise.value=NOISE;
const TS=Q===2?512:256;
const ASPH=(()=>{const a=mkC(TS),h=mkC(TS),g=a.getContext('2d'),q=h.getContext('2d'),n=TS,k=n/512;g.fillStyle='#5b5b5d';g.fillRect(0,0,n,n);q.fillStyle='#808080';q.fillRect(0,0,n,n);
  for(let i=0;i<26000*k*k;i++){const x=Math.random()*n,y=Math.random()*n,s=(.7+Math.random()*1.9),v=60+Math.random()*95|0;g.fillStyle=`rgba(${v},${v},${v+2},.5)`;g.fillRect(x,y,s,s);const w=80+Math.random()*110|0;q.fillStyle=`rgba(${w},${w},${w},.6)`;q.fillRect(x,y,s,s)}
  for(const c of[g,q]){c.strokeStyle=c===g?'rgba(28,28,30,.55)':'rgba(20,20,20,.9)';c.lineWidth=1.1}
  for(let i=0;i<4;i++){let x=Math.random()*n,y=Math.random()*n;g.beginPath();q.beginPath();g.moveTo(x,y);q.moveTo(x,y);for(let j=0;j<9;j++){x+=(Math.random()-.5)*46*k;y+=(Math.random()-.3)*40*k;g.lineTo(x,y);q.lineTo(x,y)}g.stroke();q.stroke()}
  return{map:rep(CTex(a)),nrm:normalFrom(h,1.5)}})();
const PAVE=(()=>{const n=TS,a=mkC(n),h=mkC(n),g=a.getContext('2d'),q=h.getContext('2d');g.fillStyle='#77716a';g.fillRect(0,0,n,n);q.fillStyle='#303030';q.fillRect(0,0,n,n);const R0=12,bh=n/R0,bw=n/6;
  for(let r=0;r<R0;r++)for(let c=-1;c<6;c++){const x=c*bw+(r%2?bw/2:0),y=r*bh,v=(Math.random()-.5)*26,b=r%6===5;g.fillStyle=b?`rgb(${168+v},${118+v*.8},${98+v*.7})`:`rgb(${182+v},${175+v},${163+v})`;g.fillRect(x+1,y+1,bw-2,bh-2);const w=170+Math.random()*50|0;q.fillStyle=`rgb(${w},${w},${w})`;q.fillRect(x+1.5,y+1.5,bw-3,bh-3);if(c===-1){g.fillStyle=g.fillStyle}}
  speck(g,n,40,230,4200,2,.14);blotch(g,n,[[6,.4],[14,.3]],.45);return{map:rep(CTex(a)),nrm:normalFrom(h,1.3)}})();
const GRASS=(()=>{const n=TS,a=mkC(n),g=a.getContext('2d');g.fillStyle='#c9c9c4';g.fillRect(0,0,n,n);for(let i=0;i<13000;i++){const x=Math.random()*n,y=Math.random()*n,v=120+Math.random()*135|0;g.strokeStyle=`rgba(${v},${v},${v*.86|0},.35)`;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*5,y-2-Math.random()*6);g.stroke()}blotch(g,n,[[5,.4],[11,.35],[23,.35]],.5);return{map:rep(CTex(a))}})();
const TILER=(()=>{const n=256,a=mkC(n),h=mkC(n),g=a.getContext('2d'),q=h.getContext('2d'),N=8,s=n/N;for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=c*s,y=r*s,v=(Math.random()-.5)*40;const l=g.createLinearGradient(x,0,x+s,0);l.addColorStop(0,`rgb(${150+v},${98+v},${84+v})`);l.addColorStop(.5,`rgb(${232+v*.6},${190+v*.6},${172+v*.6})`);l.addColorStop(1,`rgb(${140+v},${90+v},${78+v})`);g.fillStyle=l;g.fillRect(x,y,s,s);g.fillStyle='rgba(40,14,8,.55)';g.fillRect(x,y+s-3,s,3);const m=q.createLinearGradient(x,0,x+s,0);m.addColorStop(0,'#202020');m.addColorStop(.5,'#ffffff');m.addColorStop(1,'#202020');q.fillStyle=m;q.fillRect(x,y,s,s);q.fillStyle='rgba(0,0,0,.6)';q.fillRect(x,y+s-4,s,4)}return{map:rep(CTex(a)),nrm:normalFrom(h,1.6)}})();
const ROOFT=cvs(256,(g,n)=>{g.fillStyle='#d6d2c9';g.fillRect(0,0,n,n);speck(g,n,60,255,3500,2.5,.16);blotch(g,n,[[4,.7],[9,.7],[20,.5]],1);g.strokeStyle='rgba(70,66,60,.35)';g.lineWidth=2;for(const p of[0,n/2]){g.beginPath();g.moveTo(p,0);g.lineTo(p,n);g.stroke();g.beginPath();g.moveTo(0,p);g.lineTo(n,p);g.stroke()}});

/* facade atlas: 8 bay types x 8 variants. A=colour, H=height, M=(rough, light at night, wall tint, metal) */
const ATL=(()=>{const T=Q===2?256:128,n=T*8,k=T/256;const cA=mkC(n),cH=mkC(n),cM=mkC(n);const A=cA.getContext('2d'),H=cH.getContext('2d'),M=cM.getContext('2d');
  let ox=0,oy=0;const rc=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(ox+x*k,oy+y*k,w*k,h*k)};
  const box=(x,y,w,h,a,hh,rough,emi,wall,met=0)=>{rc(A,a,x,y,w,h);rc(H,`rgb(${hh},${hh},${hh})`,x,y,w,h);rc(M,`rgb(${rough},${emi},${wall})`,x,y,w,h)};
  const wall=(stone)=>{box(0,0,256,256,'#f1eee8',150,225,0,255);
    if(stone){for(let r=0;r<11;r++){const y=r*256/11,bh=256/11;let x=r%2?-22:0;while(x<256){const w=34+Math.random()*26,v=225+Math.random()*30|0;const X=Math.max(0,x),W=Math.min(256,x+w)-X;if(W>2){rc(A,`rgb(${v},${v-3},${v-9})`,X+.8,y+.8,W-1.6,bh-1.6);const z=140+Math.random()*50|0;rc(H,`rgb(${z},${z},${z})`,X+1.2,y+1.2,W-2.4,bh-2.4)}x+=w}for(let i=0;i<30;i++){rc(H,`rgba(${Math.random()*255|0},120,120,.25)`,Math.random()*252,y+Math.random()*bh,4,3)}}}
    else{A.save();A.beginPath();A.rect(ox,oy,T,T);A.clip();for(let i=0;i<700;i++){const v=Math.random()<.5?90:255;A.fillStyle=`rgba(${v},${v},${v},${Math.random()*.05})`;A.fillRect(ox+Math.random()*T,oy+Math.random()*T,2+Math.random()*5,2+Math.random()*9)}A.restore();for(let i=0;i<500;i++){const z=130+Math.random()*45|0;rc(H,`rgba(${z},${z},${z},.5)`,Math.random()*254,Math.random()*254,2,2)}
      const gr=A.createLinearGradient(0,oy,0,oy+T);gr.addColorStop(0,'rgba(60,54,46,.10)');gr.addColorStop(.12,'rgba(60,54,46,0)');gr.addColorStop(1,'rgba(60,54,46,.03)');A.fillStyle=gr;A.fillRect(ox,oy,T,T)}
    rc(A,'rgba(70,62,54,.16)',0,0,256,1.5)};
  /* glass pane with curtains; lit pattern goes to the night channel */
  const glass=(x,y,w,h,mode)=>{const g=A.createLinearGradient(ox+x*k,oy+y*k,ox+(x+w)*k,oy+(y+h)*k);g.addColorStop(0,'#5d7180');g.addColorStop(.45,'#33434f');g.addColorStop(.55,'#4a5d69');g.addColorStop(1,'#232e37');A.fillStyle=g;A.fillRect(ox+x*k,oy+y*k,w*k,h*k);rc(H,'rgb(60,60,60)',x,y,w,h);rc(M,'rgb(14,205,0)',x,y,w,h);
    if(mode===1||mode===2){const cw=mode===1?w*.3:w;for(const sx of mode===1?[x,x+w-cw]:[x]){for(let i=0;i<cw;i+=5){const v=185+Math.sin(i*1.3)*26+Math.random()*18|0;rc(A,`rgba(${v},${v-7},${v-22},.82)`,sx+i,y,Math.min(5,cw-i),h);rc(M,`rgb(40,${150+Math.sin(i*1.3)*50|0},0)`,sx+i,y,Math.min(5,cw-i),h)}}}
    if(mode===3){for(let i=0;i<4;i++)rc(M,`rgb(14,${90+Math.random()*60|0},0)`,x+Math.random()*w*.7,y+h*(.4+Math.random()*.3),w*.2,h*.3)}};
  const frame=(x,y,w,h,c,t=5,div=2)=>{const f=(X,Y,W,HH)=>box(X,Y,W,HH,c,120,95,0,0);f(x,y,w,t);f(x,y+h-t,w,t);f(x,y,t,h);f(x+w-t,y,t,h);for(let i=1;i<div;i++)f(x+w*i/div-t*.6,y,t*1.2,h)};
  const shutter=(x,y,w,h,c)=>{if(h<2)return;box(x,y,w,h,c,175,150,0,0);for(let j=0;j<h;j+=7){rc(A,'rgba(0,0,0,.26)',x,y+j+5,w,1.7);rc(H,'rgb(110,110,110)',x,y+j+5,w,2)}};
  const sill=(x,y,w)=>{box(x-6,y,w+12,8,'#ddd8cf',235,170,0,140);rc(A,'rgba(50,44,38,.34)',x-6,y+8,w+12,3);rc(A,'rgba(60,52,44,.10)',x+4,y+11,5,26);rc(A,'rgba(60,52,44,.10)',x+w-12,y+11,4,20)};
  const SH=['#e9e6df','#d8d3c8','#b9b2a5','#efeeea','#8f8a80','#e2ddd2','#f3f2ee','#c9b99c'];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){ox=c*T;oy=r*T;
    if(r===0){wall(c>=6);if(c===4){box(196,20,9,236,'#cfcac0',205,140,0,60);rc(A,'rgba(0,0,0,.2)',205,20,2,236)}if(c===5){glass(100,64,56,52,0);frame(96,60,64,60,'#e8e6e0',5,1);sill(96,120,64)}}
    if(r===1||r===4){wall(r===4);if(r===4&&c>5)continue;const x=r===1?56:44,y=r===1?62:46,w=r===1?144:168,h=r===1?112:146;box(x-9,y-9,w+18,h+18,'#d2cdc3',r===1?168:120,190,0,190);glass(x,y,w,h,[1,2,0,1,3,2,1,0][c]);frame(x,y,w,h,r===1?(c%3?'#ece9e3':'#8a6a4c'):'#33373b',r===1?6:5,r===1?2:c%2?2:3);if(r===1)shutter(x,y,w,h*[0,0,.3,.55,1,.2,.75,.1][c],SH[c]);else if(c===3)shutter(x,y,w,h*.4,'#a9a59c');sill(x-4,y+h+2,w+8);rc(A,'rgba(30,26,22,.30)',x,y,w,7)}
    if(r===2){wall(0);const x=26,y=40,w=204,h=212;box(x-6,y-6,w+12,h+10,'#cfcac0',150,190,0,190);glass(x,y,w,h,[1,2,0,1,0,2,3,1][c]);frame(x,y,w,h,c%3?'#e9e6e0':'#4b4f54',7,3);shutter(x,y,w,h*[0,.12,0,.35,1,.6,0,.18][c],SH[(c+3)%8]);rc(A,'rgba(20,18,16,.34)',x,y,w,12)}
    if(r===3){wall(0);glass(28,66,62,74,[0,2,0,3,1,0,2,0][c]);frame(28,66,62,74,'#e6e3dc',5,2);sill(26,142,66);const x=126,y=46,w=112,h=150;box(x-4,y-4,w+8,h+8,'#c6c0b5',185,190,0,150);for(let j=0;j<h;j+=11){rc(A,c%2?'#ece8df':'#d5cfc3',x,y+j,w,8);rc(A,'rgba(20,18,15,.72)',x,y+j+8,w,3);rc(H,'rgb(210,210,210)',x,y+j,w,7);rc(H,'rgb(40,40,40)',x,y+j+8,w,3)}}
    if(r===5){box(0,0,256,256,'#9fb0b8',120,60,0,0);glass(6,6,244,178,c%4===1?2:c%4===3?3:0);for(let i=1;i<2;i++)box(126,0,5,256,'#3b4247',190,80,0,0);box(0,0,6,256,'#3b4247',190,80,0,0);box(250,0,6,256,'#3b4247',190,80,0,0);box(0,184,256,66,['#6d7f88','#7b8a90','#5f7079','#72838b'][c%4],150,50,0,0);box(0,182,256,5,'#3b4247',190,80,0,0);box(0,250,256,6,'#3b4247',190,80,0,0)}
    if(r===6){wall(0);box(0,0,256,48,'#cfc8bb',170,180,0,200);if(c===7||c===3){shutter(10,50,236,206,c===7?'#8f959a':'#b7bcbf');for(let i=0;i<9;i++)rc(A,`rgba(${[180,40,60][i%3]},${[50,120,60][i%3]},${[70,170,60][i%3]},.35)`,20+Math.random()*200,120+Math.random()*90,14+Math.random()*30,5+Math.random()*18)}
      else{glass(8,50,240,206,0);rc(M,'rgb(16,255,0)',8,50,240,206);const cols=[['#d9b27a','#c98a4a','#efe3c8'],['#7fae6a','#c94f43','#e8c04a'],['#dfe6ea','#9fb8c6','#ffffff'],['#fff','#ccc','#999'],['#d98fa5','#f0d9e0','#b45b78'],['#caa27a','#7a5a40','#eadbc4'],['#8fc4c9','#e9f3f3','#d4a24c'],['#999','#aaa','#bbb']][c];
        rc(A,'#8f7a5c',8,50,240,206);rc(A,'rgba(30,22,14,.5)',8,50,240,56);rc(A,'rgba(255,240,214,.5)',30,58,60,5);rc(A,'rgba(255,240,214,.5)',110,58,40,5);for(let s=0;s<3;s++){rc(A,'rgba(60,42,28,.85)',16,132+s*38,150,4);for(let x=18;x<160;x+=9+Math.random()*7){A.fillStyle=cols[(Math.random()*3)|0];const hh=10+Math.random()*20;A.fillRect(ox+x*k,oy+(132+s*38-hh)*k,8*k,hh*k)}}
        frame(8,50,240,206,'#2f3337',6,1);box(172,50,6,206,'#2f3337',130,90,0,0);box(228,140,5,34,'#d8dadc',200,40,0,0);rc(A,'rgba(150,185,205,.10)',12,54,158,198);rc(A,'rgba(150,185,205,.12)',178,54,64,198)}}
    if(r===7){wall(0);rc(A,'rgba(90,80,68,.18)',0,214,256,42);if(c<2){box(60,34,136,222,'#bdb6a9',110,180,0,150);glass(68,42,120,214,0);frame(68,42,120,214,c?'#7a5a3c':'#cfd2d4',8,2);box(206,110,18,30,'#aeb2b5',190,60,0,0)}else if(c<4){box(20,44,216,212,'#c9c3b8',110,170,0,120);shutter(26,50,204,206,c===2?'#e6e2da':'#9aa0a3')}else if(c<6){glass(78,70,100,90,1);frame(78,70,100,90,'#e6e3dc',6,2);for(let i=0;i<9;i++)box(80+i*12,66,3,98,'#50463c',220,120,0,0);box(76,110,106,3,'#50463c',220,120,0,0);sill(74,164,108)}else if(c===6){box(150,60,70,54,'#a9aeb0',200,110,0,0);rc(A,'rgba(0,0,0,.4)',184,60,1.5,54)}}}
  const tA=CTex(cA),tM=new THREE.CanvasTexture(cM),tN=normalFrom(cH,2*k+.6);for(const t of[tA,tM,tN]){t.anisotropy=ANI;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true}return{A:tA,M:tM,N:tN}})();

const FACM=PBR({roughness:.9},s=>{s.uniforms.aA={value:ATL.A};s.uniforms.aM={value:ATL.M};s.uniforms.aN={value:ATL.N};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 st;attribute vec3 tint;attribute vec2 fuv;varying vec4 vSt;varying vec3 vTi;varying vec2 vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSt=st;vTi=tint;vF=fuv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D aA,aM,aN,uNoise;varying vec4 vSt;varying vec3 vTi;varying vec2 vF;
float hh(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
vec4 fM;vec4 fN;vec3 fE;`)
  .replace('#include <map_fragment>',`vec4 sT=floor(vSt+.5);vec2 cl=floor(vF),fr=fract(vF);float h1=hh(vec3(cl,sT.w)),h2=hh(vec3(cl.yx+7.,sT.w+3.));
float ci=sT.y+floor(h1*sT.z*.999);vec2 tu=(vec2(ci,7.-sT.x)+clamp(fr,.006,.994))*.125;vec2 gx=dFdx(vF)*.125,gy=dFdy(vF)*.125;
vec4 fa=textureGrad(aA,tu,gx,gy);fM=textureGrad(aM,tu,gx,gy);fN=textureGrad(aN,tu,gx,gy);
vec3 ti=pow(vTi,vec3(2.3))*.80;vec4 nz=texture2D(uNoise,vec2(vWP.x+vWP.z,vWP.y*.6)*.021),n3=texture2D(uNoise,vec2((vWP.x-vWP.z)*.21,vWP.y*.035));
vec3 wt=ti*(.92+.18*nz.r)*(1.-.13*smoothstep(.55,.95,n3.g)*(.4+.6*nz.g));
diffuseColor.rgb*=fa.rgb*mix(vec3(1.),wt,fM.b);diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,1.6,vWP.y));
float lit=step(sT.x==6.?.05:.56,h2);vec3 lc=h1<.62?vec3(1.,.63,.30):h1<.86?vec3(1.,.84,.62):vec3(.55,.75,1.);if(sT.x==6.)lc=vec3(1.,.86,.66);
fE=fa.rgb*.6*lc*fM.g*fM.g*lit*uN*(sT.x==6.?1.15:2.2)+lc*.12*fM.g*lit*uN;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(fM.r,min(fM.r,.45),uWet*.6);')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=(1.-step(.12,fM.r))*.55;')
  .replace('#include <normal_fragment_maps>',`{vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 T=normalize(cross(up,normal));vec2 q=fN.xy*2.-1.;float dst=smoothstep(140.,20.,length(vViewPosition));normal=normalize(normal+(T*q.x+up*q.y)*1.1*dst);}`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=fE;')},'fac');
FACM.envMapIntensity=1;

/* ground: worn asphalt / pavers / grass, puddles and mirror reflections when wet */
function GROUND(o,kind){const m=PBR(Object.assign({vertexColors:true},o),s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uNoise,uRf;uniform mat4 uRM;uniform float uRk,uTm;float pud,wt;')
  .replace('#include <map_fragment>',`#include <map_fragment>
vec4 g1=texture2D(uNoise,vWP.xz*.0093),g2=texture2D(uNoise,vWP.xz*.057);diffuseColor.rgb*=.74+.52*g1.r*.6+.22*g2.g;
${kind==='asph'?'diffuseColor.rgb*=1.-.35*smoothstep(.62,.78,g2.b);':kind==='grass'?'vec4 g3=texture2D(uNoise,vWP.xz*.021);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.5,1.15,.75),smoothstep(.45,.75,g3.r)*.7);diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.72)*.80;':''}
wt=uWet*${kind==='grass'?'.35':kind==='asph'?'1.':'.7'};pud=smoothstep(.50,.66,g1.g*.55+g2.r*.45)*wt*${kind==='grass'?'0.':'1.'};diffuseColor.rgb*=mix(1.,.42,wt);`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(roughness,.26,wt);roughnessFactor=mix(roughnessFactor,.05,pud);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 upV=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);normal=normalize(mix(normal,upV,max(pud*.96,wt*.45)));`)
  .replace('#include <tonemapping_fragment>',`if(uRk>.01){vec4 q=uRM*vec4(vWP,1.);vec2 ru=q.xy/q.w;vec2 nd=(normal-upV).xy*.05;float sp=(1.-pud)*.020*(1.+2.*g2.g);vec3 rf=vec3(0.);for(int i=0;i<5;i++){float f=float(i)-2.;rf+=min(texture2D(uRf,ru+nd+vec2(0.,f*sp)).rgb,vec3(6.));}rf*=.2;
float nv=clamp(dot(normalize(vViewPosition),upV),0.,1.);float fr=.035+.965*pow(1.-nv,4.);fr*=mix(.55,1.,pud);gl_FragColor.rgb=mix(gl_FragColor.rgb,rf,clamp(fr*wt*uRk,0.,.9));}
#include <tonemapping_fragment>`)},'gr'+kind);return m}

/* ---------- sky ---------- */
const SKYU={sd:{value:SUND},n:{value:0},k:{value:0},r:{value:0},tm:{value:0},hz:{value:new THREE.Color()},ev:{value:0}};
const SKYM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:SKYU,vertexShader:'varying vec3 vp;void main(){vp=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`uniform vec3 sd,hz;uniform float n,k,r,tm,ev;varying vec3 vp;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec3 d=normalize(vp);float y=max(d.y,0.),s=max(dot(d,sd),0.);
 vec3 zd=mix(vec3(.085,.21,.52),vec3(.07,.09,.27),k),zn=vec3(.010,.015,.045);
 vec3 zen=mix(zd,zn,n);vec3 c=mix(hz,zen,1.-exp(-y*mix(4.2,3.,k)));
 c+=mix(vec3(1.,.36,.24),vec3(.9,.30,.42),smoothstep(.0,.25,y))*k*exp(-y*5.)*(.25+.9*pow(s,3.))*(1.-n*.6);
 vec3 sc=mix(vec3(1.,.93,.80),vec3(1.,.50,.22),k)*(1.-n);
 c+=sc*(pow(s,9.)*.20+pow(s,90.)*.6);if(ev<.5)c+=sc*smoothstep(.9994,.9998,s)*18.;
 if(d.y>.015){vec2 q=d.xz/(d.y+.10);float f=fb(q*.75+vec2(tm*.004,0.));float cv=smoothstep(mix(.50,.26,r),mix(.80,.60,r),f);float th=fb(q*.75+sd.xz*.22+vec2(tm*.004,0.));vec3 lc=mix(vec3(1.05,1.02,.98),vec3(1.25,.55,.42),k*.9);vec3 dc=mix(vec3(.50,.56,.66),vec3(.30,.20,.34),k);vec3 cc=mix(lc,dc,smoothstep(.35,.85,th));cc=mix(cc,vec3(.040,.042,.070),n);cc=mix(cc,cc*vec3(.42,.45,.5),r);c=mix(c,cc,cv*smoothstep(.015,.16,d.y)*mix(.75,.95,r));
  if(n>.3&&ev<.5){vec2 g=floor(d.xz/(d.y+.6)*520.);float st=step(.9985,h2(g));c+=st*n*(1.-cv)*(1.-r)*smoothstep(.05,.35,y)*vec3(.6,.65,.8)*h2(g+3.);}}
 if(d.y<0.)c=mix(hz*.55,vec3(.10,.09,.08)*(1.-.8*n),smoothstep(0.,-.25,d.y));
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,24,14),SKYM);sky.renderOrder=-10;sky.frustumCulled=false;S.add(sky);
/* image-based lighting from the same sky */
const PMG=new THREE.PMREMGenerator(R),ES=new THREE.Scene();{const m=new THREE.Mesh(new THREE.SphereGeometry(50,24,14),SKYM);m.frustumCulled=false;ES.add(m)}let ENV=null,envKey='';
function updEnv(){const key=(TOD*2.5|0)+'|'+(NIGHT*8|0)+'|'+(RAIN*3|0);if(key===envKey)return;envKey=key;SKYU.ev.value=1;const o=PMG.fromScene(ES,.03,.1,100);SKYU.ev.value=0;if(ENV)ENV.dispose();ENV=o;S.environment=o.texture}

/* geometry builder for flat ground layers: world-space UVs */
function GB(){return{p:[],c:[]}}
function tri(g,a,b,c,col){const up=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);if(up<0)g.p.push(...a,...b,...c);else g.p.push(...a,...c,...b);for(let i=0;i<3;i++)g.c.push(col.r,col.g,col.b)}
function mkG(g,mat,ro){const n=g.p.length/3,geo=new THREE.BufferGeometry(),uv=new Float32Array(n*2),nr=new Float32Array(n*3);for(let i=0;i<n;i++){uv[i*2]=g.p[i*3];uv[i*2+1]=-g.p[i*3+2];nr[i*3+1]=1}geo.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));geo.setAttribute('normal',new THREE.BufferAttribute(nr,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));const m=new THREE.Mesh(geo,mat);m.matrixAutoUpdate=false;m.renderOrder=ro;mat.depthWrite=false;m.layers.set(1);m.receiveShadow=true;S.add(m);return m}
const uvS=(T,s)=>{const f=t=>{const c=t.clone();c.needsUpdate=true;c.repeat.set(1/s,1/s);return c};return T.nrm?{map:f(T.map),normalMap:f(T.nrm)}:{map:f(T.map)}};
