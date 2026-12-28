/* ---------- the land: real elevations for the whole country ----------
   Game logic stays flat (x,z). Every shader lifts its geometry by the terrain height, taken from a height map around the player. */
const TL=2085.54497153589,HN=256,HT=TL/64;let IL=null,DEM=null,OGX=0,OGZ=0;
const HD=new Float32Array(HN*HN);let HOX=0,HOZ=0,HOK=false;
{const t=new THREE.DataTexture(HD,HN,HN,THREE.RedFormat,THREE.FloatType);t.internalFormat='R32F';t.minFilter=t.magFilter=THREE.NearestFilter;U.uHT={value:t};U.uHW={value:new THREE.Vector4(0,0,1/HT,0)};U.uPl={value:new THREE.Vector4(0,0,300,0)}}
const demV=(i,j)=>DEM.a[clamp(j,0,DEM.h-1)*DEM.w+clamp(i,0,DEM.w-1)];
/* smooth (B-spline) height at national coordinates */
function demAt(nx,nz){const s=TL/DEM.s,u=nx/s-.5,v=nz/s-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;const w=t=>[(1-t)**3/6,(3*t*t*t-6*t*t+4)/6,(-3*t*t*t+3*t*t+3*t+1)/6,t*t*t/6],a=w(f),b=w(g);let h=0;for(let q=0;q<4;q++)for(let p=0;p<4;p++)h+=a[p]*b[q]*demV(i+p-1,j+q-1);return h}
function HY(x,z){if(!DEM)return 0;const u=(x-HOX)/HT,v=(z-HOZ)/HT,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=HN-1||j>=HN-1)return demAt(x+OGX,z+OGZ);const f=u-i,g=v-j,k=j*HN+i;return(HD[k]*(1-f)+HD[k+1]*f)*(1-g)+(HD[k+HN]*(1-f)+HD[k+HN+1]*f)*g}
function heightWin(x,z,force){if(!DEM)return;const cx=HOX+HN*HT/2,cz=HOZ+HN*HT/2;if(HOK&&!force&&Math.max(Math.abs(cx-x),Math.abs(cz-z))<1100)return;HOK=true;
  const i0=Math.round((x+OGX)/HT)-HN/2,j0=Math.round((z+OGZ)/HT)-HN/2;HOX=i0*HT-OGX;HOZ=j0*HT-OGZ;for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)HD[j*HN+i]=demAt((i0+i)*HT,(j0+j)*HT);for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const k=j*HN+i;HGX[k]=(HD[k+(i<HN-1?1:0)]-HD[k-(i?1:0)])/(2*HT);HGZ[k]=(HD[k+(j<HN-1?HN:0)]-HD[k-(j?HN:0)])/(2*HT)}U.uHT.value.needsUpdate=true;U.uHW.value.set(HOX,HOZ,1/HT,0)}
/* height and slope together, for baking static geometry */
const HGX=new Float32Array(HN*HN),HGZ=new Float32Array(HN*HN),HO=[0,0,0];
function HN3(x,z){const u=(x-HOX)/HT,v=(z-HOZ)/HT,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=HN-1||j>=HN-1){const n=x+OGX,m=z+OGZ;HO[0]=demAt(n,m);HO[1]=(demAt(n+30,m)-demAt(n-30,m))/60;HO[2]=(demAt(n,m+30)-demAt(n,m-30))/60;return HO}const f=u-i,g=v-j,k=j*HN+i,a=(1-f)*(1-g),b=f*(1-g),c=(1-f)*g,d=f*g;HO[0]=HD[k]*a+HD[k+1]*b+HD[k+HN]*c+HD[k+HN+1]*d;HO[1]=HGX[k]*a+HGX[k+1]*b+HGX[k+HN]*c+HGX[k+HN+1]*d;HO[2]=HGZ[k]*a+HGZ[k+1]*b+HGZ[k+HN]*c+HGZ[k+HN+1]*d;return HO}
const slopeAt=(x,z,e=20)=>[(HY(x+e,z)-HY(x-e,z))/(2*e),(HY(x,z+e)-HY(x,z-e))/(2*e)];
THREE.ShaderChunk.common+=`
uniform highp sampler2D uHT;uniform highp vec4 uHW;
float hT(highp vec2 p){p=(p-uHW.xy)*uHW.z;p=clamp(p,0.,254.9);highp vec2 i=floor(p),f=p-i;i=(i+.5)/256.;const float e=1./256.;return mix(mix(texture2D(uHT,i).r,texture2D(uHT,i+vec2(e,0.)).r,f.x),mix(texture2D(uHT,i+vec2(0.,e)).r,texture2D(uHT,i+e).r,f.x),f.y);}
`;
/* model matrices carry a mark in [1][1]: 1.0001 = lift every vertex on its own (world geometry), 1.0002 = do not lift, otherwise lift the object as one piece */
THREE.ShaderChunk.project_vertex=`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
float dyH=0.;{float mk=abs(modelMatrix[1][1]);
#ifndef USE_INSTANCING
if(mk<1.00015&&mk>1.00005)dyH=hT((modelMatrix*mvPosition).xz);else if(mk<1.00025&&mk>1.00015)dyH=0.;else dyH=hT(modelMatrix[3].xz);
#endif
}
mvPosition=modelViewMatrix*mvPosition;mvPosition.xyz+=dyH*viewMatrix[1].xyz;gl_Position=projectionMatrix*mvPosition;`;
THREE.ShaderChunk.worldpos_vertex=THREE.ShaderChunk.worldpos_vertex.replace(/#endif\s*$/,'worldPosition.y+=dyH;\n#endif');
THREE.Material.prototype.onBeforeCompile=function(s){s.uniforms.uHT=U.uHT;s.uniforms.uHW=U.uHW};
const markY=(o,x,z,k)=>{o.matrixAutoUpdate=false;o.matrix.makeTranslation(x,0,z);o.matrix.elements[5]=k||1.0002;if(!k||k>1.00015)o.userData.abs=1;o.matrixWorldNeedsUpdate=true;return o};
{const sp=new THREE.Sphere();THREE.Frustum.prototype.intersectsObject=function(o){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();sp.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);if(!o.userData.abs)sp.center.y+=HY(sp.center.x,sp.center.z);sp.radius+=o.userData.hr||0;return this.intersectsSphere(sp)}}
/* 0 = green Mediterranean north, 1 = desert */
function dryAt(nx,nz){const la=1-nz/((IL?IL.H:212)*TL);const e=nx/((IL?IL.W:80)*TL);const latS=clamp((nz/TL-104)/16,0,1),east=clamp((nx/TL-52-Math.max(0,(44-nz/TL)*2))/7,0,1)*clamp((nz/TL-52)/18,0,1);return Math.max(latS,east)}
const CG_={g:new THREE.Color('#8d9163'),d:new THREE.Color('#c3a87c'),s:new THREE.Color('#1f5f7e'),k:new THREE.Color('#3b7f96')};
const isSea=h=>h<.7&&h>-1.6,isLake=h=>Math.abs(h+211)<1.2||Math.abs(h+432)<1.4;
function landCol(c,nx,nz){return c.copy(CG_.g).lerp(CG_.d,dryAt(nx,nz))}
/* distant mountains: coarse mesh, rebuilt while driving */
let farM=null,farAt=null;
function updFar(x,z){if(!DEM||!FARMAT)return;const step=TL/4,F=Q===2?72:Q===1?52:40;if(farAt&&Math.hypot(farAt[0]-x,farAt[1]-z)<900)return;farAt=[x,z];
  if(!farM){const g=new THREE.BufferGeometry(),n=F+1,ix=[];for(let j=0;j<F;j++)for(let i=0;i<F;i++){const a=j*n+i;ix.push(a,a+n,a+1,a+1,a+n,a+n+1)}g.setIndex(ix);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*n*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*n*3),3));farM=new THREE.Mesh(g,FARMAT);farM.frustumCulled=false;farM.renderOrder=-9;farM.layers.set(1);farM.receiveShadow=false;S.add(farM);farM.userData.F=F}
  const n=farM.userData.F+1,i0=Math.round((x+OGX)/step)-(n>>1),j0=Math.round((z+OGZ)/step)-(n>>1),p=farM.geometry.attributes.position,q=farM.geometry.attributes.color,c=new THREE.Color();
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const nx=(i0+i)*step,nz=(j0+j)*step,h=demAt(nx,nz),k=j*n+i;p.setXYZ(k,i*step,isSea(h)?-.4:h-4,j*step);if(isSea(h)&&nx<60*TL)c.copy(CG_.s);else if(isLake(h))c.copy(CG_.k);else landCol(c,nx,nz);q.setXYZ(k,c.r,c.g,c.b)}
  p.needsUpdate=q.needsUpdate=true;farM.geometry.computeVertexNormals();markY(farM,i0*step-OGX,j0*step-OGZ,1.0002)}
