function initPeds(){if(peds||!edges.length)return;let N=COARSE?120:210;if(Q===0)N=Math.round(N*.6);
  const mi=g=>{const m=new THREE.InstancedMesh(g,PBR({roughness:.8}),N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=true;S.add(m);m.setColorAt(0,_c1);return m};
  const H=HUM;PM_.cl=mi(H.torso);PM_.hp=mi(H.hips);PM_.sk=mi(H.head);PM_.hr=mi(H.hair);PM_.aL=mi(H.arm);PM_.aR=mi(H.arm);PM_.lL=mi(H.thigh);PM_.lR=mi(H.thigh);PM_.sL=mi(H.shin);PM_.sR=mi(H.shin);PM_.fL=mi(H.shoe);PM_.fR=mi(H.shoe);for(const k of['hr','aL','aR','fL','fR'])PM_[k].castShadow=false;
  peds=[];for(let i=0;i<N;i++){const p={sp:1.05+rnd()*.6,ph:rnd()*7,fly:0,y:0,s:.92+rnd()*.13,w:.92+rnd()*.22};const a=rnd()*PI*2,r=12+Math.sqrt(rnd())*150;if(!pedPlace(p,pl.x+Math.cos(a)*r,pl.z+Math.sin(a)*r))pedPlace(p,pl.x+300,pl.z);
    const sk=pick(SKIN);const K=h=>new THREE.Color(h),sl=rnd()<.3,sh=pick(SHIRT),pt=K(pick(PANTS)),so=K(pick(['#f0f0ee','#1b1b1d','#6b4a32','#b9bcc0']));p.c={cl:K(sh),hp:pt,sk:K(sk),hr:K(pick(['#1b1410','#3b2618','#5a3d24','#b08a4a','#111111','#8a8a8a'])),lL:pt,lR:pt,sL:rnd()<.2?K(sk):pt,fL:so,fR:so};p.c.sR=p.c.sL;p.c.aL=p.c.aR=K(sl?sh:sk);peds.push(p)}}
const _M=new THREE.Matrix4(),_L=new THREE.Matrix4(),_LM=new THREE.Matrix4(),_K=new THREE.Matrix4();
function updPeds(dt){if(!peds)return;const c=pl.car,cv=c?Math.hypot(c.vx||0,c.vz||0):0;let n=0;const fx0=Math.sin(camYaw),fz0=-Math.cos(camYaw);
  peds.forEach((p,i)=>{if(p.fly>0){p.fly-=dt;if(p.y>0||p.vy>0){p.vy-=22*dt;p.y=Math.max(0,p.y+p.vy*dt);p.x+=p.vx*dt;p.z+=p.vz*dt;p.vx*=.98;p.vz*=.98;p.rx=Math.min(PI/2,(p.rx||0)+dt*6)}if(p.fly<=0){const a=rnd()*PI*2;pedPlace(p,pl.x+Math.cos(a)*130,pl.z+Math.sin(a)*130);p.y=0;p.rx=0}}
    else{pedPos(p,dt);p.ph+=dt*p.sp*3.6;const dpl=Math.hypot(p.x-pl.x,p.z-pl.z);
      if(dpl>190){const a=rnd()*PI*2;pedPlace(p,pl.x+Math.cos(a)*(105+rnd()*70),pl.z+Math.sin(a)*(105+rnd()*70))}
      else if(c&&cv>4&&dpl<c.T.L/2+1.2){const fx=Math.sin(c.h),fz=-Math.cos(c.h),rx=p.x-c.x,rz=p.z-c.z,lat=Math.abs(rx*fz-rz*fx);if(lat<c.T.W/2+.4){p.fly=3;p.vy=4+cv*.2;p.vx=c.vx*.7+rx*2;p.vz=c.vz*.7+rz*2;p.rx=0;beep(180,.12,.05,'square');shake=Math.max(shake,.15);if(state==='play'){score=Math.max(0,score-30);upd();toast('🚑 דרסת הולך רגל! −₪30',1800)}}}}
    const dx=p.x-C.position.x,dz=p.z-C.position.z;if(dx*fx0+dz*fz0<-7||Math.hypot(dx,dz)>(Q===2?150:85))return;i=n++;for(const k in PM_)PM_[k].setColorAt(i,p.c[k]);
    const k=p.fly>0?0:1,s=Math.sin(p.ph),bob=k*Math.abs(Math.cos(p.ph))*.025;
    O2.position.set(p.x,p.y+bob,p.z);O2.rotation.set(p.rx||0,-p.h,0,'YXZ');O2.scale.set(p.s*p.w,p.s,p.s*p.w);O2.updateMatrix();_M.copy(O2.matrix);
    PM_.cl.setMatrixAt(i,_M);PM_.hp.setMatrixAt(i,_M);PM_.sk.setMatrixAt(i,_M);PM_.hr.setMatrixAt(i,_M);
    const put=(m,x,y,a)=>{_L.makeRotationX(a).setPosition(x,y,0);_LM.multiplyMatrices(_M,_L);m.setMatrixAt(i,_LM)};
    put(PM_.aL,-.215,1.42,-s*.42*k);put(PM_.aR,.215,1.42,s*.42*k);
    for(const[t,h,f,x,g,ph]of[[PM_.lL,PM_.sL,PM_.fL,-.095,1,p.ph],[PM_.lR,PM_.sR,PM_.fR,.095,-1,p.ph+PI]]){put(t,x,.9,s*g*.45*k);_K.makeRotationX(-(.08+Math.max(0,Math.sin(ph-1.15))*.75)*k).setPosition(0,-.42,0);_LM.multiply(_K);h.setMatrixAt(i,_LM);f.setMatrixAt(i,_LM)}});
  O2.rotation.order='XYZ';for(const k in PM_){const m=PM_[k];m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}
