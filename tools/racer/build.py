import re
old=open('base2.html').read().split('\n')
def grab(start):
    for i,l in enumerate(old):
        if l.startswith(start):
            j=i+1
            while old[j].startswith(' '):j+=1
            return '\n'.join(old[i:j])
    raise SystemExit('missing '+start)
H=[grab(s) for s in ['const mkC=','const CTex=','function speck','function blotch','function mergeC(','const cylB=','function crownGeo','function palmGeo','function mergeG(','function boxAt','const lerpT=','function loft','function frustum','const wheel=','const leafTex=','const frondTex=']]
H=[h.replace('const v=.62+.38*(y*.5+.5)','const v=.84+.16*(y*.5+.5)') if h.startswith('function crownGeo') else h for h in H]
H.insert(2,'function rep(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t}')
H=[h.replace("c.set(h||'#ffffff');","c.set(h||'#ffffff').convertSRGBToLinear();") if h.startswith('function mergeC') else h for h in H]
js='\n'.join(H)+'\n'+'\n'.join(open(f).read() for f in ['w1_world.js','w2_cars.js','w3_fx.js','w4_game.js','w5_ui.js'])
js=js.replace('/*TRACK*/null',open('track.json').read())
out=open('w0.html').read().replace('/*CODE*/',js)
open('index.html','w').write(out);open('test.html','w').write(out.replace('/*BOT*/','if(window.BOT)BOT(inp,dt);').replace("$('#load').remove();","$('#load').remove();window.G={tick,render,startRace,go,menu,C,S,R,cam,inp,CARS,N,SEG,at,fire,boost,kill,hitCar,place,items,RL,POOL,get cars(){return cars},get HUM(){return HUM},get order(){return order},get state(){return state},set state(v){state=v},get cd(){return cd},set cd(v){cd=v},get medals(){return medals},get score(){return score},get round(){return round},get PJ(){return PJ},get T(){return T_},think,sim,set CARSEL(v){CARSEL=v},set MSEL(v){MSEL=v},drawMenu,TY,GAP,WL,KV,get slow(){return slow},get endT(){return endT}};"));print(len(out))
open('/tmp/chk.js','w').write(re.search(r"<script>\n(.*)</script>",out,re.S).group(1))
