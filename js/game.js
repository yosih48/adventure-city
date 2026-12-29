// game.js: renderer, player, traffic, missions, camera, HUD and main loop
if(window.THREE&&typeof blocks!=='undefined'){
const $=id=>document.getElementById(id);
const isTouch=matchMedia('(hover:none),(pointer:coarse)').matches;
const lerpA=(a,b,t)=>{const d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*Math.min(1,t)};

// ---------- renderer, sky, light ----------
const renderer=(()=>{try{return new THREE.WebGLRenderer({canvas:$('view'),antialias:!REAL,powerPreference:'high-performance'})}catch(e){// the browser gives no picture right now: once more in a moment, with the light look
  START9.tell('רגע, מנסים שוב...');try{localStorage.setItem('kidcity_real','0')}catch(q){}setTimeout(()=>START9.again(),6000);throw e}})();
renderer.setPixelRatio(Math.min(devicePixelRatio||1,isTouch?1.5:2));
renderer.outputEncoding=THREE.GammaEncoding;renderer.gammaFactor=2;renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=.82;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const camera=new THREE.PerspectiveCamera(60,1,.5,REAL?6000:1600);
if(REAL){renderer.toneMapping=THREE.NoToneMapping;RS.start(renderer)}
// when the graphics card gives up, the page starts anew; after the second time with the drawn look
if(REAL)$('view').addEventListener('webglcontextlost',()=>{let n=1;try{n=1+(+sessionStorage.getItem('kidcity_lost')||0);sessionStorage.setItem('kidcity_lost',n);if(n>1)localStorage.setItem('kidcity_real','0')}catch(e){}if(!window.KEEPLOST){save();setTimeout(()=>START9.again(),400)}});
const HZ=new THREE.Color('#cfeeff');
scene.background=HZ;scene.fog=new THREE.Fog(HZ,150,600);
const hemi=new THREE.HemisphereLight('#f2f8ff','#c9bfa6',.72);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff1d8',.62);
sun.castShadow=true;const SS=isTouch?1024:2048;sun.shadow.mapSize.set(SS,SS);
Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:1,far:300});
sun.shadow.bias=-.0005;scene.add(sun,sun.target);
let sun2=null;if(REAL){sun.shadow.mapSize.set(RQ.shadow,RQ.shadow);Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun2=new THREE.DirectionalLight('#000000',0);sun2.castShadow=true;sun2.shadow.mapSize.set(2048,2048);Object.assign(sun2.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:1,far:900});sun2.shadow.bias=-.0009;sun2.shadow.normalBias=.2;sun2.userData.flat=sun2.target.userData.flat=true;scene.add(sun2,sun2.target)}
sun.userData.flat=sun.target.userData.flat=hemi.userData.flat=true;
scene.autoUpdate=false;{const draw=renderer.render.bind(renderer);renderer.render=(s,c)=>{if(s===scene){scene.updateMatrixWorld();liftScene();if(REAL&&RS.ready)return RS.post(draw,renderer,s,c,realSpeed())}draw(s,c)}}
const realSpeed=()=>room||onFoot||camMode===1?0:Math.min(.04,Math.max(0,Math.abs(P.v)-10)*.0012);
const skyDome=makeSkyDome(),stars=makeStars();

// ---------- state ----------
// the first place in the city: in the street in front of the own house
const START=(()=>{const b=blocks.find(b=>b.type==='home'),e=b.L.e,l=e.lane[1]||e.lane[-1],[x,z,dx,dz]=NET.along(l.p,l.cum,Math.max(2,Math.min(l.len-6,l.len*.35)));return {x,z,a:Math.atan2(dz,dx)}})();
let S={coins:0,veh:'car',x:START.x,z:START.z,a:START.a,tod:.12,sky:'auto'};
try{
  const old=JSON.parse(localStorage.getItem('kidcity')||'null'),cur=JSON.parse(localStorage.getItem('kidcity3d')||'null');
  if(cur)Object.assign(S,cur);else if(old)S.coins=old.coins|0,S.veh=old.veh||'car';
}catch(e){}
const fixSky=()=>{if(typeof S.tod!=='number'||!isFinite(S.tod))S.tod=.12;S.tod=(S.tod%1+1)%1;if(!['auto','day','night'].includes(S.sky))S.sky='auto'};fixSky();
// every city keeps its own stars, stops and place to go on from
{const pc=S.pc=S.pc||{},was=S.city||'adventure';if(was!==CITYID){pc[was]={stars:S.stars,busst:S.busst,stops:S.stops};const q=pc[CITYID]||{};S.stars=q.stars||[];S.busst=q.busst||[];S.stops=q.stops||[];S.x=START.x;S.z=START.z;S.a=START.a}S.city=CITYID;if(S.net!==1){S.net=1;S.x=START.x;S.z=START.z;S.a=START.a}}
if(S.vehKeep){S.veh=S.vehKeep;delete S.vehKeep}if(!VEH.some(v=>v.id===S.veh&&!v.hidden))S.veh='car';// a borrowed taxi or tram stays in its mission
const veh=()=>VEH.find(v=>v.id===S.veh)||VEH[0];
const P={x:S.x,z:S.z,a:S.a,v:0,y:0,vy:0,ground:true,air:0,pitch:0,roll:0,squash:0};
function validPos(){if(!isFinite(P.x)||!isFinite(P.z)||solid(P.x,P.z,2)){P.x=START.x;P.z=START.z;P.a=START.a}}
validPos();
// on foot: F is the person you walk with; the vehicle P stays parked meanwhile
const F={x:0,z:0,y:0,a:0,v:0,vy:0,ground:true,ph:0,wave:0,ride:null,rideCD:0};
let HOME=null,SHOPS=null,PETS=null,GAMES=null,LUNA=null,SEAS=null,VOICE=null,LMK=null,LANDS9=null,MUSIC=null,PASS=null,MAPS=null,turboT=0,sirenT=0,pup=null,onFoot=false,hero=null,quackT=0,runOn=false,doorCD=0,fading=false;const roomUsed={};
const me=()=>onFoot?F:P,mapMe=()=>room?room.out:me();// on the map a person in a room is at its door
const save=()=>{if(!ACC.ok())return;S.x=P.x;S.z=P.z;S.a=P.a;try{localStorage.setItem('kidcity3d',JSON.stringify(S))}catch(e){}ACC.touch()};

// ---------- sound ----------
let AC=START9.ac,muted=false;// the touch on the first screen already opened the sound
function tone(f,d,type='square',vol=.07,slide=0,delay=0){
  if(!AC||muted)return;
  const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,t+d);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02);
}
const seq=(fs,step,len,type='square',vol=.06)=>fs.forEach((f,i)=>tone(f,len,type,vol,0,i*step));
const sfx={
  coin:()=>{tone(988,.08,'square',.045);tone(1319,.12,'square',.045,0,.07)},
  horn:()=>{tone(392,.28,'sawtooth',.05);tone(494,.28,'sawtooth',.045)},
  bump:()=>tone(170,.2,'triangle',.14,.5),
  pick:()=>seq([523,659,784],.09,.12),
  win:()=>seq([523,659,784,1047,784,1047],.11,.14),
  unlock:()=>seq([392,523,659,784,1047],.1,.18,'triangle',.08),
  jump:()=>tone(330,.35,'triangle',.08,2.2),
  land:()=>tone(140,.18,'triangle',.12,.6),
  quack:()=>{tone(640,.09,'sawtooth',.045,.6);tone(600,.12,'sawtooth',.045,.55,.13)},
  pop:()=>{tone(700,.06,'square',.05,1.8);tone(1200,.1,'triangle',.05,0,.06)},
  ring:()=>{tone(1047,.09,'triangle',.07);tone(1568,.18,'triangle',.07,0,.08)},
  jingle:()=>seq([784,988,1175,988,1319,1175,1568],.11,.13,'triangle',.06),
  siren:()=>{for(let i=0;i<4;i++)tone(i%2?988:740,.3,'triangle',.06,0,i*.31)},
  beep:f=>tone(f,.18,'square',.05),
  splash:()=>{tone(900,.1,'triangle',.05,.35);tone(520,.16,'triangle',.05,.4,.05)},
  choo:()=>{for(const d of[0,.34]){tone(622,.28,'triangle',.06,0,d);tone(784,.28,'triangle',.05,0,d)}},
  chop:()=>tone(95,.05,'triangle',.05,.7)
};
function initAudio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{})}
// looping water hiss for the fire truck, faded in and out
let hissG=null,hissOn=false;
function hiss(on){
  if(on===hissOn)return;hissOn=on;
  if(!AC)return;
  if(!hissG){
    const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=AC.createBufferSource(),f=AC.createBiquadFilter();hissG=AC.createGain();
    s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=2200;f.Q.value=.7;hissG.gain.value=0;
    s.connect(f).connect(hissG).connect(AC.destination);s.start();
  }
  hissG.gain.setTargetAtTime(on&&!muted?.045:0,AC.currentTime,.06);
}

// soft rain
let rainG=null;
function rainSound(v){
  if(!AC||(!rainG&&v<.02))return;
  if(!rainG){
    const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l+=(Math.random()*2-1-l)*.35;d[i]=l}
    const s=AC.createBufferSource(),f=AC.createBiquadFilter();rainG=AC.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=2600;rainG.gain.value=0;s.connect(f).connect(rainG).connect(AC.destination);s.start();
  }
  rainG.gain.setTargetAtTime(muted?0:v*.05,AC.currentTime,.3);
}

// ---------- HUD helpers ----------
let toastT=0;
function toast(t,len=2){const el=$('toast');el.textContent=t;el.style.opacity=1;toastT=len}
const say=(t,again)=>VOICE?VOICE.say(t,again):false,tell=(t,len)=>{toast(t,len);say(t)};// tell: shown and also read aloud
const floats=[],_pv=new THREE.Vector3();
function floatText(t,x,y,z,life=1.1){const el=document.createElement('div');el.className='fl';el.textContent=t;$('floats').append(el);floats.push({el,x,y,z,l:life,max:life})}
const face=(id,i,t,label,on)=>{const b=$(id);b.dataset.i=i;b.textContent=t;b.setAttribute('aria-label',label||t);b.classList.toggle('on',!!on)};// picture and caption of a button
function setCoins(){$('coins').textContent=S.coins}
setCoins();

// ---------- world objects (built after the font loads) ----------
let ready=false,paused=true,inGarage=false,cars=[],walkers,coinMesh,coins=[],marker,guide,cargo,confetti,ducks,waiter,kitten,shopBox,pumpkins=[],bins=[],landing,boatM,holder,tilt,pMesh,pupils=[],wheels=[],beacons=[],spins=[],carR=1.7,miniBg;
let twoBar=null,twoCrank=null;
const vMesh=geo=>{const m=new THREE.Mesh(geo,VMAT);m.castShadow=true;m.add(new THREE.Mesh(geo.userData.lights,LIGHTMAT));return m};

function setVehicle(){
  const v=veh();
  if(pMesh)tilt.remove(pMesh);
  const tk=vehParts(v.id,v.id==='car'&&S.carc?{'#ff5d73':S.carc,'#e23b56':'#'+new THREE.Color(S.carc).multiplyScalar(.82).getHexString()}:{});
  pMesh=vMesh(tk.body);tilt.add(pMesh);if(v.id==='taxi'&&!REAL)pMesh.add(new THREE.Mesh(unpack(MISKIT,MISKIT.p.taxikit.body,palOf(MISKIT)),VMAT));wheels=addWheels(tk,pMesh);
  for(const p of pupils)tilt.remove(p);pupils=[];
  tk.eyes.forEach(g=>{const p=new THREE.Mesh(g,VMAT);p.userData={z:0,y:0,es:v.eye[3]};tilt.add(p);pupils.push(p)});
  for(const b of beacons)tilt.remove(b);beacons=[];
  for(const g of tk.beacons){const b=new THREE.Mesh(g,VMAT);tilt.add(b);beacons.push(b)}
  for(const q of spins)tilt.remove(q);spins=tk.spins.map(q=>{const m=new THREE.Mesh(q.geo,VMAT);m.position.fromArray(q.at);m.userData=q;m.castShadow=q.main;tilt.add(m);return m});
  for(const g of[cargo.box,cargo.cat,cargo.friend])g.position.set(v.cargo[0],v.cargo[1],0);
  carR=v.w*.75;if(REAL)RAUTO.driver(tilt,tk,S.who,!onFoot);
  // bicycle and scooter: handlebar and pedals are parts of their own, small loads stand on the rack, and the player sits on the saddle
  twoBar=twoCrank=null;for(const g of[cargo.box,cargo.cat,cargo.friend])g.scale.setScalar(v.two?g===cargo.friend?1:.5:1);
  if(v.two){const D=TWO_VEH[v.id],pal=palOf(D),part=k=>{const m=new THREE.Mesh(unpack(D,D.parts[k],pal),VMAT);m.castShadow=true;pMesh.add(m);return m};twoBar=part('bar');twoBar.geometry.translate(-TWO[v.id].axis,0,0);twoBar.position.x=TWO[v.id].axis;if(D.parts.crank){twoCrank=part('crank');twoCrank.position.set(...TWO[v.id].crank.slice(0,2),0)}
    cargo.friend.position.set(v.id==='bike'?-.62:-.72,v.id==='bike'?.80:.90,0);if(hero)hero.look(S.who||'boy')}
  else if(hero&&!onFoot)hero.g.visible=false;
  if(pBeam){pBeam.position.x=v.l/2;pBeam.scale.set(v.two?.7:1,1,v.two?.42:1)}
  povOn=null;// the next frame refits the driver's view
  if(ready&&!onFoot)footHud();sirenT=0;
}

// ---------- traffic ----------
const _slim=new THREE.Vector3(.8,1,.45);
// the next way through the crossing: a bus follows its line, long vehicles stay out of the narrow streets
function nextWay(c){
  if(c.bus)return c.bus.rt.seg[c.k].w;const o=c.path.out.filter(w=>w.to.ok),good=o.filter(w=>w.to.e.w>=9||!c.big&&Math.random()<.4);return pick(good.length?good:o);
}
function updCar(c,dt){
  const nose=noseOf(c),lane=!c.path.node,ca=Math.cos(c.rot),sa=-Math.sin(c.rot),ax=c.x+ca*(nose+2.9),az=c.z+sa*(nose+2.9);if(lane&&!c.way)c.way=nextWay(c);
  let want=c.rush>0?18:c.bus&&F.bus===c?14.5:c.path.e&&c.path.e.t==='hw'&&!c.slim?c.sp*1.45:c.sp,byP=P.y<3&&(P.x-ax)**2+(P.z-az)**2<25;
  if(lane){if(c.path.e.w<9)want=Math.min(want,8)}else want=Math.min(want,c.path.dot<.6?6.8:10);
  const lat=Math.abs(-(P.x-c.x)*sa+(P.z-c.z)*ca);
  if(onFoot){
    if(lat>2)byP=false;// parked at the kerb: drive past
    if(!room&&!F.bus&&!F.lu&&F.y<2.2&&(F.x-ax)**2+(F.z-az)**2<16&&Math.abs(-(F.x-c.x)*sa+(F.z-c.z)*ca)<2.5)byP=true;// not for somebody at the kerb
  }else if(byP&&lat>3)byP=false;// somebody in the other lane
  if(PETS&&!byP&&PETS.out()&&(PETS.p.x-ax)**2+(PETS.p.z-az)**2<12)byP=true;// cars stop for the pet too
  if(pup&&pup.state==='run'&&(pup.x-ax)**2+(pup.z-az)**2<12)byP=true;
  c.stuck=byP&&Math.abs(P.v)<1.5?c.stuck+dt:Math.max(0,c.stuck-dt*2);
  // after a while a car creeps round whoever stands in the way
  const round=c.stuck>7&&byP&&lane;if(byP)want=round?2.4:0;
  const left=c.path.len-c.s;
  // a siren: cars in front pull over to the kerb and let the player pass
  const pull=sirenT>0&&!onFoot&&P.y<2&&(P.x-c.x)**2+(P.z-c.z)**2<1500&&lane&&!c.lock&&left>9,side=-(P.x-c.x)*sa+(P.z-c.z)*ca>0?-1:1;
  c.off=(c.off||0)+((pull?NET.LS*Math.min(1.75,c.path.e.w/2-Math.abs(c.path.off)-1.25):round?side*2:(c.side||0)*NET.LS)-(c.off||0))*Math.min(1,dt*(round?1:2.6));if(pull)want=Math.min(want,Math.abs(c.off)>1?0:4);
  // keep a gap to the car in front: on this piece of the way, in the crossing and in the street behind it
  let gap=1e9;for(const o of c.path.cars)if(o!==c&&(o.s>c.s||o.s===c.s&&cars.indexOf(o)<cars.indexOf(c)))gap=Math.min(gap,o.s-c.s-nose-noseOf(o));
  if(gap>30&&left<26){const w=lane?c.way:null,to=lane?w&&w.to:c.path.to;if(w)for(const o of w.cars)if(c.lock)gap=Math.min(gap,left+o.s-nose-noseOf(o));if(to&&(c.lock||!lane))for(const o of to.cars)if(o!==c)gap=Math.min(gap,left+(w?w.len:0)+o.s-nose-noseOf(o))}
  if(gap<14)want=Math.min(want,Math.max(0,(gap-1.3)*1.5));
  // cars also wait for ducklings walking behind the player and for the friend's race car
  if(want)for(const d of ducklings)if(d.state==='follow'&&(d.x-ax)**2+(d.z-az)**2<9){want=0;break}
  if(want&&rival.mesh&&rival.mesh.visible&&(rival.x-ax)**2+(rival.z-az)**2<25)want=0;
  if(c.bus){// stops of the line; the lights are kind to a bus with the player on it
    const n=lane&&c.way.node;if(n&&n.lit&&(F.bus===c||c.rush>0)&&!isGreen(n,c.path)&&left<30)n.hurry=.2;
    const L=lineLen(c.bus);c.rush=(c.rush||0)-dt;let g=1e9,st=null;if(!(c.hold>0))for(const q of c.bus.stops)if(q!==c.last){let d=busGap(c,q);if(d>L-.8)d=0;if(d<g){g=d;st=q}}
    if(c.hold>0){want=0;c.hold-=dt;if(c.hold<=0){const was=c.at;c.at=null;c.last=was;busLeft(c)}}
    else if(st&&g<34){want=Math.min(want,Math.max(.6,g*1.5));if(g<.35){c.cur=0;want=0;c.hold=F.bus===c?5.5:c.rush>0?2.4:4;c.at=st;busCame(c,st)}}
  }
  if(c.lock&&c.path!==c.lock.way&&c.path!==c.lock.way.from&&(c.path!==c.lock.way.to||c.s>nose+.5||left<nose+1.2))leaveJunction(c);
  // stop at the line until the way through the crossing is free
  if(lane&&(!c.lock||c.lock.way.from!==c.path)){
    const far=left-nose+.8;
    if(far<15&&!(far<6&&!c.lock&&enterJunction(c,c.way,P))){
      want=Math.min(want,Math.max(0,far*1.8));if(far<1.5&&!c.lock){c.wants=(c.wants||0)+dt;const n=c.way.node;if(c.wants>9&&!n.lit&&!n.want)n.want=c}
      if(far<1&&!c.lock&&isGreen(c.way.node,c.path)&&(c.wait+=dt)>5){c.wait=0;c.way=nextWay(c)}// the way is full: try another one
    }else if(c.lock)c.wait=0;
  }
  c.cur+=(want-c.cur)*Math.min(1,dt*(want<c.cur?7:1.6));c.s+=c.cur*dt;
  for(let q=0;q<3&&c.s>=c.path.len;q++){
    if(!c.path.node){if(!c.lock||c.lock.way.from!==c.path){c.s=c.path.len-.01;c.cur=0;break}putOn(c,c.way,c.s-c.path.len)}
    else{putOn(c,c.path.to,c.s-c.path.len);if(c.bus)c.k=(c.k+1)%c.bus.rt.seg.length;c.way=c.bus?c.bus.rt.seg[c.k].w:null}
  }
  const [x,z,dx,dz]=NET.along(c.path.p,c.path.cum,c.s);c.x=x-dz*c.off;c.z=z+dx*c.off;
  c.rot=lerpA(c.rot,-Math.atan2(dz,dx),dt*(c.cur>1?9:4));
  c.roll=(c.roll-c.cur*dt/c.r)%(Math.PI*2);
}
function makeTraffic(n){
  // starting places all over the net
  const free=[],B=makeBuses();
  for(const l of NET.lanes)if(l.ok)for(let s=7;s<l.len-6;s+=13.5){const [x,z,dx,dz]=NET.along(l.p,l.cum,s);if((x-P.x)**2+(z-P.z)**2<400||B.some(b=>(b.x-x)**2+(b.z-z)**2<324)||l.e.w<9&&Math.random()<.55)continue;free.push({l,s0:s,x,z,rot:-Math.atan2(dz,dx)})}
  while(cars.length<n&&free.length){const q=free.splice(Math.floor(Math.random()*free.length),1)[0],c={x:q.x,z:q.z,rot:q.rot,sp:rnd(9,14),cur:0,off:0,lock:null,way:null,wait:0,stuck:0};putOn(c,q.l,q.s0);cars.push(c)}
  buildTraffic(cars);for(const c of cars)if(c.big&&c.path.e.w<9){const l=pick(NET.lanes.filter(l=>l.ok&&l.e.w>9&&l.len>30&&!l.cars.length))||c.path;putOn(c,l,l.len*.4)}
  cars.push(...B);
}
// a coin for drivers who wait for the green light
let redJ=null,redT=0;
function waitAtRed(dt){
  if(redJ){if(redJ.j.ph===(redJ.l.g?3:0)){if(redT>1){addCoins(1);sfx.coin();burst(P.x,P.y+3,P.z,14);floatText('ירוק! נוסעים! +1',P.x,P.y+4.6,P.z)}redJ=null}}
  const p=POLES.find(p=>{const hx=Math.cos(p.ry)*NET.LS,hz=-Math.sin(p.ry)*NET.LS,x=p.x-P.x,z=p.z-P.z,a=x*hx+z*hz,s=(-x*hz+z*hx)*NET.LS;return a>-1&&a<17&&s>0&&s<8.5&&hx*Math.cos(P.a)+hz*Math.sin(P.a)>.7});
  if(!p||p.j.ph===(p.l.g?3:0)||Math.abs(P.v)>1){redJ=null;redT=0;return}
  if(redJ!==p){redJ=p;redT=0}redT+=dt;
}

// ---------- coins ----------
const COINWAY=[];for(const e of NET.edges)for(let k=0;k<e.len/12;k++)COINWAY.push(e);
function roadCoin(){
  if(Math.random()<.1)return {x:rnd(12,W-12),y:1.3,z:W+rnd(9,30)};// some lie on the beach
  const foot=Math.random()<.12;for(;;){const e=pick(COINWAY);if(foot?e.car:!e.car||e.t==='br')continue;const s=rnd(4,Math.max(5,e.len-4)),q=NET.at(e,s),o=rnd(-.32,.32)*e.w;return {x:q[0]-q[3]*o,z:q[1]+q[2]*o,y:1.3}}
}
function setupCoins(){
  for(let i=0;i<125;i++)coins.push(roadCoin());
  if(stuntB)for(const r of stuntB.ramps){
    const tx=r.x+r.fx*r.len,tz=r.z+r.fz*r.len;
    [[3,1.6],[7,2.4],[11,1.6]].forEach(([d,u])=>coins.push({x:tx+r.fx*d,y:r.h+u,z:tz+r.fz*d,air:true}));
  }
  coinMesh=makeCoins(coins.length);
}

// ---------- missions ----------
// name, grammar and look of the friends who need a ride
const FRIENDS=[['נועה','f','girl'],['איתי','m','boy'],['מאיה','f','bob'],['יונתן','m','dad'],['תמר','f','mom'],['אורי','m','curly'],['שירה','f','girl','#f15bb5','#5a3621'],['עומר','m','boy','#06d6a0','#1c1a22']];
const ITEMS=[['גלידה','ice','f'],['עוגה','bakery','f'],['ספר','library','m'],['צעצוע','toys','m'],['פיצה','pizza','f']];
// every vehicle from the garage brings a mission of its own
const SPECIAL={ice:'icecream',fire:'fire',bus:'bus',race:'rival',tractor:'harvest',trash:'bins',heli:'sky',police:'chase'};
const SPECIAL_N={ice:'משימה: גלידה לכולם',fire:'משימה: כיבוי מדורות',bus:'משימה: קו אוטובוס',race:'משימה: מרוץ מול חבר',police:'משימה: כלבלב שובב',tractor:'משימה: איסוף דלועים',trash:'משימה: ניקיון העיר',heli:'משימה: טיסה בשמיים'};
let M=null,mTime=0,misTimer=0,lastType='',wantSpecial=false,vehSwitched=false,hintT=0,passengers=0;
let ducklings=[],bals=[],kids=[],stops=[],fires=[],rings=[],spray,smoke,busHeads,startLine;
const rival={mesh:null,x:-99,z:-99,got:0,hideT:0},trail=[],drops=[],puffs=[];
const near=(o,r2)=>(o.x-P.x)**2+(o.z-P.z)**2<r2*(veh().fly?2.6:1)&&P.y<2;// a helicopter need not land so exactly
const nearest=l=>{let b=null,bd=1e12;for(const o of l){const d=(o.x-P.x)**2+(o.z-P.z)**2;if(d<bd){bd=d;b=o}}return b};
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

// places at the kerb of every street with traffic. n looks to the road, t along it; b: what stands behind the pavement
const SPOTS=[],HOUSEB={type:'tower'};
const spotOn=(e,s,sd)=>{const q=NET.at(e,s),ux=-q[3]*sd,uz=q[2]*sd,o=e.w/2,nx=-ux,nz=-uz;return {nx,nz,tx:-nz,tz:nx,rot:-Math.atan2(nz,nx),ex:q[0]+ux*o,ez:q[1]+uz*o,sw:e.sw,b:blockAt(q[0]+ux*(o+e.sw+4),q[1]+uz*(o+e.sw+4))||HOUSEB}};
for(const e of NET.edges)if(e.car&&!e.quiet&&e.sw>=1.5&&e.len>30)for(let s=13;s<e.len-12;s+=8)for(const sd of[1,-1]){const q=spotOn(e,s,sd);q.land=q.ez<0;if(NET.carD(q.ex-q.nx,q.ez-q.nz)<-.5&&q.ez<W-4&&!stopNear(q.ex,q.ez,7))SPOTS.push(q)}
// the kerb in front of a lot
function edgeSpot(b){const L=b.L;return L&&L.e&&L.e.car?Object.assign(spotOn(L.e,L.es,L.side),{b}):Object.assign({},SPOTS[0],{b})}
// a point near an edge spot: inset into the block (negative is out on the road), moved along the side
const spotAt=(s,inset,along=0)=>({x:s.ex-s.nx*inset+s.tx*along,z:s.ez-s.nz*inset+s.tz*along});
function pickSpots(n,types,minD,maxD,sep){
  const home=!inLand(P.z),here=SPOTS.filter(s=>home?!s.land:true),all=here.filter(s=>types.includes(s.b.type)),pool=all.length?all:here,res=[];
  for(let k=0;res.length<n&&k<900;k++){
    const r=k<400?1:k<650?.6:.25,s=pick(pool),d=Math.hypot(s.ex-P.x,s.ez-P.z);
    if(d<minD*r||d>maxD/r||res.some(o=>o.b===s.b&&o.b!==HOUSEB&&k<650||Math.hypot(o.ex-s.ex,o.ez-s.ez)<sep*r))continue;
    res.push(s);
  }
  while(res.length<n)res.push(pool[(res.length*7)%pool.length]);
  return res;
}
function pickLamps(n,minD,maxD,sep){
  const res=[];
  for(let k=0;res.length<n&&k<600;k++){
    const r=k<300?1:k<450?.6:.3,l=pick(lampList),d=Math.hypot(l[0]-P.x,l[1]-P.z);
    if(l[1]<0||d<minD*r||d>maxD/r||res.some(o=>Math.hypot(o[0]-l[0],o[1]-l[1])<sep*r))continue;
    res.push(l);
  }
  while(res.length<n)res.push(pick(lampList));
  return res;
}
function setKid(k,st){k.state=st;k.t=0;if(st==='off')k.g.visible=false}
function placeKid(k,p,rot,st){k.x=p.x;k.z=p.z;k.g.position.set(p.x,SW,p.z);k.g.rotation.y=rot;k.g.scale.setScalar(1);k.cone.visible=k.hat.visible=false;k.g.visible=true;setKid(k,st)}
// a point on the road the player just drove, dist behind the vehicle (ducklings walk on it)
function trailPoint(dist){
  let px=P.x,pz=P.z,acc=0;
  for(let i=trail.length-1;i>=0;i--){
    const t=trail[i],l=Math.hypot(t.x-px,t.z-pz);
    if(acc+l>=dist){const f=(dist-acc)/(l||1);return {x:px+(t.x-px)*f,z:pz+(t.z-pz)*f}}
    acc+=l;px=t.x;pz=t.z;
  }
  return {x:px,z:pz};
}
function swimPos(i){const d=ducks[0],a=T*d.sp+d.ph-.32*(i+1),p=pondB.pond;return {x:p.cx+Math.cos(a)*p.rx,z:p.cz+Math.sin(a)*p.rz,rot:-(a+Math.PI/2)}}

// ring race course: along the wide streets, a ring in the middle of every one, starting at the crossing ahead of the player
function makeCourse(K){
  const wild=inLand(P.z),ok=l=>l.e.car&&!l.e.quiet&&l.e.t!=='br'&&(wild?l.e.t==='cr':l.e.w>=9&&l.e.t!=='hw'),fx=Math.cos(P.a),fz=Math.sin(P.a),C0=JN.filter(n=>n.sig.filter(ok).length>=2&&n.z<W+9&&inLand(n.z)===wild),score=n=>{const x=n.x-P.x,z=n.z-P.z,d=Math.hypot(x,z);return d-(x*fx+z*fz)*.5+(d<14?60:0)};
  let n=C0.reduce((a,b)=>score(b)<score(a)?b:a),used=new Set(),dir=P.a;const path=[[n.x,n.z]],pts=[],first=n;
  for(let g=0;pts.length<K&&g<60;g++){
    const L=n.sig.filter(l=>ok(l)&&l.e.a!==l.e.b),turnOf=l=>Math.abs(((l.a-dir)%6.2832+9.4248)%6.2832-Math.PI),cand=L.filter(l=>!used.has(l.e)&&turnOf(l)<2.2),l=pick(cand.length?cand:L.filter(l=>turnOf(l)<2.7).length?L.filter(l=>turnOf(l)<2.7):L),e=l.e;used.add(e);
    const p=l.d>0?e.p:e.p.slice().reverse();if(e.len>=24){const q=NET.at(e,e.len/2);pts.push({x:q[0],z:q[1],a:Math.atan2(q[3]*l.d,q[2]*l.d),k:path.length+Math.floor(p.length/2)})}
    for(const q of p.slice(1))path.push(q);n=l.d>0?e.b:e.a;const v=path[path.length-1],u=path[path.length-2];dir=Math.atan2(v[1]-u[1],v[0]-u[0]);
  }
  const cum=NET.cumOf(path);return {nodes:[{x:first.x,z:first.z}],pts,path:path.slice(0,pts[pts.length-1].k+2),cum,len:cum[pts[pts.length-1].k]-cum[pts[0].k]};
}
// the friend's car drives the middle line through every ring
function placeRival(c){
  const r=rival,p=c.path,a=Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]),n=c.nodes[0];
  r.path=p.map(q=>({x:q[0],z:q[1]}));r.cum=NET.cumOf(p);r.ringS=c.pts.map(q=>Math.min(r.cum[r.cum.length-1],r.cum[Math.min(q.k,r.cum.length-1)]));
  Object.assign(r,{s:0,v:0,seg:0,got:0,done:false,h:a,x:n.x,z:n.z,hideT:0});r.rot=-a;
  r.mesh.position.set(r.x,0,r.z);r.mesh.rotation.y=r.rot;r.mesh.visible=true;
  startLine.position.set(n.x+Math.cos(a)*3,.06,n.z+Math.sin(a)*3);startLine.rotation.set(-Math.PI/2,0,Math.PI/2-a,'XYZ');startLine.visible=true;
}
function moveRival(dt,m){
  const r=rival;if(r.done)return;
  const end=r.cum[r.cum.length-1],a=r.path[r.seg],b=r.path[r.seg+1],c=r.path[Math.min(r.path.length-1,r.seg+4)];
  // slow down for corners, and never drive through the player
  const t1=Math.atan2(b.z-a.z,b.x-a.x),t2=Math.atan2(c.z-b.z,c.x-b.x),bend=Math.abs(((t2-t1)%6.2832+9.4248)%6.2832-Math.PI);
  let want=bend>.5?11:bend>.2?16:22;
  const fx=Math.cos(r.h),fz=Math.sin(r.h),px=P.x-r.x,pz=P.z-r.z,al=px*fx+pz*fz;
  if(al>0&&al<7.5&&Math.abs(pz*fx-px*fz)<2.8&&P.y<3)want=0;
  r.v+=Math.max(-50*dt,Math.min(16*dt,want-r.v));
  r.s=Math.min(end,r.s+r.v*dt);
  while(r.seg<r.path.length-2&&r.s>=r.cum[r.seg+1])r.seg++;
  const A=r.path[r.seg],B=r.path[r.seg+1],f=(r.s-r.cum[r.seg])/((r.cum[r.seg+1]-r.cum[r.seg])||1);
  r.x=A.x+(B.x-A.x)*f;r.z=A.z+(B.z-A.z)*f;r.h=Math.atan2(B.z-A.z,B.x-A.x);
  r.rot=lerpA(r.rot,-r.h,dt*9);r.mesh.position.set(r.x,0,r.z);lean(r.mesh,r.x,r.z,-r.rot);for(const w of r.wheels)rollWheel(w,r.v,dt);
  while(r.got<m.K&&r.s>=r.ringS[r.got]-.01)r.got++;
  if(r.s>=end){r.done=true;r.v=0}
  if(r.got>=m.K&&!m.friendDone){m.friendDone=true;floatText('החבר הגיע!',r.x,5,r.z)}
}
function ringRace(vs){
  const c=makeCourse(7),K=c.pts.length;
  c.pts.forEach((p,k)=>{const r=rings[k];r.position.set(p.x,5,p.z);r.rotation.set(0,Math.PI/2-p.a,0);r.material=k===K-1?FINISHMAT:r.userData.mat;r.scale.setScalar(1)});
  const par=(Math.hypot(c.pts[0].x-P.x,c.pts[0].z-P.z)+c.len)/(veh().max*.55)+2;
  if(vs)placeRival(c);
  return {title:vs?'מרוץ מול חבר! מי יגיע ראשון?':'מרוץ טבעות! נוסעים בתוך כל הטבעות',course:c,K,live:true,phase:vs?0:2,t0:0,veh:vs?'race':null,friendDone:false,
    hint(){
      if(this.phase===0)return 'סעו לקו הזינוק, החבר כבר מחכה';
      if(this.phase===1)return 'מתכוננים...';
      return `טבעת ${Math.min(this.got+1,K)} מתוך ${K} · `+(vs?`החבר: ${rival.got} מתוך ${K}`:fmt(mTime-this.t0));
    },
    tg(){if(this.phase===0)return c.nodes[0];const p=c.pts[Math.min(this.got,K-1)];return {x:p.x,z:p.z,soft:true}},
    step(dt){
      if(this.phase===0){if(near(c.nodes[0],90)){this.phase=1;this.cd=3.2;this.started=true;showMis()}return}
      if(this.phase===1){
        const a=Math.ceil(this.cd);this.cd-=dt;const b=Math.ceil(this.cd);
        if(b!==a){if(b>0){toast(String(b));sfx.beep(660)}else{toast('יאללה!');sfx.beep(1320);this.phase=2;this.t0=mTime;showMis()}}
        return;
      }
      if(vs)moveRival(dt,this);
      const p=c.pts[this.got];
      if(!p||(p.x-P.x)**2+(p.z-P.z)**2>40||P.y>9)return;
      this.got++;this.started=true;sfx.ring();burst(p.x,5,p.z,24);floatText(this.got<K?'יש!':'סיום!',p.x,8,p.z);
      if(this.got<K){showMis();return}
      if(vs){const win=!this.friendDone;this.doneT=win?'ניצחת במרוץ!':'כמעט! הפעם החבר ניצח';finishMission(p.x,p.z,win?30:15)}
      else{const t=mTime-this.t0,st=t<=par?3:t<=par*1.4?2:1;this.doneT=['','כל הכבוד! ★','יופי! ★★','מושלם! ★★★'][st];finishMission(p.x,p.z,8+st*5)}
    },
    clean(){rings.forEach(r=>r.visible=false);startLine.visible=false;if(rival.mesh.visible)rival.hideT=2.5}
  };
}
const _q0=new THREE.Quaternion(),_sc=new THREE.Vector3(),_cW=new THREE.Color('#ffffff'),_cG=new THREE.Color('#9aa3ad');
function addPuff(x,y,z,s,life,white){if(puffs.length>=40)puffs.shift();puffs.push({x,y,z,s,l:life,max:life,white,vy:white?2.6:1.6})}
// water arcs from the nozzle at the tip of the ladder onto the fire
function emitWater(f,dt){
  M.acc=(M.acc||0)+dt*55;
  const [nl,nh]=veh().nozzle||[1.9,3],sx=P.x+Math.cos(P.a)*nl,sz=P.z+Math.sin(P.a)*nl,sy=P.y+nh;
  while(M.acc>=1){
    M.acc--;if(drops.length>=90)drops.shift();
    const tf=.5+Math.random()*.2,tx=f.x+rnd(-.8,.8),tz=f.z+rnd(-.8,.8),ty=SW+.8;
    drops.push({x:sx,y:sy,z:sz,vx:(tx-sx)/tf,vy:(ty-sy)/tf+10*tf,vz:(tz-sz)/tf,l:tf});
  }
}

function fromTo(o){
  return Object.assign({base:10,
    hint(){return this.phase===0?'סעו אל: '+this.from.name:'עכשיו אל: '+this.to.name},
    tg(){return this.phase===0?this.from.door:this.to.door},
    step(){
      const t=this.tg();if(!near(t,40))return;
      if(this.phase===0){this.phase=1;this.started=true;sfx.pick();toast(this.pickT);burst(t.x,2,t.z,30);placeWaiter();showCargo();showMis()}
      else finishMission(t.x,t.z);
    }},o);
}
const GOALS=[...places,BEACHGOAL,BEACHGOAL,LUNAB,LUNAB,...SIGHTS,...SIGHTS];
const MAKE={
  // a tour of the city: three sights, first the ones nobody has seen yet
  tour(){
    const mix=l=>l.map(s=>[Math.random(),s]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),fresh=LMK.left(),list=[...mix(fresh),...mix(SIGHTS.filter(s=>!fresh.includes(s)))].slice(0,3);
    const go=[];let x=P.x,z=P.z;while(list.length){list.sort((a,b)=>Math.hypot(a.door.x-x,a.door.z-z)-Math.hypot(b.door.x-x,b.door.z-z));const s=list.shift();go.push(s);x=s.door.x;z=s.door.z}
    return {title:'סיור '+CITY.in+'!',base:18,slow:16,doneT:'איזה סיור מקסים!',go,phase:0,
      hint(){return `נוסעים אל: ${this.go[this.phase].n}`},tg(){return this.go[this.phase].door},dots(){return this.go.slice(this.phase).map(s=>s.door)},
      step(){
        const s=this.go[this.phase];if(!near(s.door,70))return;this.started=true;const news=LMK.visit(s);
        if(this.phase===2){finishMission(s.door.x,s.door.z);return}
        this.phase++;this.told=this.phase;sfx.pick();burst(s.door.x,2,s.door.z,40);showMis();const m=this;setTimeout(()=>{if(M===m&&!onFoot)say(m.hint())},news?8500:900);
      }};
  },
  harvest(){
    const ss=pickSpots(6,['houses','tower','park','place'],25,210,45),to=byKey('bakery');
    pumpkins.forEach((q,i)=>{const p=spotAt(ss[i],-2.4);if(q.m.parent!==scene)scene.attach(q.m);Object.assign(q,{state:'lost',x:p.x,z:p.z,t:0});q.m.position.set(p.x,0,p.z);q.m.rotation.set(0,i,0);q.m.scale.setScalar(1.25);q.m.visible=true});
    return {title:'הדלועים התגלגלו לרחוב!',to,base:20,slow:13,doneT:'יהיה פאי דלעת טעים!',veh:'tractor',
      left:()=>pumpkins.filter(q=>q.state==='lost'),
      hint(){return this.phase===0?`אוספים דלועים: ${this.got} מתוך 6`:'עכשיו אל: '+to.name},
      tg(){if(this.phase===1)return to.door;if(!this.cur||this.cur.state!=='lost')this.cur=nearest(this.left());return this.cur},
      dots(){return this.phase===0?this.left():null},
      step(){
        if(this.phase===0){
          for(const q of pumpkins)if(q.state==='lost'&&near(q,24)){
            q.state='car';q.slot=this.got++;q.t=0;this.started=true;tilt.attach(q.m);sfx.pop();floatText('דלעת!',q.x,3.4,q.z);
            if(this.got===6){this.phase=1;toast('כל הדלועים בארגז!')}
            showMis();
          }
        }else if(near(to.door,44))finishMission(to.door.x,to.door.z);
      },
      clean(){for(const q of pumpkins){if(q.m.parent!==scene)scene.attach(q.m);q.state='off';q.m.visible=false}}};
  },
  bins(){
    const ss=pickSpots(5,['houses','tower','park','place'],30,210,50);
    bins.forEach((q,i)=>{const p=spotAt(ss[i],1);Object.assign(q,{state:'full',x:p.x,z:p.z,rot:ss[i].rot+Math.PI/2,t:0,door:spotAt(ss[i],-4.6)});q.door.q=q;q.m.position.set(p.x,SW,p.z);q.m.rotation.set(0,q.rot,0);q.m.scale.setScalar(1.15);q.m.visible=true});
    return {title:'מנקים את העיר! מרוקנים פחים',base:18,slow:13,doneT:'העיר נקייה ונוצצת!',veh:'trash',
      left:()=>bins.filter(q=>q.state==='full').map(q=>q.door),
      hint(){return `פחים ריקים: ${this.got} מתוך 5`},
      tg(){if(!this.cur||this.cur.q.state!=='full')this.cur=nearest(this.left());return this.cur},
      dots(){return this.left()},
      step(){for(const q of bins)if(q.state==='full'&&near(q.door,44)&&!bins.some(o=>o.state==='lift')){q.state='lift';q.t=0;this.started=true;sfx.pick()}},
      emptied(q){this.got++;sfx.pop();for(let i=0;i<5;i++)addPuff(P.x+rnd(-1,1),P.y+4,P.z+rnd(-1,1),.35,1,true);floatText(pick(['תודה!','נקי!','כל הכבוד!']),q.x,3.6,q.z);if(this.got===5)finishMission(q.door.x,q.door.z);else showMis()},
      clean(){for(const q of bins)if(q.state==='full'){q.state='off';q.m.visible=false}}};
  },
  chase(){
    // a playful puppy runs along the streets; three times close enough and it jumps into the car
    const ahead=n=>{const x=n.x-P.x,z=n.z-P.z;return Math.hypot(x,z)-(x*Math.cos(P.a)+z*Math.sin(P.a))*.6},n=JN.filter(n=>n.sig.length>=2&&n.z<W-20&&inLand(n.z)===inLand(P.z)).reduce((a,b)=>ahead(b)<ahead(a)?b:a),l=pick(n.sig.filter(l=>l.e.t!=='br'&&l.e.t!=='hw'))||n.sig[0];
    Object.assign(pup,{state:'run',e:l.e,d:l.d,s:l.d>0?Math.min(12,l.e.len/2):Math.max(l.e.len-12,l.e.len/2),v:0,ph:0,dash:0,hop:0});{const q=NET.at(pup.e,pup.s);pup.x=q[0];pup.z=q[1]}if(pup.g.parent!==scene)scene.attach(pup.g);pup.g.scale.setScalar(1.5);pup.g.visible=true;sirenT=5;
    const st=byKey('police');
    return {title:'כלבלב שובב ברח! אחריו!',base:20,slow:14,doneT:'הכלבלב חזר לשוטרים!',veh:'police',
      hint(){return this.phase===0?`מתקרבים אליו: ${this.got} מתוך 3 · צופר מפעיל סירנה`:'עכשיו אל: '+st.name},
      tg(){return this.phase===0?{x:pup.x,z:pup.z,soft:true}:st.door},
      step(dt){
        if(this.phase===1){if(near(st.door,44))finishMission(st.door.x,st.door.z);return}
        stepPup(dt);if(pup.dash>0||(pup.x-P.x)**2+(pup.z-P.z)**2>30)return;
        this.got++;this.started=true;pup.hop=.6;sfx.pop();floatText(['הב הב!','תפסו אותי!','הב! אני בא!'][this.got-1],pup.x,3.6,pup.z,1.5);burst(pup.x,1.5,pup.z,20);
        if(this.got===3){this.phase=1;pup.state='car';tilt.attach(pup.g);sfx.unlock();toast('הכלבלב קפץ לניידת!')}else pup.dash=4.2;showMis();
      },
      clean(){pup.state='off';if(pup.g.parent!==scene)scene.attach(pup.g);pup.g.visible=false}};
  },
  sky(){
    // seven rings high over the city, one after the other, and then down to the landing place at the beach
    const pts=[],K7=7;let a=P.a,x=P.x,z=P.z;
    for(let k=0;k<K7;k++){
      let b=a;for(let q=0;q<30;q++){b=a+rnd(-.75,.75)*(1+q*.12);const nx=x+Math.cos(b)*46,nz=z+Math.sin(b)*46;if(nx>35&&nz>35&&nx<W-35&&nz<W-10)break}
      a=b;x=Math.max(30,Math.min(W-30,x+Math.cos(a)*46));z=Math.max(30,Math.min(W-10,z+Math.sin(a)*46));pts.push({x,z,y:cruise(x,z,a)+2,a});
    }
    pts.forEach((p,k)=>{const r=rings[k];r.position.set(p.x,p.y,p.z);r.rotation.set(0,Math.PI/2-p.a,0);r.material=k===K7-1?FINISHMAT:r.userData.mat;r.scale.setScalar(1)});
    return {title:'טסים בין טבעות בשמיים!',base:22,slow:14,doneT:'טייסים מצטיינים!',veh:'heli',course:{pts},K:K7,big:1.35,
      hint(){return this.phase===0?`טבעת ${Math.min(this.got+1,K7)} מתוך ${K7} · לוחצים קדימה כדי לטוס`:'נוחתים על עיגול הנחיתה בחוף'},
      tg(){if(this.phase===1)return HELIPAD;const p=pts[Math.min(this.got,K7-1)];return {x:p.x,z:p.z,soft:true}},
      step(){
        if(this.phase===1){if(near(HELIPAD,40)&&P.ground)finishMission(P.x,P.z);return}
        const p=pts[this.got];if((p.x-P.x)**2+(p.z-P.z)**2>64||P.y<9)return;
        this.got++;this.started=true;sfx.ring();burst(p.x,p.y,p.z,24);floatText('יש!',p.x,p.y+4,p.z);
        if(this.got===K7){this.phase=1;toast('עכשיו נוחתים בחוף!')}showMis();
      },
      clean(){rings.forEach(r=>r.visible=false)}};
  },
  deliver(){
    const [item,src,g]=pick(ITEMS),from=byKey(src);let to;do{to=pick(GOALS)}while(to===from);
    return fromTo({who:[pick(['mom','dad','grandma'])],title:`משלוח ${item} אל ${to.name}`,from,to,pickT:`לקחנו את ה${item}!`,doneT:g==='m'?`ה${item} הגיע!`:`ה${item} הגיעה!`});
  },
  taxi(){
    const [f,g,...who]=pick(FRIENDS),from=pick(places);let to;do{to=pick(GOALS)}while(to===from);
    return fromTo({who,title:`${f} ${g==='f'?'צריכה':'צריך'} טרמפ אל ${to.name}`,from,to,pickT:`${f} ${g==='f'?'עלתה':'עלה'} לרכב!`,doneT:`תודה מ${f}!`});
  },
  cat(){return fromTo({title:'חתלתול קטן מחכה בפארק. מביאים אותו לווטרינר!',from:pick(parks),to:byKey('vet'),pickT:'מיאו! החתלתול איתנו',doneT:'החתלתול בידיים טובות!'})},
  stunt(){
    return {title:'קפיצה גדולה! סעו לפארק הקפיצות',base:10,doneT:'איזו קפיצה!',
      hint(){return this.phase===0?'סעו אל: '+stuntB.name:'עכשיו קפצו מעל רמפה!'},
      tg(){if(this.phase===0)return stuntB.door;const r=stuntB.ramps[0];return {x:r.x-r.fx*7,z:r.z-r.fz*7,soft:true}},
      step(){if(this.phase===0&&(blockAt(P.x,P.z)===stuntB||near(stuntB.door,30))){this.phase=1;this.started=true;sfx.pick();toast('עכשיו קפצו מעל רמפה!');burst(P.x,2,P.z,30);showMis()}},
      land(air){if(this.phase===1&&air>.45)finishMission(P.x,P.z)}};
  },
  ducks(){
    const ss=pickSpots(3,['houses','tower','park','place'],40,220,70);
    ducklings.forEach((d,i)=>{const s=ss[i],p=spotAt(s,1);Object.assign(d,{state:'lost',x:p.x,z:p.z,hx:p.x,hz:p.z,h:Math.atan2(s.nz,s.nx),t:Math.random()*6});d.m.visible=true});
    trail.length=0;
    return {title:'הברווזונים הלכו לאיבוד!',base:18,slow:14,doneT:'הברווזונים חזרו לאמא!',
      lost:()=>ducklings.filter(d=>d.state==='lost'),
      hint(){return this.phase===0?`אוספים ברווזונים: ${this.got} מתוך 3`:'עכשיו אל: '+pondB.name},
      tg(){if(this.phase===1)return pondB.door;if(!this.cur||this.cur.state!=='lost')this.cur=nearest(this.lost());return this.cur},
      dots(){return this.phase===0?this.lost():null},
      step(){
        if(this.phase===0){
          for(const d of ducklings)if(d.state==='lost'&&near(d,24)){
            d.state='follow';d.slot=this.got++;this.started=true;sfx.quack();floatText('קוואק!',d.x,2.6,d.z);burst(d.x,1,d.z,14);
            if(this.got===3){this.phase=1;toast('כל הברווזונים איתנו!')}
            showMis();
          }
        }else if(near(pondB.door,60)){
          ducklings.forEach(d=>{d.state='hop';d.t=0;d.sx=d.x;d.sz=d.z});sfx.quack();
          finishMission(pondB.door.x,pondB.door.z);
        }
      },
      clean(){for(const d of ducklings)if(d.state==='lost'||d.state==='follow'){d.state='off';d.m.visible=false}}};
  },
  balloons(){
    const ls=pickLamps(5,35,230,55);
    bals.forEach((b,i)=>{const [x,z,ox,oz]=ls[i];if(b.m.parent!==scene)scene.attach(b.m);Object.assign(b,{state:'stuck',x:x+ox*.25,z:z+oz*.25});b.m.position.set(b.x,SW+1.4,b.z);b.m.scale.setScalar(1);b.m.visible=true});
    const to=Math.random()<.5?byKey('grandma'):pick(parks);
    return {title:'הבלונים של המסיבה עפו!',to,base:18,slow:14,doneT:'יום הולדת שמח!',
      left:()=>bals.filter(b=>b.state==='stuck'),
      hint(){return this.phase===0?`אוספים בלונים: ${this.got} מתוך 5`:'עכשיו למסיבה: '+this.to.name},
      tg(){if(this.phase===1)return this.to.door;if(!this.cur||this.cur.state!=='stuck')this.cur=nearest(this.left());return this.cur},
      dots(){return this.phase===0?this.left():null},
      step(){
        if(this.phase===0){
          for(const b of bals)if(b.state==='stuck'&&near(b,36)){
            b.state='car';b.slot=this.got++;this.started=true;tilt.attach(b.m);b.m.scale.setScalar(1);sfx.pop();floatText('בלון!',b.x,4.6,b.z);
            if(this.got===5){
              this.phase=1;toast('יש לנו את כל הבלונים!');
              const s=edgeSpot(this.to,0,.5);[-3.2,0,3.2].forEach((a,i)=>{placeKid(kids[i],spotAt(s,1.1,a),s.rot,'party');kids[i].hat.visible=i===1});
            }
            showMis();
          }
        }else if(near(this.to.door,40)){
          for(const b of bals)if(b.state==='car'){scene.attach(b.m);b.m.scale.setScalar(1);b.state='fly';b.vy=1;b.t=0}
          kids.forEach(k=>{if(k.state==='party')setKid(k,'cheer')});sfx.unlock();
          finishMission(this.to.door.x,this.to.door.z);
        }
      },
      clean(){
        for(const b of bals)if(b.state==='stuck'||b.state==='car'){if(b.m.parent!==scene)scene.attach(b.m);b.state='off';b.m.visible=false}
        kids.forEach(k=>{if(k.state==='party')setKid(k,'off')});
      }};
  },
  rings(){return ringRace(false)},
  rival(){return ringRace(true)},
  fire(){
    const ss=pickSpots(2,['park','pond'],30,300,30);
    fires.forEach((f,i)=>{const s=ss[i],p=spotAt(s,s.sw+1.3);Object.assign(f,{state:'burn',hp:1,t:0,x:p.x,z:p.z,door:spotAt(s,-4.6)});f.door.f=f;f.g.position.set(p.x,SW,p.z);f.g.visible=true});
    sfx.siren();
    return {title:'קריאה לכבאית! מדורות בפארק',base:16,slow:12,doneT:'כל הכבוד, כבאים!',veh:'fire',live:true,
      left:()=>fires.filter(f=>f.state==='burn'),
      hint(){return `כיבינו ${this.got} מתוך 2 · `+(this.spraying?'מתיזים מים!':'נוסעים קרוב למדורה')},
      tg(){if(!this.cur||this.cur.state!=='burn')this.cur=nearest(this.left());const f=this.cur;if(!f)return null;return (f.x-P.x)**2+(f.z-P.z)**2<289?{x:f.x,z:f.z,soft:true}:f.door},
      dots(){return this.left()},
      step(dt){
        let f=null;for(const o of fires)if(o.state==='burn'&&(o.x-P.x)**2+(o.z-P.z)**2<289&&P.y<2){f=o;break}
        this.spraying=!!f;hiss(!!f);if(!f)return;
        this.started=true;f.hp-=dt/3;emitWater(f,dt);
        if(f.hp>0)return;
        f.state='out';f.t=0;this.got++;sfx.pop();floatText('פששש!',f.x,3.6,f.z);
        for(let i=0;i<12;i++)addPuff(f.x+rnd(-1,1),SW+1+Math.random(),f.z+rnd(-1,1),.5,1.6,true);
        if(this.got===2){hiss(false);finishMission(f.x,f.z);return}
        toast('עוד מדורה אחת!');showMis();
      },
      clean(){hiss(false);for(const f of fires)if(f.state==='burn'){f.state='off';f.g.visible=false}}};
  },
  icecream(){
    const ss=pickSpots(3,['houses','tower','park','place'],40,230,60);
    kids.forEach(k=>setKid(k,'off'));
    ss.forEach((s,i)=>{const k=kids[i];placeKid(k,spotAt(s,1.1),s.rot,'wait');k.door=spotAt(s,-4.6);k.door.k=k});
    sfx.jingle();
    return {title:'ילדים מחכים לגלידה!',base:16,slow:14,doneT:'כל הילדים קיבלו גלידה!',veh:'ice',
      left:()=>kids.filter(k=>k.state==='wait').map(k=>k.door),
      hint(){return `קיבלו גלידה: ${this.got} מתוך 3`},
      tg(){if(!this.cur||this.cur.k.state!=='wait')this.cur=nearest(this.left());return this.cur},
      dots(){return this.left()},
      step(){
        for(const k of kids)if(k.state==='wait'&&near(k.door,44)){
          setKid(k,'happy');k.cone.visible=true;this.got++;this.started=true;sfx.jingle();
          floatText(pick(['תודה!','יאמי!','איזה כיף!']),k.x,3.3,k.z);burst(k.x,2,k.z,24);
          if(this.got===3){finishMission(k.door.x,k.door.z);return}
          showMis();
        }
      },
      clean(){kids.forEach(k=>{if(k.state==='wait')setKid(k,'off')})}};
  },
  bus(){
    const ss=pickSpots(3,['houses','tower','park','place'],40,230,60),dest=pick(['school','zoo','pool','cinema'].map(byKey));
    kids.forEach(k=>setKid(k,'off'));passengers=0;
    ss.forEach((s,i)=>{
      const st=stops[i],p=spotAt(s,.7);st.m.position.set(p.x,0,p.z);st.m.rotation.y=s.rot;st.m.visible=true;
      st.door=spotAt(s,-4.6);st.door.st=st;st.done=false;st.kids=[kids[i*2],kids[i*2+1]];
      st.kids.forEach((k,j)=>placeKid(k,spotAt(s,1.1,-1.1-j*1.2),s.rot,'wait'));
    });
    return {title:dest.place.k==='school'?'קו האוטובוס לבית הספר':`טיול ב${dest.name} באוטובוס`,dest,base:20,slow:16,doneT:'תודה רבה על ההסעה!',veh:'bus',
      left:()=>stops.filter(s=>s.m.visible&&!s.done).map(s=>s.door),
      hint(){return this.phase===0?`תחנות: ${this.got} מתוך 3 · נוסעים: ${passengers}`:'עכשיו אל: '+this.dest.name},
      tg(){if(this.phase===1)return this.dest.door;if(!this.cur||this.cur.st.done)this.cur=nearest(this.left());return this.cur},
      dots(){return this.phase===0?this.left():null},
      step(){
        if(this.phase===0){
          for(const st of stops)if(st.m.visible&&!st.done&&near(st.door,56)){
            st.done=true;this.got++;this.started=true;sfx.pick();floatText('עולים!',st.door.x,4.5,st.door.z);
            st.kids.forEach((k,j)=>{setKid(k,'board');k.t=-j*.25});
            if(this.got===3){this.phase=1;setTimeout(()=>{if(M&&M.type==='bus')toast('כולם באוטובוס!')},700)}
            showMis();
          }
        }else if(near(this.dest.door,56)){
          const s=edgeSpot(this.dest,0,.5);
          kids.forEach((k,i)=>placeKid(k,spotAt(s,1.1,(i-2.5)*1.3),s.rot,'cheer'));
          passengers=0;finishMission(this.dest.door.x,this.dest.door.z);
        }
      },
      clean(){stops.forEach(s=>s.m.visible=false);kids.forEach(k=>{if(k.state==='wait'||k.state==='board')setKid(k,'off')});passengers=0}};
  }
};
function startMission(type){
  clearTimeout(misTimer);misTimer=0;
  if(M)endMission();
  M=MAKE[type]();M.type=type;if(M.phase===undefined)M.phase=0;M.got=0;M.started=false;M.cur=null;
  mTime=0;hintT=0;lastType=type;placeWaiter();showCargo();showMis();if(!onFoot&&$('start').hidden)say(M.title+'. '+M.hint(),true);M.told=M.phase;
}
function stepPup(dt){
  const u=pup,far=Math.hypot(u.x-P.x,u.z-P.z);u.dash-=dt;const want=u.dash>0?31:far<26?19:far<60?11:0;u.v+=(want-u.v)*Math.min(1,dt*3);
  // at every crossing it picks a new street, but never runs back towards the car
  u.s+=u.v*dt*u.d;if(u.s<0||u.s>u.e.len){const n=u.d>0?u.e.b:u.e.a,o=n.sig.filter(l=>l.e!==u.e&&l.e.t!=='br'&&l.e.t!=='hw'),l=o.length?pick(o):n.sig.find(l=>l.e===u.e);u.e=l.e;u.d=l.d;u.s=l.d>0?.1:l.e.len-.1}
  const q=NET.at(u.e,u.s);u.x=q[0];u.z=q[1];u.dir=Math.atan2(q[3]*u.d,q[2]*u.d);
}
const NOFLY=['stunt','rings','errand'];// these need wheels
function newMission(avoid){
  // out in the country the farm has something to do
  if(P.z<-30&&!veh().fly&&!wantSpecial&&Math.random()<.72){const l=['goods','herd','rings','reap','reap'].filter(t=>t!==avoid&&t!==lastType);return startMission(pick(l))}
  // first the special missions of this city that nobody has done yet
  const cm=(CITY.missions||[]).filter(t=>t!==avoid&&t!==lastType),fresh=cm.filter(t=>!((S.cm||{})[CITYID]||[]).includes(t));if(fresh.length&&!veh().fly&&!wantSpecial&&Math.random()<.75)return startMission(pick(fresh));
  const sp=SPECIAL[S.veh];
  if(sp&&sp!==avoid&&(wantSpecial||Math.random()<.45)){wantSpecial=false;return startMission(sp)}
  wantSpecial=false;
  const pool=[...(CITY.map?[['tour',LMK.left().length?7:2]]:[]),...(veh().fly?[]:cm.map(t=>[t,2.6])),['deliver',3],['taxi',3],...(SHOPS&&S.coins>=5?[['errand',2.6]]:[]),['cat',1.4],['stunt',1.2],['ducks',2.2],['balloons',2.2],['rings',2]].filter(([t])=>t!==lastType&&t!==avoid&&!(veh().fly&&NOFLY.includes(t)));
  let r=Math.random()*pool.reduce((a,[,w])=>a+w,0);
  for(const [t,w] of pool)if((r-=w)<=0)return startMission(t);
  startMission(pool[pool.length-1][0]);
}
function endMission(){if(!M)return;if(M.clean)M.clean();M=null;placeWaiter();showCargo()}
// after a vehicle change in the garage: drop a mission that needs another vehicle, start the new vehicle's own one
function afterSwitch(){
  if(M&&(M.veh&&M.veh!==S.veh||veh().fly&&NOFLY.includes(M.type)))endMission();
  const sp=SPECIAL[S.veh];
  if(sp&&(!M||!M.started)){startMission(sp);setTimeout(()=>toast(veh().fly?'קדימה: טסים. עוזבים: נוחתים!':'משימה מיוחדת ל'+veh().n+'!'),150)}
  else if(sp)wantSpecial=true;
  else if(!M&&!misTimer)newMission();
  showMis();
}
function showMis(){
  const el=$('misT');el.textContent='';$('skip').hidden=!M||onFoot;
  $('skyb').hidden=$('wxb').hidden=$('sea').hidden=$('city').hidden=$('mapb').hidden=!!room;document.body.classList.toggle('inroom',!!room);// the city map is of no use indoors
  $('home').hidden=!!room&&!room.mine;face('home',room?'paint':'home',room?'עיצוב':'הבית שלי',room?'עיצוב החדר':'הבית שלי');
  if(onFoot){
    const n=(S.stars||[]).length,s=document.createElement('small');
    if(room&&room.mine){el.append('הבית שלי');s.textContent=HOME.on?'נוגעים ברהיט וגוררים אותו למקום':'קונים רהיטים בכפתור "עיצוב" · יוצאים בדלת שמאחור';el.append(s);placeMini();return}
    if(room){el.append(ROOMINFO[room.id][0]+' '+'⭐'.repeat(GAMES.stars(room.id)));s.textContent=(SHOPS.isShop(room.id)?'נכנסים לעיגול הצהוב כדי לקנות':'בעיגול הצהוב מחכה משחק'+(SHOPS.sells(room.id)?' · קונים ליד המוכר':''))+' · יוצאים בדלת שמאחור';el.append(s);placeMini();return}
    if(F.train){el.append('נוסעים ברכבת!');s.textContent=F.train.t.at>=0?'לחצו קדימה כדי לרדת בתחנה':'בתחנה הבאה אפשר לרדת';el.append(s);placeMini();return}
    if(F.bus){el.append(`נוסעים ב${F.bus.bus.n}!`);s.textContent=F.bus.at?`תחנת ${F.bus.at.name} · לחצו קדימה כדי לרדת`:`התחנה הבאה: ${nextStop(F.bus).name}`;el.append(s);placeMini();return}
    if(F.lu){const [t,h]=LUNA.text();el.append(t);s.textContent=h;el.append(s);placeMini();return}
    if(F.mount){el.append(`רוכבים ${LAND.ride}!`);s.textContent='רווח לקפיצה · Shift לדהירה · E חזרה לרכב';el.append(s);placeMini();return}
    if(F.boat){el.append('שטים בסירה!');s.textContent='אוספים צדפות זהב · כדי לרדת שטים אל החול';el.append(s);placeMini();return}
    if(MAPS&&MAPS.navName()){el.append('הולכים אל: '+MAPS.navName());s.textContent='החץ הצהוב מראה את הדרך · במפה אפשר לבטל';el.append(s);placeMini();return}
    if(SHOPS&&SHOPS.navName()){el.append('הולכים אל: '+SHOPS.navName());s.textContent='החץ הצהוב מראה את הדרך';el.append(s);placeMini();return}
    if(M&&M.type==='errand'){el.append(M.title);s.textContent=M.phase===0?'נכנסים לחנות וקונים':'חוזרים לרכב ונוסעים אל '+M.who;el.append(s);placeMini();return}
    el.append(CITY.map?`מטיילים ${CITY.in} ברגל`:'מטיילים בעיר ברגל');s.textContent=(S.bask&&S.bask.n?`בסל: ${S.bask.n} מתוך 20 · `:'')+(CITY.map?`סמלים: ${LMK.seen().length} מתוך ${SIGHTS.length} · `:'')+`כוכבים: ${n} מתוך ${STARS.length} · למשימות חוזרים לרכב`;el.append(s);placeMini();return;
  }
  if(MAPS&&MAPS.navName()){const s=document.createElement('small');el.append('נוסעים אל: '+MAPS.navName());s.textContent='החץ הצהוב מראה את הדרך · במפה אפשר לבטל';el.append(s);placeMini();return}
  if(SHOPS&&SHOPS.navName()){const s=document.createElement('small');el.append('נוסעים אל: '+SHOPS.navName());s.textContent='החץ הצהוב מראה את הדרך';el.append(s);placeMini();return}
  if(!M){el.textContent='מחפשים משימה חדשה...';placeMini();return}
  if(M.told!==undefined&&M.told!==M.phase){M.told=M.phase;const m=M;setTimeout(()=>{if(M===m&&!onFoot)say(m.hint())},900)}// a new step of the mission
  el.append(M.title);
  const s=document.createElement('small');s.textContent=M.hint();el.append(s);
  placeMini();
}
// on touch screens the mini map sits at the top left: keep it below any HUD row that reaches that corner
function placeMini(){
  const m=$('mini');if(matchMedia('(hover:hover) and (pointer:fine)').matches){m.style.top='';return}
  let b=0;for(const el of document.querySelectorAll('#hud>.pill,#btns>button')){const r=el.getBoundingClientRect();if(r.height&&r.left<m.offsetLeft+m.offsetWidth+6)b=Math.max(b,r.bottom)}
  m.style.top=Math.round(b+10)+'px';
}
function target(){const n=MAPS&&MAPS.nav()||SHOPS&&SHOPS.nav();if(n)return n;return onFoot?starTarget():M?M.tg():null}
function placeWaiter(){
  waiter.g.visible=kitten.visible=shopBox.visible=false;
  if(!M||M.phase!==0||!['deliver','taxi','cat'].includes(M.type))return;
  const s=edgeSpot(M.from),{x,z}=spotAt(s,1.1,2.4),ry=s.rot;
  if(M.type==='cat'){kitten.visible=true;kitten.position.set(x,SW,z);kitten.userData.ry=kitten.rotation.y=ry}
  else{waiter.look(...M.who);waiter.g.visible=true;waiter.g.position.set(x,SW,z);waiter.g.rotation.y=ry;
    if(M.type==='deliver'){shopBox.visible=true;shopBox.position.set(x+s.nx*.6,SW+1.15,z+s.nz*.6)}}
}
function showCargo(){
  cargo.box.visible=cargo.cat.visible=cargo.friend.visible=false;
  if(!M||M.phase!==1)return;
  if(M.type==='deliver')cargo.box.visible=true;else if(M.type==='cat')cargo.cat.visible=true;else if(M.type==='taxi'){cargo.person.look(...M.who);if(REAL&&cargo.person.fig){const p=cargo.person,f=p.fig;if(veh().two)p.sit();else{p.seat=0;f.m.position.y=0;p.arm.position.y=f.q.sh;f.u.uLeg.value.set(.04,-.06,-.03,-.03);f.u.uArm.value.set(.05,.22,.05,.22)}}cargo.person.g.position.y=REAL&&veh().two?-.5:-cargo.person.hip;cargo.friend.visible=true}
}
function finishMission(x,z,fixed){
  const got=fixed!=null?fixed:M.base+Math.max(0,10-Math.floor(mTime/(M.slow||8)));
  sfx.win();tell(`${M.doneT}  +${got}`);burst(x,P.y+2,z,110);
  S.done=(S.done|0)+1;if((CITY.missions||[]).includes(M.type)){const l=(S.cm=S.cm||{})[CITYID]=S.cm[CITYID]||[];if(!l.includes(M.type))l.push(M.type)}
  endMission();showMis();addCoins(got);
  misTimer=setTimeout(()=>{misTimer=0;if(!M&&ready)newMission()},2400);
}
// all coins ever collected: they open the vehicles, also after shopping for the home
const earned=()=>S.best=Math.max(S.best||0,S.coins);
function spend(n){earned();S.coins-=n;setCoins();save()}
function addCoins(n){
  const before=earned();S.coins+=n;S.best=before+n;setCoins();
  const un=VEH.find(v=>v.need>before&&v.need<=S.best);
  if(un)setTimeout(()=>{tell(`רכב חדש במוסך: ${un.n}!`);sfx.unlock()},1000);
  save();
}

// ---------- confetti ----------
const parts=[],_o=new THREE.Object3D();
function burst(x,y,z,n=60){
  for(let i=0;i<n&&parts.length<160;i++)parts.push({x,y,z,vx:rnd(-9,9),vy:rnd(6,15),vz:rnd(-9,9),l:rnd(1,1.8),r:rnd(0,6)});
}

// ---------- input ----------
const K={};
const keymap={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{
  initAudio();
  if(keymap[e.code]){K[keymap[e.code]]=1;e.preventDefault()}
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)honk()}
  if(e.code==='KeyC'&&!e.repeat)cycleCam();if(e.code==='KeyO'&&!e.repeat&&PASS)$('snap').click();
  if(e.code==='KeyE'&&!e.repeat)toggleWalk();
  if(PETS&&!e.repeat&&onFoot&&!paused){const k={Digit1:'pet',Digit2:'food',Digit3:'ball',Digit4:'trick'}[e.code];if(k)PETS.act(k);if(e.code==='KeyP')$('paw').click()}
  if(e.code==='KeyF'&&!e.repeat&&HOME&&!paused){if(room&&room.mine)HOME.doUse();else SHOPS.act()}
  if(e.code==='KeyB'&&!e.repeat&&ready){SHOPS.on?SHOPS.close():$('bag').click()}
  if(e.code==='KeyM'&&!e.repeat&&ready)cycleWx();
  if(e.code==='KeyH'&&!e.repeat&&ready)$('sea').click();
  if(e.key==='Shift')K.run=1;
});
addEventListener('keyup',e=>{if(keymap[e.code])K[keymap[e.code]]=0;if(e.key==='Shift')K.run=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0});
[['left','l'],['right','r'],['gas','u'],['rev','d']].forEach(([id,k])=>{
  const b=$(id);
  b.addEventListener('pointerdown',e=>{initAudio();K[k]=1;try{b.setPointerCapture(e.pointerId)}catch(_){};e.preventDefault()});
  for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>K[k]=0);
});
let hornT=0,helloT=0,dodgeT=0;
function honk(){
  if(onFoot){if(F.train)leaveTrain();else if(F.bus)leaveBus();else if(F.lu)toast('עוד רגע יורדים!');else if(F.boat){sfx.horn()}else if(!F.sit&&!F.path&&!HOME.on&&!GAMES.on)footJump();return}
  initAudio();hornT=.5;if(!ready)return;
  if(veh().siren){const was=sirenT>0;sirenT=was?0:7;if(!was){sfx.siren();toast('סירנה! כולם מפנים דרך')}return}
  if(S.veh==='bike'){sfx.ring();setTimeout(()=>sfx.ring(),170)}else sfx.horn();
  floatText(S.veh==='bike'?'דינג דינג!':S.veh==='scooter'?'ביפ ביפ!':'טוּט טוּט!',P.x,P.y+(veh().two?3:5),P.z);
  let hi=LOCALS?2:0;for(const o of walkers.list)if(!o.w.jump){const [x,z]=walkerPos(o.b,o.w,T),d=(x-P.x)**2+(z-P.z)**2;if(d<900){o.w.jump=.55;if(hi&&d>16&&(x-P.x)*Math.cos(P.a)+(z-P.z)*Math.sin(P.a)>4){hi--;floatText(pick(LOCALS.hi),x,3.8,z,1.6)}}}
}
$('horn').onclick=honk;
// the sound button has three steps: everything, no speech, silence
const syncMute=()=>{const v=S.voice!==false;face('mute',muted?'mute':v?'sound':'nospeech',muted?'שקט':v?'קול':'בלי דיבור');document.body.classList.toggle('noread',muted||!v)};
$('mute').onclick=()=>{initAudio();if(muted){muted=false;S.voice=true}else if(S.voice!==false)S.voice=false;else muted=true;if(VOICE){if(S.voice===false||muted)VOICE.hush();else if(!VOICE.warn())say('הקול חזר!',true)}if(muted)hiss(false);syncMute();save()};syncMute();
// touching the mission box reads it once more
const readMis=()=>{const el=$('misT'),q=[...el.childNodes].map(n=>n.textContent).filter(Boolean);return q.join('. ')};
$('mis').onclick=()=>{if(ready&&!paused){initAudio();if(VOICE&&!VOICE.warn())say(readMis(),true)}};
const CAMS=[{d:12,h:5.2,look:3,n:'רגילה'},{d:12,h:5.2,look:3,n:'מתוך הרכב',pov:true},{d:21,h:11,look:4,n:'רחוקה'},{d:7,h:42,look:0,n:'מלמעלה'}];
const FCAMS=[{d:5.6,h:3.1,look:1.6,n:'רגילה'},{d:5.6,h:3.1,look:1.6,n:'מהעיניים של הדמות'},{d:11,h:6.4,look:1.5,n:'רחוקה'},{d:4,h:24,look:0,n:'מלמעלה'}];
let camMode=0,camHead=P.a,orbit=0,povOn=null;
function setLens(){const port=camera.aspect<.8;camera.fov=povOn?(port?80:68):port?72:60;camera.near=povOn?.2:.5;camera.updateProjectionMatrix();setNear(NEAR)}
const camPos=new THREE.Vector3(),camLook=new THREE.Vector3();
function cycleCam(){camMode=(camMode+1)%CAMS.length;toast('מצלמה: '+(onFoot?FCAMS:CAMS)[camMode].n)}
$('camb').onclick=cycleCam;

// ---------- garage ----------
function buildGarage(){
  const L=$('garageList');L.textContent='';
  for(const v of VEH){
    if(v.hidden)continue;const b=document.createElement('button'),open=earned()>=v.need;
    b.className='veh'+(S.veh===v.id?' on':'');b.disabled=!open;
    const nm=document.createElement('div');nm.textContent=v.n;
    const sp=document.createElement('span');sp.textContent=open?(S.veh===v.id?'נבחר':'לבחירה'):`עוד ${v.need-S.best} מטבעות`;
    b.append(nm,sp);
    if(SPECIAL_N[v.id]){const ms=document.createElement('span');ms.className='vm';ms.textContent=SPECIAL_N[v.id];b.append(ms)}
    b.onclick=()=>{if(S.veh===v.id)return;S.veh=v.id;save();setVehicle();garageAng=pickGarageAng();buildGarage();sfx.pick();vehSwitched=true};
    L.append(b);
  }
  $('gdone').textContent=S.done?`השלמתם כבר ${S.done} משימות!`:'';
}
// ---------- choosing a city ----------
function fillCities(){const L=$('cityL');START9.tiles(L,S,CITYID,(k,n)=>{initAudio();sfx.pick();if(k===CITYID)return $('cityX').click();save();L.classList.add('wait');n.textContent='נוסעים לשם...';setTimeout(()=>goToCity(k),60)})}
$('city').onclick=()=>{if(!ready||paused||fading||room||!$('start').hidden)return;fillCities();$('cityS').hidden=false;paused=true;P.v=0;for(const k in K)K[k]=0};
$('cityX').onclick=()=>{$('cityS').hidden=true;paused=false;sfx.pick()};
let garageAng=0;
const segDist=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(px-ax-t*dx,pz-az-t*dz)};
const garR=()=>veh().two?4.4:6.5+veh().l+(veh().tall?3.4:0);// step back for the tall ice cream
function pickGarageAng(){
  // a camera spot over the road, preferring one with no street lamp between it and the vehicle
  // tries both sides of the face first, then further round
  const r=garR();let first=null;
  for(let i=0;i<16;i++){
    const a=P.a+[.6,.4,.85,1.2,1.6,2,2.5,3][i>>1]*(i%2?-1:1),x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;
    if(!(x>0&&z>0&&x<W&&z<W+30&&!tallAt(x,z)&&driveD((x+P.x)/2,(z+P.z)/2)>-3))continue;
    if(first===null)first=a;
    // the garage camera sways by up to .3 rad, so the whole sway must be clear
    const clear=[-.3,-.15,0,.15,.3].every(s=>{const cx=P.x+Math.cos(a+s)*r,cz=P.z+Math.sin(a+s)*r;return !lampList.some(([lx,lz])=>segDist(lx,lz,P.x,P.z,cx,cz)<1.2)});
    if(clear)return a;
  }
  return first===null?P.a+.6:first;
}
$('gar').onclick=()=>{if(!ready||!$('start').hidden)return;if(M&&M.own)endMission();buildGarage();$('garage').hidden=false;inGarage=true;paused=true;P.v=0;garageAng=pickGarageAng();hiss(false);for(const k in K)K[k]=0};
$('closeG').onclick=()=>{$('garage').hidden=true;inGarage=false;paused=false;if(vehSwitched){vehSwitched=false;afterSwitch()}if(!M&&!misTimer)newMission()};
$('skip').onclick=()=>{if(!ready||!M||paused)return;initAudio();sfx.pick();const t=M.type;endMission();newMission(t);toast('משימה חדשה!')};
// before the first drive the vehicle turns to the side where the arrow leads
function headOn(){
  if(onFoot||!M||P.z>W-3)return;const w=findWay(P,M.tg()||P),n=NET.nearest(P.x,P.z,e=>e.car&&!e.quiet,12);if(!w||w.length<8||!n||!n.e.lane[1]||!n.e.lane[-1])return;const q=w[7],f=(q[0]-w[0][0])*n.q[2]+(q[1]-w[0][1])*n.q[3]>0?1:-1;if(Math.cos(P.a)*n.q[2]*f+Math.sin(P.a)*n.q[3]*f>.2)return;
  const l=n.e.lane[f],s=Math.max(3,Math.min(l.len-3,f>0?n.s-(n.e.len-l.len)/2:n.e.len-n.s-(n.e.len-l.len)/2)),a=NET.along(l.p,l.cum,s);if(cars.some(c=>Math.hypot(c.x-a[0],c.z-a[1])<8))return;P.x=a[0];P.z=a[1];P.a=Math.atan2(a[3],a[2]);P.v=0;camHead=P.a;camPos.set(P.x-Math.cos(P.a)*14,7,P.z-Math.sin(P.a)*14);
}
// everything is loaded and drawn: off we go, without another button
function setOff(){START9.begin();paused=false;if(M)say(M.title+'. '+M.hint(),true);else if(CITY.map&&LMK.left().length)startMission('tour');else newMission();headOn();sfx.pick();if(SEAS.cur.h)setTimeout(()=>toast(SEAS.hello(),3),2600);if(CITY.hello)setTimeout(()=>toast(CITY.hello,4),6500)}
addEventListener('pointerdown',initAudio,{once:true});

// ---------- walkers ----------
function walkerPos(b,w,t){
  if(w.p)return w.p;
  const s=(((w.t+t*w.s)%1+1)%1)*b.len,[x,z,dx,dz]=NET.along(b.p,b.cum,s);return [x,z,Math.atan2(dz,dx)];
}

// people step aside when the player's vehicle comes too close
const PEOPLESHADE=[];
const PEOPLEFAR=(TOUCH?62:84)**2;
function dodge(o,x,z,dt){
  const ca=Math.cos(P.a),sa=Math.sin(P.a),v=veh(),dx=x+o.sx-P.x,dz=z+o.sz-P.z,a=dx*ca+dz*sa,r=dz*ca-dx*sa,need=v.w/2+.75;
  if(P.y<2&&Math.abs(a)<v.l/2+1&&Math.abs(r)<need){
    const m=((r<0?-1:1)*need-r)*Math.min(1,dt*14);o.sx-=sa*m;o.sz+=ca*m;
    if(Math.abs(P.v)>3&&!o.w.jump){o.w.jump=.55;if(dodgeT<T){dodgeT=T+3;floatText('הופ!',x,3.6,z,1)}}
  }else{const k=Math.min(1,dt*1.8);o.sx-=o.sx*k;o.sz-=o.sz*k}
}

// ---------- minimap ----------
const mini=$('mini'),mctx=mini.getContext('2d');
let miniLand=null;const MAPZ=-Z0+22;
function drawMiniBg(){miniBg=drawMap(0);miniLand=drawMap(MAPZ)}
function drawMap(oz,big){
  const Q=big||640,cv=document.createElement('canvas');cv.width=cv.height=Q;
  const g=cv.getContext('2d'),s=Q/MAPW;
  g.fillStyle='#8fd16f';g.fillRect(0,0,Q,Q);if(!oz){g.fillStyle='#4fc3e0';g.fillRect(0,(W+38)*s,Q,99);g.fillStyle='#f6dfa4';g.fillRect(0,W*s,Q,38*s)}
  g.translate(MAPO*s,oz*s);
  if(oz){const CR={lavender:'#a58ad8',vines:'#6f9a48',wheat:'#e2bd55',sunflower:'#ffc928',paprika:'#d8584a',corn:'#b5c456',orange:'#f0a04a',olive:'#97ab84',melon:'#5a9a58',pumpkin:'#f09040',apple:'#d86a58',rape:'#ffe04a',berry:'#e8687a',tulips:'#ff8fb0'};for(const f of NET.fields){g.fillStyle=CR[LAND.crops[f[3]]];g.beginPath();for(const [a,b] of[[-12,-9],[12,-9],[12,9],[-12,9]]){const q=NET.turn(f[2],a,b);g.lineTo((f[0]+q[0])*s,(f[1]+q[1])*s)}g.fill()}}
  // the hills: darker green the higher
  for(let z=oz?Z0:0;z<(oz?0:W);z+=6)for(let x=0;x<W;x+=6){const h=H(x+3,z+3);if(h>1){g.fillStyle=`rgba(46,110,40,${Math.min(.5,h*.035)})`;g.fillRect(x*s,z*s,6*s+1,6*s+1)}}
  if(RIVER){g.strokeStyle='#4fc3e0';g.lineWidth=93*s;g.beginPath();for(let u=RIVER.col?Z0-30:-MAPO;u<=W+MAPO;u+=8){const [x,z]=RIVER.at(Math.max(RIVER.col?Z0-30:0,Math.min(W,u)),0);RIVER.col?g.lineTo(x*s,u*s):g.lineTo(u*s,z*s)}g.stroke()}
  g.strokeStyle='#5b4a3a';g.lineWidth=4;g.strokeRect(-13*s,oz?-13*s:3,(W+26)*s,Q*2);
  g.fillStyle='#e9453f';for(const q of STATIONS)g.fillRect(q.x*s-9,Math.max(oz?-99:0,q.z*s-6),18,13);g.fillStyle='#b67a45';g.fillRect(PIERX*s-2.5,(W+30)*s,5,34*s);
  const poly=(cx,cz,ry,r)=>{g.beginPath();for(const [a,b] of[[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]]){const q=NET.turn(ry,a,b);g.lineTo((cx+q[0])*s,(cz+q[1])*s)}g.closePath();g.fill()};
  g.fillStyle='#d9c3b0';for(const h of NET.houses)poly(h.x,h.z,h.ry,[-h.w/2,h.w/2,-h.d/2,h.d/2]);
  g.lineCap=g.lineJoin='round';const line=(e,w,c)=>{g.strokeStyle=c;g.lineWidth=Math.max(2,w*s);g.beginPath();for(const q of e.p)g.lineTo(q[0]*s,q[1]*s);g.stroke()};
  for(const e of NET.edges)if(!e.car)line(e,e.w*1.1,e.t==='sr'?'#c9a2d8':'#ffd9a8');for(const e of NET.edges)if(e.quiet)line(e,e.w,'#a3a8ad');for(const e of NET.edges)if(e.car&&!e.quiet)line(e,e.w*(e.t==='cr'?1.25:1),e.t==='br'?'#5f6a76':e.t==='hw'?'#3f4a5a':'#717d8a');
  for(const b of blocks){if(b.mark&&b.mark.isle)continue;g.fillStyle=b.type==='mark'?'#ffc62e':b.type==='place'?b.place.c:b.type==='park'?'#2d6a4f':b.type==='pond'?'#48cae4':b.type==='stunt'?'#ff9f1c':b.type==='luna'?'#ff5fa2':b.type==='farm'?'#c8402f':b.type==='church'?'#fff3d0':b.type==='gas'?'#ff9f1c':b.type==='clake'?'#48cae4':b.type==='home'?'#ffb3c8':'#c9ccd1';poly(b.cx,b.cz,b.ry,b.r)}
  if(PLAN.wall){g.strokeStyle='#8a6a2f';g.lineWidth=5;g.beginPath();for(const q of PLAN.wall)g.lineTo(q[0]*s,q[1]*s);g.closePath();g.stroke()}
  // a star for every sight
  if(!big)for(const q of SIGHTS){const x=q.x*s,y=q.z*s;g.fillStyle=q.q?'#1d3557':'#ffc62e';g.beginPath();for(let i=0;i<10;i++){const r=i%2?5.5:13,a=i*Math.PI/5;g.lineTo(x+Math.sin(a)*r,y-Math.cos(a)*r)}g.fill()}
  if(SHOPS&&!big)for(const d of SHOPS.doors.slice(0,20)){g.fillStyle='#ffffff';g.beginPath();g.arc(d.x*s,d.z*s,8,0,7);g.fill();g.fillStyle=SHOPS.kinds[d.id][1];g.beginPath();g.arc(d.x*s,d.z*s,5.6,0,7);g.fill()}
  if(oz){g.fillStyle='#1d3557';g.strokeStyle='#ffffff';g.lineWidth=5;g.lineJoin='round';g.font=`800 ${Q/25.6}px Rubik, Arial, sans-serif`;g.textAlign='center';g.direction='rtl';const put=(t,x,z)=>{g.strokeText(t,x*s,z*s);g.fillText(t,x*s,z*s)};const pd=NET.edges.filter(e=>e.t==='pd'&&e.p[0][1]<0)[0];if(pd)put(LAND.v,...NET.at(pd,pd.len/2).slice(0,2));const f=byLand('c_farm');if(f)put(LAND.farm,f.cx,f.cz+34)}
  for(const q of BUSSTOPS){g.fillStyle='#ffffff';g.fillRect(q.x*s-7,q.z*s-7,14,14);g.fillStyle=LINES[q.line].col;g.fillRect(q.x*s-4.5,q.z*s-4.5,9,9)}
  return cv;
}
function drawMini(tg){
  // the map has no size while it is hidden indoors; measure it again when it comes back
  if(!mini.clientWidth)return;if(!mini.width){const d=Math.min(devicePixelRatio||1,2);mini.width=mini.clientWidth*d;mini.height=mini.clientHeight*d}
  const w=mini.width,h=mini.height,s=w/MAPW;
  const A=mapMe(),land=A.z<-8,oz=land?MAPZ*s:0;mctx.drawImage(land?miniLand:miniBg,0,0,w,h);mctx.save();mctx.translate(MAPO*s,oz);
  // the other things still to collect in this mission, and the friend's car in a race
  const dots=onFoot?STARS.filter((q,i)=>!(S.stars||[]).includes(i)):M&&M.dots?M.dots():null,dr=Math.max(3,w/42);
  if(tg&&!room&&way&&way.length>2){for(const [c,w9] of[['#1d3557',5],['#ffd23f',3]]){mctx.strokeStyle=c;mctx.lineWidth=w9*w/180;mctx.lineJoin=mctx.lineCap='round';mctx.beginPath();for(const p of way)mctx.lineTo(p[0]*s,p[1]*s);mctx.stroke()}}
  mctx.strokeStyle='#1d3557';mctx.lineWidth=1.5;
  if(dots){mctx.fillStyle='#ffffff';for(const d of dots){if(d===tg)continue;mctx.beginPath();mctx.arc(d.x*s,d.z*s,dr,0,7);mctx.fill();mctx.stroke()}}
  for(const d of SEAS.dots()){mctx.fillStyle='#ff9f1c';mctx.beginPath();mctx.arc(d.x*s,d.z*s,dr*.8,0,7);mctx.fill();mctx.stroke()}
  if(rival.mesh&&rival.mesh.visible){mctx.fillStyle='#9b5de5';mctx.beginPath();mctx.arc(rival.x*s,rival.z*s,dr+1,0,7);mctx.fill();mctx.stroke()}
  if(HOME){const x=HOME.door.x*s,y=HOME.door.z*s,q=dr*1.5;mctx.fillStyle='#ff5d8f';mctx.strokeStyle='#ffffff';mctx.lineWidth=1.5;mctx.beginPath();mctx.moveTo(x-q,y);mctx.lineTo(x,y-q*1.1);mctx.lineTo(x+q,y);mctx.lineTo(x+q*.7,y);mctx.lineTo(x+q*.7,y+q);mctx.lineTo(x-q*.7,y+q);mctx.lineTo(x-q*.7,y);mctx.closePath();mctx.fill();mctx.stroke()}
  if(tg&&!room){mctx.fillStyle='#ffd23f';mctx.strokeStyle='#1d3557';mctx.lineWidth=2;mctx.beginPath();mctx.arc(tg.x*s,tg.z*s,6+Math.sin(T*5)*1.5,0,7);mctx.fill();mctx.stroke()}
  if(onFoot){mctx.fillStyle='#ff5d73';mctx.lineWidth=2;mctx.beginPath();mctx.rect(P.x*s-5,P.z*s-5,10,10);mctx.fill();mctx.stroke()}
  mctx.fillStyle='#ffffff';mctx.strokeStyle='#e9453f';mctx.lineWidth=2;for(const b of BUSES){mctx.strokeStyle=b.bus.col;mctx.beginPath();mctx.arc(b.x*s,b.z*s,dr*.75,0,7);mctx.fill();mctx.stroke()}mctx.strokeStyle='#e9453f';for(const t of TRAINS){const [x,z]=trackAt(t.s);if(z<MAPW){mctx.beginPath();mctx.arc(x*s,Math.max(land?-1e4:3,z*s),dr*.8,0,7);mctx.fill();mctx.stroke()}}
  mctx.save();mctx.translate(A.x*s,Math.max(5-oz,Math.min(h-6-oz,A.z*s)));mctx.rotate(A.a);
  mctx.fillStyle='#ffffff';mctx.strokeStyle='#ff5d73';mctx.lineWidth=2.5;
  mctx.beginPath();mctx.moveTo(8,0);mctx.lineTo(-6,-6);mctx.lineTo(-3,0);mctx.lineTo(-6,6);mctx.closePath();mctx.fill();mctx.stroke();
  mctx.restore();mctx.restore();
}

// ---------- day and night ----------
const SKYC={dT:new THREE.Color('#58aef5'),dH:new THREE.Color('#cfeeff'),sT:new THREE.Color('#6a55b4'),sH:new THREE.Color('#ff8a58'),nT:new THREE.Color('#0a1236'),nH:new THREE.Color('#243567')};
const LC={sun:new THREE.Color('#fff1d8'),set:new THREE.Color('#ff9a50'),moon:new THREE.Color('#a9bcff'),hD:new THREE.Color('#e9f1ff'),hN:new THREE.Color('#6476b8'),gD:new THREE.Color('#c9bfa6'),gN:new THREE.Color('#262d4d'),win:new THREE.Color('#ffc65a'),cloudD:new THREE.Color('#ffffff'),cloudN:new THREE.Color('#2f3c6b'),cloudS:new THREE.Color('#ffb795'),gR:new THREE.Color('#77806f'),cD:new THREE.Color('#8a99a8'),cN:new THREE.Color('#1f2747')};
const sunDir=new THREE.Vector3(),lightDir=new THREE.Vector3(.5,.8,.3).normalize(),skyTop=new THREE.Color(),skyHor=new THREE.Color();
const SKYMODES={auto:'יום ולילה',day:'רק יום',night:'רק לילה'},ss=THREE.MathUtils.smoothstep;
let night=0,wasNight=null,pBeam=null,tBeams=null,pools=null,cloudMat=null;
const _gr=new THREE.Color(),_side=new THREE.Vector3(),_one=new THREE.Vector3(1,1,1);
function updateTime(dt){
  const goal=S.sky==='day'?.25:S.sky==='night'?.75:null;
  if(goal===null)S.tod=(S.tod+dt*(S.tod<.5?.5/150:.5/80))%1;
  else{const d=((goal-S.tod)%1+1)%1;if(d>.003&&d<.997)S.tod=(S.tod+Math.min(d,dt*.1))%1}
  const th=(room?.2:S.tod)*Math.PI*2,elev=Math.sin(th);
  sunDir.set(Math.cos(th),elev,.35).normalize();
  const day=ss(elev,-.16,.2),warm=Math.min(1,Math.max(0,1-Math.abs(elev)/.4)*1.4);
  night=1-day;
  skyTop.copy(SKYC.nT).lerp(SKYC.dT,day).lerp(SKYC.sT,warm*.72);
  skyHor.copy(SKYC.nH).lerp(SKYC.dH,day).lerp(SKYC.sH,warm*.9);
  const gr=WX.cloud*(room?0:.8)*(.2+.8*day);skyTop.lerp(_gr.set(WX.now==='snow'?'#b9c7d6':'#8fa3b8'),gr);skyHor.lerp(_gr.set(WX.now==='snow'?'#e3ebf3':'#bccad6'),gr);
  const u=skyDome.material.uniforms;
  u.warm.value=warm*(1-WX.cloud);u.top.value.copy(skyTop);u.hor.value.copy(skyHor);u.sunDir.value.copy(sunDir);
  u.sunA.value=ss(elev,-.06,.06)*(1-WX.cloud);u.moonA.value=ss(-elev,-.04,.1)*(1-WX.cloud);
  // the moon keeps a low arc (3 to 9 degrees up, lower on tall phone screens) so it shows under the top bar
  const mEl=.05+(camera.aspect<.8?.055:.1)*Math.max(0,-elev),ce=Math.cos(mEl),md=u.moonDir.value;
  md.set(-Math.cos(th)*ce,Math.sin(mEl),-Math.sin(th)*ce);
  u.moonCut.value.copy(md).addScaledVector(_side.crossVectors(md,_up).normalize(),.036).addScaledVector(_up,.012).normalize();
  scene.background.copy(skyHor);scene.fog.color.copy(skyHor);
  scene.fog.near=150-50*night;scene.fog.far=600-200*night;
  stars.material.opacity=Math.min(1,Math.max(0,night-.25)*1.4)*(1-WX.cloud);stars.visible=stars.material.opacity>0;
  hemi.color.copy(LC.hN).lerp(LC.hD,day);hemi.groundColor.copy(LC.gN).lerp(LC.gD,day);hemi.intensity=.3+.92*day-.2*warm;
  if(elev>=0){sun.color.copy(LC.sun).lerp(LC.set,warm);sun.intensity=2*ss(elev,-.02,.26);lightDir.copy(sunDir)}
  else{sun.color.copy(LC.moon);sun.intensity=.5*ss(-elev,0,.22);lightDir.copy(sunDir).negate()}
  if(!room){sun.intensity*=1-.5*WX.cloud;scene.fog.near-=60*WX.cloud;scene.fog.far-=170*WX.cloud}
  lightDir.y=Math.max(lightDir.y,REAL?.2:.35);lightDir.normalize();
  if(REAL)RS.time({sunDir,lightDir,night,WX,room,sun,sun2,hemi,camera,T});
  GLOW.emissive.copy(LC.win).multiplyScalar(night);
  for(const m of signMats)m.emissiveIntensity=night*.85;
  coinMesh.material.emissive.setRGB(.62+.2*night,.45+.15*night,.05);
  for(const m of NIGHTGLOW)m.emissive.copy(m.userData.base).multiplyScalar(m.userData.glow*night);
  cloudMat.color.copy(LC.cloudN).lerp(LC.cloudD,day).lerp(LC.cloudS,warm*.8*(1-WX.cloud)).multiplyScalar(1.24-.42*WX.cloud);cloudM.position.copy(camera.position).setY(-20);cloudM.rotation.y=T*.0016;
  SKYU.sTop.value.copy(skyTop);SKYU.sHor.value.copy(skyHor);SKYU.sGnd.value.copy(LC.gR).lerp(LC.gN,night*.9);SKYU.sSun.value.copy(lightDir);SKYU.sSunC.value.copy(sun.color).multiplyScalar(sun.intensity*.4*(1-WX.cloud*.8));SKYU.sTime.value=TUFTU.value=T;SKYU.sWet.value=room?0:Math.max(WX.pud,0);
  haloM.visible=night>.05&&!room;haloM.material.opacity=night*(REAL?.2:.75);
  const lit=night>.04;
  pools.visible=lit;pools.material.opacity=night*.95;
  if(REAL)pools.material.opacity*=.27;BEAMMAT.opacity=night*(REAL?.22:.7);pBeam.visible=lit&&P.ground;tBeams.visible=lit;
  // traffic head/tail lights and beams are one instanced draw each, moved with the cars
  if(lit){
    let n=0;const q=camera.position;// only the cars nearby
    for(const c of cars)if((c.x-q.x)**2+(c.z-q.z)**2<19600){_m4.compose(_p4.set(c.x,0,c.z),_q4.setFromAxisAngle(_up,c.rot),c.slim?_slim:_one);tBeams.setMatrixAt(n++,_m4)}
    tBeams.count=n;tBeams.instanceMatrix.needsUpdate=true}
  const isN=night>.6;
  if(!room&&wasNight!==null&&isN!==wasNight&&$('start').hidden)toast(isN?'לילה טוב! הפנסים נדלקו':'בוקר טוב!');
  if(!room)wasNight=isN;
}
function cycleSky(){
  const order=['auto','day','night'];S.sky=order[(order.indexOf(S.sky)+1)%3];
  $('skyb').textContent=SKYMODES[S.sky];toast(S.sky==='auto'?'השמיים מתחלפים':S.sky==='day'?'תמיד יום':'תמיד לילה');save();
}
const syncSky=()=>{fixSky();$('skyb').textContent=SKYMODES[S.sky]};
syncSky();$('skyb').onclick=cycleSky;
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat&&ready)cycleSky()});

// ---------- police: officers at the crossings, flashing lights ----------
const COPS=[];let flashM=null,sirenLoop=0,copT=0;
const COPSAY=['חוצים רק בירוק!','מחזיקים ידיים בכביש!','חגורים? מצוין!','יום טוב, נהגים!','תודה שאתם נזהרים!','מסתכלים ימינה ושמאלה!'];
function buildPolice(){
  const st=byKey('police'),add=(x,z,a,y)=>{const p=makePerson(COPS.length%2?'officer_f':'officer');p.g.position.set(x,y,z);p.g.rotation.y=-a;p.g.visible=false;scene.add(p.g);COPS.push({p,x,z,a,y,cd:0,hi:0})};
  for(const q of[-3.6,3.6]){const [x,z]=lotAt(st,q,10.2);add(x,z,Math.PI/2-st.ry,.31)}
  POLES.filter((p,i)=>i%11===0).forEach(p=>{const hx=Math.cos(p.ry),hz=-Math.sin(p.ry),x=p.x-hx*1.6-hz*.3,z=p.z-hz*1.6+hx*.3;add(x,z,Math.atan2(p.j.z-z,p.j.x-x),SW+.03)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(72),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(72),3));
  flashM=new THREE.Points(g,new THREE.PointsMaterial({map:GLOWTEX,size:5.5,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));flashM.frustumCulled=false;flashM.userData.flat=true;scene.add(flashM);
}
function stepPolice(dt){
  sirenT-=dt;if(sirenT>0&&!onFoot){if((sirenLoop-=dt)<0){sirenLoop=1.24;sfx.siren()}}else sirenLoop=0;
  // lights
  const p=flashM.geometry.attributes.position,c=flashM.geometry.attributes.color,q=camera.position;let n=0;
  const put=(x,y,z,a,blue,k)=>{if(n>23)return;p.setXYZ(n,x,y+H(x,z),z);const s=(Math.floor(T*6)+blue)%2?k:0;c.setXYZ(n++,blue?.12*s:s,.16*s,blue?s:.14*s)};
  if(!room){
    if(veh().siren&&!onFoot&&povOn!=='veh'&&(sirenT>0||M&&M.veh===S.veh))for(const s of[0,1]){const w=(s?-1:1)*.5,f=S.veh==='police'?-.5:REAL?2.95:1.6,h=S.veh==='police'?(REAL?1.75:2.5):REAL?2.95:3.2;put(P.x+Math.cos(P.a)*f-Math.sin(P.a)*w,P.y+h,P.z+Math.sin(P.a)*f+Math.cos(P.a)*w,0,s,sirenT>0?.95:.5)}
    for(const o of cars)if((o.kind==='patrol'||o.kind==='firetruck')&&(o.x-q.x)**2+(o.z-q.z)**2<14000)for(const s of[0,1]){const w=(s?-1:1)*(o.big?.55:.42),f=o.big?2.1:-.3;put(o.x+Math.cos(o.rot)*f+Math.sin(o.rot)*w,o.big?2.75:2.2,o.z-Math.sin(o.rot)*f+Math.cos(o.rot)*w,0,s,.35+.5*night)}
  }
  flashM.geometry.setDrawRange(0,n);flashM.visible=n>0;p.needsUpdate=c.needsUpdate=true;
  // officers salute, say something nice and hand out a sticker
  const A=me();
  for(const o of COPS){
    const d=Math.hypot(A.x-o.x,A.z-o.z);o.p.g.visible=!room&&(o.x-q.x)**2+(o.z-q.z)**2<9000;if(!o.p.g.visible)continue;
    if(d<11){o.hi=1.6}o.hi-=dt;const j=o.hi>0?-2.65:-.05;o.p.arm.rotation.x+=(j-o.p.arm.rotation.x)*Math.min(1,dt*7);
    const a=d<11?-Math.atan2(A.z-o.z,A.x-o.x):-o.a;o.p.g.rotation.y=lerpA(o.p.g.rotation.y,a,dt*5);
    if(d<(onFoot?3:8)&&o.cd<T&&copT<T&&(onFoot||Math.abs(P.v)<12)&&!paused){copT=T+4;{const t=pick(COPSAY);floatText(t,o.x,4.2,o.z,2.4);if(onFoot)say(t)}o.cd=T+40;if(onFoot){o.cd=T+150;F.wave=1.3;addCoins(2);sfx.unlock();burst(o.x,2.4,o.z,26);toast('קיבלתם מדבקת שוטר! +2')}}
  }
  // the puppy
  if(pup.state==='run'){
    const u=pup,q=u.g.userData.part,m=Math.min(1,u.v/6);u.hop=Math.max(0,u.hop-dt);u.ph+=u.v*dt*1.9;u.rot=lerpA(u.rot||0,-(u.dir||0),dt*8);u.g.position.set(u.x,Math.abs(Math.cos(u.ph))*.12*m+Math.sin(u.hop/.6*Math.PI)*1.4,u.z);u.g.rotation.set(0,u.rot,0);const s=Math.sin(u.ph)*m*.9;
    q.leg_fl.rotation.z=q.leg_br.rotation.z=s;q.leg_fr.rotation.z=q.leg_bl.rotation.z=-s;q.tail.rotation.y=Math.sin(T*13)*.5;if(!room)shadeAt(u.x,0,u.z,2.4,1.5,u.rot);
  }else if(pup.state==='car'){const k=Math.min(1,dt*6),o=pup.g;o.position.x+=(-1.2-o.position.x)*k;o.position.y+=(2.12-o.position.y)*k;o.position.z+=(0-o.position.z)*k;o.rotation.y=lerpA(o.rotation.y,0,k);o.scale.setScalar(o.scale.x+(.8-o.scale.x)*k);pup.g.userData.part.tail.rotation.y=Math.sin(T*13)*.5}
}
// ---------- weather ----------
if(!WXNAMES[S.wx])S.wx='auto';
const syncWx=()=>$('wxb').textContent=WXNAMES[S.wx];syncWx();
function cycleWx(){const o=Object.keys(WXNAMES);S.wx=o[(o.indexOf(S.wx)+1)%o.length];syncWx();toast({auto:'מזג האוויר מתחלף',sun:'יוצאת השמש!',rain:'יורד גשם!',snow:'יורד שלג!'}[S.wx]);save()}
$('wxb').onclick=cycleWx;
let wxWas='sun';
function weather(dt){
  stepWeather(dt,S.wx,T,camera,!!room,night,sunDir,skyHor);
  rainSound(room?WX.rain*.25:WX.rain);
  if(WX.now!==wxWas){const was=wxWas;wxWas=WX.now;if(!room&&S.wx==='auto'&&$('start').hidden)toast(WX.now==='rain'?'גשם! קפצו בשלוליות!':WX.now==='snow'?'שלג! איזה יופי!':was==='rain'?'קשת בענן!':'השמש חזרה!')}
  if(WX.pud<.3||room)return;
  // splash through the puddles, in the vehicle or on foot
  const A=me(),fast=onFoot?F.ground&&(Math.abs(F.v)>9||F.wet):P.ground&&Math.abs(P.v)>6,r=onFoot?.4:1.4;
  if(fast)for(const q of PUDS)if(q.cd<T&&(q.x-A.x)**2+(q.z-A.z)**2<(q.r+r)**2){q.cd=T+1.2;splash(q.x,q.z,onFoot?12:20,.1);sfx.splash();if(splashT<T){splashT=T+2.5;floatText('שפריץ!',q.x,2.8,q.z,1)}}
  F.wet=false;
}
let splashT=0;
function splash(x,z,n,y=SEAY){for(let i=0;i<n;i++){if(drops.length>=90)drops.shift();const a=Math.random()*6.28,v=rnd(1.5,4.5);drops.push({x,y:y+.3,z,vx:Math.cos(a)*v,vy:rnd(4,8),vz:Math.sin(a)*v,l:.9,sea:y<0})}}

// ---------- init ----------
function init(){
  if(ready)return;
  const wo=buildWorld();cloudMat=wo.clouds.material;buildTufts(scene);pools=makeLampPools(lampList);if(REAL){pools.material.transparent=false;pools.renderOrder=3.5;renderer.setOpaqueSort(RAUTO.sort)}
  walkers=makeWalkers();setupCoins();marker=makeMarker();cargo=makeCargo();confetti=makeConfetti(160);ducks=makeDucks();
  waiter=makePerson('mom');scene.add(waiter.g);
  kitten=makeKitten();scene.add(kitten);
  hero=makeHero();placeStars();buildDoors();
  shopBox=new THREE.Mesh(new THREE.BoxGeometry(1.2,.4,1.2),new THREE.MeshLambertMaterial({color:'#ffffff'}));shopBox.castShadow=true;scene.add(shopBox);
  holder=new THREE.Group();tilt=new THREE.Group();holder.add(tilt);scene.add(holder);
  tilt.add(cargo.box,cargo.cat,cargo.friend);
  pBeam=makeBeam(0,14,6.5);holder.add(pBeam);
  setVehicle();makeTraffic(TOUCH?78:128);tBeams=makeBeams(cars.length,2.2,8,4.6);
  // mission props, hidden until a mission uses them
  ducklings=[0,1,2].map(()=>({m:makeDuckling(),state:'off',x:0,z:0,h:0,t:0}));
  bals=['#ff006e','#ffbe0b','#3a86ff','#8338ec','#06d6a0'].map(c=>({m:makeBalloon(c),state:'off',x:0,z:0}));
  kids=KIDS.map(k=>Object.assign(makeKid(k),{state:'off',t:0,x:0,z:0}));
  stops=[0,1,2].map(()=>({m:makeBusStop(),done:false}));
  fires=[0,1].map(()=>Object.assign(makeFire(),{state:'off',hp:1,t:0,x:0,z:0}));
  rings=['#ff5d73','#ffd23f','#3a86ff','#2ec4b6','#b388eb','#ff9f1c','#06d6a0'].map(makeRing);
  spray=makeSpray(90);smoke=makePuffs(40);startLine=makeStartLine();
  busHeads=makeBusHeads();tilt.add(...busHeads);
  const rk=vehParts('race',{'#3a86ff':'#9b5de5','#1f5fc9':'#6d3cc0'});rival.mesh=vMesh(rk.body);rival.wheels=addWheels(rk,rival.mesh);for(const g of rk.eyes)rival.mesh.add(new THREE.Mesh(g,VMAT));if(REAL){const d=makePerson('boy');d.sit();d.g.scale.setScalar(.93);d.g.position.set(rk.seat[0],rk.seat[1]-.5*.93,rk.seat[2]);rival.mesh.add(d.g)}rival.mesh.visible=false;scene.add(rival.mesh);
  pumpkins=[0,1,2,3,4,5].map(()=>{const m=moveMesh('pumpkin');m.visible=false;scene.add(m);return {m,state:'off'}});
  bins=[0,1,2,3,4].map(()=>{const m=moveMesh('trashbin');m.visible=false;scene.add(m);return {m,state:'off'}});
  landing=new THREE.Mesh(new THREE.RingGeometry(1.9,2.4,36).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#2ec46b',transparent:true,opacity:.8,depthWrite:false}));landing.visible=false;landing.renderOrder=2;scene.add(landing);
  pup={g:petFigure('dog',4),state:'off',x:0,z:0,d:0};pup.g.visible=false;scene.add(pup.g);buildPolice();
  LANDS9=makeLand({look:()=>_fw,S,P,F,K,sfx,tone,burst,floatText,tell,toast,addCoins,showMis,save,addPuff,splash,door:d=>DOORS.push(d),time:()=>T,wait:t=>{doorCD=t},visit:s=>LMK.visit(s),turbo:t=>{turboT=t},landed(){doorCD=4;camHead=F.a;camPos.set(F.x-Math.cos(F.a)*5,F.y+3.4,F.z-Math.sin(F.a)*5)}});
  MUSIC=makeMusic({S,AC:()=>AC,muted:()=>muted,paused:()=>paused,room:()=>room,busy:()=>GAMES.on,speed:()=>onFoot||paused||veh().fly||S.veh==='bike'?null:Math.abs(P.v)});
  PASS=makePassport({$,S,sfx,tell,say,toast,burst,canvas:()=>renderer.domElement,draw:()=>renderer.render(scene,camera),click(){tone(1500,.04,'square',.05);tone(900,.06,'square',.05,0,.07)},canShoot:()=>ready&&!paused&&!fading&&$('start').hidden,where(){if(room)return room.mine?'הבית שלי':ROOMINFO[room.id][0];const A=me(),l=blocks.filter(b=>b.name).map(b=>[Math.hypot(b.cx-A.x,b.cz-A.z),b.name]).sort((a,b)=>a[0]-b[0])[0];return l&&l[0]<48?l[1]:A.z<-24?LAND.r:A.z>W?CITY.beach:CITY.n},addCoins,save,me,busy:()=>paused||fading||!!room||!$('start').hidden,canOpen:()=>ready&&!paused&&!fading&&!room&&$('start').hidden&&!GAMES.on&&!HOME.on,pause(v){paused=v;for(const k in K)K[k]=0;if(v){P.v=0;F.v=0}}});
  boatM=moveMesh('boat');scene.add(boatM);buildTrains();buildBeachLife();buildWeather();busStops();
  VOICE=makeVoice({$,S,toast,muted:()=>muted});
  LUNA=makeLuna({S,F,K,sfx,tone,burst,addCoins,floatText,tell,showMis,onFoot:()=>onFoot,room:()=>room,paused:()=>paused,landed(){doorCD=3;camHead=F.a;camPos.set(F.x-Math.cos(F.a)*4,F.y+3.4,F.z-Math.sin(F.a)*4)}});
  LMK=makeLandmarks({addPuff,S,F,K,sfx,tone,burst,addCoins,floatText,toast,say,tell,showMis,me,splash,time:()=>T,room:()=>room,paused:()=>paused,landed(){doorCD=3;camHead=F.a;camPos.set(F.x-Math.cos(F.a)*4,F.y+3.4,F.z-Math.sin(F.a)*4)}});
  seaDoors();heroBrolly=moveMesh('brolly',{'#ffffff':'#ff5d73'});heroBrolly.position.set(.1,.05,-.25);heroBrolly.visible=false;hero.g.add(heroBrolly);
  HOME=makeHome({$,S,F,K,camera,sfx,tone,toast,floatText,burst,addPuff,addCoins,spend,save,showMis,nextHero,time:()=>T,inside:()=>!!room&&!!room.mine,pets:()=>PETS});
  SHOPS=makeShops({clearMap:()=>MAPS&&MAPS.stop(),camera,$,S,F,P,sfx,tone,toast,say,floatText,burst,addCoins,spend,save,showMis,setVehicle,me,near,byKey,initAudio,walkerPos,home:()=>HOME,walkers:()=>walkers,hero:()=>hero,mission:()=>M,night:()=>night,time:()=>T,onFoot:()=>onFoot,room:()=>room,paused:()=>paused,
    busy:()=>paused||fading||GAMES.on||HOME.on||!!(F.train||F.boat||F.bus||F.lu||F.ride),canOpen:()=>ready&&!paused&&!fading&&!GAMES.on&&!HOME.on&&$('start').hidden,pause(v){paused=v;for(const k in K)K[k]=0;if(v){P.v=0;F.v=0}},
    finish:(x,z)=>finishMission(x,z),toRoom(then){if(room&&room.mine){then();return}if(!footFree())return;goInside(HOME.door);setTimeout(()=>{if(room&&room.mine)then()},650)},
    toHouse(then){// in front of the own house, looking at it
      const d=HOME.door;if(!footFree())return;fadeThen(()=>{if(room)leaveRoom();let r=6.4;while(r>4&&footBlocked(d.x+d.nx*r,d.z+d.nz*r,.4))r-=.5;Object.assign(F,{x:d.x+d.nx*r,z:d.z+d.nz*r,a:Math.atan2(-d.nz,-d.nx),v:0,vy:0,ground:true});F.y=footH(F.x,F.z,.4);doorCD=1.2;camHead=F.a;camPos.set(F.x+d.nx*5.6,F.y+3.4,F.z+d.nz*5.6);showMis();setTimeout(then,250)});
    }});
  MAKE.errand=SHOPS.errand;
  SEAS=makeSeasons({$,S,F,sfx,tone,burst,toast,tell,addCoins,save,me,spot:()=>{let c;do c=roadCoin();while(c.z>W||c.z<4||NET.carD(c.x,c.z)<1);return c},onFoot:()=>onFoot,room:()=>room,paused:()=>paused,canOpen:()=>ready&&!paused&&!fading&&!room&&$('start').hidden,pause(v){paused=v;for(const k in K)K[k]=0;if(v)P.v=0}});
  GAMES=makeGames({$,S,say,K,camera,sfx,tone,burst,addPuff,addCoins,floatText,save,back(){showMis();camPos.set(F.x,3.1,F.z+5.6)}});
  PETS=makePets({luna:()=>LUNA,$,S,F,sfx,tone,toast,floatText,burst,addPuff,addCoins,spend,save,lerpA,tilt,onFoot:()=>onFoot,room:()=>room&&room.id,deco:()=>HOME.on||GAMES.on,paused:()=>paused,garage:()=>false,
    cargoOn:()=>cargo.box.visible||cargo.cat.visible||cargo.friend.visible||bals.some(b=>b.state==='car'),
    petBed(){const b=room&&room.mine&&HOME.list.find(o=>o.k==='petbed');return b?[RX+b.x,RZ+b.z]:null},
    toVet(then){goInside(DOORS.find(d=>d.id==='vet'));toast('בוחרים חבר חדש אצל הווטרינר!',2.4);let n9=0;const w9=()=>{if(room&&room.id==='vet')then();else if(++n9<12)setTimeout(w9,700)};setTimeout(w9,1500)}});
  Object.assign(MAKE,makeCityMissions({P,S,K,near,pickSpots,spotAt,setKid,placeKid,sfx,burst,floatText,toast,tell,say,addCoins,showMis,setVehicle,veh,beach:BEACHGOAL,kids:()=>kids,cars:()=>cars,tilt:()=>tilt,land:()=>LANDS9,finish:(x,z,n)=>finishMission(x,z,n),face(){camHead=P.a;camPos.set(P.x-Math.cos(P.a)*14,6,P.z-Math.sin(P.a)*14)}}));
  drawMiniBg();
  makeLegend({$,sfx,say,showMis,hush:()=>VOICE&&VOICE.hush(),onFoot:()=>onFoot,first:()=>ready&&!$('start').hidden,canOpen:()=>ready&&!paused&&!fading&&$('start').hidden&&!GAMES.on&&!HOME.on,pause(v){paused=v;for(const k in K)K[k]=0;if(v){P.v=0;F.v=0}}});
  MAPS=makeCityMap({$,S,F,sfx,toast,showMis,me,drawMap,mapz:MAPZ,home:()=>HOME,seen:()=>LMK.seen(),onFoot:()=>onFoot,room:()=>room,clearShop:()=>SHOPS.stop(),way:t=>findWay(me(),t),canOpen:()=>ready&&!paused&&!fading&&!room&&$('start').hidden&&!GAMES.on&&!HOME.on,pause(v){paused=v;for(const k in K)K[k]=0;if(v){P.v=0;F.v=0}}});
  placeWaiter();showMis();
  ready=true;resize();updateCam(0,true);
  requestAnimationFrame(loop);
}

// ---------- update ----------
let last=performance.now(),T=0,bumpCD=0,saveT=0;
function bump(t){if(bumpCD<=0){sfx.bump();bumpCD=.45;floatText(t,P.x,P.y+4,P.z)}}
function drive(dt,max,steer){
  waitAtRed(dt);
  if(P.ground){
    if(K.u)P.v=Math.min(max,P.v+38*dt);
    else if(K.d)P.v=Math.max(-max*.45,P.v-(P.v>0?60:30)*dt);
    else{const f=24*dt;P.v=Math.abs(P.v)<f?0:P.v-Math.sign(P.v)*f}
  }
  P.a+=steer*2.3*dt*Math.max(-1,Math.min(1,P.v/9))*(P.ground?1:.35);
  // a little help: with straight hands the vehicle follows the bends of the street
  if(!steer&&P.ground&&P.v>5&&P.z<W-3){const n=NET.nearest(P.x,P.z,e=>e.car,12);if(n&&n.d<n.e.w/2){const s=n.s+Math.cos(P.a-Math.atan2(n.q[3],n.q[2]))*7,q=NET.at(n.e,s);let a=Math.atan2(q[3],q[2]);if(Math.cos(P.a-a)<0)a+=Math.PI;const d=((a-P.a)%6.2832+9.4248)%6.2832-Math.PI;if(Math.abs(d)<.6&&s>0&&s<n.e.len)P.a+=d*Math.min(1,dt*1.9)}}
  // uphill is a little slower, downhill a little faster
  const [sx,sz]=slopeAt(P.x,P.z),up=sx*Math.cos(P.a)+sz*Math.sin(P.a);if(P.ground&&P.v>max*(1-up*1.5))P.v-=(P.v-max*(1-up*1.5))*Math.min(1,dt*2);
  let nx=P.x+Math.cos(P.a)*P.v*dt,nz=P.z+Math.sin(P.a)*P.v*dt;
  if(CITYID==='newyork'&&P.y<4){const [u,v]=RIVER.uv(P.x,P.z),l=u-PLAN.bridges.br_brooklyn,m=carR+1;if(Math.abs(Math.abs(v)-24)<9&&Math.abs(l)<m)nz+=(l<0?-1:1)*Math.min(m-Math.abs(l),dt*(4+Math.abs(P.v)*.45))}// steers softly round the pillar
  const can=(x,z)=>!solid(x,z,carR)&&groundH(x,z)-P.y<.7;
  if(can(nx,nz)){P.x=nx;P.z=nz}
  else if(P.z<-12){let ok=false;const dir=Math.sign(P.v)||1;for(const k of[.35,-.35,.75,-.75,1.15,-1.15]){const a=P.a+k,l=P.v*dt*Math.cos(k),x=P.x+Math.cos(a)*l,z=P.z+Math.sin(a)*l;if(can(x,z)&&can(x+Math.cos(a)*dir*1.2,z+Math.sin(a)*dir*1.2)){P.x=x;P.z=z;P.a+=k*Math.min(1,dt*7);P.v*=1-Math.min(.5,Math.abs(k)*dt*1.4);ok=true;break}}
    if(!ok){if(Math.abs(P.v)>6)bump('בּוֹינג!');P.v*=-.35;if(Math.abs(P.v)<.5){const b=[0,1,2,3,4,5,6,7].map(q=>[P.x+Math.cos(q*.785)*.25,P.z+Math.sin(q*.785)*.25]).find(q=>can(q[0],q[1]));if(b&&solid(P.x,P.z,carR)){P.x=b[0];P.z=b[1]}}}}
  else{
    // along a kerb the vehicle glides on; only head on it bounces back
    const D=(x,z)=>driveD(x,z),gx=D(nx+.4,nz)-D(nx-.4,nz),gz=D(nx,nz+.4)-D(nx,nz-.4),l=Math.hypot(gx,gz)||1,ux=gx/l,uz=gz/l,dir=Math.sign(P.v)||1,into=-(Math.cos(P.a)*ux+Math.sin(P.a)*uz)*dir;
    let ok=false;if(into<.8||Math.abs(P.v)<3)for(const k of[.3,.8,1.5]){const m=Math.max(0,carR-D(nx,nz))+.02*k+(k-.3)*.25,x=nx+ux*m,z=nz+uz*m;if(can(x,z)){P.x=x;P.z=z;ok=true;break}}
    if(ok){if(into>.05){const t=Math.atan2(uz,ux)+(Math.sin(P.a-Math.atan2(uz,ux))>0?1:-1)*Math.PI/2+(dir<0?0:0),d=((t-P.a)%6.2832+9.4248)%6.2832-Math.PI;if(P.v>2&&Math.abs(d)<1.4)P.a+=d*Math.min(1,dt*(2+into*3));P.v*=1-Math.min(.9,into*dt*2.2)}if(into>.55&&Math.abs(P.v)>12)bump('אופס!')}
    else{if(Math.abs(P.v)>6)bump('בּוֹינג!');P.v*=-.3}
  }
  const gh=groundH(P.x,P.z);
  if(P.ground){
    if(gh>=P.y-.35){P.vy=Math.min((gh-P.y)/Math.max(dt,.001),16);P.y=gh}
    else{P.ground=false;P.air=0;if(P.vy>3)sfx.jump()}
  }
  if(!P.ground){
    P.vy-=28*dt;P.y+=P.vy*dt;P.air+=dt;
    if(P.y<=gh){
      P.y=gh;P.ground=true;
      if(P.air>.35){sfx.land();P.squash=.35;floatText(P.air>.7?'וואו!':'הופ!',P.x,P.y+4,P.z);burst(P.x,P.y+.5,P.z,14)}
      if(M&&M.land)M.land(P.air);
      P.vy=0;
    }
  }
}
// ---------- flying: forward takes off and flies, letting go lands softly by itself ----------
let flyT=9,chopT=0;
function tops(x,z){// height of what stands around a point
  let h=0;for(const [a,b] of[[0,0],[7,0],[-7,0],[0,7],[0,-7]])h=Math.max(h,tallAt(x+a,z+b)+(tallAt(x+a,z+b)?H(x+a,z+b)-H(x,z):0));if(RIVER&&RIVER.has(x,z))h=Math.max(h,30);
  if(Math.hypot(x-LIGHTH.x,z-LIGHTH.z)<14)h=CITY.harbor?CITY.harbor.h:19;return h;
}
function cruise(x,z,a){let h=12;for(const d of[0,10,20,30])h=Math.max(h,tops(x+Math.cos(a)*d,z+Math.sin(a)*d));return h+6}
const landable=(x,z)=>z<W+34&&!solid(x,z,2.3)&&groundH(x,z)<(z<0?.4:.1);
function stepFly(dt,v,steer){
  const go=K.u||K.d,gh=Math.max(P.z>W+34?SEAY:0,groundH(P.x,P.z)),free=landable(P.x,P.z);flyT=go?0:flyT+dt;
  const fly=go||!free||(flyT<.45&&P.y>3),ty=fly?cruise(P.x,P.z,P.v<-1?P.a+Math.PI:P.a):gh,lift=Math.min(1,Math.max(0,P.y-gh)/5);
  const wv=Math.max(-7.5,Math.min(12,(ty-P.y)*1.7));P.vy+=(wv-P.vy)*Math.min(1,dt*4);if(!fly&&P.y-gh<1)P.vy=Math.max(P.vy,-1.8);
  P.y=Math.max(gh,P.y+P.vy*dt);
  if(K.u)P.v=Math.min(v.max,P.v+24*dt*lift);else if(K.d)P.v=Math.max(-10,P.v-34*dt*lift);else{const f=(P.y-gh<4?40:17)*dt;P.v=Math.abs(P.v)<f?0:P.v-Math.sign(P.v)*f}
  P.a+=steer*1.7*dt*(P.y-gh>.5?1:0);
  const ok=(x,z)=>x>3&&z>Z0+4&&x<W-3&&(z>2||z<-26||P.y>railY(x)+6)&&z<W+138&&(P.y>tops(x,z)+1.5||!solid(x,z,2.3)||z>W+34&&P.y>4),nx=P.x+Math.cos(P.a)*P.v*dt,nz=P.z+Math.sin(P.a)*P.v*dt;
  if(ok(nx,P.z))P.x=nx;else P.v*=.94;if(ok(P.x,nz))P.z=nz;else P.v*=.94;
  // drift the last bit to the place where the mission wants us
  const tg=M&&!paused?M.tg():null;if(!go&&tg&&!tg.soft&&P.y-gh>.4){const dx=tg.x-P.x,dz=tg.z-P.z,d=Math.hypot(dx,dz);if(d<24&&d>.5){const m=Math.min(d,7*dt);if(ok(P.x+dx/d*m,P.z+dz/d*m)){P.x+=dx/d*m;P.z+=dz/d*m}}}
  const was=P.ground;P.ground=P.y-gh<.04;if(P.ground){P.vy=0;if(!was){sfx.land();floatText('נחיתה רכה!',P.x,P.y+5,P.z);for(let i=0;i<8;i++)addPuff(P.x+rnd(-2.5,2.5),.3,P.z+rnd(-2.5,2.5),.4,.9,true)}}
  if(!P.ground&&(chopT-=dt)<0){chopT=.13;sfx.chop()}
}
// the motorway is faster, the fields are slower; leaves fly up from the crops
let paceT=0,pace=1,leafT=0;
function landPace(dt){
  if(P.z>14)return pace=1;if((paceT-=dt)<0){paceT=.15;const A=NET.carD(P.x,P.z);pace=A>-.4?(NET.nearest(P.x,P.z,e=>e.t==='hw',6)?1.32:1):.72}
  if(pace<1&&P.ground&&Math.abs(P.v)>5&&(leafT-=dt)<0){leafT=.12;const c=fieldD(P.x,P.z)>0;puffLeaf(c)}return pace;
}
// easy driving: with the gas pressed and straight hands the vehicle goes where the arrow points, on its own side, and never pushes a car in front
let aim9=null;
function easySteer(dt){
  if(!aim9||!P.ground)return 1;const tg=target();if(!tg)return 1;const dx=aim9.x-P.x,dz=aim9.z-P.z,l=Math.hypot(dx,dz)||1,o=NET.carD(P.x,P.z)>3.4&&Math.hypot(tg.x-P.x,tg.z-P.z)>26?NET.LS*2.1:0,a=Math.atan2(dz/l*l+dx/l*o,dx/l*l-dz/l*o),d=((a-P.a)%6.2832+9.4248)%6.2832-Math.PI;P.a+=Math.max(-2.1,Math.min(2.1,d*3.2))*dt*Math.min(1,Math.abs(P.v)/5+.15);
  let k=Math.abs(d)>1.1?.24:Math.abs(d)>.55?.42:Math.abs(d)>.3?.7:1;const c=Math.cos(P.a),s=Math.sin(P.a);for(const q of cars){const x=q.x-P.x,z=q.z-P.z,al=x*c+z*s;if(al>0&&al<15&&Math.abs(-x*s+z*c)<2.3)k=Math.min(k,Math.max(.12,(al-6)/14))}return k;
}
function puffLeaf(crop){const n=crop?3:1;for(let i=0;i<n;i++)if(parts.length<120)parts.push({x:P.x-Math.cos(P.a)*1.6+rnd(-1,1),y:.5,z:P.z-Math.sin(P.a)*1.6+rnd(-1,1),vx:rnd(-3,3),vy:rnd(3,crop?8:4.5),vz:rnd(-3,3),l:rnd(.4,.9),r:rnd(0,6),leaf:1})}
function update(dt){
  if(onFoot){stepFoot(dt);return}
  const v=veh(),max=v.max,steer=(K.r?1:0)-(K.l?1:0);
  if(M&&M.rail)M.drive(dt);else if(v.fly)stepFly(dt,v,steer);else{turboT-=dt;const L=S.level,e=L===0&&!steer&&K.u?easySteer(dt):1;drive(dt,Math.min(max*landPace(dt)*(turboT>0?1.22:1)*(L===0?.74:L===2?1.2:1)*e,M&&M.max||99),steer)}
  if(P.z>W+37&&P.ground&&Math.abs(P.v)>5&&(P.foam=(P.foam||0)-dt)<0){P.foam=.12;splash(P.x,P.z,5)}
  bumpCD-=dt;hornT-=dt;
  // traffic contact
  if(!(M&&M.rail))for(const c of cars)pushOff(c);
  if(rival.mesh&&rival.mesh.visible)pushOff(rival);
  // coins
  for(let i=0;i<coins.length;i++){
    const c=coins[i];if(c.gone)continue;
    if((c.x-P.x)**2+(c.z-P.z)**2<14.5&&Math.abs(c.y-(P.y+1))<2.6){
      sfx.coin();floatText('+1',c.x,c.y+1.5,c.z,.8);addCoins(1);
      if(c.air){c.gone=true;setTimeout(()=>c.gone=false,15000)}else coins[i]=roadCoin();
    }
  }
  // missions (the trail is the road behind the vehicle, for ducklings to walk on)
  const lt=trail[trail.length-1];
  if(!lt||(lt.x-P.x)**2+(lt.z-P.z)**2>.5){trail.push({x:P.x,z:P.z});if(trail.length>200)trail.shift()}
  if(M){mTime+=dt;M.step(dt)}
  saveT+=dt;if(saveT>3){saveT=0;save()}
  P.steer=steer;
}
// ---------- on foot ----------
function starTarget(){
  if(room&&room.mine)return null;
  if(room)return room.played?{x:RX,z:RZ+7,soft:true}:{x:RX+room.spot[0],z:RZ+room.spot[1],soft:true};
  if(F.train||F.bus||F.lu)return null;if(F.boat){const q=SHELLS.reduce((a,b)=>(a.x-F.x)**2+(a.z-F.z)**2<(b.x-F.x)**2+(b.z-F.z)**2?a:b);return {x:q.x,z:q.z,soft:true}}
  if(CITY.map&&LMK.left().length){const q=LMK.left().reduce((a,b)=>(a.x-F.x)**2+(a.z-F.z)**2<(b.x-F.x)**2+(b.z-F.z)**2?a:b);return {x:q.q?q.x+q.fx*17:q.door.x,z:q.q?q.z+q.fz*17:q.door.z,soft:true}}// first the sights, then the stars
  let best=null,bd=1e9;STARS.forEach((q,i)=>{if((S.stars||[]).includes(i))return;const d=(q.x-F.x)**2+(q.z-F.z)**2;if(d<bd){bd=d;best=q}});
  return best?{x:best.x,z:best.z,soft:true}:null;
}
function footHud(){
  face('walk',onFoot?'drive':'walk',onFoot?'לרכב':'לרדת',onFoot?'חזרה לרכב':'יציאה מהרכב');$('who').hidden=$('run').hidden=!onFoot;$('gar').hidden=onFoot;face('horn',onFoot?'jump':'horn',onFoot?'קפיצה':veh().siren?'סירנה':'צופר');
  showMis();
}
function toggleWalk(){if(!ready||paused||fading||HOME.on||GAMES.on)return;initAudio();onFoot?enterCar():leaveCar()}
function leaveCar(){
  if(M&&M.rail){toast('קודם מסיימים את הנסיעה!');return}
  if(Math.abs(P.v)>9||!P.ground){toast(veh().fly?'קודם נוחתים! עוזבים את הכפתורים':'קודם עוצרים!');return}
  hiss(false);P.v=0;P.steer=0;P.vy=0;
  // park at the nearest kerb and step out onto the pavement
  const m=carR+.12,spots=[],n=P.z>W-2?null:NET.nearest(P.x,P.z,e=>e.car,14);
  if(P.z>W-2)spots.push([P.x-Math.sin(P.a)*(m+1),P.z+Math.cos(P.a)*(m+1)]);
  else if(n&&n.d<n.e.w/2&&n.s>2&&n.s<n.e.len-2&&!(M&&M.type==='stunt'&&blockAt(P.x,P.z)===stuntB)){const q=n.q,o=n.side*(n.e.w/2-m),x=q[0]-q[3]*o,z=q[1]+q[2]*o,t=Math.atan2(q[3],q[2]);if(!solid(x,z,carR)){P.x=x;P.z=z;P.a=Math.cos(P.a-t)>=0?t:t+Math.PI}spots.push([P.x-q[3]*n.side*(m+1),P.z+q[2]*n.side*(m+1)])}
  for(const o of[Math.PI/2,-Math.PI/2,Math.PI,0])spots.push([P.x+Math.cos(P.a+o)*(veh().l/2+1.2),P.z+Math.sin(P.a+o)*(veh().l/2+1.2)]);
  const q=spots.find(([x,z])=>!footBlocked(x,z,.3))||spots[0];
  Object.assign(F,{x:q[0],z:q[1],a:P.a,v:0,vy:0,ground:true,wave:0,ride:null,rideCD:0});F.y=footH(F.x,F.z,1);
  onFoot=true;camHead=F.a;hero.look(S.who||'boy');hero.g.visible=true;sfx.pick();toast('יוצאים לטייל! אפשר להיכנס לבניינים');footHud();
}
function enterCar(){
  if(room)leaveRoom();
  if(F.lu&&F.lu.k==='fly'){toast('עוד רגע נוחתים!');return}
  F.mount=null;F.train=F.bus=F.lu=null;F.boat=false;trainCall=-1;
  const far=(F.x-P.x)**2+(F.z-P.z)**2>(veh().l/2+3.2)**2;
  if(far){// the vehicle comes to the nearest lane, so nobody has to walk back across the city
    let o=[START.x,START.z,START.a];const n=NET.nearest(F.x,F.z,e=>e.car&&!e.quiet&&e.t!=='br'&&!!(e.lane[1]||e.lane[-1]),220);
    if(n){const l=n.e.lane[n.side*NET.LS]||n.e.lane[1]||n.e.lane[-1],[d,s]=[0,Math.max(4,Math.min(l.len-5,l.d>0?n.s-(n.e.len-l.len)/2:n.e.len-n.s-(n.e.len-l.len)/2))],q=NET.along(l.p,l.cum,s);o=[q[0],q[1],Math.atan2(q[3],q[2])]}
    if(F.z>W-4)o=[Math.max(8,Math.min(W-8,F.x+3)),W+3.2,0];
    P.x=o[0];P.z=o[1];P.a=o[2];P.y=3;P.vy=0;P.ground=false;P.air=.3;trail.length=0;sfx.horn();toast('הרכב הגיע אליכם!');
  }else sfx.pick();
  onFoot=false;P.v=0;camHead=P.a;hero.g.visible=false;footHud();save();
}
function nextHero(){
  const i=(HEROES.findIndex(h=>h[0]===(S.who||'boy'))+1)%HEROES.length;
  S.who=HEROES[i][0];hero.look(S.who);F.wave=1;sfx.pick();toast(HEROES[i][1]);save();
}
function footJump(){if(onFoot&&!F.train&&!F.boat&&!F.bus&&!F.lu&&F.ground&&!F.ride&&!paused){F.vy=(F.mount?10.5:8.6)+SHOPS.lift();F.ground=false;sfx.jump()}}
$('run').onclick=()=>{runOn=!runOn;face('run','run','ריצה','ריצה',runOn);sfx.pick()};
$('walk').onclick=toggleWalk;$('who').onclick=nextHero;
function stepFoot(dt){
  if(fading||HOME.on||GAMES.on){F.v=0;return}
  bumpCD-=dt;doorCD-=dt;F.wave-=dt;F.rideCD-=dt;quackT-=dt;P.steer=0;
  const steer=(K.r?1:0)-(K.l?1:0);
  if(F.train){stepRide(dt);return}
  if(F.boat){stepBoat(dt,steer);return}
  if(F.bus){stepBus();return}
  if(F.lu)return;// luna.js moves the player
  if(room&&room.mine&&HOME.step(dt))return;
  if(F.ride)rideSlide(dt);
  else{
    const run=(K.run||runOn)&&K.u,want=K.u?(F.mount?run?23:14.5:run?13:7.2)*SHOPS.speed():K.d?-2.8:0;F.v+=(want-F.v)*Math.min(1,dt*(F.mount?3.5:9));if(Math.abs(F.v)<.05)F.v=0;
    F.a+=steer*2.7*dt;
    const nx=F.x+Math.cos(F.a)*F.v*dt,nz=F.z+Math.sin(F.a)*F.v*dt,free=footBlocked(F.x,F.z,F.y);
    // slide along walls; someone who landed inside a thing may always walk out
    if(free||!footBlocked(nx,F.z,F.y))F.x=nx;if(free||!footBlocked(F.x,nz,F.y))F.z=nz;
    if(!room&&!beyond(F.x,F.z)&&!(F.z<1.5&&landWalk(F.x,F.z))){F.x=Math.max(1,Math.min(W-1,F.x));F.z=F.z<-22?Math.max(Z0+2.1,F.z):Math.max(1,Math.min(W-1,F.z))}
    const gh=footH(F.x,F.z,F.y);
    if(F.ground){if(gh>=F.y-.5)F.y+=(gh-F.y)*Math.min(1,dt*16);else F.ground=false,F.vy=0}
    if(!F.ground){F.vy-=23*dt;F.y+=F.vy*dt;if(F.y<=gh&&F.vy<=0){F.y=gh;F.ground=true;F.vy=0;F.wet=true;sfx.land();if(F.z>W+37)splash(F.x,F.z,9)}}
    F.ph+=F.v*dt*(F.v>8?1.55:2.1);
    if(room){stepRoom(dt);return}
    if(doorCD<=0&&F.y<1.2)for(const d of DOORS)if((d.x-F.x)**2+(d.z-F.z)**2<.95){d.act?d.act(d):goInside(d);break}
    const st=onStation(F.x,F.z);trainCall=st?STATIONS.indexOf(st):-1;
    for(const c of cars)footPush(c,c.slim?.9:1.75);footPush(P,carR+.35);if(rival.mesh.visible)footPush(rival,1.75);
  }
  for(let i=0;i<coins.length;i++){
    const c=coins[i];if(c.gone||c.air)continue;
    if((c.x-F.x)**2+(c.z-F.z)**2<2.6&&Math.abs(c.y-(F.y+1))<2){sfx.coin();floatText('+1',c.x,c.y+1.5,c.z,.8);addCoins(1);coins[i]=roadCoin()}
  }
  S.stars=S.stars||[];
  STARS.forEach((q,i)=>{
    if(S.stars.includes(i)||(q.x-F.x)**2+(q.z-F.z)**2>2.4||Math.abs(q.y-F.y-1)>1.6)return;
    S.stars.push(i);sfx.unlock();burst(q.x,q.y+1,q.z,40);floatText('כוכב!',q.x,q.y+1.6,q.z);F.wave=1.2;
    if(S.stars.length===STARS.length){addCoins(50);toast('מצאתם את כל הכוכבים! +50');burst(q.x,3,q.z,90);S.stars=[]}
    else{addCoins(3);toast(`כוכב ${S.stars.length} מתוך ${STARS.length}  +3`)}
    showMis();
  });
  // people say hello, ducks answer
  if(helloT<T)for(const o of walkers.list){
    if(o.hi>T)continue;const [x,z]=walkerPos(o.b,o.w,T);
    if((x-F.x)**2+(z-F.z)**2<9){o.hi=T+20;helloT=T+2.5;o.w.jump=.55;F.wave=1.3;floatText(pick(LOCALS?LOCALS.hi:['שלום!','היי!','מה שלומך?','יום טוב!']),x,3.6,z);break}
  }
  if(quackT<=0&&pondB){const p=pondB.pond;if((p.cx-F.x)**2+(p.cz-F.z)**2<21**2){quackT=rnd(3.5,7);sfx.quack();const d=pick(ducks).g.position;floatText('גע גע!',d.x,2.4,d.z)}}
  if(F.rideCD<=0&&F.ground&&!F.ride)for(const b of parks){const [x,z]=lotAt(b,SLIDE[0][0],SLIDE[0][2]);if((x-F.x)**2+(z-F.z)**2<1.5){F.ride={b,k:0,t:0,x:F.x,y:F.y,z:F.z};F.v=0;break}}
  saveT+=dt;if(saveT>3){saveT=0;save()}
}
// ---------- inside the buildings ----------
function fadeThen(fn){fading=true;$('fade').classList.add('on');setTimeout(()=>{fn();fading=false;$('fade').classList.remove('on')},200)}
// where one stands after leaving: a few steps from the door, but not on the road
function outOf(d){const k=[3.4,2.7,2,1.3].find(k=>{const x=d.x+d.nx*k,z=d.z+d.nz*k;return NET.carD(x,z)<-.35&&!footBlocked(x,z,.3)})||1.3;const x=d.x+d.nx*k,z=d.z+d.nz*k,a=Math.atan2(d.nz,d.nx);
  // one looks along the street, to the side where there is more room, so the camera does not have to stand inside the house
  const room9=b=>{let s=0;while(s<9&&!footBlocked(x-Math.cos(b)*s,z-Math.sin(b)*s,.3)&&!behind(x-Math.cos(b)*s,3,z-Math.sin(b)*s))s+=.6;return s},L=[a+1.35,a-1.35,a+.9,a-.9].map(b=>[room9(b),b]).sort((p,q)=>q[0]-p[0]);return {x,z,a:L[0][0]>3?L[0][1]:a}}
function goInside(d){
  doorCD=1.2;
  if(!roomsReady(d.mine?'mine':d.id)){toast('רגע, פותחים את הדלת...');doorCD=REAL?6:2;if(REAL)RR.load(d.id,()=>{if(!room&&!fading&&onFoot&&!paused){doorCD=0;goInside(d)}});return}
  sfx.pick();fadeThen(()=>{
    room=Object.assign(d.mine?HOME.enter():roomScene(d.id,d.wall),{out:outOf(d),t:0,hi:false});
    room.played=false;SHOPS.entered(room.id);room.grp.visible=true;Object.assign(F,{x:RX,z:RZ+5.4,y:0,a:-Math.PI/2,v:0,vy:0,ground:true});
    camHead=F.a;camPos.set(F.x,3.1,F.z+5.6);showMis();
  });
}
// out of the car, the train or the boat, ready to walk
function footFree(){if(F.lu&&F.lu.k==='fly'){toast('עוד רגע נוחתים!');return false}F.mount=null;if(F.train||F.boat||F.bus||F.lu){F.train=F.bus=F.lu=null;F.boat=false}if(!onFoot)leaveCar();return onFoot}
// the home button: straight home from anywhere, and inside it opens the arranging mode
$('home').onclick=()=>{
  if(!ready||paused||fading||!HOME)return;initAudio();if(F.lu&&F.lu.k==='fly'){toast('עוד רגע נוחתים!');return}F.mount=null;
  if(room&&room.mine){HOME.deco(true);return}
  if(F.train||F.boat||F.bus||F.lu){F.train=F.bus=F.lu=null;F.boat=false}
  if(!onFoot){leaveCar();if(!onFoot)return}
  goInside(HOME.door);toast('ברוכים הבאים הביתה!');
};
function leaveRoom(){
  if(GAMES.on)GAMES.stop();const o=room.out;if(room.mine)HOME.deco(false);F.sit=F.path=null;room.grp.visible=false;room=null;doorCD=1.2;
  Object.assign(F,{x:o.x,z:o.z,a:o.a,v:0,vy:0,ground:true});F.y=footH(F.x,F.z,.4);camHead=F.a;camPos.set(F.x-Math.cos(F.a)*2,F.y+3,F.z-Math.sin(F.a)*2);showMis();
}
function stepRoom(dt){
  const lx=F.x-RX,lz=F.z-RZ,I=room.mine?[0,0,pick(['איזה חדר יפה!','וואו, איזה בית!','אפשר לשחק איתך?'])]:ROOMINFO[room.id];room.t+=dt;
  if(lz>6.75&&Math.abs(lx)<1.7&&room.t>.6){sfx.pick();fadeThen(leaveRoom);return}
  if(!room.hi&&room.t>(room.mine?1.6:.5)&&room.hostAt[1]<50){room.hi=true;floatText((LOCALS&&!room.mine?LOCALS.hi[0]+' ':'')+I[2],RX+room.hostAt[0],3.7,RZ+room.hostAt[1],2.6)}
  const ds=(lx-room.spot[0])**2+(lz-room.spot[1])**2;
  if(room.id==='toys'&&(lx-room.tramp[0])**2+(lz-room.tramp[1])**2<3.4&&F.ground&&F.y>.5){F.vy=11.5;F.ground=false;sfx.jump()}// trampoline
  // the yellow ring starts the game of this building; step out of it to play again
  if(ds>4)room.played=false;else if(ds<1.3&&!room.played&&room.t>.7&&!room.mine){room.played=true;F.v=0;F.wave=1;SHOPS.isShop(room.id)?SHOPS.open(room.id):GAMES.start(room.id)
  }
}
function rideSlide(dt){
  const r=F.ride,q=SLIDE[r.k],[qx,qz]=lotAt(r.b,q[0],q[2]),to={x:qx,y:q[1],z:qz},l=Math.hypot(to.x-r.x,to.y-r.y,to.z-r.z)||.01;
  r.t+=q[3]*dt/l;const f=Math.min(1,r.t);
  F.x=r.x+(to.x-r.x)*f;F.y=r.y+(to.y-r.y)*f;F.z=r.z+(to.z-r.z)*f;
  F.a=lerpA(F.a,(r.k<3?0:Math.PI/2)-r.b.ry,Math.min(1,dt*10));if(r.k<3)F.ph+=dt*9;
  if(r.t>=1){
    if(r.k===3){sfx.jump();floatText('וויייי!',F.x,F.y+3,F.z)}
    if(++r.k>=SLIDE.length){F.ride=null;F.rideCD=2.5;F.ground=true;F.y=footH(F.x,F.z,F.y);burst(F.x,F.y+.5,F.z,16);F.wave=1}
    else Object.assign(r,{x:to.x,y:to.y,z:to.z,t:0});
  }
}
// ---------- train, boat and sand castles ----------
let busT=0;
function busStops(){
  BUSSTOPS.forEach(s=>DOORS.push({x:s.px-s.rx*1.25,z:s.pz-s.rz*1.25,f:1,y:.4,act(){
    const c=BUSES.find(c=>c.at===s&&c.hold>.4);if(!c){callBus(s,cars,F);if(busT<T){busT=T+6;toast(`${LINES[s.line].n} כבר מגיע!`)}return}
    c.hold=Math.max(c.hold,1.6);F.bus=c;F.busArm=false;F.v=0;F.ground=true;camHead=-c.rot;sfx.pick();sfx.jingle();tell(CITY.board||'עולים לקומה למעלה!');showMis();
  }}));
}
function busCame(c,s){
  if((c.x-me().x)**2+(c.z-me().z)**2<2500){tone(660,.18,'triangle',.07);tone(880,.25,'triangle',.07,0,.16)}
  if(F.bus===c){tell('תחנת '+s.name);showMis();const v=S.busst=S.busst||[];if(!v.includes(s.i)){v.push(s.i);addCoins(1);floatText('תחנה חדשה! +1',F.x,F.y+3.4,F.z,1.8)}}
}
function busLeft(c){if(F.bus===c)showMis()}
const nextStop=c=>c.bus.stops.filter(s=>s!==c.last).sort((a,b)=>busGap(c,a)-busGap(c,b))[0];
function stepBus(){
  const c=F.bus,a=-c.rot,[f,r]=SEATS[0];F.x=c.x+Math.cos(a)*f-Math.sin(a)*r;F.z=c.z+Math.sin(a)*f+Math.cos(a)*r;F.y=BUSSEAT;F.a=a;F.v=0;
  if(!K.u)F.busArm=true;if(F.busArm&&K.u&&c.at)leaveBus();
}
function leaveBus(){
  const s=F.bus.at;if(!s){toast('רגע, נרד בתחנה הבאה');return}
  Object.assign(F,{bus:null,x:s.px-s.rx*.95+s.rz*2.2,z:s.pz-s.rz*.95-s.rx*2.2,v:0,vy:0,ground:true,a:Math.atan2(s.rz,s.rx)});F.y=footH(F.x,F.z,.4);doorCD=3;camHead=F.a;sfx.pick();showMis();
}
const BOAT={x:PIERX+4.3,z:W+57,a:Math.PI/2,v:0};
function seaDoors(){
  STATIONS.forEach((s,i)=>{const [x,z]=stAt(s,0,-3.4);DOORS.push({x,z,f:1,y:.56,act(){
    const t=TRAINS.find(t=>t.at===i&&t.hold>0);
    if(!t){if(waitT<T){waitT=T+5;toast('הרכבת כבר מגיעה!')}return}
    t.hold=Math.max(t.hold,1.6);F.train={t,arm:false};F.v=0;F.ground=true;sfx.choo();tell('כל הכבוד, עליתם לרכבת!');showMis();
  }})});
  DOORS.push({x:PIERX+1.1,z:W+57,f:1,y:.55,act(){F.boat=true;F.v=0;F.ground=true;Object.assign(BOAT,{x:PIERX+4.3,z:W+57,a:Math.PI/2,v:0});F.a=camHead=BOAT.a;sfx.unlock();tell('יוצאים להפלגה!');showMis()}});
  for(const c of CASTLE)DOORS.push({x:c.x,z:c.z+3,f:1,y:.08,act(){
    if(c.n>=3||castT>T)return;castT=T+.9;c.n++;c.t=45;F.wave=.8;sfx.pick();burst(c.x,1.5,c.z,16);
    if(c.n===3){addCoins(3);sfx.unlock();burst(c.x,3,c.z,50);floatText('ארמון חול! +3',c.x,4.6,c.z,1.8)}else floatText(c.n===1?'בונים...':'עוד קצת!',c.x,3,c.z);
  }});
  // rings are drawn for these new doors too
  scene.remove(doorMesh);buildDoors();
}
let waitT=0,castT=0;
function arrive(t,at){
  const A=me(),[x,z]=trackAt(t.s);if((x-A.x)**2+(z-A.z)**2<3600)sfx.choo();
  if(F.train&&F.train.t===t){showMis();if(at>=0){tell('הגענו לתחנה!');if(!(S.stops=S.stops||[]).includes(at)){S.stops.push(at);addCoins(3);floatText('תחנה חדשה! +3',F.x,F.y+4,F.z,1.8)}}}
}
function stepRide(dt){
  const {t}=F.train,[x,z,a]=wagonAt(t,2);
  F.x=x+Math.cos(a)*-.35;F.z=z+Math.sin(a)*-.35;F.y=1.1+(z<-12.9?railY(x):0);F.a=a;F.v=0;
  if(!K.u)F.train.arm=true;if(F.train.arm&&K.u&&t.at>=0)leaveTrain();
}
function leaveTrain(){
  const t=F.train.t;if(t.at<0){toast('רגע, נרד בתחנה הבאה');return}
  const s=STATIONS[t.at],[x,z]=stAt(s,0,1.6),[a,b]=stAt(s,0,5);Object.assign(F,{train:null,x,z,y:.5,v:0,vy:0,ground:true,a:Math.atan2(b-z,a-x)});doorCD=2.5;camHead=F.a;sfx.pick();showMis();
}
function stepBoat(dt,steer){
  const b=BOAT,want=K.u?(K.run||runOn?17:13):K.d?-4:0;b.v+=(want-b.v)*Math.min(1,dt*(want?1.1:.7));b.a+=steer*1.35*dt*Math.min(1,.25+Math.abs(b.v)/6);
  const nx=b.x+Math.cos(b.a)*b.v*dt,nz=b.z+Math.sin(b.a)*b.v*dt;
  const g=boatSlide(nx,nz);
  if(nz>=W+46||nz>=b.z){b.x=g[0];b.z=g[1];if(g[2]){if(Math.abs(b.v)>5&&bumpCD<=0){bumpCD=.8;sfx.bump();floatText('בּוֹינג!',b.x,3.5,b.z)}b.v*=1-1.6*dt}}else{// up onto the sand
    F.boat=false;Object.assign(F,{x:Math.max(3,Math.min(W-3,b.x)),z:W+41,y:beachH(W+41),v:0,vy:0,ground:true,a:-Math.PI/2});doorCD=1;camHead=F.a;splash(b.x,b.z,16);sfx.splash();toast('הגענו לחוף!');showMis();return;
  }
  F.x=b.x-Math.cos(b.a)*1.5;F.z=b.z-Math.sin(b.a)*1.5;F.a=b.a;F.y=SEAY+.72+Math.sin(T*1.7)*.07;F.v=0;
  if(Math.abs(b.v)>5&&(b.w=(b.w||0)-dt)<0){b.w=.16;splash(b.x-Math.cos(b.a)*2.4,b.z-Math.sin(b.a)*2.4,3)}
  SHELLS.forEach((q,i)=>{if((q.x-b.x)**2+(q.z-b.z)**2<9.5){sfx.coin();floatText('צדפת זהב! +2',q.x,3,q.z,1);burst(q.x,1,q.z,14);addCoins(2);SHELLS[i]=seaSpot()}});
  if((ISLE.cd||0)<T&&Math.hypot(b.x-ISLE.x,b.z-ISLE.z)<13.5){ISLE.cd=T+150;addCoins(10);sfx.unlock();burst(ISLE.x,3,ISLE.z,90);toast('מצאתם אוצר באי! +10')}
  saveT+=dt;if(saveT>3){saveT=0;save()}
}
function living(dt){
  if(!ready)return;
  LUNA.step(Math.min(dt,.05),T,camera,night);LMK.step(Math.min(dt,.05),T,camera,night);
  stepTrains(dt,arrive,camera.position);
  for(const t of TRAINS){const [x,z,a]=trackAt(t.s),c=camera.position;if(t.v>2&&(x-c.x)**2+(z-c.z)**2<19600&&(t.puff-=dt)<0){t.puff=.28;addPuff(x+Math.cos(a)*2.2,4.2,z+Math.sin(a)*2.2,.5,1.7,true)}}
  const A=F.boat&&onFoot?BOAT:me();
  stepBeach(dt,T,{x:A.x,z:A.z,y:A.y||0,v:A.v,a:A.a,r:onFoot?.45:carR,boat:onFoot&&F.boat,kick(){if(bumpCD<=0){bumpCD=.3;sfx.pop()}}},(x,z,n)=>splash(x,z,n));
  boatM.position.set(BOAT.x,SEAY-.12+Math.sin(T*1.7)*.07,BOAT.z);boatM.rotation.set(Math.sin(T*1.3)*.05,-BOAT.a,Math.sin(T*1.1)*.03+Math.min(.1,Math.abs(BOAT.v)*.007),'YXZ');
  if(!(onFoot&&F.boat)&&(BOAT.x!==PIERX+4.3))Object.assign(BOAT,{x:PIERX+4.3,z:W+57,a:Math.PI/2,v:0});
}
// people are never run over: they are nudged aside with a friendly reminder
function footPush(c,mn){
  if(c.bus){for(const f of[-2.4,-.8,.8,2.4])footPush({x:c.x+Math.cos(c.rot)*f,z:c.z-Math.sin(c.rot)*f,cur:c.cur},1.65);return}
  const dx=F.x-c.x,dz=F.z-c.z,dd=Math.hypot(dx,dz);if(dd>=mn||F.y>2.4||dd===0)return;
  const x=c.x+dx/dd*mn,z=c.z+dz/dd*mn;if(!footBlocked(x,z,F.y)){F.x=x;F.z=z}
  if(c!==P&&(c.cur||c.v)>2&&bumpCD<=0){bumpCD=1.5;sfx.bump();floatText('זהירות! מסתכלים לפני שחוצים',F.x,F.y+3.4,F.z,1.8)}
}
function pushOff(c){
  if(c.bus&&!c.part){for(const f of[-2.3,0,2.3])pushOff({part:true,x:c.x+Math.cos(c.rot)*f,z:c.z-Math.sin(c.rot)*f});return}// long things push along their whole length
  const dx=P.x-c.x,dz=P.z-c.z,dd=Math.hypot(dx,dz),mn=carR+(c.slim?.8:c.part?1.35:1.4);
  if(dd<mn&&dd>0&&P.y<2){
    const px=P.x+dx/dd*(mn-dd),pz=P.z+dz/dd*(mn-dd);
    if(!solid(px,pz,carR)){P.x=px;P.z=pz}
    if(Math.abs(P.v)>4)bump('אופס! סליחה!');P.v*=.4;
  }
}

// ---------- mission visuals ----------
function misVis(dt){
  ducklings.forEach((d,i)=>{
    if(d.state==='off')return;
    let tx=d.x,tz=d.z,y=0,face=null;
    if(d.state==='lost'){d.t+=dt;tx=d.hx+Math.cos(d.t*.9)*.45;tz=d.hz+Math.sin(d.t*.9)*.45}
    else if(d.state==='follow'){const p=trailPoint(veh().l/2+1.4+d.slot*1.8);tx=p.x;tz=p.z}
    else if(d.state==='hop'){d.t+=dt;const f=Math.min(1,d.t/1.4),s=swimPos(i);tx=d.sx+(s.x-d.sx)*f;tz=d.sz+(s.z-d.sz)*f;y=Math.sin(f*Math.PI)*2.4;if(f>=1)d.state='swim'}
    else{const s=swimPos(i);tx=s.x;tz=s.z;face=s.rot}
    const dx=tx-d.x,dz=tz-d.z,k=d.state==='lost'||d.state==='follow'?Math.min(1,dt*12):1;
    d.x+=dx*k;d.z+=dz*k;
    const mv=Math.hypot(dx,dz),w=Math.min(1,mv*4);
    if(mv>.02)d.h=lerpA(d.h,Math.atan2(dz,dx),Math.min(1,dt*10));
    d.m.position.set(d.x,d.state==='swim'?pondB.pond.y-.12:d.state==='hop'?SW+y:(d.state==='lost'?SW:0)+Math.abs(Math.sin(T*14+i))*.14*w,d.z);
    d.m.rotation.set(0,face!==null?face:-d.h,Math.sin(T*14+i)*.2*w);
  });
  bals.forEach((b,i)=>{
    if(b.state==='off')return;const m=b.m;
    if(b.state==='stuck')m.rotation.set(Math.sin(T*1.6+i)*.12,0,Math.cos(T*1.3+i)*.1);
    else if(b.state==='car'){
      // tied to the roof: lean back with speed and sway
      const v=veh(),k=b.slot,q=Math.min(1,dt*5);
      m.position.x+=(v.cargo[0]-.1+Math.sin(k*2.4)*.45-m.position.x)*q;
      m.position.y+=(v.cargo[1]+.05+(k%3)*.32-m.position.y)*q;
      m.position.z+=(Math.cos(k*2.4)*.45-m.position.z)*q;
      m.rotation.set(Math.sin(T*2+k)*.14+(k-2)*.07,0,Math.cos(T*1.7+k)*.1+Math.min(.45,Math.max(-.2,P.v*.012)));
      m.scale.setScalar(m.scale.x+(.7-m.scale.x)*q);// smaller on the roof so they do not hide the road
    }else{b.t+=dt;b.vy+=dt*3;m.scale.setScalar(Math.min(1,m.scale.x+dt*.3));m.position.y+=b.vy*dt;m.position.x+=Math.sin(b.t*1.4+i)*dt*1.5;m.rotation.z=Math.sin(b.t*2+i)*.15;if(b.t>6){b.state='off';m.visible=false}}
  });
  kids.forEach((k,i)=>{
    if(k.state==='off')return;
    k.t+=dt;let y=SW;
    if(k.state==='wait'||k.state==='party')k.arm.rotation.set(-2.15+Math.sin(T*8+i)*.35,0,0);
    else if(k.state==='happy'){y+=k.t<1.5?Math.abs(Math.sin(k.t*8.4))*.6:0;k.arm.rotation.set(-.45,0,1.6);k.cone.rotation.z=-1.6;if(k.t>8&&!(M&&M.type==='icecream'))setKid(k,'off')}
    else if(k.state==='cheer'){y+=Math.abs(Math.sin(k.t*7+i*1.3))*.75;k.arm.rotation.set(-2.1+Math.sin(T*11+i)*.45,0,0);if(k.t>4.5)setKid(k,'off')}
    else if(k.state==='board'){
      if(k.t<0)return;
      const f=Math.min(1,k.t/.5);
      k.g.position.set(k.x+(P.x-k.x)*f,SW+Math.sin(f*Math.PI)*1.2,k.z+(P.z-k.z)*f);k.g.scale.setScalar(1-f*.6);
      if(f>=1){setKid(k,'off');passengers=Math.min(6,passengers+1);sfx.coin();showMis()}
      return;
    }
    k.g.position.y=y;
  });
  fires.forEach(f=>{
    if(f.state==='off')return;
    f.t+=dt;const h=Math.max(0,f.hp);
    f.flames.forEach((s,j)=>{const fl=1+Math.sin(T*(11+j*3)+j*2)*.1+Math.sin(T*23+j*5)*.05;s.scale.set(s.userData.w*(.92+.08*fl)*h,s.userData.h*fl*h,1);s.visible=h>.03});
    f.glow.material.opacity=(.28+.5*night)*h;
    if(f.state==='burn'){f.acc=(f.acc||0)+dt*3.2;while(f.acc>1){f.acc--;addPuff(f.x+rnd(-.5,.5),SW+.8+2.6*h,f.z+rnd(-.5,.5),.42,2.2,false)}}
    else{
      if(f.t<2.2&&Math.random()<dt*7)addPuff(f.x+rnd(-.7,.7),SW+.6,f.z+rnd(-.7,.7),.35,1.5,true);
      if(f.t>5&&!(M&&M.type==='fire')){f.state='off';f.g.visible=false}
    }
  });
  pumpkins.forEach((q,i)=>{
    if(q.state==='lost')q.m.rotation.y+=dt*.6;
    else if(q.state==='car'){q.t+=dt;const f=Math.min(1,dt*7),k=q.slot,m=q.m;m.position.x+=(-2.75+(k<3?-.3:.3)-m.position.x)*f;m.position.z+=((k%3-1)*.56-m.position.z)*f;m.position.y+=(1.08+Math.max(0,.8-q.t)*3-m.position.y)*f;m.rotation.set(0,k*1.3,0);m.scale.setScalar(m.scale.x+(.66-m.scale.x)*f)}
  });
  bins.forEach(q=>{
    if(q.state==='empty'&&(q.t+=dt)>14&&!(M&&M.type==='bins')){q.state='off';q.m.visible=false}
    if(q.state!=='lift')return;
    // up along the side of the truck, tipped over the opening in the roof, and back to the pavement
    const was=q.t;q.t+=dt;const ca=Math.cos(P.a),sa=Math.sin(P.a),s=(q.x-P.x)*-sa+(q.z-P.z)*ca>0?1:-1,at=(f,r,y)=>[P.x+ca*f-sa*r*s,y,P.z+sa*f+ca*r*s],A=[q.x,SW,q.z],pts=[A,at(-1,2,1.2),at(-1,1.9,3.5),at(-1,.9,4.1),at(-1,1.9,3.5),at(-1,2,1.2),A],u=Math.min(5.999,q.t*2.6),k=Math.floor(u),f=u-k,e=f*f*(3-2*f);
    q.m.position.set(...[0,1,2].map(j=>pts[k][j]+(pts[k+1][j]-pts[k][j])*e));
    const tip=k===2?e:k===3?1-e:0;q.m.rotation.set(0,-P.a+(s>0?0:Math.PI),0);q.m.rotateX(-tip*2.3);
    if(was*2.6<3.1&&q.t*2.6>=3.1&&M&&M.emptied){q.state='tip';M.emptied(q);q.state='lift'}
    if(q.t*2.6>=6){q.state='empty';q.t=0;q.m.position.set(q.x,SW,q.z);q.m.rotation.set(0,q.rot,0);sfx.land()}
  });
  let n=0;
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.vy-=20*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.l-=dt;if(d.l<=0||d.y<(d.sea?SEAY:.05))drops.splice(i,1)}
  _sc.setScalar(1);
  for(const d of drops){_m4.compose(_p4.set(d.x,d.y,d.z),_q0,_sc);spray.setMatrixAt(n++,_m4)}
  spray.count=n;spray.instanceMatrix.needsUpdate=true;
  n=0;
  for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.l-=dt;p.y+=p.vy*dt;p.x+=dt*.6;if(p.l<=0)puffs.splice(i,1)}
  for(const p of puffs){
    const a=1-p.l/p.max;_sc.setScalar(p.s*(1+a*2.2)*(p.l<.4?p.l/.4:1));
    _m4.compose(_p4.set(p.x,p.y,p.z),_q0,_sc);smoke.setMatrixAt(n,_m4);smoke.setColorAt(n,p.white?_cW:_cG);n++;
  }
  smoke.count=n;smoke.instanceMatrix.needsUpdate=true;if(smoke.instanceColor)smoke.instanceColor.needsUpdate=true;
  if(M&&M.course){
    // only the next ring and the one after it are shown
    rings.forEach((r,k)=>{
      const vis=k<M.K&&(k===M.got||k===M.got+1);r.visible=vis;if(!vis)return;
      const cur=k===M.got,m=r.material;m.opacity=cur?1:.4;
      if(m!==FINISHMAT)m.emissive.copy(r.userData.col).multiplyScalar(cur?.3+.45*night:.12);
      r.scale.setScalar((cur?1+Math.sin(T*6)*.05:1)*(M.big||1));
    });
  }
  const bh=S.veh==='bus'&&passengers>0;
  busHeads.forEach((m,i)=>m.visible=bh&&i<passengers);
  if(rival.hideT>0){rival.hideT-=dt;if(rival.hideT<=0)rival.mesh.visible=false}
  if(M&&M.live){hintT-=dt;if(hintT<=0){hintT=.25;showMis()}}
}

// ---------- camera ----------
// the camera is worked out on flat ground too; here it is lifted with the hill under it and turned towards the slope
let camH=null;
const behind=(x,y,z)=>wallsAt(x,z).some(c=>c.h>3.2&&!c.step&&!c.r&&!c.rx&&(c.h>7.9||y<c.h)&&y<(c.h>9.5?c.h:tallAt(x,z)||c.h)&&_in(c,x,z,.55));
function clearCam(q){// comes nearer until it sees the player, and then looks a little more from above
  const p=camera.position,y0=q.y+1.7,dx=p.x-q.x,dy=p.y-y0,dz=p.z-q.z,l=Math.hypot(dx,dz);if(l<1.5)return;let k=1;
  for(let s=1.2;s<=l;s+=.45){const f=s/l;if(behind(q.x+dx*f,y0+dy*f,q.z+dz*f)){k=Math.max(.16,(s-.75)/l);break}}
  if(k===1){camK+=(1-camK)*.12;k=camK>.985?1:camK}else camK=camK<k?camK+(k-camK)*.2:k;if(k===1)return;
  p.set(q.x+dx*k,y0+dy*k+(1-k)*(onFoot?.5:2.6),q.z+dz*k);
}
let camK=1;
// ---------- looking around with the mouse: press on the picture and drag ----------
// x: turned to the right, y: up over the head (+) or down to look up (-), t: how long ago
const EYE={x:0,y:0,t:9,down:false,moved:0,px:0,py:0,key:''};
const eyeFree=()=>ready&&!paused&&!fading&&!GAMES.on&&!HOME.on,eyeSpot=()=>onFoot&&!!(F.lu||F.ride||F.train&&camMode!==3);// on a ride the head turns, the camera stays in its place
{const v=$('view'),end=e=>{if(EYE.down&&e.pointerId===EYE.id){EYE.down=false;v.classList.remove('look')}};
  v.addEventListener('pointerdown',e=>{if(EYE.down||!eyeFree())return;Object.assign(EYE,{down:true,id:e.pointerId,px:e.clientX,py:e.clientY,moved:0});try{v.setPointerCapture(e.pointerId)}catch(_){}});
  v.addEventListener('pointermove',e=>{
    if(!EYE.down||e.pointerId!==EYE.id)return;if(!eyeFree()){end(e);return}const dx=e.clientX-EYE.px,dy=e.clientY-EYE.py;EYE.px=e.clientX;EYE.py=e.clientY;
    if((EYE.moved+=Math.abs(dx)+Math.abs(dy))<5)return;v.classList.add('look');EYE.t=0;
    if(onFoot&&F.lu&&F.lu.k==='lift')F.a+=dx*.005;else EYE.x+=dx*.0052;
    EYE.y=Math.max(-.95,Math.min(1.1,EYE.y+dy*.004));const m=eyeSpot()?2.6:!onFoot&&CAMS[camMode].pov?veh().two?2.4:1.05:0;if(m)EYE.x=Math.max(-m,Math.min(m,EYE.x));else if(EYE.x>Math.PI)EYE.x-=6.2832;else if(EYE.x<-Math.PI)EYE.x+=6.2832});
  for(const n of['pointerup','pointercancel','lostpointercapture'])v.addEventListener(n,end);v.addEventListener('contextmenu',e=>e.preventDefault())}
function stepEye(dt){
  const key=(onFoot?'f'+(F.train?'t':F.bus?'b':F.boat?'s':F.lu?F.lu.k:F.ride?'r':''):'v'+S.veh)+(room?room.id:'')+camMode;if(key!==EYE.key){EYE.key=key;EYE.x=EYE.y=0}
  EYE.t+=dt;if(!EYE.x&&!EYE.y)return;
  if(onFoot&&!F.train&&!F.bus&&!F.boat&&!F.lu&&!F.ride){
    // whoever starts to walk goes where one looks; the camera stays where it is
    if(K.u){const m=EYE.x*(1-Math.exp(-dt*9));F.a+=m;camHead+=m;EYE.x-=m}
    if(F.v>1&&EYE.t>2.5)EYE.y*=Math.exp(-dt*1.4)}
  else if(!EYE.down&&!eyeSpot()&&(onFoot?EYE.t>4:EYE.t>1.3&&Math.abs(P.v)>2)){const k=Math.exp(-dt*2.4);EYE.x*=k;EYE.y*=k}// on the way one looks ahead again
  if(Math.abs(EYE.x)<.002)EYE.x=0;if(Math.abs(EYE.y)<.002)EYE.y=0;
}
// distance and height of the camera after it went up or down, and how much higher it looks
function eyeTilt(d,h){if(!EYE.y||camMode===3)return [d,h,0];const l=Math.hypot(d,h),w=Math.atan2(h,d)+EYE.y,e=Math.max(.1,Math.min(1.36,w));return [l*Math.cos(e),l*Math.sin(e),Math.max(0,e-w)*l*1.5]}
function eyeTurn(){if(!EYE.x&&!EYE.y)return;camera.rotateOnWorldAxis(_up,-EYE.x);camera.rotateX(-Math.max(-.9,Math.min(.8,EYE.y)));camera.updateMatrixWorld()}
function updateCam(dt,snap){
  if(!paused)stepEye(dt);flatCam(dt,snap);if(eyeSpot()&&!paused&&!CAMS[camMode].pov)eyeTurn();if(room||GAMES&&GAMES.on||HOME&&HOME.on){camH=null;return}
  const p=camera.position,q=me();camera.getWorldDirection(_fw);if(!paused&&camMode!==3&&!(onFoot&&(F.lu||F.train||F.boat))&&P.y<6)clearCam(q);const fl=Math.hypot(_fw.x,_fw.z),hf=H(q.x,q.z);if(fl<.25){p.y+=hf;camera.updateMatrixWorld();return}
  const d=Math.hypot(q.x-p.x,q.z-p.z)+5,tx=p.x+_fw.x/fl*d,tz=p.z+_fw.z/fl*d,ty=p.y+_fw.y/fl*d+hf*.4+H(tx,tz)*.6,hc=H(p.x,p.z),want=Math.max(hf*.6+hc*.4,hc-(p.y-1.6));
  camH=camH===null||snap||Math.abs(want-camH)>9?want:camH+(want-camH)*Math.min(1,dt*7);p.y+=Math.max(camH,hc+1.2-p.y);camera.lookAt(tx,ty,tz);
}
function flatCam(dt,snap){
  if(GAMES&&GAMES.on){GAMES.camera(camera);return}
  if(HOME&&HOME.on){HOME.camera(camera);camPos.set(F.x,3.1,F.z+5.6);return}
  if(paused){
    if(inGarage){
      const r=garR(),a=garageAng+Math.sin(T*.6)*Math.min(.3,3.4/r);
      camPos.set(P.x+Math.cos(a)*r,P.y+(veh().two?1.9:3.6),P.z+Math.sin(a)*r);
      camera.position.copy(camPos);camera.lookAt(P.x,P.y-(veh().tall?.3:veh().two?.45:1.6),P.z);return;
    }
    orbit+=dt*.35;
    const r=16,hh=8;
    const q=me();camPos.set(q.x+Math.cos(orbit)*r,q.y+hh,q.z+Math.sin(orbit)*r);
    const t=tallAt(camPos.x,camPos.z);if(t){let k=.9;while(k>.35&&tallAt(q.x+Math.cos(orbit)*r*k,q.z+Math.sin(orbit)*r*k))k-=.08;camPos.set(q.x+Math.cos(orbit)*r*k,q.y+hh*(.45+.55*k),q.z+Math.sin(orbit)*r*k)}
    camera.position.copy(camPos);camera.lookAt(q.x,q.y+1.4,q.z);return;
  }
  if(onFoot&&F.train&&camMode!==3&&!CAMS[camMode].pov){// beside the train, on the outer side, with the city behind it
    const a=F.a,k=snap?1:1-Math.exp(-dt*5),d=camMode===2?17:10.5,ox=Math.sin(a),oz=-Math.cos(a),tx=F.x+ox*d-Math.cos(a)*4,tz=F.z+oz*d-Math.sin(a)*4;
    camPos.x+=(tx-camPos.x)*k;camPos.z+=(tz-camPos.z)*k;camPos.y+=(F.y+(camMode===2?6.5:3.4)-camPos.y)*k;
    camera.position.copy(camPos);camLook.set(F.x+Math.cos(a)*1.5,F.y+1.2,F.z+Math.sin(a)*1.5);camera.lookAt(camLook);camHead=a;return;
  }
  if(onFoot&&F.lu&&camMode!==3&&!CAMS[camMode].pov){LUNA.cam(camMode,dt,snap,camPos,camLook,camera.aspect<.8);camera.position.copy(camPos);camera.lookAt(camLook);camHead=F.a;return}
  if(onFoot&&F.ride&&camMode!==3){// the slide is seen from the side, in front of the climbing tower
    const k=1-Math.exp(-dt*4);const [ox,oz]=NET.turn(F.ride.b.ry,-6.2,5.2);camPos.x+=(F.x+ox-camPos.x)*k;camPos.y+=(F.y+2.4-camPos.y)*k;camPos.z+=(F.z+oz-camPos.z)*k;
    camera.position.copy(camPos);camLook.set(F.x,F.y+1.2,F.z);camera.lookAt(camLook);camHead=F.a;return;
  }
  if(onFoot){
    const c0=FCAMS[camMode],cm=F.bus&&camMode!==3?{d:c0.d*1.75,h:c0.h*.98,look:c0.look*4}:F.boat&&camMode!==3?{d:c0.d*1.9,h:c0.h*1.6,look:c0.look*2}:F.mount&&camMode!==3?{d:c0.d*1.55,h:c0.h*1.5,look:c0.look*1.8}:c0,port=camera.aspect<.8;
    camHead=snap?F.a:lerpA(camHead,F.a,1-Math.exp(-dt*4.5));
    const hd=camHead+EYE.x,ch=Math.cos(hd),sh=Math.sin(hd),[cd,uh,lift]=eyeTilt(cm.d*(port?1.25:1),cm.h*(port?1.15:1)),d=camMode===3?cm.d:clearBack(F.x,F.z,-ch,-sh,cd),up=uh+(camMode===3?0:Math.max(0,cm.d-d)*.14)*(lift?0:1),k=snap?1:1-Math.exp(-dt*(EYE.t<.4?18:8));
    camPos.x+=(F.x-ch*d-camPos.x)*k;camPos.y+=(F.y+up-camPos.y)*k;camPos.z+=(F.z-sh*d-camPos.z)*k;
    if(!room&&camMode!==3&&onStation(camPos.x,camPos.z))camPos.y=Math.min(camPos.y,2.7);// under the roof of the platform
    if(room&&camMode!==3)camPos.y=Math.min(camPos.y,F.y<1?4.4:5.2);
    camera.position.copy(camPos);camLook.set(F.x+ch*cm.look,F.y+1.5+lift,F.z+sh*cm.look);camera.lookAt(camLook);return;
  }
  const cm=CAMS[camMode],v=veh(),port=camera.aspect<.8;
  const far=M&&M.far&&!paused?1:0,cd0=cm.d*(port?1.2:1)*(REAL&&!v.fly&&!camMode?.85:1)+(v.l-4.4)*.9+far*6-(v.two?1.9:0),up=v.fly?Math.min(1,Math.max(0,P.y-1)/12):0,ch0=cm.h*(port?1.04:1)+(Math.min(3,v.cargo[1])-2.05)*.9+up*4-(v.two?.8:0),[cd,chh,lift]=eyeTilt(cd0,ch0);
  camHead=snap?P.a:lerpA(camHead,P.a,1-Math.exp(-dt*3.2));
  const hd=camHead+EYE.x,ch=Math.cos(hd),sh=Math.sin(hd);
  let tx=P.x-ch*cd*(1+up*.2),tz=P.z-sh*cd*(1+up*.2),ty=P.y+chh;
  // between houses the camera comes nearer instead of going through a wall
  if(P.y<8)for(let k=1;k>.34;k-=.07){let hit=0;for(const q of[1,.86])hit=Math.max(hit,tallAt(P.x-ch*cd*k*q,P.z-sh*cd*k*q));tx=P.x-ch*cd*k;tz=P.z-sh*cd*k;if(hit<3)break;ty=P.y+chh*(1.05-.1*k)}
  const k=snap?1:1-Math.exp(-dt*(EYE.t<.4?16:v.two?10:6));
  camPos.x+=(tx-camPos.x)*k;camPos.y+=(ty-camPos.y)*k;camPos.z+=(tz-camPos.z)*k;
  camera.position.copy(camPos);
  camLook.set(P.x+ch*cm.look,P.y+1.6-up*1.5+far*3.4+lift,P.z+sh*cm.look);
  camera.lookAt(camLook);
}

// ---------- the way to the target along the streets: the arrow and the map show it ----------
let way=null,wayT=0,wayKey='';
function findWay(A,tg){
  if(room||A.z>W-1||!onFoot&&veh().fly||M&&M.rail&&!onFoot||onFoot&&(F.train||F.bus||F.lu||F.boat))return null;
  const ok=onFoot?e=>1:e=>e.car,tz=Math.min(tg.z,W-8),a=NET.nearest(A.x,A.z,ok,A.z<0?130:70),b=tz<-24?NET.nearest(tg.x,tz,e=>ok(e)&&e.t!=='hw',130):NET.nearest(tg.x,tz,ok,90);if(!a||!b)return null;
  const piece=(e,s0,s1)=>{const p=[],n=Math.max(1,Math.ceil(Math.abs(s1-s0)/4));for(let i=0;i<=n;i++)p.push(NET.at(e,s0+(s1-s0)*i/n).slice(0,2));return p},end=[tg.x,tg.z];
  if(a.e===b.e)return [...piece(a.e,a.s,b.s),end];
  const cost=(e,d,l=e.len)=>l*(e.t==='hw'?.6:1)*(!onFoot&&e.one&&d<0?e.t==='hw'?40:1.7:1)*(!onFoot&&e.quiet?1.3:1),D=new Map([[a.e.a,cost(a.e,-1,a.s)],[a.e.b,cost(a.e,1,a.e.len-a.s)]]),from=new Map(),done=new Set();
  for(;;){let n=null,bd=1e9;for(const [k,v] of D)if(!done.has(k)&&v<bd){bd=v;n=k}if(!n)return null;done.add(n);if(done.has(b.e.a)&&done.has(b.e.b))break;
    for(const l of n.legs){if(!ok(l.e))continue;const o=l.d>0?l.e.b:l.e.a,c=bd+cost(l.e,l.d);if(!D.has(o)||c<D.get(o)){D.set(o,c);from.set(o,[n,l])}}}
  const A1=D.get(b.e.a)+cost(b.e,1,b.s),B1=D.get(b.e.b)+cost(b.e,-1,b.e.len-b.s);let n=A1<=B1?b.e.a:b.e.b;const parts=[[...piece(b.e,A1<=B1?0:b.e.len,b.s),end]];
  while(from.has(n)){const [q,l]=from.get(n);parts.unshift(piece(l.e,l.d>0?0:l.e.len,l.d>0?l.e.len:0));n=q}
  parts.unshift(piece(a.e,a.s,n===a.e.a?0:a.e.len));return parts.flat();
}
// the point the arrow looks at: some way ahead on the road to the target
function aimAt(A,tg,dt){
  if(A.z<-24&&tg.z<-24&&(tg.x-A.x)**2+(tg.z-A.z)**2<1000)return tg;
  const key=Math.round(tg.x/6)+'_'+Math.round(tg.z/6)+onFoot;if((wayT-=dt)<0||key!==wayKey){wayT=.35;wayKey=key;way=findWay(A,tg)}if(!way||way.length<3)return tg;
  let k=0,bd=1e9;way.forEach((p,i)=>{const d=(p[0]-A.x)**2+(p[1]-A.z)**2;if(d<bd-.5){bd=d;k=i}});let left=onFoot?9:17,[x,z]=way[k];
  while(k<way.length-1){const p=way[k+1],l=Math.hypot(p[0]-x,p[1]-z);if(l>=left)return {x:x+(p[0]-x)*left/l,z:z+(p[1]-z)*left/l};left-=l;[x,z]=p;k++}return tg;
}
// ---------- per-frame visuals ----------
const _fw=new THREE.Vector3(),_m4=new THREE.Matrix4(),_q4=new THREE.Quaternion(),_s4=new THREE.Vector3(1,1,1),_p4=new THREE.Vector3(),_up=new THREE.Vector3(0,1,0);
// a hat for the player too: party hat, woolly hat or straw hat
let heroHat=null;
function heroHatStep(){
  const k=SEAS&&!(SHOPS&&SHOPS.head())&&!String(S.who).startsWith('officer')&&!(REAL&&(S.who||'boy')==='boy')?SEAS.hatKind():null,key=(k||'')+(S.who||'boy');if(heroHat&&heroHat.key===key)return;
  if(!heroHat){heroHat=new THREE.Mesh(new THREE.BufferGeometry(),MAT);heroHat.castShadow=true;hero.g.add(heroHat)}
  heroHat.key=key;heroHat.visible=!!k;if(!k)return;const t=SEAS.topOf(look(S.who||'boy').main);heroHat.geometry=SEAS.hatGeo(k);heroHat.position.set(t[0],t[1]-(k==='hat_purim'?.12:.2)*(REAL?.28:1),t[2]);if(REAL)heroHat.scale.setScalar(.27);
}
// ---------- the player on the bicycle or the scooter ----------
const _tw=new THREE.Vector3(),_tq=new THREE.Quaternion(),_te=new THREE.Euler();
function rideTwo(v,dt,pov){
  const D=TWO[v.id],seat=TWO_VEH[v.id].seat,st=P.steer||0,k=!REAL?1.3:v.id==='bike'?Math.max(.8,Math.min(1,(hero.hip+.86)/1.75)):1;pMesh.scale.setScalar(k);
  P.bar=(P.bar||0)+(st*.34-(P.bar||0))*Math.min(1,dt*8);if(twoBar)twoBar.rotation.y=-P.bar;
  if(twoCrank&&!paused&&(K.u||K.d&&P.v<0)&&Math.abs(P.v)>.3)twoCrank.rotation.z=(twoCrank.rotation.z-P.v*dt/2.1)%6.2832;
  const stop=Math.abs(P.v)<.4&&P.ground&&!inGarage,y=seat[1]*k;let x=seat[0]*k;
  // a small rider sits further to the front, so that the hands reach the bar
  if(hero.arms){const [t,r]=hero.arms,h=D.hands[1]*k-y-t*Math.cos(D.lean),m=D.hands[0]*k-Math.sqrt(Math.max(.02,r*r-h*h))-t*Math.sin(D.lean);x=Math.min(seat[0]*k+.24,Math.max(x,m))}
  const o={lean:D.lean,stop,steer:P.bar,wave:hornT>0,hand:[D.hands[0]*k-x,D.hands[1]*k-y]};
  if(D.crank){const a=twoCrank.rotation.z,[cx,cy,l]=D.crank,f=s=>[(cx+s*l*Math.sin(a)-.05)*k-x,(cy-s*l*Math.cos(a)+.08)*k-y];o.turn=a;o.right=f(1);o.left=f(-1)}else o.right=o.left=[D.feet[0]-x,D.feet[1]+.08-y];
  if(stop)o.left=[.10,.09-y];// one foot stands on the ground
  hero.ride(o);holder.updateMatrixWorld(true);tilt.getWorldQuaternion(_tq);
  _tw.set(x,y,0).applyQuaternion(_tq).add(holder.position);hero.g.quaternion.copy(_tq).multiply(_q4.setFromEuler(_te.set(0,0,-D.lean)));hero.g.position.copy(_tw).sub(_tw.set(0,hero.hip,0).applyQuaternion(hero.g.quaternion));
  hero.g.visible=pov!=='two'&&$('start').hidden;
  if(pov==='two'){_tw.set(x+.02,y+Math.max(.55,Math.min(.72,hero.eye-hero.hip)),0).applyQuaternion(_tq);camera.position.copy(holder.position).add(_tw);camera.position.y+=H(P.x,P.z);const c=Math.cos(P.a),s=Math.sin(P.a);camera.lookAt(camera.position.x+c,camera.position.y-.30+(P.sp||0),camera.position.z+s);camera.rotateZ(-P.roll*.45);eyeTurn();camera.updateMatrixWorld()}
}
function visuals(dt){
  const v=veh();
  camera.getWorldPosition(SEAU.uCam.value);
  weather(dt);
  holder.position.set(P.x,P.y,P.z);
  {const [gx,gz]=slopeAt(P.x,P.z),c=Math.cos(P.a),s=Math.sin(P.a),k=Math.max(0,1-P.y/2),q=Math.min(1,dt*9);P.sp=(P.sp||0)+(Math.atan(gx*c+gz*s)*k-(P.sp||0))*q;P.sr=(P.sr||0)+(Math.atan(-gx*s+gz*c)*k-(P.sr||0))*q;holder.rotation.set(-P.sr,-P.a,P.sp,'YXZ')}
  const tp=v.fly?(P.ground?0:-P.v/v.max*.2+(paused?0:Math.sin(T*1.6)*.02)):Math.max(-.55,Math.min(.55,Math.atan2(P.vy,Math.abs(P.v)+2)));
  P.pitch+=(tp-P.pitch)*Math.min(1,dt*10);
  // a car leans out of the bend, two wheels lean into it
  P.roll+=((v.two?(P.steer||0)*Math.min(1,Math.abs(P.v)/13)*Math.sign(P.v)*.34-(Math.abs(P.v)<.4&&P.ground&&!inGarage?.07:0):-(P.steer||0)*Math.min(1,Math.abs(P.v)/20)*.07)-P.roll)*Math.min(1,dt*(v.two?4.5:6));
  P.squash=Math.max(0,P.squash-dt*1.6);
  tilt.rotation.set(P.roll,0,P.pitch);
  const sq=Math.sin(P.squash*9)*P.squash*.5;tilt.scale.set(1+sq*.4,1-sq,1+sq*.4);
  if(REAL)RAUTO.sits(!onFoot);
  for(const p of pupils){const u=p.userData;p.position.z=u.z+(P.steer||0)*u.es*.14;p.position.y=u.y+(P.ground?0:u.es*.12)}
  for(const w of wheels){rollWheel(w,P.v,dt);if(w.userData.front)w.rotation.y=-(P.steer||0)*.35}
  P.spin=(P.spin||0)+((v.fly&&!onFoot&&!paused?(P.ground?7:26):inGarage?4:0)-(P.spin||0))*Math.min(1,dt*1.8);
  for(const q of spins)if(q.userData.main)q.rotation.y+=P.spin*dt;else q.rotation.z+=P.spin*1.3*dt;
  landing.visible=!!v.fly&&!onFoot&&!paused&&P.y>1.5&&P.z<W+36;
  if(landing.visible){const g=landable(P.x,P.z);landing.position.set(P.x,(tallAt(P.x,P.z)?tallAt(P.x,P.z)+.5:.32),P.z);landing.material.color.set(g?'#2ec46b':'#ff5d73');landing.scale.setScalar(1+Math.sin(T*5)*.06)}
  heroBrolly.visible=onFoot&&!room&&!F.train&&!F.lu&&WX.rain>.3;heroHatStep();
  const flash=v.siren?sirenT>0?Math.floor(T*7):M&&M.veh===S.veh?Math.floor(T*2):-1:Math.floor(T*4);beacons.forEach((b,i)=>b.material=flash<0||(flash+i)%2?VMAT:LIGHTMAT);
  // driver's view: only while driving, the garage and the start screen show the outside
  const pov=!paused&&!HOME.on&&!GAMES.on&&!!CAMS[camMode].pov&&(onFoot?'foot':v.two?'two':'veh'),A=me();
  if(pov!==povOn){povOn=pov;povShow(pov==='veh'?S.veh:null,holder,tilt,pMesh.geometry);setLens();$('mini').classList.toggle('incar',pov==='veh')}
  if(pov==='veh'){povStep(camera,holder,P,v.max,dt,T);camera.position.y+=H(P.x,P.z);eyeTurn();camera.updateMatrixWorld()}
  if(v.two&&!onFoot)rideTwo(v,dt,pov);
  if(onFoot){
    const amp=F.v>8?1.35:Math.min(1,Math.abs(F.v)/5),sit=F.ride&&F.ride.k>2||F.train||F.boat||F.bus||F.lu||F.sit||F.mount||F.path&&F.path.k>1?1:0;
    hero.g.visible=pov!=='foot'&&!(F.hide>T);hero.g.position.set(F.x,F.y+(F.mount?F.mount.h-.42+(F.mount.y||0):Math.abs(Math.cos(F.ph))*.06*amp)-sit*.32,F.z);hero.g.rotation.set(0,-F.a,F.lu?F.p||0:0);
    hero.pose(F.ph,F.ride||F.path?(sit?0:.8):sit?0:amp,F.wave,sit,T,!F.ground);
    if(pov==='foot'){camera.position.set(F.x+Math.cos(F.a)*.15,H(F.x,F.z)+F.y+(F.mount?F.mount.h-.4:0)+hero.eye-sit*.3+Math.abs(Math.cos(F.ph))*.07*amp,F.z+Math.sin(F.a)*.15);camera.lookAt(camera.position.x+Math.cos(F.a),camera.position.y-.08+(F.lu?Math.tan(F.p||0)*.9:0),camera.position.z+Math.sin(F.a));eyeTurn();camera.updateMatrixWorld()}
  }
  LANDS9.step(paused?0:Math.min(dt,.05),T,camera.position,A,onFoot,!!room);MUSIC.step(Math.min(dt,.05),A,night);if(!paused){PASS.step(dt);MAPS.step()}
  drawStars(S.stars||[],T);drawDoors(onFoot&&!room,F.x,F.z,T);
  shadeStart();GAMES.step(paused?0:Math.min(dt,.05),T);stepPolice(dt);
  HOME.frame(T);SHOPS.frame(paused?0:Math.min(dt,.05),T);PETS.frame(paused?0:dt,T);
  if(room){
    room.grp.visible=!GAMES.on;
    room.shade.position.set(F.x-RX,footH(F.x,F.z,F.y)+.075,F.z-RZ);room.ring.scale.setScalar(1+Math.sin(T*4)*.1);room.ring.visible=!room.mine;
    room.host.arm.rotation.x=(F.x-RX-room.hostAt[0])**2+(F.z-RZ-room.hostAt[1])**2<30||room.t<3?-2.15+Math.sin(T*8)*.35:0;
  }
  // guide arrow and marker
  const tg=target();
  const dist=tg?Math.hypot(tg.x-A.x,tg.z-A.z):0;
  if(!tg)way=null;const gEl=$('guide'),showG=!!tg&&dist>(onFoot?3:11)&&!paused;
  gEl.style.display=showG?'block':'none';
  if(showG){
    _pv.set(A.x,A.y+H(A.x,A.z)+(onFoot?2.5:v.cargo[1]+.4),A.z).project(camera);
    camera.getWorldDirection(_fw);const fl=Math.hypot(_fw.x,_fw.z)||1,fx=_fw.x/fl,fz=_fw.z/fl,aim=aim9=aimAt(A,tg,dt),dx=aim.x-A.x,dz=aim.z-A.z;
    const ang=Math.atan2(dx*-fz+dz*fx,dx*fx+dz*fz),sx=pov?innerWidth/2:(_pv.x+1)/2*innerWidth,sy=(pov?innerHeight*.31:(1-_pv.y)/2*innerHeight-42)+Math.sin(T*5)*4;
    gEl.style.transform=`translate(${sx-29}px,${sy-29}px) rotate(${ang}rad)`;
  }
  marker.g.visible=!!tg&&!tg.soft;
  if(marker.g.visible){marker.g.position.set(tg.x,0,tg.z);marker.arr.position.y=9+Math.sin(T*4)*.8;marker.arr.rotation.y=T*2;marker.beam.material.opacity=.16+Math.sin(T*4)*.05}
  // waiting friend waves
  waiter.arm.rotation.x=-2.15+Math.sin(T*8)*.35;cargo.person.arm.rotation.x=-2.15+Math.sin(T*9)*.35;
  kitten.rotation.y=(kitten.userData.ry||0)+Math.sin(T*2)*.3;
  // walkers
  // only people near the camera and not behind it are drawn
  PEOPLESHADE.length=0;brollyStart();SEAS.hatStart();WALKT.value=T;camera.getWorldDirection(_fw);const cx=camera.position.x,cz=camera.position.z;
  for(const {m,g,who,near} of walkers.kinds){
    let n=0,nn=0;const {iPhase,iShirt,iHair}=g.attributes;
    for(const o of who){
      if(o.w.jump>0)o.w.jump=Math.max(0,o.w.jump-dt);
      const [x,z,a]=walkerPos(o.b,o.w,T),dx=x-cx,dz=z-cz;
      if(dx*dx+dz*dz>PEOPLEFAR||dx*_fw.x+dz*_fw.z<-12)continue;
      dodge(o,x,z,dt);const still=o.w.p&&o.w.still;
      const j=o.w.jump>0?Math.sin(o.w.jump/.55*Math.PI)*1.1:0;
      _q4.setFromAxisAngle(_up,-a);_p4.set(x+o.sx,(o.w.p?kerbY(o.w):SW)+(still?0:Math.abs(Math.cos(T*6+o.ph))*.05)+j,z+o.sz);_m4.compose(_p4,_q4,_s4);
      const nr=near&&nn<near.max&&dx*dx+dz*dz<210;if(near&&o.size){_s4.setScalar(o.size);_m4.compose(_p4,_q4,_s4);_s4.setScalar(1)}
      if(nr){near.m.setMatrixAt(nn,_m4);near.g.attributes.iPhase.setX(nn,still?100+o.ph:o.ph)}else{m.setMatrixAt(n,_m4);iPhase.setX(n,still?100+(near?o.ph:0):o.ph)}if(!room&&dx*dx+dz*dz<3600)PEOPLESHADE.push([x+o.sx,o.w.p?kerbY(o.w):.26,z+o.sz]);if(WX.rain>.15&&!room&&dx*dx+dz*dz<9000)brollyAt(x+o.sx,_p4.y,z+o.sz,o.shirt);if(!room&&dx*dx+dz*dz<4900)SEAS.hatAt(g,o.w.cop||g.userData.own||'',x+o.sx,_p4.y,z+o.sz,a,o.ph);if(nr){o.shirt.toArray(near.g.attributes.iShirt.array,nn*3);o.hair.toArray(near.g.attributes.iHair.array,nn*3);nn++}else{o.shirt.toArray(iShirt.array,n*3);o.hair.toArray(iHair.array,n*3);n++}
    }
    m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=iPhase.needsUpdate=iShirt.needsUpdate=iHair.needsUpdate=true;if(near){const A=near.g.attributes;near.m.count=nn;near.m.visible=nn>0;near.m.instanceMatrix.needsUpdate=A.iPhase.needsUpdate=A.iShirt.needsUpdate=A.iHair.needsUpdate=true}
  }
  brollyEnd();SEAS.hatEnd();SEAS.step(paused?0:Math.min(dt,.05),T,camera,night);
  // coins
  // only those that can be seen: every coin has more than a thousand triangles
  let cn=0;coins.forEach((c,i)=>{
    const dx=c.x-cx,dz=c.z-cz;if(c.gone||dx*dx+dz*dz>19600||dx*_fw.x+dz*_fw.z<-8)return;
    _q4.setFromAxisAngle(_up,T*2.5+i);_p4.set(c.x,c.y+Math.sin(T*3+i)*.25,c.z);_m4.compose(_p4,_q4,_s4);coinMesh.setMatrixAt(cn++,_m4);
  });
  coinMesh.count=cn;coinMesh.visible=cn>0;coinMesh.instanceMatrix.needsUpdate=true;
  // confetti
  let n=0;
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.vy-=22*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.l-=dt;p.r+=dt*8;if(p.l<=0||p.y<0)parts.splice(i,1)}
  for(const p of parts){_o.position.set(p.x,p.y,p.z);_o.rotation.set(p.r,p.r*.7,0);_o.updateMatrix();confetti.setMatrixAt(n++,_o.matrix)}
  confetti.count=n;confetti.instanceMatrix.needsUpdate=true;
  // ducks
  for(const d of ducks){const a=T*d.sp+d.ph,p=pondB.pond;d.g.position.set(p.cx+Math.cos(a)*p.rx,p.y+Math.sin(T*2+d.ph)*.03,p.cz+Math.sin(a)*p.rz);d.g.rotation.y=-(a+Math.PI/2)}
  // sun follows the player
  const L=GAMES.on?GAMES.at:A;const lh=H(L.x,L.z);sun.position.copy(lightDir).multiplyScalar(150).add(_p4.set(L.x,lh,L.z));sun.target.position.set(L.x,lh,L.z);
  if(REAL){skyDome.visible=false;RS.step(camera,sun2,lightDir,L,lh,!room)}skyDome.position.copy(camera.position);stars.position.copy(camera.position);
  // floating text
  for(let i=floats.length-1;i>=0;i--){
    const f=floats[i];f.l-=dt;f.y+=dt*2.2;
    if(f.l<=0){f.el.remove();floats.splice(i,1);continue}
    _pv.set(f.x,f.y+H(f.x,f.z),f.z).project(camera);
    if(_pv.z>1){f.el.style.opacity=0;continue}
    f.el.style.opacity=Math.min(1,f.l/f.max*2.5);
    f.el.style.transform=`translate(${(_pv.x+1)/2*innerWidth}px,${(1-_pv.y)/2*innerHeight}px) translate(-50%,-50%)`;
  }
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}
  misVis(dt);
  // the shadow picture is drawn anew every second frame; nobody sees the difference, and slow computers gain a lot
  renderer.shadowMap.autoUpdate=false;if((shadowN=(shadowN+1)%2)===0)renderer.shadowMap.needsUpdate=true;
  drawLamps();updateTufts(camera,!REAL&&!room&&quality<2&&camera.position.y<22);
  shadeM.visible=!room;
  if(!room){
    if(P.y<9)shadeAt(P.x,groundH(P.x,P.z),P.z,v.l*1.22,v.w*1.35,-P.a);
    for(const c of cars)if((c.x-camera.position.x)**2+(c.z-camera.position.z)**2<8000)c.bus?shadeAt(c.x,0,c.z,9,3.5,c.rot):shadeAt(c.x,0,c.z,c.slim?2.5:c.big?6.7:5.6,c.slim?1.3:2.9,c.rot);
    for(const o of COPS)if(o.p.g.visible)shadeAt(o.x,o.y,o.z,1.3,1.3,0);
    for(const q of PEOPLESHADE)shadeAt(q[0],q[1],q[2],1.25,1.25,0);if(onFoot&&!F.lu)shadeAt(F.x,footH(F.x,F.z,F.y),F.z,1.35,1.35,0);
  }
  shadeEnd();
  if(!room){updateProps(camera);drawTraffic(cars,camera,T)}drawBuses(camera.position,T);
  drawMini(tg);
}

// on a slow device the picture gets simpler in up to three steps: sharpness and detail distance, then more of both, then no shadows
let realN=0,slowT=0,slowN=0,quality=0,shadowN=0;
function watchSpeed(ms){
  if(paused||document.hidden||ms>250){slowT=slowN=0;return}
  slowT+=ms;if(++slowN<90)return;
  const avg=slowT/slowN;slowT=slowN=0;
  if(REAL){if(!ready||!$('start').hidden||++realN<4||avg<23||quality>4)return;quality++;realQuality();return}// the first seconds do not count
  if(avg<27||quality>2)return;
  quality++;
  applyQuality();
}
// the realistic picture gets lighter in five steps: less sharp, smaller shadows, thinner grass, no contact shade
function realQuality(){
  const q=quality;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)*[1,.88,.76,.7,.62,.55][q]);RQ.ao=q<4?1:0;RQ.grass=[1,1,.75,.55,.4,.25][q];RQ.msaa=q>2?2:4;if(q>1&&sun.shadow.map&&sun.shadow.mapSize.x>2048){sun.shadow.mapSize.set(2048,2048);sun.shadow.map.dispose();sun.shadow.map=null}
  for(const m of RS.grass)m.geometry.instanceCount=Math.round(m.geometry.attributes.iB.count*RQ.grass);setNear(q>2?36:50);resize();
}
function applyQuality(){
  if(quality<1)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,[0,.86,.74,.7][quality]));setNear(quality===1?52:quality===2?40:32);resize();if(quality>2)sun.castShadow=false;
}
function loop(now){
  watchSpeed(now-last);
  const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  living(dt);if(!paused)update(dt);
  stepLights(dt);stepCrossers(dt);for(const c of cars)updCar(c,dt);
  updateTime(dt);updateCam(dt,false);visuals(dt);
  renderer.render(scene,camera);
  requestAnimationFrame(loop);
}
function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;setLens();
  const d=Math.min(devicePixelRatio||1,2);mini.width=mini.clientWidth*d;mini.height=mini.clientHeight*d;
  placeMini();
}
addEventListener('resize',resize);resize();

// ---------- music, the level of driving, and the row of further buttons ----------
const LVL=['קל','רגיל','מהיר'],syncLvl=()=>{if(![0,1,2].includes(S.level))S.level=1;face('lvl','level',LVL[S.level],'רמת הנהיגה: '+LVL[S.level]);$('tune').classList.toggle('off',S.music===false)};
$('lvl').onclick=()=>{initAudio();S.level=(S.level+1)%3;syncLvl();sfx.pick();tell(['נהיגה קלה: רק לוחצים קדימה, והרכב נוסע לבד אחרי החץ','נהיגה רגילה','נהיגה מהירה'][S.level],3);save()};
$('tune').onclick=()=>{initAudio();if(!MUSIC)return;const v=MUSIC.toggle();syncLvl();sfx.pick();toast(v?'מוזיקה!':'בלי מוזיקה');save()};
$('more').onclick=()=>{const v=$('btns').classList.toggle('more');$('more').setAttribute('aria-expanded',v);$('more').textContent=v?'פחות':'עוד';sfx.pick();placeMini()};syncLvl();
// the first time with the realistic look one starts in the country, on the road between the cypresses
if(REAL&&CITYID==='rome')try{if(!localStorage.getItem('kidcity_real_seen')){localStorage.setItem('kidcity_real_seen','1');const n=NET.nearest(377,-203,e=>e.t==='cr'&&e.len>200,60);if(n){const e=n.e,s=14,q=NET.at(e,s),o=e.lane[1]?e.lane[1].off:0;P.x=q[0]-q[3]*o;P.z=q[1]+q[2]*o;P.a=Math.atan2(q[3],q[2]);S.tod=.075;save()}}}catch(e){}

ACC.attach({$,S,save,sfx,setCoins});

// ---------- keep progress across a republish ----------
const hot=window.claude?.hot;
hot?.snapshot?.(()=>{save();return {...S}});
const boot=d=>{if(d&&typeof d.coins==='number'){Object.assign(S,d);P.x=S.x;P.z=S.z;P.a=S.a;validPos();setCoins();syncSky();syncWx();syncLvl();if(HOME)HOME.outside();if(PETS)PETS.reload()}};
hot?.ready?hot.ready(boot):boot(hot?.data);

const fontWait=document.fonts?document.fonts.load('800 62px Rubik','אבג עיר').catch(()=>{}):Promise.resolve();
// the first pictures take long on a weak card: the drive begins when they come one after another
const steady=()=>new Promise(r=>{let k=0,l=performance.now();const t0=l,f=()=>{const q=performance.now();k=q-l<90?k+1:0;l=q;if(k>3||q-t0>4000)r();else requestAnimationFrame(f)};requestAnimationFrame(f)});
START9.step(.62,'מציירים את הבתים והעצים...').then(()=>Promise.all([REALREADY,Promise.race([fontWait,new Promise(r=>setTimeout(r,2500))])])).then(()=>START9.step(.7,'בונים את העיר... בפעם הראשונה זה לוקח קצת יותר זמן',.94,16)).then(()=>{init();if(REAL)RS.finish(renderer)}).then(()=>START9.step(.95,'עוד רגע יוצאים לדרך!')).then(steady).then(()=>START9.step(1)).then(setOff).catch(e=>{console.error(e);START9.fail('אופס, משהו השתבש. מנסים שוב?')});
}
