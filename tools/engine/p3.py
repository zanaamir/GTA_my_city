import re
s=open('/home/claude/v3/base.html',encoding='utf8').read()
rd=lambda f:open('/home/claude/v3/'+f,encoding='utf8').read()
def cut(a,b,new=''):
    global s
    assert s.count(a)>=1,('cut a',a[:80]);i=s.index(a);j=s.index(b,i+len(a));s=s[:i]+new+s[j:]
def R(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:110],s.count(a));s=s.replace(a,b)
# ---------- HTML ----------
cut('<div class="ov" id="menu">','<div class="ov" id="between">','''<div class="ov" id="menu"><div class="card mcard">
  <h1 class="logo">ישראל ראן</h1>
  <input id="pname" maxlength="16" placeholder="השם שלך" aria-label="השם שלך" autocomplete="off">
  <div class="cityin"><input id="pcity" autocomplete="off" placeholder="מאיפה יוצאים?" aria-label="מאיפה יוצאים"><div id="csug" hidden></div></div>
  <button class="btn" id="go">יוצאים לדרך</button>
</div><div class="osm">© OpenStreetMap</div></div>

<div id="bmap"><canvas id="bmc"></canvas><button class="btn g" id="bmX" aria-label="סגירת המפה">✕</button><button class="btn" id="bmGo" hidden></button></div>

''')
cut('<div id="bbpop">','</div></div>','');R('<div id="sub"></div></div></div>','<div id="sub"></div>')
cut('<div id="banner">','\n','')
R("H — צופר · N — החלף יעד","H — צופר · N — החלף יעד · M — מפת הארץ")
R('.mcard{display:flex;flex-direction:column;gap:12px;justify-content:center;padding:30px 30px 22px}','''.mcard{display:flex;flex-direction:column;gap:14px;max-width:400px;padding:26px 26px 28px;background:none;border:0;box-shadow:none;overflow:visible}
#menu{background:linear-gradient(180deg,rgba(16,8,24,.42),rgba(16,8,24,.10) 40%,rgba(16,8,24,.62))}
.osm{position:fixed;bottom:calc(8px + env(safe-area-inset-bottom));left:0;right:0;text-align:center;font:600 12px Rubik,system-ui,sans-serif;opacity:.65}
.mcard input{background:rgba(16,10,22,.72);border:1.5px solid rgba(255,248,238,.4);backdrop-filter:blur(8px);text-align:center;margin:0}
#go{font-size:26px;font-weight:900;min-height:66px;border-radius:16px;box-shadow:0 6px 0 #a87d10}#go.busy{opacity:.75}
#bmap{position:fixed;inset:0;z-index:18;display:none;background:#3a7092}#bmap.on{display:block}#bmc{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#bmX{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;font-size:22px}#bmGo{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(24px + env(safe-area-inset-bottom));font-size:22px;min-height:60px;max-width:92vw;box-shadow:0 6px 18px rgba(0,0,0,.45)}''')
R('.mcard .logo{font-size:64px;margin:0}','.mcard .logo{font-size:clamp(46px,14vw,70px);margin:0 0 14px;text-align:center;white-space:nowrap}')
R('z-index:5;pointer-events:none;background:#b8ad78}','z-index:5;cursor:pointer;background:#b8ad78}')
R("<button class=\"btn g s\" id=\"north\">צפון</button>","<button class=\"btn g s\" id=\"mapBtn\">מפה</button>");R('#north{display:none}','')
R("#side .zr:last-child .btn:not(#spdBtn){display:none}","#side .zr:last-child .btn:not(#spdBtn):not(#mapBtn){display:none}")
s=re.sub(r'<title>.*?</title>','<title>ישראל ראן</title>',s,1)
R('<div class="sm" id="lives">♥♥♥</div>','<div class="sm" id="lives">♥♥♥</div>')
# ---------- start of script ----------
cut("const QS=new URLSearchParams","const KMH=","const QS=new URLSearchParams(location.search);const $=q=>document.querySelector(q);\n") if "const $=" not in s[s.index("const QS="):s.index("const KMH=")+1] else cut("const QS=new URLSearchParams","const KMH=",re.search(r"const \$=[^\n]*",s[s.index("const QS="):s.index("const KMH=")]).group(0)+"\nconst QS=new URLSearchParams(location.search);\n")
R("let D,AREA;\n","")
R(".25,4200)",".3,30000)")
R("sc.near=10;sc.far=700","sc.near=10;sc.far=760")
R("sun.target.position.set(x,0,z);sun.position.set(x+SUND.x*320,SUND.y*320,z+SUND.z*320)","const y=HY(x,z);sun.target.position.set(x,y,z);sun.position.set(x+SUND.x*320,y+SUND.y*320,z+SUND.z*320)")
R("const LIGHT_PARS=","//@T1\nconst LIGHT_PARS=")
# ---------- materials ----------
R("const FACM=PBR({roughness:.9},s=>{","const FACMK=kind=>PBR({roughness:.9},s=>{")
R("totalEmissiveRadiance+=fE;')},'fac');","totalEmissiveRadiance+=fE;');if(kind)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\\nattribute vec2 cc;uniform vec4 uPl;').replace('vF=fuv;','vF=fuv;if(distance(cc+modelMatrix[3].xz,uPl.xy)<uPl.z)transformed=vec3(0.,-900.,0.);')},'fac'+(kind||''));const FACM=FACMK();")
i=s.index("function GROUND(o,kind)");j=s.index("/* ---------- sky",i)
s=s[:i]+r"""function GROUND(o,kind){const soil=/land|dirt|far/.test(kind),rel=kind==='land'||kind==='far',wtr=kind==='water';const m=PBR(Object.assign({vertexColors:true},o),s=>{
  s.uniforms.uGr={value:GRASS.map};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWN;varying float vH;')
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
vWN=objectNormal;`).replace('#include <project_vertex>',`#include <project_vertex>
vH=dyH+transformed.y;${kind==='land'?'{float ds=length(mvPosition.xyz);mvPosition.xyz-=viewMatrix[1].xyz*(.05+ds*.003);gl_Position=projectionMatrix*mvPosition;}':''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uNoise,uRf,uGr;uniform mat4 uRM;uniform vec4 uPl;uniform float uRk,uTm;float pud,wt;varying vec3 vWN;varying float vH;')
  .replace('#include <map_fragment>',`${kind==='far'?'if(distance(vWP.xz,uPl.xy)<850.)discard;':''}
#include <map_fragment>
vec4 g1=texture2D(uNoise,vWP.xz*.0093),g2=texture2D(uNoise,vWP.xz*.057);diffuseColor.rgb*=.74+.52*g1.r*.6+.22*g2.g;
${kind==='land'?'{vec3 dt=mapTexelToLinear(texture2D(uGr,vWP.xz*.2)).rgb;diffuseColor.rgb*=mix(vec3(.58),dt,smoothstep(160.,30.,length(vViewPosition)))*1.12;}':kind==='far'?'diffuseColor.rgb*=.62;':''}
${kind==='asph'?'diffuseColor.rgb*=1.-.35*smoothstep(.62,.78,g2.b);':soil?'vec4 g3=texture2D(uNoise,vWP.xz*.021);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.08,.86),smoothstep(.45,.75,g3.r)*.5);diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.80)*.88;':''}
${rel?`{float sl=length(vWN.xz)/max(.05,vWN.y);vec4 rk=texture2D(uNoise,mat2(.8,.6,-.6,.8)*vWP.xz*.0173),r3=texture2D(uNoise,mat2(.6,-.8,.8,.6)*vWP.xz*.0037);float k=smoothstep(.13,.32,sl+(r3.g-.5)*.16+(rk.g-.5)*.07);vec3 rc=mix(vec3(.50,.43,.33),vec3(.27,.23,.18),rk.r)*(.66+.62*g2.g);vec4 rq4=texture2D(uNoise,vWP.zx*.0079+.3);rc*=.72+.56*rq4.g;float dsV=length(vViewPosition);rc*=1.+(.42*smoothstep(.35,.62,fract(vH*.13+rk.b*1.6+r3.r*3.))-.22)*smoothstep(260.,60.,dsV);diffuseColor.rgb=mix(diffuseColor.rgb,rc,k*.88);}`:''}
${wtr?'diffuseColor.rgb*=.8;':''}
wt=uWet*${soil||wtr?'.35':kind==='asph'?'1.':'.7'};pud=smoothstep(.50,.66,g1.g*.55+g2.r*.45)*wt*${soil||wtr?'0.':'1.'};diffuseColor.rgb*=mix(1.,.42,wt);`)
  .replace('#include <roughnessmap_fragment>',wtr?'float roughnessFactor=roughness;':`float roughnessFactor=mix(roughness,.26,wt);roughnessFactor=mix(roughnessFactor,.05,pud);`)
  .replace('#include <normal_fragment_maps>',`vec3 upV=normalize(vNormal);
#include <normal_fragment_maps>
${wtr?'{vec2 a=texture2D(uNoise,vWP.xz*.043+uTm*.012).rg+texture2D(uNoise,vWP.zx*.071-uTm*.017).gb-1.;normal=normalize(normal+(viewMatrix*vec4(a.x,0.,a.y,0.)).xyz*.30);}':'normal=normalize(mix(normal,upV,max(pud*.96,wt*.45)));'}`)
  .replace('#include <tonemapping_fragment>',`if(uRk>.01${soil?'&&false':''}){vec4 q=uRM*vec4(vWP.x,uPl.w,vWP.z,1.);vec2 ru=q.xy/q.w;vec2 nd=(normal-upV).xy*.05;float sp=(1.-pud)*.020*(1.+2.*g2.g);vec3 rf=vec3(0.);for(int i=0;i<5;i++){float f=float(i)-2.;rf+=min(texture2D(uRf,ru+nd+vec2(0.,f*sp)).rgb,vec3(6.));}rf*=.2;
float nv=clamp(dot(normalize(vViewPosition),upV),0.,1.);float fr=.035+.965*pow(1.-nv,4.);fr*=mix(.55,1.,pud);gl_FragColor.rgb=mix(gl_FragColor.rgb,rf,clamp(fr*wt*uRk*smoothstep(1.6,.4,abs(vH-uPl.w)),0.,.9));}
#include <tonemapping_fragment>`)},'gr'+kind);return m}

"""+s[j:]
# ---------- world ----------
cut("function mkG(g,mat,ro)","const uvS=")
cut("function ribbon(g,P,w,y,c)","function disc(")
cut("function nid(p)","/* ---------- spatial queries")
cut("/* ---------- world ----------","/* ---------- city cells",rd('t2_world.js')+'\n')
R("vWP=(modelMatrix*wpG).xyz;}","vWP=(modelMatrix*wpG).xyz;vWP.y+=dyH;}")
R("mix(.62,1.,smoothstep(0.,1.6,vWP.y))","mix(.62,1.,smoothstep(0.,.48,vF.y))")
R("const CS=130,CELLS=new Map();","const CS=TL/16;")
R("function flush(m,mat,cell,cast,recv=true){if(!m.i.length)return null;const g=new THREE.BufferGeometry();","function flush(m,mat,cell,cast,recv=true){if(!m.i.length)return null;const g=new THREE.BufferGeometry();if(!cell.rel){const p=m.p;for(let i=0;i<p.length;i+=3){p[i+1]+=HY(p[i],p[i+2]);p[i]-=cell.x;p[i+2]-=cell.z}}else{const p=m.p;for(let i=0;i<p.length;i+=3)p[i+1]+=HY(p[i]+cell.x,p[i+2]+cell.z)}")
R("const o=new THREE.Mesh(g,mat);o.matrixAutoUpdate=false;","const o=markY(new THREE.Mesh(g,mat),cell.x,cell.z);")
R("const CK={","const CK={conc:cHex('#b9b5ab'),concd:cHex('#77736b'),rail:cHex('#c3c9cc'),")
R("if(fl>1)Q3(k,k+1,FH,H,...up,1,fl,","if(k===0)Q3(0,N,-1.6,0,...blankT,-.48,0,3);if(fl>1)Q3(k,k+1,FH,H,...up,1,fl,")
R("shop=hash(b.s,i)<(BIGC()?.8:.62)","shop=hash(b.s,i)<(c.t.big?.8:.62)")
R("const BIGC=()=>D.bld.length>2300;","")
R("const e=edges[ei];if(roads[e.r].sw<2)continue;","const e=edges[ei];if(!e||e.r.sw<2||e.y0||e.y1)continue;")
R("sty=hash(e.r*3+(s>0?1:0),77)","sty=hash(e.r.id*3+(s>0?1:0),77)")
R("  if(!SIGNM){","""  // guard rails / concrete medians
  for(const[x,z,ux,uz,L,sd,con]of c.rl||[]){const nx=uz*sd,nz=-ux*sd;/* towards the road */const n=Math.max(1,Math.round(L/16));for(let k=0;k<n;k++){const u0=L*k/n,u1=L*(k+1)/n;if(con){const P=(u,y,d)=>[x+ux*u+nx*d,y,z+uz*u+nz*d];for(const s2 of[1,-1]){const Q=(a,b,c2,d2,n1)=>s2*sd>0?quad(T,b,a,d2,c2,nx*s2*n1,.25,nz*s2*n1,CK.conc):quad(T,a,b,c2,d2,nx*s2*n1,.25,nz*s2*n1,CK.conc);Q(P(u0,-.2,.3*s2),P(u1,-.2,.3*s2),P(u1,.3,.22*s2),P(u0,.3,.22*s2),1);Q(P(u0,.3,.22*s2),P(u1,.3,.22*s2),P(u1,.9,.09*s2),P(u0,.9,.09*s2),1)}quad(T,P(u0,.9,-.09),P(u1,.9,-.09),P(u1,.9,.09),P(u0,.9,.09),0,1,0,CK.slab)}
      else{obox(T,x,z,ux,uz,nx,nz,u0,u1,.46,.60,-.02,.07,CK.rail,false);obox(T,x,z,ux,uz,nx,nz,u0,u1,.64,.78,-.02,.07,CK.rail,false)}}if(!con)for(let u=1;u<L;u+=4)obox(T,x,z,ux,uz,nx,nz,u-.05,u+.05,-.3,.76,-.12,-.02,CK.acd,false)}
  if(!SIGNM){""")
cut("function dropCell(c)","\n","function dropCell(c){S.remove(c.g);c.g.children.forEach(o=>o.geometry.dispose());c.g=null;c.m=null}")
R("for(const c of CELLS.values()){const cx=(c.i+.5)*CS,cz=(c.j+.5)*CS,d=Math.hypot(cx-x,cz-z);","for(const t of TILES.values())if(t.st==='ok'){const td=tdist(t,x,z);if(td>V+400){if(t.act){t.act=0;for(const c of t.cells)if(c.g)dropCell(c)}continue}t.act=1;for(const c of t.cells){const d=Math.hypot(c.x-x,c.z-z);")
R("c.g.visible=d<V+90}}cellQ.sort","c.g.visible=d<V+90}}}cellQ.sort")
R("function nearEdge(x,z,maxR=80){","function nearEdge(x,z,maxR=80,yy){")
R("for(const ei of a){const e=edges[ei],A=nodes[e.a],B=nodes[e.b];const dx=B.x-A.x,dz=B.z-A.z;let t=","for(const ei of a){const e=edges[ei];if(!e)continue;const A=nodes[e.a],B=nodes[e.b];const dx=B.x-A.x,dz=B.z-A.z;let t=")
R("t=clamp(t,0,1);const px=A.x+dx*t,pz=A.z+dz*t,d=","t=clamp(t,0,1);if(yy!=null&&Math.abs(eY(e,t)-yy)>2.6)continue;const px=A.x+dx*t,pz=A.z+dz*t,d=")
cut("function heapDij(src)","// circle vs walls","""/* height of the drivable surface at a point: a bridge counts only if we are already up there */
function surfY(x,z,y){const a=roadGrid.get(gk(Math.floor(x/RG),Math.floor(z/RG)));let b=0;if(a)for(const i of a){const e=edges[i];if(!e||!(e.y0||e.y1))continue;const A=nodes[e.a],B=nodes[e.b],dx=B.x-A.x,dz=B.z-A.z,t=clamp(((x-A.x)*dx+(z-A.z)*dz)/(e.L*e.L),0,1),h=eY(e,t);if(h>b&&h<=y+1.2&&Math.hypot(x-A.x-dx*t,z-A.z-dz*t)<e.w/2+.6)b=h}return b}
""")
R("if(seen.has(w))continue;seen.add(w);const dx=w[2]-w[0],dz=w[3]-w[1],L2=","if(seen.has(w))continue;seen.add(w);if(w[4]!=null&&Math.abs((o.y||0)-w[4])>2.2)continue;const dx=w[2]-w[0],dz=w[3]-w[1],L2=")
cut("const NEAR=[];","/* ---------- vehicles",rd('t3_nature.js')+'\n')
R("'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;'","'vec3 normal=normalize(vNormal+viewMatrix[1].xyz*.55);vec3 geometryNormal=normal;'")
R('if(d.y<0.)c=mix(hz*.55,vec3(.10,.09,.08)*(1.-.8*n),smoothstep(0.,-.25,d.y));','if(d.y<0.)c=ev>.5?mix(hz*.55,vec3(.10,.09,.08)*(1.-.8*n),smoothstep(0.,-.25,d.y)):hz;')
# ---------- traffic ----------
R("let EPOOL=[],BPOOL=[];\n","")
R("const lane=e.ow?0:clamp(e.w/4-.3,1.35,3.6);return{","let lane;if(e.ow){const nl=e.kc===0?3:e.w>=8?2:1,sh=e.kc===0?1.6:e.kc===1&&!e.r.ur?1.4:.4,lw=(e.w-sh-.45)/nl;lane=-e.w/2+.45+lw*((c.lane||0)%nl+.5)}else lane=clamp(e.w/4-.3,1.35,3.6);return{y:eY(e,f),")
cut("let NE_={at:null","function spawnParked","""let NE_={at:null,e:[],b:[],p:[],R:330};
function nearPools(){if(NE_.at&&Math.hypot(NE_.at[0]-pl.x,NE_.at[1]-pl.z)<45)return;const R=pl.car&&Math.abs(pl.car.v)>17?Math.min(620,VIEW()+80):330;NE_={at:[pl.x,pl.z],e:[],b:[],p:[],R};for(const t of TILES.values())if(t.st==='ok'&&tdist(t,pl.x,pl.z)<R)for(const i of t.e){const e=edges[i],A=nodes[e.a],B=nodes[e.b],dx=B.x-A.x,dz=B.z-A.z,q=clamp(((pl.x-A.x)*dx+(pl.z-A.z)*dz)/(e.L*e.L),0,1),d=Math.hypot(A.x+dx*q-pl.x,A.z+dz*q-pl.z);if(d>R)continue;
    if(e.kc!==8&&e.L>6){const n=(e.sp>=20?4:e.sp>=15?3:1)*Math.max(1,Math.min(6,Math.round(e.L/60)));for(let k=0;k<n;k++)NE_.e.push(i);if(e.kc>0&&e.kc<5&&!e.ow)NE_.b.push(i)}if(e.r.ur&&(e.kc===5||e.kc===6)&&e.L>=14&&!e.ow&&d<270&&!e.y0&&!e.y1)NE_.p.push(i)}}
function spawnAI(c,init){nearPools();const pool=c.ty===4?NE_.b:NE_.e,far=NE_.R;for(let k=0;k<40;k++){const ei=pool[(rnd()*pool.length)|0],e=edges[ei];if(!e)break;c.e=ei;c.dir=e.ow?1:(rnd()<.5?1:-1);c.t=rnd()*e.L;c.lane=(rnd()*3)|0;const p=edgePos(c),d=Math.hypot(p.x-pl.x,p.z-pl.z);if(d>far||(!init&&d<(far>400?230:c.ty===4?190:140))||(init&&d<16))continue;if(cars.some(o=>o!==c&&o.mode!=='gone'&&Math.abs(o.x-p.x)<14&&Math.abs(o.z-p.z)<14&&Math.hypot(o.x-p.x,o.z-p.z)<14))continue;Object.assign(c,p);c.v=e.sp*.7;c.mode='ai';c.stuck=0;c.ghost=0;return}c.mode='gone';c.x=1e5}
""")
R("Object.assign(c,{x,z,h:Math.atan2(dx,-dz)+(s<0?PI:0),v:0,vx:0,vz:0,mode:'park'});return}","Object.assign(c,{x,z,y:0,h:Math.atan2(dx,-dz)+(s<0?PI:0),v:0,vx:0,vz:0,mode:'park'});return}")
R("function nextEdge(c){const e=edges[c.e],node=","function nextEdge(c){const e=edges[c.e];if(!e){c.mode='respawn';return}const node=")
R("for(const ei of nodes[node].e){if(ei===c.e)continue;const n=edges[ei];","for(const ei of nodes[node].e){if(ei===c.e)continue;const n=edges[ei];if(!n)continue;")
R("if(n.sp<=6&&rnd()<.85)continue;if(c.ty===4&&n.sp<17)continue;","if(n.sp<=7&&rnd()<.85)continue;if(c.ty===4&&n.kc>4)continue;")
R("opts.push([ei,dir,1+2.2*Math.max(0,cs)+(n.sp>=17?1:0)])","if(e.kc<=1&&cs<.2)continue;opts.push([ei,dir,1+2.2*Math.max(0,cs)+(n.sp>=17?1:0)+(cs>.9&&n.kc===e.kc?9:0)])")
R("function updAI(c,dt){const e=edges[c.e];let tgt=e.sp*","function updAI(c,dt){const e=edges[c.e];if(!e){c.mode='gone';return}let tgt=e.sp*(e.ow&&e.sp>19?1.1-((c.lane||0)%3)*.09:1)*")
R("if(rem<18&&endN.e.length>2)","if(rem<18&&e.sp<20&&endN.e.length>2)")
R("if(Math.abs(o.x-c.x)>28||Math.abs(o.z-c.z)>28)continue;check(","if(Math.abs(o.x-c.x)>28||Math.abs(o.z-c.z)>28||Math.abs((o.y||0)-(c.y||0))>2.5)continue;check(")
R("  if(!pl.car)check(pl.x,pl.z,2.4,.5);","  if(!pl.car)check(pl.x,pl.z,2.4,.5);for(const b of RB)if(b.r>.4&&b.t<30&&Math.abs(b.x-c.x)<28&&Math.abs(b.z-c.z)<28)check(b.x,b.z,1.6+b.r,b.r);")
R("const p=edgePos(c);c.x=p.x;c.z=p.z;let dh=p.h-c.h;","const p=edgePos(c);{const l0=c.lat==null?0:c.lat;c.lat=0}c.x=p.x;c.z=p.z;c.y=p.y;let dh=p.h-c.h;")
R("{const l0=c.lat==null?0:c.lat;c.lat=0}","")
R("const pl={x:0,z:0,","const pl={x:0,z:0,y:0,")
# ---------- addresses, birthday, boards, menu ----------
cut("/* ---------- addresses ----------","/* ---------- state ----------")
R("let bday=0,tAllot=0","let tAllot=0")
cut("function fillStart()","const show=(id,on)=>","""const DBURL=String(window.KY_DB||'').trim().replace(/\\/+$/,'');let devId='anon';try{devId=localStorage.getItem('ky-dev')||(Math.random().toString(36).slice(2,10)+Date.now().toString(36));localStorage.setItem('ky-dev',devId)}catch(e){}
""")
R("pl.x=fs.x;pl.z=fs.z;engine(false,0)}","pl.x=fs.x;pl.z=fs.z;pl.y=c.y||0;engine(false,0)}")
R("const c=pl.car;if(!c)return;c.mode='park';","const c=pl.car;if(!c)return;c.mode='park';c.sq=c.ro=0;")
cut("function tooClose(","function nearCar()",rd('t5_play.js'))
cut("/* ---------- address editing ----------","const setSpeed=v=>","""addEventListener('wheel',e=>{if(!BM.on&&(state==='play'||state==='between'))zoom=clamp(zoom*(e.deltaY>0?1.1:.9),5,150)},{passive:true});
$('#again').onclick=()=>again();$('#toMenu').onclick=toMenu;$('#quit').onclick=()=>{const q=$('#quit');if(q.dataset.sure){delete q.dataset.sure;q.textContent='תפריט';if(score>0)gameOver();else toMenu();return}q.dataset.sure=1;q.textContent='לצאת?';setTimeout(()=>{delete q.dataset.sure;q.textContent='תפריט'},2500)};
$('#zin').onclick=()=>zoom=Math.max(5,zoom/1.3);$('#zout').onclick=()=>zoom=Math.min(150,zoom*1.3);$('#mapBtn').onclick=()=>bmOpen();
$('#carBtn').onclick=toggleCar;$('#skipBtn').onclick=skipTarget;{const bb=$('#brakeBtn');const on=e=>{e.preventDefault();brakeHeld=true},off=()=>brakeHeld=false;bb.addEventListener('pointerdown',on);bb.addEventListener('pointerup',off);bb.addEventListener('pointercancel',off);bb.addEventListener('pointerleave',off)}
""")
R("$('#pspeed').value=String(v);","")
cut("$('#pspeed').onchange=","\n","")
cut("const setGfx=v=>","try{const v=+localStorage.getItem('ky-speed2')")
R("if(e.code==='KeyN')skipTarget();","if(e.code==='KeyN')skipTarget();if(e.code==='KeyM')BM.on?bmClose():(state==='play'||state==='between')&&bmOpen();if(e.code==='Escape')bmClose();")
cut("/* ---------- minimap ----------","/* ---------- time of day","")
R("$('#ptod').value=TODM;$('#ptod').onchange=e=>{TODM=e.target.value;try{localStorage.setItem('ky-tod',TODM)}catch(_){}todInit();applyTOD(TOD)};todInit();","todInit();")
R("try{TODM=localStorage.getItem('ky-tod')||'auto'}catch(e){}","")
# ---------- light ----------
R("S.fog.density=(.00155+.0007*dusk+.0009*NIGHT+.0022*RAIN)*(Q===2?1:Q===1?1.35:1.8);","S.fog.density=(.00021+.00010*dusk+.00030*NIGHT+.0012*RAIN)*(Q===2?1:Q===1?1.3:1.9);")
R("mixC(hemi.groundColor,[.62,.50,.38],[.22,.16,.13],NIGHT);","if(DEM){landCol(hemi.groundColor,pl.x+OGX,pl.z+OGZ);hemi.groundColor.multiplyScalar(1.35-.4*dusk).lerp(_c2.setRGB(.22,.16,.13),NIGHT)}/* light bounced off the local ground colour */")
R("let lampHead=null,lampPool=null,lampGlow=null,beams=null,lampAt=null;const LG=new Map();","let lampHead=null,lampPool=null,lampGlow=null,beams=null,lampAt=null;const _n3=new THREE.Vector3(),_up3=new THREE.Vector3(0,1,0);\n/* lay a flat decal on the slope */const layOn=(o,x,z,yaw)=>{const[a,b]=slopeAt(x,z,6);o.quaternion.setFromUnitVectors(_up3,_n3.set(-a,1,-b).normalize());o.quaternion.multiply(_q1.setFromAxisAngle(_up3,yaw||0))};")
i=s.index("function buildLights(){");j=s.index("const pole=new THREE.InstancedMesh",i);s=s[:i]+"function buildLights(){if(lampPool||!cars.length)return;const n=Q===2?420:220;\n  "+s[j:]
R("lampGlow.frustumCulled=false;","lampGlow.frustumCulled=false;markY(lampGlow,0,0,1.0002);")
R("O2.position.set(l[3],.02,l[4]);O2.rotation.set(0,0,0);","O2.position.set(l[3],.05+HY(l[3],l[4]),l[4]);layOn(O2,l[3],l[4],0);")
R("pos.setXYZ(i,l[3],7.4,l[4])","pos.setXYZ(i,l[3],7.4+HY(l[3],l[4]),l[4])")
R("v.set(b[1][3],7.2,b[1][4],","v.set(b[1][3],7.2+HY(b[1][3],b[1][4]),b[1][4],")
R("O2.position.set(c.x+Math.sin(c.h)*f,.03,c.z-Math.cos(c.h)*f);O2.rotation.set(0,-c.h,0);","{const bx=c.x+Math.sin(c.h)*f,bz=c.z-Math.cos(c.h)*f;O2.position.set(bx,.05+(c.y||0)+HY(bx,bz),bz);layOn(O2,bx,bz,-c.h)}")
R("U.uHp.value.set(c.x+fx*c.T.L*.5,.95,","U.uHp.value.set(c.x+fx*c.T.L*.5,.95+(c.y||0)+HY(c.x,c.z),")
R("O2.position.set(l[0],0,l[1]);","O2.position.set(l[0],HY(l[0],l[1]),l[1]);")
R("O2.position.set(p.x,p.y+bob,p.z)","O2.position.set(p.x,p.y+bob+HY(p.x,p.z),p.z)")
R("const DPR0=()=>Math.min(devicePixelRatio,Q===0?1:COARSE?1.35:Q===2?1.5:1.1);","/* a real graphics card gets full resolution; built-in graphics start lower */const BIGGPU=(()=>{try{const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return /NVIDIA|GeForce|RTX|GTX|Radeon (RX|Pro)|Apple M|Arc/i.test(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'')}catch(e){return false}})();if(!BIGGPU&&!COARSE&&Q===2&&!QS.has('q')&&!QSET)Q=1;const DPR0=()=>Math.min(devicePixelRatio,Q===0?1:COARSE?1.35:Q===2?(BIGGPU?1.5:1):1);")
R("RT.samples=COARSE?2:4;","RT.samples=BIGGPU?4:2;")
R("if(aqT<3)return;const f=aqN/aqT;aqT=aqN=0;if(f<33){if(++aqBad<2)return;aqBad=0;if(dprK>.72)","if(aqT<2)return;const f=aqN/aqT;aqT=aqN=0;if(f<36){if(++aqBad<2)return;aqBad=0;if(f<25&&Q===2){setQ(1)}else if(dprK>.72)")
i=s.index("const HUM=(()=>{");j=s.index("thigh,shin,shoe}})();",i)+len("thigh,shin,shoe}})();")
h=s[i:j].replace("new THREE.SphereGeometry(","SG_(").replace("cylB(","CB_(").replace("const HUM=(()=>{const lat=(P,s=12)=>{const g=new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0],p[1])),s);","const HUMK=K=>{const SG_=(r,w,h,...a)=>new THREE.SphereGeometry(r,Math.max(5,Math.round(w*K)),Math.max(4,Math.round(h*K)),...a),CB_=(a,b,p,q,n=6)=>cylB(a,b,p,q,Math.max(5,Math.round(n*K)));const lat=(P,s=12)=>{const g=new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0],p[1])),Math.max(7,Math.round(s*K)));")
assert h.endswith("}})();");h=h[:-5]+"};const HUM=HUMK(1),HUML=HUMK(.55);"
s=s[:i]+h.replace("shoe}}};","shoe}};")+s[j:]
R("const H=HUM;PM_.cl","const H=HUML;PM_.cl")
R("let N=COARSE?120:210;","let N=COARSE?70:BIGGPU?170:110;")
R("c.m.t.visible=d<(Q===2?330:210)","c.m.t.visible=d<(Q===2?230:150)")
R("m.castShadow=true;S.add(m);m.setColorAt(0,_c1)","m.castShadow=true;S.add(m);m.setColorAt(0,_c1)")
R("fsq(PM,null)}else{","fsq(PM,null)}else{")
R("function render(){R.info.reset();","let shN=0;function render(){R.info.reset();if(!BIGGPU&&R.shadowMap.enabled){/* built-in graphics: refresh the shadows on every second frame */R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=(shN++&1)===0||!!window.KY_HOLD}")
R("let Q=COARSE?1:2;","let Q=COARSE?1:2,QSET=false;")
R("if(s!=null)Q=clamp(+s,0,2)","if(s!=null){Q=clamp(+s,0,2);QSET=true}")
# ---------- people ----------
R("function pedPlace(p,x,z){for(let k=0;k<6;k++){const ne=nearEdge(x+(rnd()-.5)*30,z+(rnd()-.5)*30,90);if(!ne)continue;","function pedPlace(p,x,z){p.e=null;p.tr=null;for(let k=0;k<5;k++){const ne=nearEdge(x+(rnd()-.5)*30,z+(rnd()-.5)*30,90);if(!ne)continue;{const q=edges[ne.e];if(!q.r.ur||q.y0||q.y1||q.kc===0||q.kc===9)continue}")
R("return true}return false}\nfunction eMarg","return true}p.e=null;return false}\nfunction eMarg")
R("const opts=nodes[node].e.filter(i=>i!==p.e);","const opts=nodes[node].e.filter(i=>i!==p.e&&edges[i]&&edges[i].r.ur&&!edges[i].y0&&!edges[i].y1&&edges[i].kc!==9);")
R("  peds.forEach((p,i)=>{if(p.fly>0)","  peds.forEach((p,i)=>{if(!(p.fly>0)&&(p.e==null||!edges[p.e])){if(rnd()<.03){const a=rnd()*PI*2,r=30+rnd()*120;pedPlace(p,pl.x+Math.cos(a)*r,pl.z+Math.sin(a)*r)}return}if(p.fly>0)")
R("function initPeds(){if(peds||!edges.length)return;","function initPeds(){if(peds||!cars.length)return;")
# ---------- live ----------
R("const body={n:myName(),x:+pl.x.toFixed(1),z:+pl.z.toFixed(1),","const body={n:myName(),x:+(pl.x+OGX).toFixed(1),z:+(pl.z+OGZ).toFixed(1),cy:'il2',y:+(pl.y||0).toFixed(1),")
R("if(CITYC)body.cy=CITYC;","")
s=s.replace("devId+(CITYC?'-'+CITYC:'')","devId+'-il2'")
R("(v.cy||'')!==CITYC)continue;if(Math.abs(now-(v.t||0))>15000)continue;seen.add(id);","v.cy!=='il2')continue;if(Math.abs(now-(v.t||0))>15000)continue;all.push(v);v={...v,x:v.x-OGX,z:v.z-OGZ};if(Math.hypot(v.x-pl.x,v.z-pl.z)>2500)continue;seen.add(id);")
R("for(const[id,v]of Object.entries(o)){if(id===devId","const all=[];for(let[id,v]of Object.entries(o)){if(id===devId")
R("LIVE.others.delete(id)}renderOnline()}","LIVE.others.delete(id)}LIVE.all=all;renderOnline()}")
cut("function renderOnline()","function updLive","function renderOnline(){const n=(LIVE.all||[]).length,ho=$('#onl');if(ho){ho.textContent=n?'🟢 '+n+' מחוברים':'';ho.hidden=!n}}\n")
R("f.tx=v.x;f.tz=v.z;","f.tx=v.x;f.tz=v.z;f.y=+v.y||0;if(Math.hypot(f.x-v.x,f.z-v.z)>300){f.x=v.x;f.z=v.z}")
R("f.g.position.set(f.x,0,f.z)","f.g.position.set(f.x,f.y||0,f.z)")
R("f.lab.position.y=(inCar?2.2:2.05)+ks*.3;","f.lab.position.y=(inCar?2.2:2.05)+ks*.3+HY(f.x,f.z);")
R("ks=clamp(dd*.055,1,40)","ks=clamp(dd*.055,.5,40)")
# ---------- rain / deco ----------
R("rainM.frustumCulled=false;","rainM.frustumCulled=false;markY(rainM,0,0,1.0002);")
R("cx=pl.x,cz=pl.z,n=Math.floor(RN*","cx=pl.x,cz=pl.z,hb=HY(pl.x,pl.z)+(pl.y||0),n=Math.floor(RN*")
R("a[o]=x;a[o+1]=d[1];a[o+2]=z;a[o+3]=x+.05;a[o+4]=d[1]+.55;","a[o]=x;a[o+1]=d[1]+hb;a[o+2]=z;a[o+3]=x+.05;a[o+4]=d[1]+hb+.55;")
R("if(i>=n){a[o+1]=a[o+4]=-99;return}","if(i>=n){a[o+1]=a[o+4]=-9999;return}")
cut("/* ---------- crosswalks & speed bumps","function updWorld(","function bumpHit(c){if(c.y>.5)return null;const x=Math.floor(c.x/40),z=Math.floor(c.z/40);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=BG.get(gk(x+i,z+j));if(L)for(const b of L){const rx=c.x-b.x,rz=c.z-b.z,al=rx*b.ux+rz*b.uz,lat=-rx*b.uz+rz*b.ux;if(Math.abs(al)<1.1&&Math.abs(lat)<b.w/2+.3)return b}}return null}\n")
R("buildLights();buildRoadDeco();initPeds();","buildLights();initPeds();")
# ---------- post ----------
R("rs:{value:new THREE.Vector2(1,1)}}","rs:{value:new THREE.Vector2(1,1)},sun:{value:new THREE.Vector3()}}")
R("uniform vec2 rs;varying vec2 u;\nvec3 aces","uniform vec2 rs;uniform vec3 sun;varying vec2 u;\nvec3 aces")
R(" c*=ex;c=aces(c);"," if(sun.z>.01){vec2 st=(sun.xy-u)*.075,p=u+st*fract(sin(dot(u*rs,vec2(12.9898,78.233)))*43758.5453);vec3 g=vec3(0.);float w=1.;for(int i=0;i<11;i++){g+=min(texture2D(b1,p).rgb,vec3(3.))*w;w*=.90;p+=st;}c+=g*vec3(1.,.86,.62)*.017*sun.z*smoothstep(1.25,.1,length((sun.xy-u)*vec2(rs.x/rs.y,1.)));}\n c*=ex;c=aces(c);")
R("PM.uniforms.sd.value=Math.random();","{_v1.copy(C.position).addScaledVector(SUND,1000).project(C);const f=C.getWorldDirection(_v2).dot(SUND);PM.uniforms.sun.value.set(_v1.x*.5+.5,_v1.y*.5+.5,clamp((f-.25)*2,0,1)*(1-NIGHT)*(1-RAIN*.9)*1.15)}PM.uniforms.sd.value=Math.random();")
R("const on=Q===2&&POST&&WET>.06&&C.position.y<40;","const HP=HY(pl.x,pl.z)+(pl.y||0);U.uPl.value.w=HP;const on=Q===2&&POST&&WET>.06&&C.position.y-HP<40;")
R("VC_.position.set(C.position.x,-C.position.y,C.position.z)","VC_.position.set(C.position.x,2*HP-C.position.y,C.position.z)")
R("VC_.lookAt(_v2.x,-_v2.y,_v2.z)","VC_.lookAt(_v2.x,2*HP-_v2.y,_v2.z)")
# ---------- nav + camera ----------
cut("/* ---------- navigation: turn-by-turn","/* ---------- camera ----------",rd('t4_nav.js')+'\n'+rd('t6_fx.js')+'\n')
R("const hi=" if False else "let d=want;const h=ty+Math.sin(pit)*want;","const gY=HY(pl.x,pl.z)+(pl.y||0);camY+=(gY-camY)*Math.min(1,dt*14);if(Math.abs(gY-camY)>6)camY=gY;let d=want;const h=ty+Math.sin(pit)*want;")
R("let camO=0,camP=0,","let camY=0,camO=0,camP=0,")
R("C.position.set(camX-fx*cp*camD+(Math.random()-.5)*sh,Math.max(.35,ty+Math.sin(pit)*camD+(Math.random()-.5)*sh),camZ-fz*cp*camD+(Math.random()-.5)*sh);","{const qx=camX-fx*cp*camD+(Math.random()-.5)*sh,qz=camZ-fz*cp*camD+(Math.random()-.5)*sh;C.position.set(qx,Math.max(HY(qx,qz)+.4,camY+ty+Math.sin(pit)*camD+(Math.random()-.5)*sh),qz)}")
R("C.lookAt(camX+fx*la,ty*(c?.86:.93)-","C.lookAt(camX+fx*la,camY+(c?clamp(HY(pl.x+fx*22,pl.z+fz*22)-HY(pl.x,pl.z),-2.5,2.5)*.22:0)+ty*(c?.86:.93)-")
i=s.index("let MS_=null;function menuCam(dt)");j=s.index("let MCX=0",i)
s=s[:i]+"""let MS_=null;function menuCam(dt){if(!MS_||MS_.k>=1||!edges[MS_.e]){const L=[];for(const t of TILES.values())if(t.st==='ok')for(const i of t.e){const e=edges[i],A=nodes[e.a];if(e.L>45&&e.sp>=11&&e.r.ur&&!e.y0&&!e.y1&&Math.hypot(A.x-MCX,A.z-MCZ)<450)L.push([i,t])}if(!L.length)return;let b=L[0][0],bs=-1;for(let q=0;q<14;q++){const[i,t]=L[(Math.random()*L.length)|0],e=edges[i],mx=(nodes[e.a].x+nodes[e.b].x)/2,mz=(nodes[e.a].z+nodes[e.b].z)/2;let s=Math.min(e.L,120)/40;for(const c of t.cells)if(Math.abs(c.x-mx)<CS&&Math.abs(c.z-mz)<CS)for(const o of c.b)s+=o.fl*.06;if(s>bs){bs=s;b=i}}MS_={e:b,k:.02}}
  const e=edges[MS_.e],A=nodes[e.a],B=nodes[e.b];MS_.k+=dt*2.6/e.L;const k=MS_.k,x=A.x+(B.x-A.x)*k,z=A.z+(B.z-A.z)*k,ux=(B.x-A.x)/e.L,uz=(B.z-A.z)/e.L,h=3.1+HY(x,z);pl.x=x+ux*22;pl.z=z+uz*22;pl.y=0;camYaw=Math.atan2(ux,-uz);C.position.set(x-uz*1.6,h,z+ux*1.6);C.lookAt(x+ux*30-uz*(1.6-3.2*k),HY(x+ux*30,z+uz*30)+4.7,z+uz*30+ux*(1.6-3.2*k));if(C.fov!==55){C.fov=55;C.updateProjectionMatrix()}PM.uniforms.sp.value=0}
"""+s[j:]
# ---------- main loop ----------
R("el.textContent=state==='play'?tLeft.toFixed(1):'—';","el.textContent=state!=='play'?'—':tLeft>=100?Math.floor(tLeft/60)+':'+String(Math.floor(tLeft%60)).padStart(2,'0'):tLeft.toFixed(1);")
R("if(state==='load'){requestAnimationFrame(frame);return}","if(state==='load'){if(!window.KY_HOLD)requestAnimationFrame(frame);return}")
R(">(c.ty===4?430:345))spawnAI(c,false)",">NE_.R+(c.ty===4?100:25))spawnAI(c,false)")
R("const er=nearEdge(c.x,c.z,30),ed=er&&edges[er.e];const on=er&&er.d<ed.w/2+3;const vmax=(on?CMAX:13)*","const er=nearEdge(c.x,c.z,30,c.y||0),ed=er&&edges[er.e];const on=er&&er.d<ed.w/2+(ed.r.ur?3:.9);c.on=on;c.hbk=hb;const VT=on?(ed.kc<=1||ed.kc===9?1.52:!ed.r.ur&&ed.kc<=4?1.26:1):1;const vmax=(on?CMAX*VT:16)*")
R("const o={x:c.x+fx*off,z:c.z+fz*off};const ox=o.x","const o={x:c.x+fx*off,z:c.z+fz*off,y:c.y||0};const ox=o.x")
R("if(o===c||o.mode==='gone'||o.mode==='respawn')continue;if(Math.abs(c.x-o.x)>9||Math.abs(c.z-o.z)>9)continue;","if(o===c||o.mode==='gone'||o.mode==='respawn')continue;if(Math.abs(c.x-o.x)>9||Math.abs(c.z-o.z)>9||Math.abs((o.y||0)-(c.y||0))>2.4)continue;")
R("for(const o of cars)if(o.touch>0)o.touch-=dt;","for(const o of cars)if(o.touch>0)o.touch-=dt;hard=Math.max(hard,hitProps(c,sp));if(hard>4)puff(c.x+Math.sin(c.h)*c.T.L*.45,c.z-Math.cos(c.h)*c.T.L*.45,c.y,Math.min(14,hard|0),'spark',c.vx,c.vz);{const a=(vf-(c.pv==null?vf:c.pv))/Math.max(dt,.001);c.pv=vf;c.sq=(c.sq||0)+(clamp(a*.0042,-.05,.04)-(c.sq||0))*Math.min(1,dt*7);c.ro=(c.ro||0)+(clamp(yaw*vf*.0052,-.07,.07)-(c.ro||0))*Math.min(1,dt*7)}")
R("c.x=clamp(c.x,AREA[0]-300,AREA[1]+300);c.z=clamp(c.z,AREA[2]-300,AREA[3]+300);pl.x=c.x;","seaCheck(c,on);liftOn(c,dt);pl.y=c.y;pl.x=c.x;")
R("pl.x=clamp(pl.x,AREA[0]-300,AREA[1]+300);pl.z=clamp(pl.z,AREA[2]-300,AREA[3]+300);engine(false,0)}","seaCheck(pl,false);liftOn(pl,dt);engine(false,0)}")
R("if(Math.hypot(a.dx-pl.x,a.dz-pl.z)<ARRIVE)success()","if(Math.hypot(a.dx-pl.x,a.dz-pl.z)<(a.city0?24:ARRIVE)&&(!a.city0||loadedAt(a.dx,a.dz)))success()")
R("P.position.set(c.x-Math.sin(c.h)*.2*-1*-1,-.04,c.z+Math.cos(c.h)*.2)","P.position.set(c.x-Math.sin(c.h)*.2,-.04+(c.y||0),c.z+Math.cos(c.h)*.2)")
R("P.position.set(pl.x,Math.abs(Math.cos(pl.anim))*.07*pl.rk-.02*pl.rk,pl.z)","P.position.set(pl.x,(pl.y||0)+Math.abs(Math.cos(pl.anim))*.07*pl.rk-.02*pl.rk,pl.z)")
R("halo.position.set(pl.x,.5,pl.z)","halo.position.set(pl.x,.5+(pl.y||0),pl.z)")
R("k=T.n++;O2.position.set(c.x,0,c.z);O2.rotation.set(0,-c.h,ln);","k=T.n++;let pt=0,rl=0;if(ds<220){const q=T.L*.36,sx=Math.sin(c.h)*q,sz=-Math.cos(c.h)*q;const e=(c.mode==='ai'||c===pl.car)&&c.y>.03?edges[c===pl.car?(nearEdge(c.x,c.z,20,c.y)||{}).e:c.e]:null;let er=0;if(e&&(e.y0||e.y1)){const A=nodes[e.a],B=nodes[e.b];er=(e.y1-e.y0)/e.L*(((B.x-A.x)*sx+(B.z-A.z)*sz)>0?1:-1)*2*q}pt=Math.atan2(HY(c.x+sx,c.z+sz)-HY(c.x-sx,c.z-sz)+er,2*q);rl=Math.atan2(HY(c.x-sz*.4,c.z+sx*.4)-HY(c.x+sz*.4,c.z-sx*.4),q*.8)}if(c===pl.car&&!T.moto){pt+=c.sq||0;rl-=c.ro||0}O2.position.set(c.x,(c.y||0)+HY(c.x,c.z),c.z);O2.rotation.set(pt,-c.h,ln+rl,'YXZ');")
R("  for(const t of CT){t.m.forEach((q,i)=>","  O2.rotation.order='XYZ';for(const t of CT){t.m.forEach((q,i)=>")
R("updWorld(dt,act?SPEEDM:1,t,rdt,act);","{const fd=dt*(act?SPEEDM:1);if(act){if(pl.car)tracks(pl.car,pl.car.on,fd);else TRK.last=null;updSlide(rdt)}updRB(Math.min(.12,fd));updFx(Math.min(.1,fd))}updWorld(dt,act?SPEEDM:1,t,rdt,act);")
R("tgt.L.position.y=3.4+k*.5}","tgt.L.position.y=3.4+k*.5+HY(tgt.position.x,tgt.position.z)}")
R("const d=C.position.distanceTo(tgt.position),k=clamp(d*.075,1.5,60)","const d=Math.min(700,Math.hypot(C.position.x-tgt.position.x,C.position.z-tgt.position.z)),k=clamp(d*.075,1.5,60)")
R("frame.nt=t;navUpd();navHud()}","frame.nt=t;const N=NAV,a=TG[ti];if(a&&(renav||N&&(!N.path.length||N.t==null&&loadedAt(a.dx,a.dz)))&&t-(frame.rt||0)>1){frame.rt=t;renav=0;navTo(a,true)}else navUpd();navHud()}")
R("const ne=nearEdge(pl.x,pl.z,30);$('#street').textContent=ne&&ne.d<20&&roads[edges[ne.e].r].n?roads[edges[ne.e].r].n:'';","const ne=nearEdge(pl.x,pl.z,30,pl.y);$('#street').textContent=ne&&ne.d<20?edges[ne.e].r.n:'';")
R("  else if(state==='place'){C.position.set(camX,placeZoom,camZ+1);C.lookAt(camX,0,camZ)}\n","")
cut("  // floating labels only when zoomed out","  {const px=pl.x,pz=pl.z,","")
R("streamCells(px,pz,2);updNear(px+fx*18,pz+fz*18);updLamps(px,pz,fx,fz);updSigns(px,pz);","heightWin(px,pz);const cv=pl.car;streamTiles(px,pz,cv?cv.vx*SPEEDM:0,cv?cv.vz*SPEEDM:0,act?(COARSE?4:5):8);U.uPl.value.set(px,pz,VIEW()-CS*.75,HY(px,pz)+(pl.y||0));updFar(px,pz);streamCells(px,pz,2);updNear(px+fx*18,pz+fz*18);updLamps(px,pz,fx,fz);if(act){updSigns(px,pz);updHw(px,pz);updPoi(px,pz)}if(BM.on&&t-(BM.t||0)>.5){BM.t=t;bmDraw()}")
R("  updBday(Math.min(.05,rdtB),t);sky.position.copy(C.position);render();","  sky.position.copy(C.position);if(!NOR)render();")
R("let last=performance.now(),acc=0","let NOR=0,last=performance.now(),acc=0")
R("/* debug hooks for testing */","""/* follow bridges and ramps; drop when driving off an edge */
function liftOn(o,dt){const y=o.y||0,s=surfY(o.x,o.z,y);if(s>=y-.4){o.y=s;o.vy=0}else{o.vy=(o.vy||0)-13*dt;o.y=Math.max(s,y+o.vy*dt);if(o.y===s){if(o.vy<-5&&pl.car){shake=Math.max(shake,.4);beep(60,.2,.16,'sawtooth');puff(o.x,o.z,0,10,'dust',0,0)}o.vy=0}}}
let dryP=null;function seaCheck(o,on){if(on||onRoad(o.x,o.z,3)){if(!dryP||Math.hypot(dryP[0]-o.x,dryP[1]-o.z)>12)dryP=[o.x,o.z];return}const t=tileAt(o.x,o.z);if(t&&t.st==='ok'&&t.water.length){if(!t.water.some(P=>pipP(o.x,o.z,P)))return}else if(t||!isSea(HY(o.x,o.z))||TSET.size===0||HY(o.x,o.z)>0)return;if(!dryP)return;puff(o.x,o.z,0,20,'spray',0,0);beep(300,.3,.08,'triangle');toast('💦 נפלתם למים',1600);const ne=nearEdge(dryP[0],dryP[1],400);if(ne){o.x=ne.x;o.z=ne.z}else{o.x=dryP[0];o.z=dryP[1]}o.vx=o.vz=o.v=0;o.y=0;pl.x=o.x;pl.z=o.z}
/* debug hooks for testing */""")
i=s.index("window.KY={set zoom");j=s.index("requestAnimationFrame(frame);\n}\n</script>",i)
s=s[:i]+"""window.KY={set zoom(v){zoom=v},rend(){render()},step(ms){window.KY_HOLD=1;frame(last+ms)},set tod(h){TODM='x';TOD=h;envKey='';applyTOD(h)},set wet(v){WET=v},set yaw(v){camYaw=v;pl.face=v;if(pl.car)pl.car.h=v},get cam(){return C},get q(){return Q},get nav(){return NAV&&{len:NAV.len,time:NAV.time,turn:NAV.turn,n:NAV.path.length,far:NAV.far?NAV.far.length:0}},THREE,S,R,get peds(){return peds},setRain(v){rainTgt=v;rainLeft=60;RAIN=v;if(v)WET=1},get live(){return LIVE},get night(){return NIGHT},get state(){return state},get pl(){return{x:pl.x,y:pl.y,z:pl.z,X:pl.x+OGX,Z:pl.z+OGZ,h:HY(pl.x,pl.z),car:!!pl.car,v:pl.car?pl.car.v:0}},get fps(){return FPS},get tLeft(){return tLeft},get score(){return score},get lives(){return lives},get target(){return TG[ti]},get carry(){return carry},cars:()=>cars.map(c=>({m:c.mode,x:c.x,y:c.y,z:c.z,v:c.v,h:c.h})),carsRaw:()=>cars,tp:(x,z)=>{if(pl.car){pl.car.x=x;pl.car.z=z;pl.car.y=0}pl.x=x;pl.z=z;pl.y=0},setT:v=>{tLeft=v},setScore:v=>{score=v;upd()},setSpeed:v=>setSpeed(v),toggleCar,goTo,travel,pickCity,rockslide,RB,edges:()=>edges,nodes:()=>nodes,tiles:()=>[...TILES.values()].map(t=>[t.k,t.st,t.cells?t.cells.length:0]),TILES,cities:()=>IL.cities,nearEdge,HY,NEAR,bm:bmOpen,bmk:k=>{BM.k=k;bmDraw()},navP:()=>NAV&&NAV.path,get farP(){return NAV.far},tpy(x,z){pl.x=x;pl.z=z;pl.y=surfY(x,z,99)},stepL(ms){window.KY_HOLD=1;const r=render;NOR=1;frame(last+ms);NOR=0},placeCar:(ei,t,ty)=>{let c=pl.car||cars.find(o=>o.mode==='park'&&(ty==null||o.ty===ty))||cars.find(o=>ty==null||o.ty===ty);const e=edges[ei],A=nodes[e.a],B=nodes[e.b],o=e.ow?0:e.w/4;const ux=(B.x-A.x)/e.L,uz=(B.z-A.z)/e.L;c.x=A.x+(B.x-A.x)*t-uz*o;c.z=A.z+(B.z-A.z)*t+ux*o;c.y=eY(e,t);c.h=Math.atan2(ux,-uz);c.v=c.vx=c.vz=0;c.mode='player';pl.car=c;pl.x=c.x;pl.z=c.z;pl.y=c.y;camYaw=c.h;camX=c.x;camZ=c.z;return c.ty},stats:()=>({mx:(streamTiles.tm||[]).sort((a,b)=>b[0]-a[0]).slice(0,12),edges:edges.length-freeE.length,nodes:nodes.length-freeN.length,tiles:TILES.size,calls:R.info.render.calls,tris:R.info.render.triangles,geo:R.info.memory.geometries,tex:R.info.memory.textures})};

"""+rd('t7_boot.js')+s[j+len("requestAnimationFrame(frame);\n"):]
R("mkCars();menuCam(0);","mkCars();initRB();menuCam(0);")
R("//@T1\n",rd('t1_terrain.js')+'\n')
open('/home/claude/gta_my_city/index.html','w',encoding='utf8').write(s)
