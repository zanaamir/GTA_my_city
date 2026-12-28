/* ---------- opening screen ---------- */
let CSEL=null,trP=null;const cn=t=>String(t).replace(/[\s\-–־'"׳״()]/g,'').replace(/יי/g,'י').replace(/וו/g,'ו');
function sugg(){const q=cn($('#pcity').value),box=$('#csug');if(!q){box.hidden=true;return}const st=[],inn=[];for(const c of IL.cities){const k=cn(c[1]);if(k.startsWith(q))st.push(c);else if(k.includes(q))inn.push(c)}const by=(a,b)=>b[4]-a[4];const L=st.sort(by).concat(inn.sort(by)).slice(0,7);box.innerHTML=L.length?L.map((c,i)=>`<div data-i="${c[0]}"${i?'':' class="on"'}>${esc(c[1])}</div>`).join(''):'<div style="opacity:.6;cursor:default">לא מצאתי מקום בשם הזה</div>';box.hidden=false;sugg.L=L}
$('#pcity').addEventListener('input',()=>{CSEL=null;sugg()});$('#pcity').addEventListener('focus',e=>e.target.select());
$('#pcity').addEventListener('keydown',e=>{if(e.key==='Enter'&&sugg.L&&sugg.L[0]&&!$('#csug').hidden){pickCity(sugg.L[0]);e.preventDefault()}});
$('#csug').addEventListener('pointerdown',e=>{const d=e.target.closest('[data-i]');if(!d)return;e.preventDefault();pickCity(IL.cities.find(c=>c[0]===+d.dataset.i))});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.cityin'))$('#csug').hidden=true});
/* choosing a place moves the camera there right away, so the game starts with no waiting */
function pickCity(c){if(!c)return;CSEL=c;$('#pcity').value=c[1];$('#pcity').blur();$('#csug').hidden=true;$('#pcity').style.borderColor='';try{localStorage.setItem('ky-city',c[0])}catch(e){}if(CITY===c)return trP;CITY=c;$('#go').classList.add('busy');const pr=trP=travel(c[2],c[3]).then(ok=>{if(trP===pr){$('#go').classList.remove('busy');MCX=pl.x;MCZ=pl.z;MS_=null}return ok});return pr}
async function begin(){if(begin.b)return;const nm=$('#pname').value.trim();if(!CSEL){const q=cn($('#pcity').value),c=IL.cities.find(x=>cn(x[1])===q)||(sugg.L&&q&&sugg.L[0]);if(c)pickCity(c)}
  if(!CSEL){$('#pcity').focus();$('#pcity').style.borderColor='#ff3d8b';toast('בחרו מאיפה יוצאים',2000);return}if(!nm){$('#pname').focus();$('#pname').style.borderColor='#ff3d8b';toast('איך קוראים לכם?',1800);return}
  try{localStorage.setItem('ky-name',nm)}catch(e){}begin.b=1;try{if(trP){await trP}else if(Math.hypot(pl.x+OGX-CSEL[2],pl.z+OGZ-CSEL[3])>1600){await(trP=travel(CSEL[2],CSEL[3]))}startGame()}finally{begin.b=0}}
$('#go').onclick=begin;$('#pname').addEventListener('keydown',e=>{if(e.key==='Enter')begin()});
/* after a drive across the country the original start area is gone, so load it again */
async function again(){show('#over',false);const c=CITY;if(Math.hypot(pl.x+OGX-c[2],pl.z+OGZ-c[3])>900){toast('חוזרים ל'+c[1]+'…',4000);state='menu';await travel(c[2],c[3])}startGame()}

(async()=>{try{const pr=[0,0],bar=()=>{$('#lbar').style.width=Math.min(80,(pr[0]+pr[1])/1.75e6*80)+'%'};
  const[a,b]=await Promise.all([unz('il.json.gz',n=>{pr[0]=n;bar()}),unz('dem.bin.gz',n=>{pr[1]=n;bar()})]);IL=jsn(a);{const h=new Int32Array(b.slice(0,20)),w=h[2],hh=h[3],n=w*hh,lo=new Uint8Array(b,20,n),hi=new Uint8Array(b,20+n,n),f=new Float32Array(n);for(let j=0,k=0;j<hh;j++){let v=0;for(let i=0;i<w;i++,k++){const z=lo[k]|hi[k]<<8;v+=(z>>>1)^-(z&1);f[k]=v/4}}DEM={x0:h[0],y0:h[1],w,h:hh,s:h[4],a:f};IL.W=w/h[4];IL.H=hh/h[4]}
  for(const[y,r]of IL.tiles)for(let i=0;i<r.length;i+=2)for(let x=r[i];x<=r[i+1];x++)TSET.add(tkey(x,y));buildOV();
  if(document.fonts)await Promise.race([document.fonts.load('900 40px Rubik'),new Promise(r=>setTimeout(r,2000))]);
  $('#lmsg').textContent='בונה את הרחובות…';initMats();initNature();const id=+(QS.get('c')||0)||+(()=>{try{return localStorage.getItem('ky-city')}catch(e){}})()||599;CITY=CSEL=IL.cities.find(c=>c[0]===id)||IL.cities.find(c=>c[0]===599);$('#pcity').value=CITY[1];
  todInit();await travel(CITY[2],CITY[3],k=>{$('#lbar').style.width=80+k*20+'%'});MCX=pl.x;MCZ=pl.z;mkCars();menuCam(0);applyTOD(TOD);streamCells(pl.x,pl.z,14);
  $('#load').remove();state='menu';show('#menu',true)
}catch(err){$('#lmsg').textContent='שגיאה בטעינת המפה: '+err.message;console.error(err)}})();
requestAnimationFrame(frame);
