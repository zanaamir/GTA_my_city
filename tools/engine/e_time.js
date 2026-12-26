const TODP={morning:9,noon:13,sunset:17.9,night:22.5};if(TODM==='evening')TODM='sunset';
const nowH=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60};
function todInit(){TOD=TODM==='auto'?9:TODP[TODM]??12}
const _c1=new THREE.Color(),_c2=new THREE.Color(),_c3=new THREE.Color();
const mixC=(o,a,b,k)=>o.copy(_c1.fromArray(a)).lerp(_c2.fromArray(b),k);
let WET=0;
function applyTOD(h){const el=Math.sin((h-6.3)/12.4*PI);const day=clamp((el+.10)/.30,0,1);NIGHT=1-day;const dusk=clamp(1-Math.abs(el-.05)/.48,0,1);
  // the sun stays fairly low all day: long shadows, warm light
  const az=-1.9+(clamp(h,5.5,19.5)-6.3)/12.4*2.6,ey=NIGHT>.9?.8:Math.max(.10,.14+.62*Math.max(0,el));if(NIGHT>.9)SUND.set(.45,.8,.4).normalize();else SUND.set(Math.sin(az)*-1,ey,Math.cos(az)*.9).normalize();
  const K=1-.72*RAIN;sun.intensity=(3.1*day*(1-.35*dusk))*K+.16*NIGHT;mixC(sun.color,[1,.83,.60],[1,.50,.24],dusk*.9);if(NIGHT>0)sun.color.lerp(_c2.setRGB(.55,.68,1),NIGHT);
  hemi.intensity=.50*day+.32*NIGHT;mixC(hemi.color,[1,.93,.84],[.32,.40,.78],NIGHT);mixC(hemi.groundColor,[.62,.50,.38],[.22,.16,.13],NIGHT);
  const hz=SKYU.hz.value;mixC(hz,[.62,.70,.78],[.80,.52,.38],dusk);hz.lerp(_c2.setRGB(.085,.080,.120),NIGHT);hz.lerp(_c2.setRGB(.36,.39,.43).multiplyScalar(1-.86*NIGHT),RAIN*.75);S.fog.color.copy(hz);
  S.fog.density=(.00155+.0007*dusk+.0009*NIGHT+.0022*RAIN)*(Q===2?1:Q===1?1.35:1.8);
  SKYU.n.value=NIGHT;SKYU.r.value=RAIN;SKYU.k.value=dusk;U.uN.value=clamp((NIGHT-.15)/.6,0,1);U.uWet.value=WET;
  if(lampHead)lampHead.material.color.copy(_c1.setRGB(.42,.43,.45)).lerp(_c2.setRGB(6,4.3,2.6),U.uN.value);if(lampPool)lampPool.material.opacity=U.uN.value*.13;if(lampGlow)lampGlow.material.opacity=U.uN.value*.30;
  if(beams)beams.material.opacity=U.uN.value*.12;CARM.head.color.copy(_c1.setRGB(.5,.55,.6)).lerp(_c2.setRGB(5.5,5.2,4.6),clamp(NIGHT*1.4+RAIN*.5,0,1));if(SIGNM)SIGNM.emissiveIntensity=.08+U.uN.value*1.25;
  PM.uniforms.ex.value=(.74+.34*NIGHT+.04*dusk);R.toneMappingExposure=PM.uniforms.ex.value;PM.uniforms.nt.value=NIGHT;updEnv()}
const glowTex=(()=>{const c=mkC(64),g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.42)');r.addColorStop(.65,'rgba(255,255,255,.10)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const beamTex=(()=>{const c=mkC(64,128),g=c.getContext('2d');for(let y=0;y<128;y++){const k=y/128,w=8+k*24,a=Math.pow(1-k,1.6)*Math.min(1,y/8)*.9;const gr=g.createLinearGradient(32-w,0,32+w,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,127-y,64,1)}return new THREE.CanvasTexture(c)})();
const addM=o=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,fog:false,...o});
let lampHead=null,lampPool=null,lampGlow=null,beams=null,lampAt=null;const LG=new Map();
function buildLights(){if(lampPool||!window.LAMPS)return;const L=LAMPS;L.forEach((l,i)=>{const a=l[2]+PI/2;l[3]=l[0]+Math.sin(a)*1.7;l[4]=l[1]+Math.cos(a)*1.7;l[5]=i;const k=gk(Math.floor(l[0]/60),Math.floor(l[1]/60));let q=LG.get(k);if(!q)LG.set(k,q=[]);q.push(l)});
  const n=Math.min(L.length,Q===2?420:220);
  const pole=new THREE.InstancedMesh(mergeG([new THREE.CylinderGeometry(.055,.095,7.2,8).translate(0,3.6,0),new THREE.CylinderGeometry(.13,.15,.5,8).translate(0,.25,0),cylB([0,7.1,0],[0,7.5,1.5],.045,.035,6),boxAt(.26,.09,.7,0,7.5,1.75)]),PBR({color:'#5b6065',roughness:.5,metalness:.5}),n);pole.castShadow=true;
  lampHead=new THREE.InstancedMesh(boxAt(.2,.03,.56,0,7.44,1.75),new THREE.MeshBasicMaterial({color:'#888'}),n);
  lampPool=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),addM({map:glowTex,color:new THREE.Color(1,.62,.32)}),n);lampPool.renderOrder=2;lampPool.layers.set(1);
  // soft halo around each lamp head
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));lampGlow=new THREE.Points(gg,new THREE.PointsMaterial({map:glowTex,color:new THREE.Color(1.5,.95,.5),size:4.2,transparent:true,depthWrite:false,opacity:0,blending:THREE.AdditiveBlending,fog:false}));lampGlow.frustumCulled=false;
  for(const m of[pole,lampHead,lampPool]){m.frustumCulled=false;m.count=0;S.add(m)}S.add(lampGlow);buildLights.p=pole;buildLights.n=n;
  beams=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),addM({map:beamTex,color:'#fff0d2'}),cars.length);beams.renderOrder=2;beams.layers.set(1);beams.frustumCulled=false;beams.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(beams);applyTOD(TOD)}
function updLamps(x,z,fx,fz){if(!lampPool)return;if(!lampAt||Math.hypot(lampAt[0]-x,lampAt[1]-z)>12){lampAt=[x,z];const V=Math.min(VIEW(),420),A=[];for(let i=Math.floor((x-V)/60);i<=Math.floor((x+V)/60);i++)for(let j=Math.floor((z-V)/60);j<=Math.floor((z+V)/60);j++){const q=LG.get(gk(i,j));if(q)for(const l of q){const d=Math.hypot(l[0]-x,l[1]-z);if(d<V)A.push([d,l])}}A.sort((a,b)=>a[0]-b[0]);A.length=Math.min(A.length,buildLights.n);updLamps.L=A.map(a=>a[1]);const pos=lampGlow.geometry.attributes.position;
    updLamps.L.forEach((l,i)=>{O2.position.set(l[0],0,l[1]);O2.rotation.set(0,l[2]+PI/2,0);O2.scale.set(1,1,1);O2.updateMatrix();buildLights.p.setMatrixAt(i,O2.matrix);lampHead.setMatrixAt(i,O2.matrix);O2.position.set(l[3],.02,l[4]);O2.rotation.set(0,0,0);O2.scale.set(24,1,24);O2.updateMatrix();lampPool.setMatrixAt(i,O2.matrix);pos.setXYZ(i,l[3],7.4,l[4])});
    for(const m of[buildLights.p,lampHead,lampPool]){m.count=updLamps.L.length;m.instanceMatrix.needsUpdate=true}lampGlow.geometry.setDrawRange(0,updLamps.L.length);pos.needsUpdate=true;updLamps.s=''}
  // the closest ones become real lights in the shaders
  if(U.uN.value<.01)return;const px=x+fx*14,pz=z+fz*14,B=[];for(const l of updLamps.L){const d=Math.hypot(l[3]-px,l[4]-pz);if(d<95)B.push([d,l])}B.sort((a,b)=>a[0]-b[0]);const lim=B.length>NL?B[NL][0]:95;for(let i=0;i<NL;i++){const v=U.uL.value[i],b=B[i];if(b)v.set(b[1][3],7.2,b[1][4],4.2*clamp((lim-b[0])/14,0,1));else v.set(0,-99,0,0)}}
function updBeams(){const on0=U.uN.value>.03;if(beams)beams.visible=on0;U.uHp.value.w=0;if(!beams||!on0)return;
  let n=0;for(const c of cars){if(!(c.mode==='ai'||c.mode==='player')||Math.hypot(c.x-pl.x,c.z-pl.z)>240)continue;const L=c.T.moto?11:15,Wd=c.T.moto?4:6.5,f=c.T.L/2+L/2-.3;
    O2.position.set(c.x+Math.sin(c.h)*f,.03,c.z-Math.cos(c.h)*f);O2.rotation.set(0,-c.h,0);O2.scale.set(Wd,1,L);O2.updateMatrix();beams.setMatrixAt(n++,O2.matrix)}
  beams.count=n;beams.instanceMatrix.needsUpdate=true;
  if(pl.car){const c=pl.car,fx=Math.sin(c.h),fz=-Math.cos(c.h);U.uHp.value.set(c.x+fx*c.T.L*.5,.95,c.z+fz*c.T.L*.5,2.6*U.uN.value);U.uHd.value.set(fx,-.06,fz).normalize()}}
