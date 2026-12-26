import re
src='/home/claude/gta_my_city/index.html.orig'
s=open(src,encoding='utf8').read()
rd=lambda f:open('/home/claude/v2/'+f,encoding='utf8').read()
def cut(a,b,new,incl_b=False):
    global s
    i=s.index(a);j=s.index(b,i+1);s=s[:i]+new+s[j:]
def R(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
s=s.replace('new THREE.CanvasTexture(','CTex(')
# renderer .. geometry helpers
cut('/* ---------- renderer ---------- */','const col=new THREE.Color();',rd('a_render.js'))
i=s.index('/* ---------- textures ---------- */');j=s.index('function textCanvas(',i);s=s[:i]+s[j:]
i=s.index('function buildWorld(){');j=s.index('function nid(p)',i);s=s[:i]+rd('b_world.js')+s[j:]
i=s.index('/* ---------- cars ---------- */');j=s.index("let EPOOL=[],BPOOL=[];",i);s=s[:i]+rd('c_things.js')+s[j:]
i=s.index('const P=new THREE.Group();');j=s.index('/* ---------- addresses ---------- */',i);s=s[:i]+rd('d_player.js')+'\n'+s[j:]
i=s.index('const TODP=');j=s.index('/* ---------- pedestrians ---------- */',i);s=s[:i]+rd('e_time.js')+'\n'+s[j:]
i=s.index('function initPeds(){');j=s.index('/* ---------- live: see friends',i);s=s[:i]+rd('f_peds.js')+'\n'+s[j:]
i=s.index('let POST=true;');j=s.index('const O2=new THREE.Object3D();',i);s=s[:i]+rd('g_post.js')+rd('h_nav.js')+s[j:]
R("const O2=new THREE.Object3D();let last","let last");R("const LM=o=>PBR(o);","const LM=o=>PBR(o),O2=new THREE.Object3D();")
# constants
R("FOOT=50*KMH,CMAX=95*KMH,ARRIVE=18","FOOT=34*KMH,CMAX=92*KMH,ARRIVE=10")
s=s.replace("ARRIVE*4","90").replace("ARRIVE*3","60")
R("tLeft=(rd/8+22)","tLeft=(rd/7.4+24)")
# traffic lives around the player
R("function spawnAI(c,init){const pool=c.ty===4?BPOOL:EPOOL;","""let NE_={at:null,e:[],b:[],p:[]};function nearPools(){if(NE_.at&&Math.hypot(NE_.at[0]-pl.x,NE_.at[1]-pl.z)<45)return;NE_={at:[pl.x,pl.z]};const q=r=>i=>{const e=edges[i],A=nodes[e.a],B=nodes[e.b];return Math.hypot((A.x+B.x)/2-pl.x,(A.z+B.z)/2-pl.z)<r};NE_.e=EPOOL.filter(q(330));NE_.b=BPOOL.filter(q(420));NE_.p=edges.map((e,i)=>i).filter(i=>edges[i].sp===11&&edges[i].L>=14&&!edges[i].ow).filter(q(270))}
function spawnAI(c,init){nearPools();const pool=c.ty===4?NE_.b:NE_.e;""")
R("if(d>(init?750:700)||(!init&&d<200))continue;","if(d>(init?330:320)||(!init&&d<(c.ty===4?190:140))||(init&&d<16))continue;")
R("function spawnParked(c){for(let k=0;k<80;k++){const ei=(rnd()*edges.length)|0,e=edges[ei];if(e.sp!==11||e.L<14||e.ow)continue;","function spawnParked(c,far){nearPools();for(let k=0;k<30&&NE_.p.length;k++){const ei=NE_.p[(rnd()*NE_.p.length)|0],e=edges[ei];")
R("if(Math.abs(x-pl.x)>1200||Math.abs(z-pl.z)>950)continue;","{const d=Math.hypot(x-pl.x,z-pl.z);if(d>270||far&&d<115)continue}")
R("Math.hypot(o.x-x,o.z-z)<c.T.L/2+(o.T?o.T.L/2:2.3)+2.5)","Math.hypot(o.x-x,o.z-z)<c.T.L/2+(o.T?o.T.L/2:2.3)+1.1)")
R("off=e.w/2+.2+c.T.W/2-.9;","off=e.w/2-c.T.W/2-.18;")
R("if(Math.hypot(c.x-pl.x,c.z-pl.z)>800)spawnAI(c,false)}else if(c.mode==='respawn'||c.mode==='gone'){if(rnd()<.05)spawnAI(c,false)}}","if(Math.hypot(c.x-pl.x,c.z-pl.z)>(c.ty===4?430:345))spawnAI(c,false)}else if(c.mode==='respawn'||c.mode==='gone'){if(rnd()<.05)c.i<NT?spawnAI(c,false):spawnParked(c,true)}}\n  {const c=cars[frame.pk=((frame.pk||0)+1)%cars.length];if(c&&c.mode==='park'&&Math.hypot(c.x-pl.x,c.z-pl.z)>300)spawnParked(c,true)}")
R("if(Math.hypot(c.x-pl.x,c.z-pl.z)>90){spawnAI(c,false);return}","if(Math.hypot(c.x-pl.x,c.z-pl.z)>70){spawnAI(c,false);return}")
R("{const lane=e.ow?0:clamp(e.w/4,1.5,3.6);","{const lane=e.ow?0:clamp(e.w/4-.25,1.4,3.6);") if "{const lane=e.ow?0:clamp(e.w/4,1.5,3.6);" in s else R("const lane=e.ow?0:clamp(e.w/4,1.5,3.6);","const lane=e.ow?0:clamp(e.w/4-.3,1.35,3.6);")
# address markers: physical shop signs only
R("sp.renderOrder=10;aG.add(sp);","sp.renderOrder=10;sp.layers.set(1);aG.add(sp);")
i=s.index("  const pin=new THREE.Mesh(");j=s.index("  if(a.biz){let fx=",i);s=s[:i]+s[j:]
R("const bw2=Math.min(9,2.2*cv2.width/cv2.height);const board=new THREE.Mesh(new THREE.PlaneGeometry(bw2,2.2),new THREE.MeshLambertMaterial({map:CTex(cv2),side:THREE.DoubleSide}));board.position.y=4.4;const post=new THREE.Mesh(new THREE.BoxGeometry(.2,3.4,.2),new THREE.MeshLambertMaterial({color:'#5a5f66'}));post.position.y=1.7;",
  "const bt2=CTex(cv2),bw2=Math.min(4.2,.95*cv2.width/cv2.height),bm2=PBR({map:bt2,emissive:'#ffffff',emissiveMap:bt2,emissiveIntensity:.35,roughness:.4}),bg2=new THREE.PlaneGeometry(bw2,.95);const board=new THREE.Mesh(bg2,bm2),bk2=new THREE.Mesh(bg2,bm2);board.position.set(0,3.1,.05);bk2.position.set(0,3.1,-.05);bk2.rotation.y=PI;sg.add(bk2);const post=new THREE.Mesh(mergeG([boxAt(.09,2.7,.09,0,1.35,0),boxAt(bw2+.1,1.05,.08,0,3.1,0)]),PBR({color:'#3d4247',roughness:.5,metalness:.4}));")
# state
R("zoom=85,camYaw=0,placeIdx","zoom=9,camYaw=0,placeIdx")
R("zoom=85;camYaw=0;played=true;","camO=camP=0;played=true;cellAt=nearAt=lampAt=null;NE_.at=null;streamCells(pl.x,pl.z,6);")
R("if(C.fov!==45){C.fov=45;C.updateProjectionMatrix()}","{const ne=nearEdge(pl.x,pl.z,60),m=cars.find(c=>c.ty===5&&c.i>=NT);if(ne&&m){const e=edges[ne.e],A=nodes[e.a],B=nodes[e.b],ux=(B.x-A.x)/e.L,uz=(B.z-A.z)/e.L,sd=Math.sign((pl.x-ne.x)*-uz+(pl.z-ne.z)*ux)||1,q=clamp(ne.t*e.L+3.5,1,e.L-1),o=(e.w/2-.75)*sd;Object.assign(m,{x:A.x+ux*q-uz*o,z:A.z+uz*q+ux*o,h:Math.atan2(ux,-uz)+(sd<0?PI:0),v:0,vx:0,vz:0,mode:'park'});camYaw=pl.face=Math.atan2(ux*sd,-uz*sd)}}")
R("$('#zin').onclick=()=>zoom=Math.max(45,zoom/1.25);$('#zout').onclick=()=>zoom=Math.min(500,zoom*1.25);","$('#zin').onclick=()=>zoom=Math.max(5,zoom/1.3);$('#zout').onclick=()=>zoom=Math.min(150,zoom*1.3);")
R("zoom=clamp(zoom*(e.deltaY>0?1.1:.9),45,500)","zoom=clamp(zoom*(e.deltaY>0?1.1:.9),5,150)")
i=s.index("const setGfx=v=>{");j=s.index("$('#pgfx').onchange",i);s=s[:i]+"const setGfx=v=>{$('#pgfx').value=v==='lo'?'lo':'hi';try{localStorage.setItem('ky-gfx',v)}catch(e){}};"+s[j:]
# target label + navigation
R("tgt.position.set(a.dx,0,a.dz);tgt.visible=true;state='play';","tgt.position.set(a.dx,0,a.dz);tgt.visible=true;{const cv=textCanvas([[tName(a),'900 54','#fff6e8'],[a.biz?a.cat||'':a.addr||'','700 38','#ffc23d']],18,'rgba(16,14,22,.78)');if(tgt.L){tgt.remove(tgt.L);tgt.L.material.map.dispose();tgt.L.material.dispose()}const sp=tgt.L=new THREE.Sprite(new THREE.SpriteMaterial({map:CTex(cv),depthTest:false,transparent:true,fog:false}));sp.userData.r=cv.width/cv.height;sp.renderOrder=11;sp.layers.set(1);tgt.add(sp)}navTo(a);if(!pl.car&&level===0&&NAV&&NAV.h!=null)camYaw=pl.face=NAV.h;state='play';")
R("const a=TG[ti],dx=a.px-pl.x,dz=a.pz-pl.z;const sx=dx*rx+dz*rz,sy=dx*fx+dz*fz;$('#arrow').style.transform=`rotate(${Math.atan2(sx,sy)*180/PI}deg)`;$('#tDist').textContent=fmt(Math.hypot(dx,dz))+' מ׳ באוויר'","if(t-(frame.nt||0)>.2){frame.nt=t;navUpd();navHud()}")
# on-foot movement
s=s.replace("collide(pl,1)","collide(pl,.5)")
R("if(keys.KeyE)camYaw+=dt*1.6}","if(keys.KeyE)camYaw+=dt*1.6;if(Math.abs(ix)>.12&&!dragC)camYaw+=ix*dt*(iy>.3?-1:1)*1.75}")
R("pl.anim+=dt*15*Math.min(1,m)","pl.anim+=dt*11.5*Math.min(1,m)")
# character + vehicles in the frame
i=s.index("  const onM=!!(pl.car&&pl.car.T.moto);");j=s.index("  // cars render",i)
s=s[:i]+"""  const onM=!!(pl.car&&pl.car.T.moto);P.visible=!pl.car||onM;halo.visible=act&&zoom>26;helm.visible=visr.visible=onM;hairM.visible=!onM;
  {const run=!pl.car&&spd>.5?1:0;pl.rk=(pl.rk||0)+(run-(pl.rk||0))*Math.min(1,dt*10);if(onM){poseRide([lL,lR,aL,aR]);torso.rotation.x=-.1;const c=pl.car;P.rotation.set(0,-c.h,c.ln||0);P.position.set(c.x-Math.sin(c.h)*.2*-1*-1,-.04,c.z+Math.cos(c.h)*.2)}else{torso.rotation.x=-.10*pl.rk;poseHuman([lL,lR,aL,aR],pl.anim,pl.rk);P.position.set(pl.x,Math.abs(Math.cos(pl.anim))*.07*pl.rk-.02*pl.rk,pl.z);P.rotation.set(0,-pl.face,0)}}
  halo.position.set(pl.x,.5,pl.z);halo.scale.setScalar(zoom/60);
"""+s[j:]
i=s.index("    O2.position.set(c.x,0,c.z);O2.rotation.set(0,-c.h,ln);");j=s.index("  updWorld(dt,act?SPEEDM:1",i)
s=s[:i]+"""    if(c.mode==='gone'||c.mode==='respawn')continue;const dx=c.x-C.position.x,dz=c.z-C.position.z,ds=Math.hypot(dx,dz);if(ds>VIEW()||dx*fx+dz*fz<-14&&c!==pl.car)continue;const T=c.T,k=T.n++;O2.position.set(c.x,0,c.z);O2.rotation.set(0,-c.h,ln);O2.scale.set(1,1,1);O2.updateMatrix();
    m[0].setMatrixAt(k,O2.matrix);m[1].setMatrixAt(k,O2.matrix);m[3].setMatrixAt(k,O2.matrix);m[4].setMatrixAt(k,O2.matrix);if(ds<(Q===2?110:65))m[2].setMatrixAt(T.w++,O2.matrix);m[0].setColorAt(k,c.cc);
    const on=c.mode==='ai'||c.mode==='player';m[4].setColorAt(k,on?(c.brake?TAIL_ON:U.uN.value>.2?TAIL_N:TAIL_OFF):TAIL_OFF);if(T.mR&&c.mode==='ai'){T.mR.setMatrixAt(T.r,O2.matrix);T.mR.setColorAt(T.r++,c.rc)}}
  for(const t of CT){t.m.forEach((q,i)=>{q.count=i===2?t.w:t.n;q.instanceMatrix.needsUpdate=true});t.m[0].instanceColor.needsUpdate=t.m[4].instanceColor.needsUpdate=true;if(t.mR){t.mR.count=t.r;t.mR.instanceMatrix.needsUpdate=t.mR.instanceColor.needsUpdate=true}}
"""+s[j:]
R("for(const c of cars){const m=c.T.m;let ln=0;","for(const t of CT)t.n=t.w=t.r=0;\n  for(const c of cars){const m=c.T.m;let ln=0;")
R("*.03,-.38,.38)","*.03,-.42,.42)")
R("ring.scale.setScalar(1+Math.sin(t*5)*.1);beam.material.opacity=.28+Math.sin(t*4)*.1;","ring.scale.setScalar(1+Math.sin(t*4)*.04);beam.material.opacity=.34+Math.sin(t*4)*.12;pillar.visible=Math.hypot(tgt.position.x-pl.x,tgt.position.z-pl.z)>45;if(tgt.L){const d=C.position.distanceTo(tgt.position),k=clamp(d*.075,1.5,60)*(COARSE?.85:1);tgt.L.scale.set(k*tgt.L.userData.r*.5,k*.5,1);tgt.L.position.y=3.4+k*.5}")
i=s.index("    const z=zoom*(pl.car?.72");j=s.index("  else if(state==='place'){",i);s=s[:i]+"    followCam(dt,spd)}\n"+s[j:]
i=s.index("  else{const cx=(AREA[0]+AREA[1])/2-300");j=s.index("  // label scaling",i);s=s[:i]+"  else if(state==='menu')menuCam(Math.min(.1,rdt));\n  else followCam(dt,0);\n"+s[j:]
i=s.index("  // label scaling");j=s.index("  updBday(",i)
s=s[:i]+"""  // floating labels only when zoomed out to a bird's-eye view
  {const far=zoom>26&&act;for(const s of aG.children)if(s.isSprite){s.visible=far&&!(tgt.visible&&s.userData.who===TG[ti]);if(!s.visible)continue;const dC=C.position.distanceTo(s.position),k=clamp(dC*.06,3,60);s.scale.set(k*s.userData.r*.5,k*.5,1);s.position.y=k*.45+9+s.userData.st*k*.8}}
  {const px=pl.x,pz=pl.z,fx=Math.sin(camYaw),fz=-Math.cos(camYaw);const hz=act&&zoom>20?zoom*1.7:0;shadowFollow(px+fx*30,pz+fz*30,hz);streamCells(px,pz,2);updNear(px+fx*18,pz+fz*18);updLamps(px,pz,fx,fz);updSigns(px,pz);U.uTm.value=t;SKYU.tm.value=t;if(act)autoQ(rdtB)}
"""+s[j:]
R("render();requestAnimationFrame(frame)}","render();if(!window.KY_HOLD)requestAnimationFrame(frame)}")
R("if(state==='load'){requestAnimationFrame(frame);return}","if(state==='load'){requestAnimationFrame(frame);return}\n")
# rain at street level + wet roads
R("RAIN+=(rainTgt-RAIN)*Math.min(1,rdt*.35);","RAIN+=(rainTgt-RAIN)*Math.min(1,rdt*.35);{const w=Math.max(RAIN>.05?1:0,U.uN.value*.62);WET+=clamp(w-WET,-rdt*.012,rdt*.10)}")
s=s.replace("Math.random()*90-45","Math.random()*46-23").replace("[Math.random()*46-23,Math.random()*60,","[Math.random()*46-23,Math.random()*22,")
R("d[1]-=rdt*34;if(d[1]<0){d[1]+=60;","d[1]-=rdt*26;if(d[1]<0){d[1]+=22;");R("a[o+3]=x+.25;a[o+4]=d[1]+1.6;a[o+5]=z+.1","a[o+3]=x+.05;a[o+4]=d[1]+.55;a[o+5]=z+.02")
R("rainM.material.opacity=.55*RAIN;","rainM.material.opacity=.38*RAIN*(1-.45*NIGHT);")
# crosswalks and bumps lie on the road
R("new THREE.MeshLambertMaterial({map:zt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})","GROUND({map:zt,vertexColors:false,transparent:true,depthWrite:false,opacity:.9},'asph')")
R("zm.renderOrder=1;","zm.renderOrder=1;zm.layers.set(1);zm.frustumCulled=false;");R("O2.position.set(c[0],.19,c[1]);","O2.position.set(c[0],0,c[1]);")
R("new THREE.MeshLambertMaterial({map:bt}),BUMPS.length);","PBR({map:bt}),BUMPS.length);bm.frustumCulled=false;");R("O2.position.set(b.x,.17,b.z);","O2.position.set(b.x,0,b.z);")
R(".scale(1,.25,1)",".scale(1,.14,.62)");R("g.fillStyle=i%2?'#1d1d1f':'#f2c230';g.fillRect(i*8,0,8,n)","g.fillStyle=i%2?'#26262a':'#c99a24';g.fillRect(i*8,0,8,n)")
R("if(d>e.L/2)continue;","if(d>e.L/2||e.w>16)continue;")
R("cw.push([N.x+ux*d,N.z+uz*d,Math.atan2(ux,-uz),e.w*.92])}});","if(onRoad(N.x+ux*d,N.z+uz*d,-.4,i)||cw.some(q=>Math.hypot(q[0]-N.x-ux*d,q[1]-N.z-uz*d)<5))continue;cw.push([N.x+ux*d,N.z+uz*d,Math.atan2(ux,-uz),e.w*.92])}});")
R("const bt2=CTex(cv2)","{const g=cv2.getContext('2d');g.globalCompositeOperation='destination-over';g.fillStyle='#1d5f5a';g.fillRect(0,0,cv2.width,cv2.height)}const bt2=CTex(cv2)")
R("sg.rotation.y=Math.atan2(fx,fz);","sg.rotation.y=Math.atan2(fx,fz);sg.scale.setScalar(.62);")
R("park:'#6e9746',pitch:'#5a9441'","park:'#7c9358',pitch:'#6a8f4c'")
R("grass:'#7ea24e'","grass:'#87995a'")
R("garden:'#76a04b'","garden:'#7e955a'")
R("dog_park:'#7fa255'","dog_park:'#88995e'")
R("for(const t of ts){e.bumps.push(t);","for(const t of ts){if(onRoad(A.x+ux*t,A.z+uz*t,3,edges.indexOf(e)))continue;e.bumps.push(t);")
# friends
R("f.car.add(new THREE.Mesh(T.gB,new THREE.MeshPhongMaterial({color:f.col,shininess:70})),new THREE.Mesh(T.gG,new THREE.MeshPhongMaterial({color:'#1c2630',shininess:90})),new THREE.Mesh(T.gW,LM({color:'#1a1a1c'})));","f.car.add(new THREE.Mesh(T.gB,PBR({color:f.col,roughness:.26,metalness:.35})),new THREE.Mesh(T.gG,CARM.glass),new THREE.Mesh(T.gW,CARM.trim));f.car.traverse(o=>o.castShadow=true);")
R("const sw=Math.sin(f.ph)*.9*(mv>.6?1:0);const L=f.ch.children.filter(o=>o.isGroup);if(L.length>=4){L[0].rotation.x=sw;L[1].rotation.x=-sw;L[2].rotation.x=-sw;L[3].rotation.x=sw}f.ch.position.y=0}else f.ch.position.y=-.15;","const L=f.ch.children.filter(o=>o.isGroup);if(L.length>=4)poseHuman(L,f.ph,mv>.6?1:0);f.ch.position.set(0,0,0)}else{const L=f.ch.children.filter(o=>o.isGroup);if(L.length>=4)poseRide(L);f.ch.position.set(-Math.sin(f.h)*.2,-.04,Math.cos(f.h)*.2)}")
R("ks=clamp(dd*.06,4,60)*(COARSE?.85:1);","ks=clamp(dd*.055,1,40)*(COARSE?.85:1);");R("f.lab.position.y=(inCar?4:3.6)+ks*.3;","f.lab.position.y=(inCar?2.2:2.05)+ks*.3;")
# minimap: closer, with the route
R("mg.rotate(-camYaw);mg.drawImage(base,-X(pl.x),-Z(pl.z));","mg.rotate(-camYaw);const MK=zoom>26?1.1:1.9;mg.scale(MK,MK);mg.drawImage(base,-X(pl.x),-Z(pl.z));if(state==='play'&&NAV&&NAV.path.length>1){mg.lineCap=mg.lineJoin='round';for(const[w,c]of[[7,'#3a0a26'],[4.4,'#ff4fa0']]){mg.strokeStyle=c;mg.lineWidth=w;mg.beginPath();NAV.path.forEach((p,i)=>{const a=X(p[0])-X(pl.x),b=Z(p[1])-Z(pl.z);i?mg.lineTo(a,b):mg.moveTo(a,b)});mg.stroke()}}")
R("mg.arc(X(x)-X(pl.x),Z(z)-Z(pl.z),r,0,7);","mg.arc(X(x)-X(pl.x),Z(z)-Z(pl.z),r/1.6,0,7);")
R("Rr=W/2-16;","Rr=(W/2-16)/MK;");R("mg.arc(vx,vy,edge?10:9+Math.sin(t*6)*3,0,7)","mg.arc(vx,vy,(edge?10:9+Math.sin(t*6)*3)/MK,0,7)")
R("base=document.createElement('canvas');base.width=Math.ceil((AREA[1]-AREA[0]+400)*MS)","base=document.createElement('canvas');base.width=Math.ceil((AREA[1]-AREA[0]+400)*MS)")
# loader
R("mkCars();buildMini();renderBoard();","MCX=pl.x;MCZ=pl.z;{let sx=0,sz=0,n=0;for(const c of CELLS.values())for(const b of c.b){if(Math.hypot(b.cx-(AREA[0]+AREA[1])/2,b.cz-(AREA[2]+AREA[3])/2)<900){sx+=b.cx*b.fl;sz+=b.cz*b.fl;n+=b.fl}}if(n){MCX=sx/n;MCZ=sz/n}}todInit();menuCam(0);NE_.at=null;mkCars();buildMini();renderBoard();streamCells(pl.x,pl.z,999);")
R("window.KY={set zoom(v){zoom=v},","window.KY={set zoom(v){zoom=v},rend(){render()},step(ms){window.KY_HOLD=1;frame(last+ms)},set tod(h){TODM='x';TOD=h;envKey='';applyTOD(h)},set wet(v){WET=v},set yaw(v){camYaw=v;pl.face=v;if(pl.car)pl.car.h=v},get cam(){return C},get q(){return Q},get nav(){return NAV&&{len:NAV.len,turn:NAV.turn,n:NAV.path.length}},THREE,S,R,")
R("setRain(v){rainTgt=v;rainLeft=60;RAIN=v}","setRain(v){rainTgt=v;rainLeft=60;RAIN=v;if(v)WET=1}")
# css
R("body.driving #tAddr,body.driving #tDist,body.driving","body.driving #tAddr,body.driving")
R("</style>","#north{display:none}#tDist{font-weight:800;color:#fff;opacity:1}\n</style>")
R("Q / E — סיבוב מצלמה · גלגלת — זום","גרירת עכבר — סיבוב מצלמה · גלגלת — זום")
open('/home/claude/gta_my_city/index.html','w',encoding='utf8').write(s);print(len(s))
