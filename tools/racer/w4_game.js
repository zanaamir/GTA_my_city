/* ---------- race rules ---------- */
const V0=37,GRAV=25,MODES={race:{n:'מרוץ',s:'3 הקפות, ראשון לקו'},king:{n:'מלך הגבעה',s:'מי שמוביל צובר נקודות, ראשון ל־50'},death:{n:'מרוץ המוות',s:'מכבש דוקרני רודף אחריכם'}},LAPS=3;
const BK={nitro:[1.3,2.9,55],rocket:[1.55,1.5,90],pulse:[1.95,1.6,150]};
const MYN=(()=>{try{return(localStorage.getItem('ky-name')||'').replace(/[<>&]/g,'').trim().slice(0,12)||'אתה'}catch(e){return'אתה'}})();
let cars=[],HUM=[],mode='race',state='load',T_=0,cd=0,order=[],items=[],PJ=[],PUD=[],spT=0,endT=0,slow=1,warnT=0,round=0,finN=0,medals=[],score=0,np2=false;
const FOC={x:0,y:0,z:0};
const inp=[{x:0,y:0,f:0,b:0},{x:0,y:0,f:0,b:0}];
const _q={},_a={},_b={};
const ahead=(a,b)=>(a.prog-b.prog)*SEG;
function mkCar(d,name,col,hum,k){const c={d,name,col,hum,k,x:0,y:0,z:0,vx:0,vy:0,vz:0,h:0,w:0,i:0,n:0,prog:0,u:0,gh:0,air:0,spin:0,sv:0,tum:0,roll:0,pit:0,wpn:null,bst:null,bT:0,bK:null,slime:0,dead:0,out:false,inv:0,pts:0,fin:0,sk:{},lh:null,gunT:0,gunN:null,skill:.965+((k*37)%11)/11*.055,lane:0,laneT:0,wt:0,bt:0,stuck:0,ms:carMesh(d,col)};
  /* coloured ring under the car */
  const g=new THREE.Mesh(new THREE.RingGeometry(3.5,hum?4.15:3.8,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(col).convertSRGBToLinear().multiplyScalar(hum?2.6:1.1),transparent:true,opacity:hum?.95:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));g.renderOrder=3;c.ring=g;S.add(g);
  if(hum){const a=new THREE.Mesh(new THREE.ConeGeometry(.9,1.5,4).rotateX(PI),new THREE.MeshBasicMaterial({color:new THREE.Color(hum>1?'#4ad8ff':'#ffd23f').convertSRGBToLinear().multiplyScalar(1.6)}));c.arr=a;S.add(a)}
  S.add(c.ms.G);return c}
function dropCars(){for(const c of cars){S.remove(c.ms.G,c.ring);if(c.arr)S.remove(c.arr);c.ms.paint.dispose();c.ms.tail.dispose()}cars=[];HUM=[]}
function place(c,p,u,v,up=0){const q=at(p,u,_a);c.x=q.x;c.y=q.y+.05+up;c.z=q.z;c.h=Math.atan2(q.dx,q.dz);c.vx=q.dx*v;c.vz=q.dz*v;c.vy=0;c.w=0;c.i=q.i;c.n=Math.floor(p);c.prog=p;c.u=u;c.gh=q.y;c.spin=c.tum=c.roll=0;c.sk={};c.stuck=0}
function grid(list){list.forEach((c,k)=>{place(c,-4-Math.floor(k/2)*3.2-(k&1)*1.4,k&1?3.4:-3.4,0);c.dead=0;c.out=false;c.wpn=c.bst=null;c.bT=c.slime=c.inv=c.gunT=0;c.lh=null})}
function clearField(){for(const o of items)freeItem(o);items=[];for(const p of PJ)p.m.visible=false;PJ=[];for(const p of PUD)p.m.visible=false;PUD=[];spT=.4}
function startRace(m,opts={}){mode=m;dropCars();clearField();medals=[];score=0;round=1;finN=0;T_=0;endT=0;slow=1;np2=!!opts.two;
  const me=CARS.find(c=>c.id===CARSEL)||CARS[0],L=[];const nh=opts.demo?0:np2?2:1;const others=CARS.filter(c=>c!==me);
  for(let k=0;k<6;k++){const hum=k<nh?k+1:0;const d=hum===1?me:others[(k-(nh?1:0))%5]||CARS[k%6];const used=L.map(c=>c.col);const col=hum===1?d.c:used.includes(d.c)||d.c===me.c&&nh?NPCC.find(q=>!used.includes(q)&&q!==me.c):d.c;L.push(mkCar(d,hum?(np2?'שחקן '+hum:MYN):NPCN[(k+(opts.seed||0))%NPCN.length],col,hum,k))}
  cars=L;HUM=cars.filter(c=>c.hum);/* players start in the middle of the pack */const g=cars.filter(c=>!c.hum);g.splice(nh===2?2:3,0,...HUM);grid(g);order=[...cars];
  RL.on=m==='death';RL.p=-40;RL.v=0;RL.m.visible=RL.on;cd=opts.demo?.01:3.6;state=opts.demo?'demo':'count';cam.snap=1;hudInit()}
/* ---------- hits, knock-outs, points ---------- */
const nowT=()=>T_;
function medal(t,p=100){if(state!=='play')return;medals.push(t);score+=p;big(t,'+'+p)}
function addPts(p){score+=p}
function hitCar(c,by,ix,iz,up,spin,what){if(c.inv>0||c.dead>0||c.out)return false;const m=c.d.m;c.vx+=ix/m;c.vz+=iz/m;c.vy=Math.max(c.vy,up/Math.sqrt(m));if(spin){c.spin=Math.max(c.spin,spin/Math.sqrt(m));c.sv=(Math.random()<.5?-1:1)*(7+Math.random()*4);if(up>5&&!c.tum)c.tum=c.sv>0?1:-1}
  if(by&&by!==c){c.lh={by,t:T_};if(by.hum){addPts(25);if(by.lh&&by.lh.by===c&&T_-by.lh.t<9&&!(T_-(by.rv||-99)<25)){by.rv=T_;medal('נקמה');by.lh=null}if(by.dead>0)medal('ירייה מהקבר')}}
  if(by===c&&c.hum&&what==='saw')medal('חרקירי',50);if(c.hum){shake=Math.max(shake,.55);hurt=Math.max(hurt,.8);vib(60)}return true}
function kill(c,how){if(c.dead>0||c.out||c.inv>.9)return;const by=c.lh&&T_-c.lh.t<4?c.lh.by:null;boom(c.x,Math.max(.3,c.y),c.z,1.15,c.col);sfxAt('boom',c.x,c.z);debris(c.x,c.y,c.z,c.vx,c.vz,Q?12:7,c.col);c.dead=.95;c.bT=0;c.slime=0;c.bst=null;if(mode==='death'){c.out=true;c.wpn=null;const al=cars.filter(o=>!o.out);for(const o of al)o.pts++;if(c.hum)toast('נמחצת',1.1)}
  if(c.hum){shake=.9;vib(120)}if(by&&by.hum&&by!==c){addPts(100);big('חיסלת את '+c.name,'+100')}}
function safeNode(p){for(let k=0;k<40;k++){const i=wr(Math.floor(p));let ok=!GAP[i];for(let j=-1;j<9&&ok;j++)if(GAP[wr(i+j)]||Math.abs(TY[wr(i+j)]-TY[wr(i+j+1)])>1.5)ok=false;if(ok)return p;p-=1}return p}
function respawn(c){const al=cars.filter(o=>o!==c&&!(o.dead>0)&&!o.out&&!o.fin);let p=c.prog;if(al.length){const L=Math.max(...al.map(o=>o.prog)),B=al.filter(o=>L-o.prog<32).reduce((a,o)=>Math.min(a,o.prog),1e9);p=Math.max(Math.min(c.prog,B-2),L-30)}if(mode==='race')p=Math.max(p,-12);p=safeNode(p);place(c,p,((c.k%3)-1)*3.4,V0*.8,7);c.dead=0;c.inv=1.5;ring(c.x,c.gh,c.z,7,.5,c.col,1.5)}
/* ---------- car physics ---------- */
function stepCar(c,dt){if(c.out)return;if(c.dead>0){c.dead-=dt;if(c.dead<=0&&mode!=='death')respawn(c);return}
  c.inv=Math.max(0,c.inv-dt);c.slime=Math.max(0,c.slime-dt);
  const q=proj(c.x,c.z,c.i,6,_q);let di=q.i-c.i;if(di>N/2)di-=N;if(di<-N/2)di+=N;c.n+=di;c.i=q.i;c.prog=c.n+q.f;c.u=q.u;const au=Math.abs(q.u),sd=q.u<0?1:2,j=wr(q.i+1);
  const dv=c.vx*q.dx+c.vz*q.dz;c.dv=dv;
  /* barriers */
  const wallOn=(WL[q.i]&sd)&&!GAP[q.i];if(wallOn&&au>W2-1.35&&c.y<q.h+1.7&&c.y>q.h-1.2){const s=Math.sign(q.u),nx=-q.dz*s,nz=q.dx*s,pen=au-(W2-1.35);c.x-=nx*pen;c.z-=nz*pen;const vn=c.vx*nx+c.vz*nz;if(vn>0){c.vx-=nx*vn*1.38;c.vz-=nz*vn*1.38;const k=Math.min(.22,vn*.011);c.vx*=1-k;c.vz*=1-k;if(vn>5){sparks(c.x+nx*1.4,c.y,c.z+nz*1.4,Math.min(12,vn|0),c.vx,c.vz);if(vn>9){sfxAt('hit',c.x,c.z,Math.min(1,vn/22));if(c.hum)shake=Math.max(shake,Math.min(.45,vn*.018))}}
      /* scraping the barrier costs speed */{const k=1-(c.hum?.55:.3)*dt;c.vx*=k;c.vz*=k}/* turn the nose along the barrier so nobody gets stuck */const th=Math.atan2(q.dx,q.dz),a=wa(th-c.h);if(Math.abs(a)<1.7)c.h+=a*Math.min(1,dt*5)}}
  const on=au<=W2+.5,gh=on&&!GAP[q.i]?q.h+.05:0;c.gh=gh;c.vy-=GRAV*dt;const ny=c.y+c.vy*dt;let air=true;
  if(ny<=gh+.001&&c.y>gh-1.5){const s=!GAP[q.i]&&!GAP[j]&&Math.abs(TY[j]-TY[q.i])<1.5?(TY[j]-TY[q.i])/SEG:0,sv=s*dv;if(c.air>.28){const im=sv-c.vy;c.sq=Math.min(.35,im*.02);for(let k=0;k<8;k++)part(c.x+rr(2),gh+.3,c.z+rr(2),c.vx*.3+rr(6),1+Math.random()*2,c.vz*.3+rr(6),.5,1.2,3.4,.42,.37,.32,.4,1,0,2);sfxAt('hit',c.x,c.z,.4);if(c.hum){shake=Math.max(shake,.25);if(c.air>1.45)medal('אוויר נקי',50)}}c.y=gh;c.vy=sv;c.air=0;air=false}else{c.y=ny;c.air+=dt}
  if(c.y<=.06&&(!on||GAP[q.i])&&(DECK[q.i]||au>W2+1)||c.y<-3||au>34){kill(c,'fall');return}
  if(c.air>.25&&!c.fl&&c.y<q.h-1.6&&DECK[q.i]){c.fl=1;if(c.hum)SFX.fall()}if(!air)c.fl=0;
  /* steering: the car turns towards the wanted direction; the engine always runs */
  const fx=Math.sin(c.h),fz=Math.cos(c.h),rx=-fz,rz=fx;let vf=c.vx*fx+c.vz*fz,vl=c.vx*rx+c.vz*rz;
  if(c.spin>0){c.spin-=dt;c.w=c.sv*Math.min(1,c.spin*1.6);if(c.spin<=0)c.w*=.3}
  else{const da=wa(c.wa-c.h),rate=3.15*c.d.h*(air?.45:1)*(c.bT>0?.82:1);c.da=da;c.w+=(clamp(da*8,-rate,rate)-c.w)*Math.min(1,dt*15)}
  c.h=wa(c.h+c.w*dt);
  let bk=1,acc=27*c.d.a;if(c.bT>0){const B=BK[c.bK];c.bT-=dt;bk=B[0];acc=B[2];if(c.bK==='pulse'&&Math.abs(c.da||0)>.62&&B[1]-c.bT>.25)c.bT=0;if(c.bT<=0){c.bE=T_}}
  if(c.slime>0)bk*=.45;
  if(!air){const vm=V0*c.rub*bk*(c.hum?1:c.skill);if(c.spin<=0){if(vf<vm)vf+=acc*(c.bT>0?1:1.15-.95*Math.max(0,vf/vm))*dt;else vf-=(vf-vm)*(c.slime>0?3:1.25)*dt}else vf-=vf*.5*dt;
    const gr=(c.d.hov?5.2:7.6)*(c.bT>0?.8:1)*(c.spin>0?.25:1);const sl=Math.sign(vl)*Math.min(Math.abs(vl)*gr,105)*dt;vl-=sl;if(vf>8)vf-=Math.abs(vl)*.28*dt;c.sl=Math.abs(vl)}
  c.vx=fx*vf+rx*vl;c.vz=fz*vf+rz*vl;c.vf=vf;c.vl=vl;c.x+=c.vx*dt;c.z+=c.vz*dt;
  /* unstick */
  if(state!=='count'){c.stuck=dv<5?c.stuck+dt:0;if(c.stuck>2.4){c.stuck=0;place(c,safeNode(c.prog-1),0,V0*.5,4);c.inv=1}}}
function collide(dt){for(let a=0;a<cars.length;a++)for(let b=a+1;b<cars.length;b++){const A=cars[a],B=cars[b];if(A.out||B.out||A.dead>0||B.dead>0||Math.abs(A.y-B.y)>2.2)continue;const dx=B.x-A.x,dz=B.z-A.z;if(dx*dx+dz*dz>64)continue;
    for(const s of[1.7,-1.7])for(const t of[1.7,-1.7]){const ex=B.x+Math.sin(B.h)*t-A.x-Math.sin(A.h)*s,ez=B.z+Math.cos(B.h)*t-A.z-Math.cos(A.h)*s,d=Math.hypot(ex,ez),R_=3.3;if(d<R_&&d>.01){const nx=ex/d,nz=ez/d,ma=A.d.m,mb=B.d.m,tm=ma+mb,p=(R_-d)*.5;A.x-=nx*p*mb/tm;A.z-=nz*p*mb/tm;B.x+=nx*p*ma/tm;B.z+=nz*p*ma/tm;const vn=(A.vx-B.vx)*nx+(A.vz-B.vz)*nz;if(vn>0){const J=vn*1.55*ma*mb/tm;if(!(A.inv>.3))A.vx-=nx*J/ma,A.vz-=nz*J/ma;if(!(B.inv>.3))B.vx+=nx*J/mb,B.vz+=nz*J/mb;if(vn>4){sparks((A.x+B.x)/2,A.y+.3,(A.z+B.z)/2,Math.min(14,vn*1.2|0),A.vx,A.vz);sfxAt('hit',A.x,A.z,Math.min(1,vn/16));if(A.hum||B.hum)shake=Math.max(shake,Math.min(.5,vn*.03))}
            if(vn>3){if(A.dv>B.dv)B.lh={by:A,t:T_};else A.lh={by:B,t:T_}}}}}}}
/* ---------- weapons ---------- */
const fwd=c=>[Math.sin(c.h),Math.cos(c.h)];
function findT(c,r0,r1,cone){let b=null,bs=1e9;const[fx,fz]=fwd(c);for(const o of cars){if(o===c||o.dead>0||o.out||o.inv>0||Math.abs(o.y-c.y)>5)continue;const dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz);if(d<r0||d>r1)continue;const a=Math.acos(clamp((dx*fx+dz*fz)/d,-1,1));if(a<cone&&d+a*40<bs){bs=d+a*40;b=o}}return b}
const PJM={};function pjMesh(t){const L=PJM[t]||(PJM[t]=[]);let m=L.find(m=>!m.visible);if(!m){m=new THREE.Mesh(t==='saw'?ITG.sawd:t==='mis'?ITG.misp:new THREE.SphereGeometry(.75,14,10),t==='slime'?PBR({color:'#6fe02a',roughness:.12,emissive:'#2d7a08',emissiveIntensity:.9}):ITEMM);if(t==='saw')m.scale.setScalar(1.7);if(t==='mis')m.scale.setScalar(1.5);m.castShadow=true;L.push(m);S.add(m)}m.visible=true;return m}
function fire(c){if(!c.wpn||c.dead>0||c.out||c.spin>.25)return;const w=c.wpn,[fx,fz]=fwd(c);c.wpn=null;if(c.hum)vib(25);
  if(w==='gun'){c.gunT=1.5;c.gunS=new Set();c.gunC=0}
  else if(w==='sonic'){sfxAt('sonic',c.x,c.z);ring(c.x,c.y,c.z,21,.45,'#58d8ff',2.6);ring(c.x,c.y,c.z,15,.6,'#aef0ff',1.4);flash(c.x,c.y,c.z,'#58d8ff',16);if(c.hum)shake=Math.max(shake,.35);let n=0;for(const o of cars){if(o===c||Math.abs(o.y-c.y)>4)continue;const dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz)||1;if(d<19){const k=1-d/26;if(hitCar(o,c,dx/d*30*k,dz/d*30*k,8*k,.75*k,'sonic'))n++}}if(n>2&&c.hum)medal('כולם החוצה');for(const p of PJ)if(p.own!==c&&Math.hypot(p.x-c.x,p.z-c.z)<17)p.l=0}
  else{const p={t:w,own:c,x:c.x+fx*4.6,z:c.z+fz*4.6,y:c.y+.4,i:c.i,l:w==='saw'?5.5:w==='mis'?4.2:1.1,age:0,hit:null,m:pjMesh(w)};const sp=(w==='saw'?30:w==='mis'?26:24)+Math.max(20,c.vf||0);p.v=Math.min(w==='saw'?70:76,sp);p.vx=fx*p.v;p.vz=fz*p.v;p.vy=w==='slime'?6:0;p.h=c.h;if(w==='mis'){let b=null;for(const o of cars)if(o!==c&&!o.out&&!(o.dead>0)){const g=ahead(o,c);if(g>6&&g<130&&(!b||g<ahead(b,c)))b=o}p.tg=b}if(w==='slime'){const t=findT(c,6,32,.35);if(t){const dx=t.x+t.vx*.35-p.x,dz=t.z+t.vz*.35-p.z,d=Math.hypot(dx,dz)||1;p.vx=dx/d*p.v;p.vz=dz/d*p.v}}PJ.push(p);sfxAt(w,c.x,c.z)}}
function gunStep(c,dt){if(!(c.gunT>0))return;c.gunT-=dt;c.gunA=(c.gunA||0)-dt;if(c.dead>0||c.out){c.gunT=0;return}if(c.gunA<=0){c.gunA=.07;let[fx,fz]=fwd(c);const t=findT(c,3,48,.2);if(t){const dx=t.x-c.x,dz=t.z-c.z,d=Math.hypot(dx,dz);fx=dx/d;fz=dz/d}fx+=rr(.03);fz+=rr(.03);c.gunC++;const sd=c.gunC&1?.28:-.28,ox=c.x+fx*3-fz*sd,oz=c.z+fz*3+fx*sd;sfxAt('gun',c.x,c.z,.8);for(let k=0;k<7;k++)part(ox+fx*k*1.5,c.y+2.1-k*.1,oz+fz*k*1.5,fx*95,-1,fz*95,t?.28:.36,.75,.4,7,4.2,1.2,1,0);part(ox,c.y+2.2,oz,c.vx,0,c.vz,.07,2.6,.5,6,3.5,1,1,0);
    if(t){c.gunS.add(t);sparks(t.x,t.y+.4,t.z,3,t.vx,t.vz);const s=Math.random()<.5?-1:1;if(!(t.inv>0)){t.vx+=(fx*2.1-fz*s*2)/t.d.m;t.vz+=(fz*2.1+fx*s*2)/t.d.m;t.h+=rr(.16)/t.d.m;t.vx*=.985;t.vz*=.985;if(!t.lh||t.lh.by!==c||T_-t.lh.t>.5)hitCar(t,c,0,0,0,0,'gun');t.lh={by:c,t:T_}}}}
  if(c.gunT<=0&&c.hum&&c.gunS.size>1)medal('צרור כפול')}
function addPud(x,y,z){let m=PUD.pool&&PUD.pool.find(m=>!m.visible);if(!m){m=new THREE.Mesh(new THREE.CircleGeometry(1,26).rotateX(-PI/2),PBR({color:'#63d824',roughness:.06,metalness:.05,emissive:'#266b07',emissiveIntensity:.8,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));(PUD.pool=PUD.pool||[]).push(m);S.add(m)}m.visible=true;m.position.set(x,y+.12,z);m.scale.set(.1,1,.1);m.receiveShadow=true;const pool=PUD.pool;PUD.push({x,y,z,l:13,m,r:3.4});PUD.pool=pool}
function splat(x,y,z){for(let i=0;i<18;i++)part(x,y+.8,z,rr(11),3+Math.random()*7,rr(11),.6+Math.random()*.4,1.1,.4,.25,.95,.08,.95,1,22)}
function stepPJ(dt){for(const p of PJ){p.l-=dt;p.age+=dt;const sub=2;for(let s=0;s<sub&&p.l>0;s++){const d=dt/sub;
      if(p.t==='mis'){if(p.tg&&(p.tg.dead>0||p.tg.out))p.tg=null;let wx,wz;const g=p.tg?Math.hypot(p.tg.x-p.x,p.tg.z-p.z):99;if(p.tg&&g<24){wx=p.tg.x;wz=p.tg.z}else{const q=at(p.n==null?p.i+5:p.n+5,p.tg?clamp(p.tg.u,-5,5)*.5:0,_b);wx=q.x;wz=q.z}const a=Math.atan2(wx-p.x,wz-p.z);p.h+=clamp(wa(a-p.h),-4.6*d,4.6*d);p.vx=Math.sin(p.h)*p.v;p.vz=Math.cos(p.h)*p.v}
      p.x+=p.vx*d;p.z+=p.vz*d;const q=proj(p.x,p.z,p.i,7,_q);p.i=q.i;p.n=q.i+q.f;const sd=q.u<0?1:2,au=Math.abs(q.u),gy=GAP[q.i]||au>W2+.5?0:q.h;
      if(p.t==='slime'){p.vy-=22*d;p.y+=p.vy*d;if(p.y<gy+.3){p.l=0;if(au<W2&&!GAP[q.i]){splat(p.x,gy,p.z);addPud(p.x,gy,p.z)}}}
      else{const ty=(GAP[q.i]?Math.max(p.y-.02,0):gy)+.75;p.y+=(ty-p.y)*Math.min(1,d*(ty>p.y?22:5));}
      if(au>W2-.7&&!GAP[q.i]){if((WL[q.i]&sd)&&p.y<q.h+1.6){const s=Math.sign(q.u),nx=-q.dz*s,nz=q.dx*s,vn=p.vx*nx+p.vz*nz;if(vn>0){if(p.t==='saw'){p.vx-=2*nx*vn;p.vz-=2*nz*vn;p.hitO=null;sparks(p.x,p.y-.4,p.z,8);sfxAt('saw',p.x,p.z,.4)}else if(p.t==='mis'&&vn>30)p.l=0}}else if(au>W2+3&&p.t==='saw')p.l=Math.min(p.l,.35)}
      for(const c of cars){if(c.dead>0||c.out||c.inv>0||(c===p.own&&p.age<.45)||c===p.hitO||Math.abs(c.y+.6-p.y)>2.6)continue;if(Math.hypot(c.x-p.x,c.z-p.z)<2.9){const l=Math.hypot(p.vx,p.vz)||1;
          if(p.t==='saw'){hitCar(c,p.own,p.vx/l*17,p.vz/l*17,10,1.05,'saw');sparks(c.x,c.y,c.z,20);sfxAt('saw',c.x,c.z);p.hitO=c;p.l=Math.min(p.l,2)}
          else if(p.t==='mis'){p.l=0;p.bo=1}else{p.l=0;splat(c.x,c.y,c.z);c.slime=2.6;c.bT=0;hitCar(c,p.own,0,0,0,0,'slime');sfxAt('slime',c.x,c.z)}break}}}
    if(p.t==='mis'&&p.l<=0){boom(p.x,p.y-.6,p.z,.95);sfxAt('boom',p.x,p.z);for(const c of cars){const dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz)||1;if(d<8.5&&Math.abs(c.y-p.y)<4){const k=1-d/12;hitCar(c,p.own,dx/d*17*k+p.vx*.16,dz/d*17*k+p.vz*.16,11*k,1.1*k,'mis')}}}
    const m=p.m;m.position.set(p.x,p.y+(p.t==='mis'?0:.1),p.z);if(p.t==='saw'){m.rotation.y-=dt*26;if(Math.random()<.7)part(p.x,p.y,p.z,rr(3),.5,rr(3),.25,1.1,.2,4,2.4,.8,.8,0)}else if(p.t==='mis'){m.rotation.y=p.h+PI;for(let k=0;k<2;k++)part(p.x-Math.sin(p.h)*(1.5+k),p.y+.4,p.z-Math.cos(p.h)*(1.5+k),rr(1),.4,rr(1),.55,.8,2.5,.5,.47,.45,.5,1,0,1);part(p.x-Math.sin(p.h)*1.6,p.y+.4,p.z-Math.cos(p.h)*1.6,0,0,0,.12,2,.4,6,3,.8,1,0);if(p.tg&&p.tg.hum){warnT-=dt;if(warnT<=0){warnT=.35;SFX.warn()}}}
    if(p.l<=0)m.visible=false}PJ=PJ.filter(p=>p.l>0);
  for(const p of PUD){p.l-=dt;const r=p.r*Math.min(1,(13-p.l)*5)*Math.min(1,p.l*1.2);p.m.scale.set(Math.max(.01,r),1,Math.max(.01,r*.9));if(p.l<=0){p.m.visible=false;continue}for(const c of cars)if(!(c.dead>0)&&!c.out&&c.air<.1&&Math.abs(c.y-p.y)<1.2&&Math.hypot(c.x-p.x,c.z-p.z)<p.r+.6&&!(c.slime>.3)&&!(c.inv>0)){if(c.bT>0)c.bT*=.5;else{c.slime=1.3;splat(c.x,c.y,c.z);sfxAt('slime',c.x,c.z,.7);if(c.hum)hurt=.4}p.l=Math.min(p.l,1)}}{const po=PUD.pool;PUD=PUD.filter(p=>p.l>0);PUD.pool=po}}
function boost(c){if(!c.bst||c.dead>0||c.out)return;c.bK=c.bst;c.bst=null;c.bT=BK[c.bK][1];if(c.slime>0){c.slime=0;splat(c.x,c.y,c.z)}sfxAt('boost',c.x,c.z);if(c.hum){vib(40);shake=Math.max(shake,.22);if(c.bE!=null&&T_-c.bE<1.3){medal('שרשרת טורבו',75)}}ring(c.x,c.y,c.z,6,.3,c.bK==='nitro'?'#4aa8ff':'#ffa23a',2)}
/* ---------- supply drops ---------- */
const ITP=[];function freeItem(o){o.g.visible=false}
function newItem(kind,id,p,u){let g=ITP.find(g=>!g.visible);if(!g){g=new THREE.Group();g.it=new THREE.Mesh(ITG.gun,ITEMM);g.it.castShadow=true;g.ds=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),new THREE.MeshBasicMaterial({map:DISCT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-7}));g.bm=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.7,7,20,1,true).translate(0,3.5,0),new THREE.MeshBasicMaterial({map:BEAMT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));g.ds.renderOrder=3;g.bm.renderOrder=4;g.add(g.it,g.ds,g.bm);S.add(g);ITP.push(g)}g.visible=true;const q=at(p,u,_a),w=kind==='w';g.it.geometry=ITG[id];g.it.scale.setScalar(2.2);const c=_c.set(w?'#ff5a10':'#18a8ff').clone().convertSRGBToLinear().multiplyScalar(2.6);g.ds.material.color.copy(c);g.bm.material.color.copy(c).multiplyScalar(.5);g.position.set(q.x,q.y+.1,q.z);const o={g,k:kind,id,p,x:q.x,y:q.y,z:q.z,f:34,l:16,dx:q.dx,dz:q.dz};items.push(o);return o}
const DISCT=(()=>{const c=mkC(128),g=c.getContext('2d'),l=g.createRadialGradient(64,64,6,64,64,64);l.addColorStop(0,'rgba(255,255,255,.55)');l.addColorStop(.62,'rgba(255,255,255,.22)');l.addColorStop(.72,'rgba(255,255,255,1)');l.addColorStop(.8,'rgba(255,255,255,.9)');l.addColorStop(.86,'rgba(255,255,255,.12)');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})(),BEAMT=(()=>{const c=mkC(4,64),g=c.getContext('2d'),l=g.createLinearGradient(0,0,0,64);l.addColorStop(0,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(255,255,255,.9)');g.fillStyle=l;g.fillRect(0,0,4,64);return new THREE.CanvasTexture(c)})();
function stepItems(dt){spT-=dt;const al=cars.filter(c=>!(c.dead>0)&&!c.out&&!c.fin);if(spT<=0&&items.length<13&&al.length){spT=.55+Math.random()*.5;const ld=order[0];let kind=Math.random()<.56?'w':'b';const c=al[Math.random()*al.length|0];let p=Math.floor(c.prog+14+Math.random()*16);if(kind==='b'&&ld&&p>ld.prog+1){p=Math.floor(c.prog+12);if(p>ld.prog-2)kind='w'}
    const i=wr(p);let ok=!GAP[i]&&!GAP[wr(i+1)]&&!GAP[wr(i-1)]&&!GAP[wr(i+4)]&&Math.abs(TY[i]-TY[wr(i+1)])<1.5&&items.every(o=>Math.abs(o.p-p)>3);if(ok){const ids=kind==='w'?Object.keys(WPN):Object.keys(BST);newItem(kind,ids[Math.random()*ids.length|0],p,(Math.random()*2-1)*4.9)}}
  for(const o of items){o.l-=dt;const g=o.g;if(o.f>0){o.f-=dt*40;if(o.f<=0){o.f=0;for(let k=0;k<9;k++)part(o.x+rr(1.5),o.y+.2,o.z+rr(1.5),rr(7),.8,rr(7),.5,1,2.8,.45,.4,.35,.45,1,0,2)}}g.it.position.y=1.15+o.f+Math.sin(T_*3+o.p)*.18;g.it.rotation.set(.35,T_*2+o.p,0);g.ds.scale.setScalar(5+Math.sin(T_*5)*.25);
    for(const c of cars)if(!(c.dead>0)&&!c.out&&o.f<3&&Math.abs(c.y-o.y)<2.6&&Math.hypot(c.x-o.x,c.z-o.z)<3.9){if(o.k==='w'&&!c.wpn){c.wpn=o.id;c.wt=.5+Math.random()*2.2;o.l=0}else if(o.k==='b'&&!c.bst){c.bst=o.id;c.bt=.4+Math.random()*1.8;o.l=0}if(o.l<=0){if(c.hum){SFX.pick();vib(15);addPts(5)}ring(o.x,o.y,o.z,5,.3,o.k==='w'?'#ff8a3a':'#4ac8ff',2);break}}
    if(al.length&&al.every(c=>c.prog>o.p+8))o.l=0;if(o.l<=0)freeItem(o)}items=items.filter(o=>o.l>0)}
/* ---------- computer drivers ---------- */
function think(c,dt){const v=Math.max(12,c.vf||0);c.laneT-=dt;if(c.laneT<=0){c.laneT=1.2+Math.random()*2.4;c.lane=rr(4.2)}
  let lat=c.lane;const k=KV[wr(c.i+5)]*.5+KV[wr(c.i+9)]*.5;lat+=clamp(-k*95,-5,5);
  /* go for a useful drop */let bi=null,bd=1e9;for(const o of items){const d=(o.p-c.prog)*SEG;if(d<7||d>58||o.f>14)continue;if(o.k==='w'?c.wpn:c.bst)continue;const du=((o.x-TX[wr(o.p)])*-DZ[wr(o.p)]+(o.z-TZ[wr(o.p)])*DX[wr(o.p)]);const s=d+Math.abs(du-c.u)*3;if(s<bd){bd=s;bi=du}}if(bi!=null)lat=bi;
  for(const p of PUD){const g=proj(p.x,p.z,c.i+6,14,_b);let d=g.i-c.i;if(d<0)d+=N;if(d>1&&d<14&&Math.abs(g.u-lat)<4.4)lat=g.u>0?g.u-5.4:g.u+5.4}
  let open=false;for(let j=1;j<9;j++){const i=wr(c.i+j);if(WL[i]!==3)open=true;if(GAP[i]||TY[i]>.2&&TY[wr(i+1)]<.1&&GAP[wr(i+1)]){lat*=.5}}lat=clamp(lat,open?-4.6:-5.9,open?4.6:5.9);
  const q=at(c.prog+(8+v*.34)/SEG,lat,_a);c.wa=Math.atan2(q.x-c.x,q.z-c.z);
  let curv=0;for(let j=0;j<16;j++)curv=Math.max(curv,Math.abs(KV[wr(c.i+j)]));
  if(c.bst&&(c.bt-=dt)<0&&c.air<.05&&c.spin<=0){if(c.slime>0||curv<(c.bst==='pulse'?.008:c.bst==='rocket'?.018:.05))boost(c)}
  if(c.wpn&&(c.wt-=dt)<0&&c.air<.1){const w=c.wpn;if(w==='gun'&&findT(c,5,34,.16)||w==='slime'&&findT(c,8,26,.22)||w==='saw'&&findT(c,7,38,.13)||w==='mis'&&cars.some(o=>o!==c&&!o.out&&!(o.dead>0)&&ahead(o,c)>14&&ahead(o,c)<95)||w==='sonic'&&cars.filter(o=>o!==c&&!(o.dead>0)&&!o.out&&Math.hypot(o.x-c.x,o.z-c.z)<11).length>=(c.wt<-4?1:2)){fire(c);c.wt=1}}}
function human(c,I,dt){const cy=cam.y,fx=Math.sin(cy),fz=Math.cos(cy),m=Math.hypot(I.x,I.y);const th=Math.atan2(DX[wr(c.i+3)],DZ[wr(c.i+3)]);if(m>.22){const wx=-fz*I.x+fx*I.y,wz=fx*I.x+fz*I.y;let a=Math.atan2(wx,wz);const d=wa(th-a);if(Math.abs(d)<.95)a+=d*.2;c.wa=a}else{const d=wa(th-c.h);c.wa=c.h+clamp(d,-.22,.22)*.35}
  if(I.f){fire(c);I.f=0}if(I.b){boost(c);I.b=0}}
/* ---------- the steamroller ---------- */
const RL={on:false,p:0,v:0,y:0,m:new THREE.Group()};
function buildRoller(){const r=4.6,w=W2*2+1,L=[[new THREE.CylinderGeometry(r,r,w,36).rotateZ(PI/2),'#3b3d44'],[new THREE.CylinderGeometry(r*.7,r*.7,w+.6,20).rotateZ(PI/2),'#a8261a'],[new THREE.CylinderGeometry(1,1,w+3,14).rotateZ(PI/2),'#1a1b20']];for(let a=0;a<12;a++)for(let k=0;k<8;k++){const t=(a+(k&1)*.5)/12*PI*2;L.push([new THREE.ConeGeometry(.42,1.7,7).translate(0,r+.75,0).rotateX(t).translate(-w/2+1+k*(w-2)/7,0,0),k&1?'#d8dce0':'#ffb020'])}
  RL.d=new THREE.Mesh(mergeC(L),PBR({vertexColors:true,roughness:.42,metalness:.55}));RL.d.castShadow=RL.d.receiveShadow=true;const F=[];for(const s of[1,-1])F.push([boxAt(.9,1.6,9,s*(w/2+1.2),.4,3.5),'#ffb020'],[boxAt(1.1,.5,9.2,s*(w/2+1.2),-.6,3.5),'#1a1b20']);F.push([boxAt(w+3,3.2,3.4,0,.6,8.2),'#a8261a'],[boxAt(w*.5,2,2.6,0,3,8.4),'#1a1b20']);for(const s of[1,-1])F.push([cylB([s*4,3,9],[s*4,7,9.4],.5,.5,10),'#8d9296']);const f=new THREE.Mesh(mergeC(F),RL.d.material);f.castShadow=true;const e=new THREE.Mesh(mergeG([boxAt(w*.44,.6,.1,0,3.3,7.05),boxAt(1,1,.1,w/2+1.2,.5,-1.05),boxAt(1,1,.1,-w/2-1.2,.5,-1.05)]),new THREE.MeshBasicMaterial({color:new THREE.Color(7,.7,.15)}));RL.m.add(RL.d,f,e);RL.m.visible=false;S.add(RL.m)}
function stepRoller(dt){if(!RL.on)return;if(state==='play'||state==='demo'){const age=RL.t=(RL.t||0)+dt;const al=cars.filter(c=>!c.out);const lead=al.length?Math.max(...al.map(c=>c.prog)):RL.p;const want=Math.min(22+age*.5,V0*1.3);RL.v+=(want-RL.v)*Math.min(1,dt*1.2);RL.p+=RL.v*dt/SEG;if((lead-RL.p)*SEG>95)RL.p=lead-95/SEG;/* never far away */
    for(const c of al)if(c.prog<RL.p+5.2/SEG&&!(c.dead>0)){c.inv=0;kill(c,'roll')}if(Math.random()<dt*22){const q=at(RL.p-1,rr(W2),_b);part(q.x,RL.y+.4,q.z,rr(3),2,rr(3),.9,2,5,.3,.26,.23,.5,1,0,1)}}
  const q=at(RL.p,0,_a);let h=0;for(let k=-2;k<7;k++)h=Math.max(h,TY[wr(Math.floor(RL.p)+k)]);RL.y+=(h-RL.y)*Math.min(1,dt*6);RL.m.position.set(q.x,RL.y+4.6,q.z);RL.m.rotation.y=Math.atan2(-q.dx,-q.dz);RL.d.rotation.x-=RL.v*dt/4.6;
  {const me=HUM.find(c=>!c.out);if(me&&state==='play'){const g=(me.prog-RL.p)*SEG;if(g<26){shake=Math.max(shake,(26-g)*.012);hurt=Math.max(hurt,(22-g)/40)}}}}
/* ---------- one simulation step ---------- */
function sim(dt){T_+=dt;const run=state==='play'||state==='demo';
  const al=cars.filter(c=>!c.out);order=[...cars].sort((a,b)=>(a.fin||99)-(b.fin||99)||(a.out-b.out)||b.prog-a.prog);
  const me=HUM.length?HUM.reduce((a,c)=>!a||(!c.out&&c.prog>a.prog)?c:a,null):null;
  if(run){for(const c of cars){if(c.dead>0||c.out)continue;const ld=order[0];c.rub=1;if(c.hum)c.rub=1+clamp(ahead(ld,c)/170,0,.13);else if(me&&!me.out){const g=ahead(c,me);c.rub=g>0?1-clamp((g-14)/260,0,.085):1+clamp(-g/170,0,.13)}else c.rub=1+clamp(ahead(ld,c)/200,0,.1);if(mode==='king')c.rub=c===ld?Math.min(c.rub,1)*(c.hum?.985:.945):c.rub+.035;if(c.bT>0&&!c.hum)c.rub=Math.min(c.rub,1.04);
      if(c.hum&&!(c.fin))human(c,inp[c.hum-1],dt);else think(c,dt);gunStep(c,dt);
      /* too far behind: back into the action */if(mode!=='death'&&c.air<.05&&!c.fin&&ahead(ld,c)>(c.hum?185:165)&&!ld.fin){ring(c.x,c.y,c.z,8,.4,c.col,2);place(c,safeNode(ld.prog-95/SEG),0,V0,5);c.inv=1.2;if(c.hum)toast('קפיצה קדימה',.8)}}
    if(np2&&HUM.length===2&&mode!=='death'){const[a,b]=HUM[0].prog>HUM[1].prog?HUM:[HUM[1],HUM[0]];if(ahead(a,b)>72&&!(b.dead>0)&&!(a.dead>0)&&a.air<.05){place(b,safeNode(a.prog-22/SEG),0,V0,5);b.inv=1.2}}}
  for(const c of cars){if(!run){c.wa=c.h;c.rub=1;c.vx=c.vz=0;const q=at(c.prog,c.u,_a);c.y=q.y+.05;c.vy=0;continue}stepCar(c,dt)}
  if(run){collide(dt);stepPJ(dt);stepItems(dt)}stepRoller(dt);
  if(state==='play')rules(dt);if(state==='demo'){if(mode==='race'&&order[0].prog>N*2.9)for(const c of cars)c.n-=N*2,c.prog-=N*2,items.forEach(o=>o.l=0)}}
let lastR=0;
function rules(dt){const me=HUM[0];if(mode==='race'){for(const c of cars)if(!c.fin&&c.prog>=N*LAPS){c.fin=++finN;if(c.hum){if(c.fin===1){const o=cars.filter(q=>q!==c).reduce((a,q)=>Math.max(a,q.prog),0);if((c.prog-o)*SEG<7)medal('ניצחון במטר האחרון',150)}if(!endT){endT=2.4;slow=.35;c.fin<4?SFX.win():SFX.fall()}}}
    if(finN&&!endT&&!HUM.some(c=>c.fin)){rules.w=(rules.w||0)+dt;if(rules.w>20){endT=1;rules.w=0}}else rules.w=0;const lp=Math.floor(me.prog/N);if(lp!==me.lap){if(lp>0&&lp<LAPS&&lp>(me.lap||0))toast(lp===LAPS-1?'הקפה אחרונה!':'הקפה '+(lp+1),1.4);me.lap=lp}}
  else if(mode==='king'){const ld=order.find(c=>!(c.dead>0));if(ld){ld.pts+=dt;if(ld!==rules.ld){rules.ld=ld;if(ld.hum){toast('בראש!',.9);SFX.pt()}}if(ld.pts>=50&&!endT){finN=1;[...cars].sort((a,b)=>b.pts-a.pts).forEach((c,i)=>c.fin=i+1);endT=2;slow=.35;ld.hum?SFX.win():SFX.fall()}}}
  else{const al=cars.filter(c=>!c.out);if(HUM.every(c=>c.out)&&al.length>1)slow=2.6;if(al.length<=1&&!endT){endT=1.6;slow=.5;if(al[0]&&al[0].hum){medal('אחרון ששרד',150);SFX.win()}}}
  if(HUM[0]&&!endT){const r=order.indexOf(HUM[0]);if(r<lastR&&T_>4&&HUM[0].inv<=0)addPts(10);lastR=r}
  if(endT>0){endT-=dt/Math.max(slow,.4);if(endT<=0){slow=1;if(mode==='death'){const top=Math.max(...cars.map(c=>c.pts));if(top<12&&round<6){nextRound();return}[...cars].sort((a,b)=>b.pts-a.pts).forEach((c,i)=>c.fin=i+1)}results()}}}
function nextRound(){round++;endT=0;slow=1;const L=[...cars].sort((a,b)=>(b.out-a.out)||a.prog-b.prog).reverse();clearField();/* the winner starts last */grid(L.reverse());RL.p=-40;RL.v=0;RL.t=0;cd=2.9;state='count';cam.snap=1;toast('סיבוב '+round,1.4)}
