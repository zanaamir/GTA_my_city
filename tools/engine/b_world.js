function buildWorld(){
  AREA=D.area;
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),GROUND({color:'#a39a72',...(()=>{const c=GRASS.map.clone();c.needsUpdate=true;c.repeat.set(1800,1800);return{map:c}})()},'grass'));gr.material.vertexColors=false;gr.material.customProgramCacheKey=()=>'grplain'+NL;gr.receiveShadow=true;gr.rotation.x=-PI/2;gr.renderOrder=-7;gr.material.depthWrite=false;gr.position.set((AREA[0]+AREA[1])/2,0,(AREA[2]+AREA[3])/2);gr.layers.set(1);S.add(gr);
  // land
  const gl=GB();let fi=0;
  const order=D.land.slice().sort((a,b)=>(LY[b[0]]||.05)-(LY[a[0]]||.05)).reverse();
  for(const[k,f]of order){const P=pts(f);if(P.length<3)continue;
    col.set(LAND[k]||'#a39c74');if(k==='farmland'){const v=[[0,0],[.02,-.03],[-.04,.02],[.05,-.015]][fi++%4];col.offsetHSL(v[0],0,v[1])}
    const V=P.map(p=>new THREE.Vector2(p[0],p[1]));let T;try{T=THREE.ShapeUtils.triangulateShape(V,[])}catch(e){continue}
    for(const t of T){const a=P[t[0]],b=P[t[1]],c=P[t[2]];tri(gl,[a[0],0,a[1]],[b[0],0,b[1]],[c[0],0,c[1]],col)}}
  mkG(gl,GROUND(uvS(GRASS,5),'grass'),-6);
  // roads
  roads=D.roads.map(r=>({w:r[0],k:r[1],n:r[2],o:r[3],P:pts(r[4])}));
  const gw=GB(),ga=GB(),gm=GB(),gp=GB();const cw=new THREE.Color('#cbc5ba'),ca=new THREE.Color('#a2a2a6'),cb=new THREE.Color('#bcbabb'),cm=new THREE.Color('#e9e8e2'),cp=new THREE.Color('#c5b391'),cy=new THREE.Color('#e3b02e');
  for(const p of D.paths)ribbon(gp,pts(p),2.6,0,cp);
  const VC=new Map();for(const r of roads)r.P.forEach((q,i)=>{const k=Math.round(q[0])+','+Math.round(q[1]);VC.set(k,(VC.get(k)||0)+(i===0||i===r.P.length-1?1:2))});JN=new Set([...VC].filter(([k,v])=>v>=3).map(([k])=>k));
  roads.forEach((r,ri)=>{const P=r.P,isMaj=r.k[0]==='m'&&r.k!=='mresi'&&r.k!=='muncl'||r.k[0]==='h';const sw=r.k.includes('serv')?1:3.2;r.sw=sw;
    ribbon(gw,P,r.w+sw*2,0,cw);ribbon(ga,P,r.w,0,isMaj?ca:cb);
    for(const e of[P[0],P[P.length-1]]){disc(gw,e[0],e[1],r.w/2+sw,0,cw,16);disc(ga,e[0],e[1],r.w/2,0,isMaj?ca:cb,16)}
    // markings
    if(r.w>=8){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;const ja=JN.has(Math.round(a[0])+','+Math.round(a[1]))?r.w/2+6:0,jb=JN.has(Math.round(b[0])+','+Math.round(b[1]))?r.w/2+6:0;
      const ln=(o,s,e,w)=>{if(e>s+.2)ribbon(gm,[[a[0]+ux*s-uz*o,a[1]+uz*s+ux*o],[a[0]+ux*e-uz*o,a[1]+uz*e+ux*o]],w,0,cm)};
      if(!r.o){if(isMaj&&r.w>=11){ln(0,ja,L-jb,.14)}else for(let s=ja+1;s<L-jb;s+=6)ln(0,s,Math.min(L-jb,s+3),.12)}else if(r.w>=10)for(let s=ja+1;s<L-jb;s+=9)ln(0,s,Math.min(L-jb,s+3),.13);
      if(isMaj){const o=r.w/2-.45;ln(o,ja+2,L-jb-2,.12);ln(-o,ja+2,L-jb-2,.12)}}}
    // graph
    for(let i=0;i<P.length-1;i++){const a=nid(P[i]),b=nid(P[i+1]);if(a===b)continue;const L=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);const ei=edges.length;
      const sp=r.k[0]==='h'?27:(r.k==='mtrun'||r.k==='mprim')?22:r.k[0]==='m'&&!['mresi','muncl'].includes(r.k)&&r.k!=='mserv'?17:r.k.includes('serv')?6:11;
      edges.push({a,b,L,r:ri,w:r.w,ow:r.o,sp});nodes[a].e.push(ei);nodes[b].e.push(ei);gadd(roadGrid,RG,P[i][0]-r.w/2,P[i][1]-r.w/2,P[i+1][0]+r.w/2,P[i+1][1]+r.w/2,ei)}});
  mkG(gp,GROUND(uvS(PAVE,3),'pave'),-5);mkG(gw,GROUND({...uvS(PAVE,1.8),normalScale:new THREE.Vector2(.7,.7)},'pave'),-4);mkG(ga,GROUND({...uvS(ASPH,4),normalScale:new THREE.Vector2(.8,.8)},'asph'),-3);mkG(gm,GROUND({map:cvs(128,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);speck(g,n,40,140,900,3,.35)}),transparent:true,opacity:.86},'asph'),-2);
  // buildings: every footprint (OSM polygon or house) becomes one record in a map cell; its geometry is built when the player gets near
  const JER=/ירושלים|מעלה אדומים|ביתר עילית|גבעת זאב|אפרת|מבשרת/.test(CITYNAME),BIG=D.bld.length>2300||/תל אביב|רמת גן|גבעתיים|בת ים|חיפה|חולון|פתח תקו|בני ברק/.test(CITYNAME);
  const PAL=JER?['#e8d9bb','#dfcfae','#eadfc8','#d9c7a4','#e6d6b8']:['#efeae0','#e6dccb','#f3f0ea','#dfd3bf','#ece4d6','#d8ccb8','#f0e7d8','#e3d9cc','#d9d5cd','#e9dcc4','#e2c9ac','#cfd4d3'];
  const place=(b)=>{const k=gk(Math.floor(b.cx/CS),Math.floor(b.cz/CS));let c=CELLS.get(k);if(!c)CELLS.set(k,c={b:[],i:Math.floor(b.cx/CS),j:Math.floor(b.cz/CS)});c.b.push(b)};
  const cellOf=(x,z)=>{const k=gk(Math.floor(x/CS),Math.floor(z/CS));let c=CELLS.get(k);if(!c)CELLS.set(k,c={b:[],i:Math.floor(x/CS),j:Math.floor(z/CS)});return c};
  const reg=P=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}gadd(polyGrid,CG,x0,z0,x1,z1,P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])>.1)addWall(a[0],a[1],b[0],b[1])}};
  for(const[h0,f]of D.bld){let P=pts(f);if(P.length>3&&Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<.05)P.pop();if(P.length<3)continue;let A=0,cx=0,cz=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];cx+=a[0];cz+=a[1]}A/=2;cx/=P.length;cz/=P.length;reg(P);if(A>0)P=P.slice().reverse();A=Math.abs(A);
    let fl;if(h0!==7)fl=Math.max(1,Math.round(h0/3.3));else if(BIG||JER)fl=A<70?1:A<140?1+(rnd()*2|0):A<900?3+(rnd()*2.6|0):2+(rnd()*3|0);else fl=A<60?1:A<260?(rnd()<.35?1:2):A<900?2+(rnd()*3|0):2+(rnd()*2.4|0);
    const st=JER?'stone':fl>=11?'tower':A>1800&&fl<=4?'hall':fl>=6?(rnd()<.5?'stone':'flat'):fl<=2&&A<330?'house':rnd()<(BIG?.14:.2)?'stone':'flat';
    place({P,A,cx,cz,fl,st,c:PAL[(rnd()*PAL.length)|0],s:(rnd()*250)|0,roof:st==='house'&&P.length===4&&rnd()<.5?1:0})}
  for(const h of D.houses){houseList.push(h);const[x,z,w,d,rot]=h;const c=Math.cos(rot),s=Math.sin(rot);const cn=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[x+a*w/2*c-b*d/2*s,z+a*w/2*s+b*d/2*c]);reg(cn);
    let A=0;for(let i=0;i<4;i++)A+=cn[i][0]*cn[(i+1)%4][1]-cn[(i+1)%4][0]*cn[i][1];const P=A>0?cn.slice().reverse():cn;const fl=Math.min(4,h[5]);
    place({P,A:w*d,cx:x,cz:z,fl,st:JER?'stone':fl<=2?'house':'flat',c:PAL[(h[7]*3+(rnd()*3|0))%PAL.length],s:(rnd()*250)|0,roof:h[6]===1?1:0,hs:h})}
  // kerb samples are generated per cell, so index the road segments by cell
  edges.forEach((e,i)=>{const A=nodes[e.a],B=nodes[e.b];cellOf((A.x+B.x)/2,(A.z+B.z)/2).r=(cellOf((A.x+B.x)/2,(A.z+B.z)/2).r||[]).concat(i)});
  buildNature();
  // street lamps
  {const L=[];window.LAMPS=L;for(const r of roads){if(r.w<7)continue;const P=r.P;let side=1;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],Ls=Math.hypot(b[0]-a[0],b[1]-a[1]);const ux=(b[0]-a[0])/Ls,uz=(b[1]-a[1])/Ls;for(let q=Math.min(12,Ls/2);q<Ls-4;q+=34){const off=(r.w/2+.75)*side;const x=a[0]+ux*q-uz*off,z=a[1]+uz*q+ux*off;if(!insideB(x,z)&&!onRoad(x,z,.3))L.push([x,z,Math.atan2(uz*side,-ux*side)]);if(r.w>=11)side=-side}}}}
  // street names
  const byName={};roads.forEach(r=>{if(!r.n)return;(byName[r.n]=byName[r.n]||[]).push(r)});
  STREETS=[...new Set([...Object.keys(byName),...(D.addr||[]).map(a=>a[0])])].sort((a,b)=>a.localeCompare(b,'he'));
  $('#streets').innerHTML=STREETS.map(n=>`<option value="${esc(n)}">`).join('');
}
let STREETS=[],JN=new Set();const labelG=new THREE.Group(),poiG=new THREE.Group();S.add(labelG,poiG);
/* is this point on some road's asphalt? */
function onRoad(x,z,m,skip){const a=roadGrid.get(gk(Math.floor(x/RG),Math.floor(z/RG)));if(!a)return false;for(const i of a){if(i===skip)continue;const e=edges[i],A=nodes[e.a],B=nodes[e.b],dx=B.x-A.x,dz=B.z-A.z,t=clamp(((x-A.x)*dx+(z-A.z)*dz)/(e.L*e.L),0,1);if(Math.hypot(x-A.x-dx*t,z-A.z-dz*t)<e.w/2+m)return true}return false}

/* ---------- city cells: detailed geometry streamed around the player ---------- */
const CS=130,CELLS=new Map();
const hash=(a,b)=>{let h=Math.imul(a*374761393+b*668265263|0,1274126177);h^=h>>>13;h=Math.imul(h,1103515245);return((h^h>>>16)>>>0)/4294967296};
const SHOPS=['מכולת','פלאפל','מספרה','בית קפה','פיצה','אופטיקה','פרחים','מאפייה','נעליים','סלולר','ירקות ופירות','מכבסה','טמבור','בית מרקחת','גלידה','שווארמה'];
const SIGNT=(()=>{const c=mkC(1024,512),g=c.getContext('2d');const B=['#b3261e','#0f6b4f','#1f3f7a','#2a2420','#c2410c','#0e7490','#9d174d','#8a5a18','#111827','#4338ca','#15803d','#0369a1','#a16207','#047857','#be185d','#7f1d1d'];SHOPS.forEach((t,i)=>{const x=(i%4)*256,y=(i>>2)*128;g.fillStyle=B[i];g.fillRect(x,y,256,128);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x,y,256,6);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';let f=66;g.font=`900 ${f}px Rubik,"Open Sans",Arial`;while(g.measureText(t).width>228){f-=4;g.font=`900 ${f}px Rubik,"Open Sans",Arial`}g.fillText(t,x+128,y+68)});const t=CTex(c);t.anisotropy=ANI;return t});
let SIGNM=null;
const TRIMM=PBR({vertexColors:true,roughness:.72}),TILEM=PBR({map:TILER.map,normalMap:TILER.nrm,roughness:.82,vertexColors:true}),ROOFM=PBR({map:ROOFT,vertexColors:true,roughness:.95});
const RAILM=PBR({color:'#c9ced2',roughness:.4,metalness:.6,alphaTest:.45,side:THREE.DoubleSide,map:(()=>{const c=mkC(128),g=c.getContext('2d');g.clearRect(0,0,128,128);g.fillStyle='#fff';g.fillRect(0,0,128,9);g.fillRect(0,112,128,7);for(let i=0;i<8;i++)g.fillRect(i*16+5,0,5,128);const t=rep(CTex(c));return t})()});
/* light-weight mesh buffers */
function MB(uv,fac){return{p:[],n:[],c:[],u:[],s:[],i:[],uv,fac}}
function quad(m,a,b,c,d,nx,ny,nz,cr,uvs,st){const k=m.p.length/3;m.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);for(let i=0;i<4;i++){m.n.push(nx,ny,nz);m.c.push(cr[0],cr[1],cr[2]);if(st)m.s.push(st[0],st[1],st[2],st[3])}if(uvs)m.u.push(...uvs);m.i.push(k,k+1,k+2,k,k+2,k+3)}
/* oriented box: centre on wall frame. o=origin (x,z), t=(tx,tz) along wall, n=(nx,nz) outward */
function obox(m,ox,oz,tx,tz,nx,nz,u0,u1,y0,y1,d0,d1,c,noBack=true){const P=(u,y,d)=>[ox+tx*u+nx*d,y,oz+tz*u+nz*d];
  quad(m,P(u0,y0,d1),P(u1,y0,d1),P(u1,y1,d1),P(u0,y1,d1),nx,0,nz,c);quad(m,P(u0,y1,d1),P(u1,y1,d1),P(u1,y1,d0),P(u0,y1,d0),0,1,0,c);quad(m,P(u0,y0,d0),P(u1,y0,d0),P(u1,y0,d1),P(u0,y0,d1),0,-1,0,c);
  quad(m,P(u0,y0,d0),P(u0,y0,d1),P(u0,y1,d1),P(u0,y1,d0),-tx,0,-tz,c);quad(m,P(u1,y0,d1),P(u1,y0,d0),P(u1,y1,d0),P(u1,y1,d1),tx,0,tz,c);if(!noBack)quad(m,P(u1,y0,d0),P(u0,y0,d0),P(u0,y1,d0),P(u1,y1,d0),-nx,0,-nz,c)}
function flush(m,mat,cell,cast,recv=true){if(!m.i.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(m.n,v=>Math.round(v*127)),3,true));
  if(m.fac){g.setAttribute('tint',new THREE.BufferAttribute(Uint8Array.from(m.c,v=>v*255),3,true));g.setAttribute('st',new THREE.BufferAttribute(Uint8Array.from(m.s),4));g.setAttribute('fuv',new THREE.Float32BufferAttribute(m.u,2))}else{g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));if(m.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(m.u,2))}
  g.setIndex(m.i);g.computeBoundingSphere();const o=new THREE.Mesh(g,mat);o.matrixAutoUpdate=false;o.castShadow=cast;o.receiveShadow=recv;cell.g.add(o);return o}
const cHex=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};const sHex=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const CK={slab:cHex('#d9d4ca'),kg:cHex('#bdbab3'),kr:cHex('#b8322a'),kw:cHex('#e8e6e0'),kb:cHex('#2b5fa8'),ac:cHex('#e3e4e2'),acd:cHex('#6b6f72'),tank:cHex('#eef0f0'),pan:cHex('#16263c'),dark:cHex('#2b2d30'),tin:cHex('#a9adb0'),wood:cHex('#7a5636')};
const AWN=['#b5402f','#2f6b4f','#c9b38a','#28508a','#8b8f94','#d9a441'].map(cHex);
function buildCell(c){c.g=new THREE.Group();c.g.matrixAutoUpdate=false;const F=MB(1,1),T=MB(),RF=MB(1),TL=MB(1),RL=MB(1),SG=MB(1);
  for(const b of c.b){const P=b.P,n=P.length,fl=b.fl,FH=b.st==='hall'?4.4:3.3,H=fl*FH,ti=sHex(b.c),lt=cHex(b.c),stone=b.st==='stone',tower=b.st==='tower',house=b.st==='house',hall=b.st==='hall';
    const pit=b.roof&&P.length===4,par=pit?0:house?.55:.95;const acc=cHex(['#e8e2d6','#c9b9a2','#b98a66','#8f9aa0'][b.s%4]);
    for(let i=0;i<n;i++){const a=P[i],q=P[(i+1)%n],L=Math.hypot(q[0]-a[0],q[1]-a[1]);if(L<.12)continue;const tx=(q[0]-a[0])/L,tz=(q[1]-a[1])/L,nx=-tz,nz=tx;const mx=(a[0]+q[0])/2,mz=(a[1]+q[1])/2;
      const N=L<1.7?1:Math.max(1,Math.round(L/3.2)),bw=L/N,blank=L<1.7;let front=false,shop=false;
      if(!blank){const px=mx+nx*9,pz=mz+nz*9;const ne=nearEdge(mx+nx*6,mz+nz*6,26);if(ne){const e=edges[ne.e];const dx=ne.x-mx,dz=ne.z-mz;if(dx*nx+dz*nz>0&&ne.d<20){front=true;if(!house&&b.A>170&&e.w>=11&&L>7&&(fl>=2||hall))shop=hash(b.s,i)<(BIGC()?.8:.62)}}}
      const Q3=(u0,u1,y0,y1,row,c0,cn,v0,v1,seed)=>quad(F,[a[0]+tx*u0*bw,y0,a[1]+tz*u0*bw],[a[0]+tx*u1*bw,y0,a[1]+tz*u1*bw],[a[0]+tx*u1*bw,y1,a[1]+tz*u1*bw],[a[0]+tx*u0*bw,y1,a[1]+tz*u0*bw],nx,0,nz,ti,[u0,v0,u1,v0,u1,v1,u0,v1],[row,c0,cn,seed]);
      const blankT=stone?[0,6,2]:[0,0,4];let balRun=null;
      const endRun=()=>{if(!balRun)return;const u0=balRun.u*bw+.12,u1=(balRun.e+1)*bw-.12,dp=stone||tower?1.7:1.35;for(let f=1;f<fl;f++){const y=f*FH;obox(T,a[0],a[1],tx,tz,nx,nz,u0,u1,y-.16,y+.04,0,dp,CK.slab);
            const ty=(b.s+(tower?1:0))%4;if(ty===1&&!house||stone&&ty!==3){const Pq=(u,yy,d)=>[a[0]+tx*u+nx*d,yy,a[1]+tz*u+nz*d];for(const[p,r,nn]of[[Pq(u0,0,dp-.05),Pq(u1,0,dp-.05),u1-u0],[Pq(u0,0,0),Pq(u0,0,dp-.05),dp],[Pq(u1,0,dp-.05),Pq(u1,0,0),dp]])quad(RL,[p[0],y+.04,p[2]],[r[0],y+.04,r[2]],[r[0],y+1.08,r[2]],[p[0],y+1.08,p[2]],nx,0,nz,[1,1,1],[0,0,nn/1.05,0,nn/1.05,1,0,1])}
            else{const cc=ty===2?acc:lt;obox(T,a[0],a[1],tx,tz,nx,nz,u0,u1,y+.04,y+1.02,dp-.12,dp,cc,false);obox(T,a[0],a[1],tx,tz,nx,nz,u0,u0+.12,y+.04,y+1.02,0,dp-.12,cc,false);obox(T,a[0],a[1],tx,tz,nx,nz,u1-.12,u1,y+.04,y+1.02,0,dp-.12,cc,false)}}
          if(!house||fl>1)obox(T,a[0],a[1],tx,tz,nx,nz,u0,u1,H-.14,H+.04,0,dp*.8,CK.slab);balRun=null};
      for(let k=0;k<N;k++){const hk=hash(b.s*31+i,k),mid=Math.abs(k-(N-1)/2);let up,gd;
        if(blank){up=blankT;gd=blankT}
        else if(tower){up=b.s%2?[5,0,8]:(k%3===1?[2,0,8]:[4,0,6]);gd=[6,0,3]}
        else if(hall){up=k%2?blankT:[5,0,8];gd=hk<.5?[7,2,2]:blankT}
        else if(stone){up=L<6?(k%2?[4,0,6]:blankT):(k%4===1&&front?[2,0,8]:[4,0,6]);gd=hk<.2?[7,0,2]:up[0]===2?[4,0,6]:up}
        else if(house){up=N===1?[1,0,8]:(k%2===(b.s&1)?[1,0,8]:hk<.35&&front?[2,0,8]:blankT);gd=front&&k===(b.s%N)?[7,0,2]:hk<.55?[1,0,8]:hk<.62?[0,5,1]:blankT}
        else{const pt=(k+b.s)%4;up=L<7?(k%2?[3,0,8]:blankT):front||b.s%3?(pt===1||pt===2&&b.s%2?[2,0,8]:pt===3?[3,0,8]:[1,0,8]):(pt%2?[1,0,8]:[0,4,2]);gd=front&&k===(N>>1)?[7,0,2]:hk<.35?[7,4,2]:hk<.5?[7,2,2]:hk<.7?[1,0,8]:blankT}
        if(shop&&!blank)gd=[6,0,8];
        if(fl>1)Q3(k,k+1,FH,H,...up,1,fl,(b.s*7+i*3)%250);Q3(k,k+1,0,FH,...gd,0,1,(b.s*5+i*11+k)%250);
        const isB=up[0]===2&&fl>1&&!blank;if(isB){if(balRun)balRun.e=k;else balRun={u:k,e:k}}else endRun();
        if(shop){const u=k*bw;if((k&1)===0&&hk<.95){const si=(hash(b.s,k+i*9)*16)|0,sx=(si%4)/4,sy=1-((si>>2)+1)/4,w=Math.min(bw*(k+1<N?1.7:.9),4.6),u0=u+.2,y0=FH-.78,y1=FH-.08,d=.2;const X=(uu,yy)=>[a[0]+tx*uu+nx*d,yy,a[1]+tz*uu+nz*d];quad(SG,X(u0,y0),X(u0+w,y0),X(u0+w,y1),X(u0,y1),nx,0,nz,[1,1,1],[sx+.004,sy+.03,sx+.246,sy+.03,sx+.246,sy+.22,sx+.004,sy+.22]);obox(T,a[0],a[1],tx,tz,nx,nz,u0-.04,u0+w+.04,y0-.04,y1+.04,0,.18,CK.dark)}
          if(hk>.45){const ac=AWN[(hash(k,b.s)*AWN.length)|0],P3=(uu,yy,d)=>[a[0]+tx*uu+nx*d,yy,a[1]+tz*uu+nz*d];const sN=6;for(let s=0;s<sN;s++){const u0=u+.1+(bw-.2)*s/sN,u1=u+.1+(bw-.2)*(s+1)/sN,cc=s%2?ac:CK.kw;quad(T,P3(u0,2.35,1.35),P3(u1,2.35,1.35),P3(u1,2.62,.05),P3(u0,2.62,.05),nx*.2,.98,nz*.2,cc);quad(T,P3(u0,2.12,1.35),P3(u1,2.12,1.35),P3(u1,2.35,1.35),P3(u0,2.35,1.35),nx,0,nz,cc);quad(T,P3(u1,2.34,1.35),P3(u0,2.34,1.35),P3(u0,2.61,.05),P3(u1,2.61,.05),0,-1,0,cc)}}}
        // air conditioners
        if(!blank&&!tower&&up[0]!==2&&up[0]!==5&&fl>1)for(let f=1;f<fl;f++)if(hash(b.s+f*7,k*13+i)<(house?.12:.3)){const uu=k*bw+.12,y=f*FH+.35;obox(T,a[0],a[1],tx,tz,nx,nz,uu,uu+.82,y,y+.6,.06,.4,CK.ac);obox(T,a[0],a[1],tx,tz,nx,nz,uu+.1,uu+.55,y+.07,y+.53,.4,.41,CK.acd)}}
      endRun();
      if(!pit){Q3(0,N,H,H+par,...blankT,0,par/FH,3);const ix=nx*-.18,iz=nz*-.18;quad(T,[q[0]+ix,H,q[1]+iz],[a[0]+ix,H,a[1]+iz],[a[0]+ix,H+par,a[1]+iz],[q[0]+ix,H+par,q[1]+iz],-nx,0,-nz,lt);quad(T,[a[0]+nx*.05,H+par,a[1]+nz*.05],[q[0]+nx*.05,H+par,q[1]+nz*.05],[q[0]+ix*1.2,H+par,q[1]+iz*1.2],[a[0]+ix*1.2,H+par,a[1]+iz*1.2],0,1,0,CK.slab)}
      if(front&&!shop&&house&&N>1&&b.s%3===0){const u=(b.s%N)*bw;obox(T,a[0],a[1],tx,tz,nx,nz,u+.3,u+bw-.3,2.55,2.7,0,1.2,CK.slab)}}
    if(pit){// tiled gable roof with overhang
      const L1=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),L2=Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]);const o=L1>=L2?0:1,A=P[o],B=P[(o+1)%4],Cc=P[(o+2)%4],Dd=P[(o+3)%4];const len=Math.max(L1,L2),dep=Math.min(L1,L2),ov=.55;const tx=(B[0]-A[0])/len,tz=(B[1]-A[1])/len,nx=-tz,nz=tx;const h=H+dep*.30,sl=Math.hypot(dep/2+ov,dep*.30+ov*.6);const ey=H-ov*.6;
      const a=[A[0]-tx*ov+nx*ov,ey,A[1]-tz*ov+nz*ov],b2=[B[0]+tx*ov+nx*ov,ey,B[1]+tz*ov+nz*ov],c2=[Cc[0]+tx*ov-nx*ov,ey,Cc[1]+tz*ov-nz*ov],d=[Dd[0]-tx*ov-nx*ov,ey,Dd[1]-tz*ov-nz*ov];const r0=[(a[0]+d[0])/2,h,(a[2]+d[2])/2],r1=[(b2[0]+c2[0])/2,h,(b2[2]+c2[2])/2];const cs=[[.62,.33,.25],[.55,.27,.2],[.68,.4,.3]][b.s%3],W=(len+ov*2)/2.2,V=sl/2.2,ny=.86,k=.5;
      quad(TL,a,b2,r1,r0,nx*k,ny,nz*k,cs,[0,0,W,0,W,V,0,V]);quad(TL,c2,d,r0,r1,-nx*k,ny,-nz*k,cs,[0,0,W,0,W,V,0,V]);
      quad(T,b2,a,[a[0]-nx*ov,ey,a[2]-nz*ov],[b2[0]-nx*ov,ey,b2[2]-nz*ov],0,-1,0,CK.wood);quad(T,d,c2,[c2[0]+nx*ov,ey,c2[2]+nz*ov],[d[0]+nx*ov,ey,d[2]+nz*ov],0,-1,0,CK.wood);
      for(const[s0,s1,nn]of[[Dd,A,-1],[B,Cc,1]]){const m=[(s0[0]+s1[0])/2,H+dep*.30,(s0[1]+s1[1])/2];quad(F,[s0[0],H,s0[1]],[s1[0],H,s1[1]],m,m,tx*nn,0,tz*nn,ti,[0,0,1,0,.5,.6,.5,.6],[...blankT0(stone),5])}}
    else{let T3=[];try{T3=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[])}catch(e){}const g=.62+hash(b.s,9)*.3,rc=[g,g*.98,g*.94];const k0=RF.p.length/3;for(const p of P){RF.p.push(p[0],H,p[1]);RF.n.push(0,1,0);RF.c.push(...rc);RF.u.push(p[0]/6,p[1]/6)}for(const t of T3){const a=P[t[0]],q=P[t[1]],r=P[t[2]];const cr=(q[0]-a[0])*(r[1]-a[1])-(q[1]-a[1])*(r[0]-a[0]);cr<0?RF.i.push(k0+t[0],k0+t[1],k0+t[2]):RF.i.push(k0+t[0],k0+t[2],k0+t[1])}}
    // roof clutter: water heaters, stair room, AC
    const inn=pipP(b.cx,b.cz,P);if(inn&&!pit){const a=P[0],q=P[1],L=Math.hypot(q[0]-a[0],q[1]-a[1])||1,tx=(q[0]-a[0])/L,tz=(q[1]-a[1])/L,nx=-tz,nz=tx;const units=hall?0:Math.min(8,house?1:Math.max(1,Math.round(b.A/70)));
      for(let u=0;u<units;u++){const du=(u%4-1.5)*2.7,dn=((u>>2)-.5)*3.4;const x=b.cx+tx*du+nx*dn,z=b.cz+tz*du+nz*dn;if(!pipP(x,z,P))continue;const O=(u0,u1,y0,y1,d0,d1,c)=>obox(T,x,z,tx,tz,nx,nz,u0,u1,H+y0,H+y1,d0,d1,c,false);O(-.75,.75,1.15,1.65,-.5,0,CK.tank);O(-.6,-.55,0,1.2,-.3,-.25,CK.tin);O(.55,.6,0,1.2,-.3,-.25,CK.tin);
        const W=(uu,yy,d)=>[x+tx*uu+nx*d,H+yy,z+tz*uu+nz*d];quad(T,W(-.95,.25,1.4),W(.95,.25,1.4),W(.95,1.05,.1),W(-.95,1.05,.1),nx*.5,.86,nz*.5,CK.pan);quad(T,W(.95,.24,1.4),W(-.95,.24,1.4),W(-.95,1.04,.1),W(.95,1.04,.1),0,-1,0,CK.tin)}
      if(!house&&fl>=3&&b.A>150){const x=b.cx+nx*4.4,z=b.cz+nz*4.4;if(pipP(x,z,P))obox(T,x,z,tx,tz,nx,nz,-1.7,1.7,H,H+2.7,-1.6,1.6,lt,false)}
      if(hall||tower)for(let u=0;u<4;u++){const x=b.cx+(hash(b.s,u)-.5)*16,z=b.cz+(hash(u,b.s)-.5)*16;if(pipP(x,z,P))obox(T,x,z,tx,tz,nx,nz,-1.1,1.1,H,H+1.5,-.9,.9,CK.tin,false)}}}
  // kerb stones
  for(const ei of c.r||[]){const e=edges[ei];if(roads[e.r].sw<2)continue;const A=nodes[e.a],B=nodes[e.b],tx=(B.x-A.x)/e.L,tz=(B.z-A.z)/e.L;for(const s of[1,-1]){const nx=-tz*s,nz=tx*s,sty=hash(e.r*3+(s>0?1:0),77),m=Math.max(1,Math.round(e.L/1.0)),st=e.L/m;for(let k=0;k<m;k++){const u=(k+.5)*st,x=A.x+tx*u+nx*(e.w/2+.12),z=A.z+tz*u+nz*(e.w/2+.12);if(onRoad(x,z,.1,ei))continue;const nj=(nodes[e.a].e.length>2&&u<e.w/2+9)||(nodes[e.b].e.length>2&&e.L-u<e.w/2+9);let cc=CK.kg;if(nj)cc=k%2?CK.kr:CK.kw;else if(sty<.38&&e.w>=8)cc=k%2?CK.kb:CK.kw;
        const p=(d,uu,y)=>[A.x+tx*uu+nx*(e.w/2+d),y,A.z+tz*uu+nz*(e.w/2+d)],u0=k*st+.015,u1=(k+1)*st-.015;const q1=(a,b,c2,d2,n0,n1,n2)=>s>0?quad(T,a,b,c2,d2,n0,n1,n2,cc):quad(T,b,a,d2,c2,n0,n1,n2,cc);
        q1(p(0,u1,0),p(0,u0,0),p(.03,u0,.15),p(.03,u1,.15),-nx,.2,-nz);q1(p(.03,u1,.15),p(.03,u0,.15),p(.26,u0,.15),p(.26,u1,.15),0,1,0);q1(p(.26,u1,.15),p(.26,u0,.15),p(.27,u0,0),p(.27,u1,0),nx,0,nz)}}}
  if(!SIGNM){const t=SIGNT();SIGNM=PBR({map:t,roughness:.5,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:NIGHT*1.1})}
  c.m={f:flush(F,FACM,c,true),t:flush(T,TRIMM,c,true),r:flush(RF,ROOFM,c,true),l:flush(TL,TILEM,c,true),a:flush(RL,RAILM,c,false),s:flush(SG,SIGNM,c,false)};S.add(c.g)}
const blankT0=stone=>stone?[0,6,2]:[0,0,4];const BIGC=()=>D.bld.length>2300;
function dropCell(c){S.remove(c.g);c.g.children.forEach(o=>o.geometry.dispose());c.g=null;c.m=null}
let cellQ=[],cellAt=null;
/* called every frame: build at most a couple of cells, nearest first; hide small details far away */
function streamCells(x,z,budget){const V=VIEW();if(!cellAt||Math.hypot(cellAt[0]-x,cellAt[1]-z)>22){cellAt=[x,z];cellQ=[];for(const c of CELLS.values()){const cx=(c.i+.5)*CS,cz=(c.j+.5)*CS,d=Math.hypot(cx-x,cz-z);c.d=d;if(d<V&&!c.g)cellQ.push(c);else if(c.g&&d>V+220)dropCell(c);if(c.g){const nr=d<(Q===2?300:210);if(c.m.t)c.m.t.visible=d<(Q===2?330:210);if(c.m.a)c.m.a.visible=nr;if(c.m.s)c.m.s.visible=d<330;c.g.visible=d<V+90}}cellQ.sort((a,b)=>b.d-a.d)}
  const t0=performance.now();while(cellQ.length&&budget-->0){const c=cellQ.pop();if(!c.g)buildCell(c);if(performance.now()-t0>9&&budget<900)break}}
