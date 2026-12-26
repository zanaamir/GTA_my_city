let POST=Q>0;const PS=new THREE.Scene(),PC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);let RT=null,BL=[];
const VS2='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';const FSM=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:VS2,fragmentShader:f});
const PM=FSM({t:{value:null},b1:{value:null},b2:{value:null},nt:{value:0},ex:{value:1},sd:{value:0},sp:{value:0},rs:{value:new THREE.Vector2(1,1)}},`uniform sampler2D t,b1,b2;uniform float nt,ex,sd,sp;uniform vec2 rs;varying vec2 u;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u-.5;vec3 c=texture2D(t,u).rgb;
 if(sp>.01){vec3 a=c;for(int i=1;i<5;i++){a+=texture2D(t,u-q*float(i)*.012*sp*smoothstep(.12,.5,length(q))).rgb;}c=a*.2;}
 c+=texture2D(b1,u).rgb*(.10+.16*nt)+texture2D(b2,u).rgb*(.08+.16*nt);
 c*=ex;c=aces(c);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.14);c+=vec3(-.004,.006,.012)*(1.-l)*.9+vec3(.020,.006,-.018)*l;
 c*=1.-dot(q,q)*.42;c+=(fract(sin(dot(u*rs+sd,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`);
const BE_=FSM({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)*px;c+=min(texture2D(t,u+o).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,2.2,l);gl_FragColor=vec4(c,1.);}`);
const BB_=FSM({t:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
const PQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),PM);PQ.frustumCulled=false;PS.add(PQ);
const HF=(()=>{const gl=R.getContext();return R.capabilities.isWebGL2&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))?THREE.HalfFloatType:THREE.UnsignedByteType})();
if(HF!==THREE.HalfFloatType)POST=false;
function mkRT(){const v=new THREE.Vector2();R.getDrawingBufferSize(v);if(RT&&RT.width===v.x&&RT.height===v.y)return;if(RT){RT.dispose();BL.forEach(b=>b.dispose())}const o={type:HF,format:THREE.RGBAFormat,depthBuffer:true};RT=new(THREE.WebGLMultisampleRenderTarget||THREE.WebGLRenderTarget)(v.x,v.y,o);RT.samples=COARSE?2:4;
  const b=k=>new THREE.WebGLRenderTarget(Math.max(2,v.x>>k),Math.max(2,v.y>>k),{type:HF,format:THREE.RGBAFormat,depthBuffer:false});BL=[b(2),b(2),b(4),b(4)];PM.uniforms.t.value=RT.texture;PM.uniforms.b1.value=BL[0].texture;PM.uniforms.b2.value=BL[2].texture;PM.uniforms.rs.value.copy(v)}
const fsq=(m,to)=>{PQ.material=m;R.setRenderTarget(to);R.render(PS,PC)};
/* mirror image of the scene for wet asphalt */
let MR=null;const VC_=new THREE.PerspectiveCamera(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_v3=new THREE.Vector3();
function mirror(){const on=Q===2&&POST&&WET>.06&&C.position.y<40;U.uRk.value=on?1:0;if(!on)return;const w=Math.round(innerWidth*.45),h=Math.round(innerHeight*.45);if(!MR||MR.width!==w||MR.height!==h){if(MR)MR.dispose();MR=new THREE.WebGLRenderTarget(w,h,{type:HF,format:THREE.RGBAFormat});U.uRf.value=null}
  C.updateMatrixWorld();C.getWorldDirection(_v1);_v3.set(0,1,0).applyQuaternion(C.quaternion);VC_.position.set(C.position.x,-C.position.y,C.position.z);VC_.up.set(_v3.x,-_v3.y,_v3.z);_v2.copy(C.position).add(_v1);VC_.lookAt(_v2.x,-_v2.y,_v2.z);VC_.near=C.near;VC_.far=C.far;VC_.far=230;VC_.fov=C.fov;VC_.aspect=C.aspect;VC_.updateProjectionMatrix();VC_.updateMatrixWorld();VC_.matrixWorldInverse.copy(VC_.matrixWorld).invert();
  U.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(VC_.projectionMatrix).multiply(VC_.matrixWorldInverse);
  U.uRf.value=null;U.uRk.value=0;const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(MR);R.render(S,VC_);R.setRenderTarget(null);R.shadowMap.autoUpdate=au;U.uRf.value=MR.texture;U.uRk.value=1}
function render(){R.info.reset();if(POST){R.toneMapping=THREE.NoToneMapping;mkRT();mirror();R.setRenderTarget(RT);R.render(S,C);
    const w=BL[0].width,h=BL[0].height;BE_.uniforms.t.value=RT.texture;BE_.uniforms.px.value.set(1/RT.width,1/RT.height);fsq(BE_,BL[0]);
    const bl=(a,b,W,H)=>{BB_.uniforms.t.value=a.texture;BB_.uniforms.d.value.set(1/W,0);fsq(BB_,b);BB_.uniforms.t.value=b.texture;BB_.uniforms.d.value.set(0,1/H);fsq(BB_,a)};bl(BL[0],BL[1],w,h);
    BE_.uniforms.t.value=BL[0].texture;PQ.material=BB_;BB_.uniforms.t.value=BL[0].texture;BB_.uniforms.d.value.set(1/w,0);R.setRenderTarget(BL[2]);R.render(PS,PC);const W=BL[2].width,H=BL[2].height;bl(BL[2],BL[3],W,H);bl(BL[2],BL[3],W/2,H/2);
    PM.uniforms.sd.value=Math.random();fsq(PM,null)}else{R.toneMapping=THREE.ACESFilmicToneMapping;U.uRk.value=0;R.setRenderTarget(null);R.render(S,C)}}
function resize(){R.setPixelRatio(DPR0()*dprK);R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}addEventListener('resize',resize);resize();
/* keep it smooth: when the frame rate drops, lower the resolution first and only then the quality level */
let aqT=0,aqN=0,aqBad=0;function autoQ(rdt){if(QFIX||document.hidden||rdt>.6)return;aqT+=rdt;aqN++;if(aqT<3)return;const f=aqN/aqT;aqT=aqN=0;if(f<33){if(++aqBad<2)return;aqBad=0;if(dprK>.72){dprK-=.14;resize()}else if(Q===2){setQ(1)}else if(Q===1&&f<24){setQ(0)}}else{aqBad=0;if(f>57&&dprK<1){dprK=Math.min(1,dprK+.07);resize()}}}
function setQ(q){Q=q;dprK=1;try{localStorage.setItem('ky-q',q)}catch(e){}if(q===0){POST=false;sun.castShadow=false}cellAt=null;nearAt=null;applyTOD(TOD);resize()}
