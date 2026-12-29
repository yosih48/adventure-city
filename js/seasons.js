// seasons.js: the four seasons and the Jewish holidays: colours of the trees, decorations, things to collect
const SEASONS={
  spring:{n:'אביב',t:'האביב הגיע!',wx:[['sun',95],['rain',22],['sun',70]],small:['tulips'],leaf:['#ffb3cd','#fff0f5','#b4d96a'],k:.6,grass:[1,1.07,.9],fall:['#ffc4d8','#ffffff','#ff9fc0'],fs:.62},
  summer:{n:'קיץ',t:'הקיץ הגיע!',wx:[['sun',120]],small:['sunflowers','melon','icepop'],leaf:['#7cc24e','#5da84a','#8fc95a'],k:.4,grass:[1.09,1.01,.8]},
  autumn:{n:'סתיו',t:'הסתיו הגיע!',wx:[['sun',80],['rain',32],['sun',60]],small:['leafpile','rake'],leaf:['#f2a231','#e2602b','#dcb63a'],k:.86,grass:[1.12,.98,.74],fall:['#f2a231','#e2602b','#dcb63a','#b5652b'],fs:1.15},
  winter:{n:'חורף',t:'החורף הגיע!',wx:[['sun',70],['rain',45],['sun',45],['snow',70]],small:['anemones','mushrooms','sled'],leaf:['#93805f','#738055','#a58d6b'],k:.5,grass:[.92,.98,1]}};
const HOLIDAYS={
  rosh:{n:'ראש השנה',g:'שנה טובה ומתוקה!',big:'rosh',small:['shofar'],item:'pomegranate',it:'רימונים',all:'הרימונים',c:['#d92b3a','#ffc62e'],r:1.9},
  sukkot:{n:'סוכות',g:'חג סוכות שמח!',big:'sukkah',small:['lulav'],item:'lulav',it:'לולבים',all:'הלולבים',c:['#3fae5a','#ffd23f'],r:0},
  hanukkah:{n:'חנוכה',g:'חג חנוכה שמח!',big:'menorah',small:['dreidel'],item:'donut',it:'סופגניות',all:'הסופגניות',c:['#2f6fe0','#ffd23f'],r:1.9},
  tubishvat:{n:'ט״ו בשבט',g:'חג לאילנות!',big:'fruits',small:['almond'],item:'orange_',it:'תפוזים',all:'התפוזים',c:['#ff8fb8','#fff6fa'],r:1.9},
  purim:{n:'פורים',g:'חג פורים שמח!',big:'purim',small:['grogger','hamantash'],item:'hamantash',it:'אוזני המן',all:'אוזני ההמן',c:['#8a5cc2','#ff9430'],r:1.9},
  pesach:{n:'פסח',g:'חג פסח שמח!',big:'pesach',small:['frog'],item:'matza',it:'מצות',all:'המצות',c:['#2f86c8','#f0cf72'],r:1.9},
  atzmaut:{n:'יום העצמאות',g:'יום הולדת לישראל!',big:'flagpole',small:['handflag'],item:'handflag',it:'דגלים',all:'הדגלים',c:['#1f55c4','#ffffff'],r:1.4},
  shavuot:{n:'שבועות',g:'חג שבועות שמח!',big:'shavuot',small:['wheat_','cake'],item:'cake',it:'עוגות גבינה',all:'עוגות הגבינה',c:['#ffffff','#3fae5a'],r:1.9}};
const SEAORDER=['spring','summer','autumn','winter'],HOLORDER=['rosh','sukkot','hanukkah','tubishvat','purim','pesach','atzmaut','shavuot'];
// ---------- which day is it ----------
const seasonOf=d=>['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][d.getMonth()];
function hebDate(d){try{const p=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long'}).formatToParts(d);return [p.find(q=>q.type==='month').value,+p.find(q=>q.type==='day').value]}catch(e){return ['',0]}}
// a holiday starts a few days early, so there is time to enjoy the decorations
function holidayOf(d){
  const [m,k]=hebDate(d);
  if(m==='Elul'&&k>=22||m==='Tishri'&&k<=9)return 'rosh';if(m==='Tishri'&&k<=23)return 'sukkot';
  if(m==='Kislev'&&k>=20||m==='Tevet'&&k<=3)return 'hanukkah';if(m==='Shevat'&&k>=8&&k<=16)return 'tubishvat';
  if((m==='Adar'||m==='Adar II')&&k<=16)return 'purim';if(m==='Nisan'&&k<=22)return 'pesach';if(m==='Iyar'&&k<=6)return 'atzmaut';if(m==='Sivan'&&k<=7)return 'shavuot';return null;
}
function nextHoliday(d){for(let i=1;i<380;i++){const h=holidayOf(new Date(d.getFullYear(),d.getMonth(),d.getDate()+i,12));if(h)return h}return null}
// how many candles are lit tonight; outside the holiday all eight
function candles(d){for(let i=0;i<8;i++){const [m,k]=hebDate(new Date(d.getFullYear(),d.getMonth(),d.getDate()-i,12));if(m==='Kislev'&&k===24)return Math.max(1,Math.min(8,i+1))}return 8}

function makeSeasons(G){
  const {$,S,F,sfx,tone,burst,toast}=G,pal0=palOf(HOLIKIT),cache={},NOW=new Date();
  const geo=(k,swap)=>{const key=k+JSON.stringify(swap||'');if(cache[key])return cache[key];let p=pal0;if(swap){p=pal0.slice();for(const h in swap)p[HOLIKIT.pal.indexOf(h)]=new THREE.Color(swap[h])}return cache[key]=unpack(HOLIKIT,HOLIKIT.p[k].body,p)};
  if(!SEASONS[S.sea])S.sea='auto';if(S.hol!=='none'&&!HOLIDAYS[S.hol])S.hol='auto';
  const season=()=>S.sea==='auto'?seasonOf(NOW):S.sea,holiday=()=>S.hol==='auto'?holidayOf(NOW):S.hol==='none'?null:S.hol;
  // ---------- places for decorations ----------
  const small=[],big=[],free=(x,z,r)=>!footBlocked(x,z,.3,r)&&!DOORS.some(d=>(d.x-x)**2+(d.z-z)**2<(r+3)**2)&&!SNOWMEN.some(s=>(s.x-x)**2+(s.z-z)**2<6)&&!STARS.some(s=>(s.x-x)**2+(s.z-z)**2<5)&&!stopNear(x,z,5);
  const far=(L,x,z,r)=>!L.some(q=>(q.x-x)**2+(q.z-z)**2<r*r);
  const find=(L,b,r,gap,a=4)=>{for(let q=0;q<50;q++){const [x,z]=lotAt(b,rnd(b.r[0]+a*.6,b.r[1]-a*.6),rnd(b.r[2]+a*.6,b.r[3]-a*.6));if(free(x,z,r)&&far(big,x,z,5)&&far(L,x,z,gap)){L.push({x,z,y:.3,ry:b.ry});return true}}return false};
  for(const b of blocks)if(b.type==='park'||b.type==='pond')find(big,b,2.5,12,5)||find(big,b,2,12,4);
  for(const x of[PIERX+11,rc(2)+30,rc(6)+22])for(let q=0;q<30;q++){const z=W+rnd(13,30),X=x+rnd(-7,7);if(!footBlocked(X,z,.1,2.6)){big.push({x:X,z,y:0,ry:Math.PI});break}}
  for(const b of blocks){const n={park:7,pond:5,home:2,tower:2,place:1}[b.type]||0;for(let k=0;k<n;k++)find(small,b,.75,5,2.6)}
  // ---------- sets of instances, only those near the camera are drawn ----------
  let sets=[],moving=[],items=[],itemM=null,lastX=1e9,lastZ=1e9,cur={s:null,h:null},walls=[];
  const _o=new THREE.Object3D(),_c=new THREE.Color();
  function add(k,list,view,swap,mat=MAT,shadow=true){if(!list.length)return null;const m=new THREE.InstancedMesh(geo(k,swap),mat,list.length);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;m.count=0;scene.add(m);const q={m,list,view};sets.push(q);lastX=1e9;return q}
  function put(m,i,q,dy=0,ry=q.ry,s=q.s||1){_o.position.set(q.x,q.y+dy,q.z);_o.rotation.set(0,ry,0);_o.scale.setScalar(s);_o.updateMatrix();m.setMatrixAt(i,_o.matrix)}
  function redraw(cam){
    const x=cam.position.x,z=cam.position.z;if((x-lastX)**2+(z-lastZ)**2<49)return;lastX=x;lastZ=z;
    for(const s of sets){if(s.live)continue;let n=0;for(const q of s.list)if((q.x-x)**2+(q.z-z)**2<s.view*s.view)put(s.m,n++,q);s.m.count=n;s.m.instanceMatrix.needsUpdate=true}
  }
  function clear(){
    for(const s of sets){scene.remove(s.m);s.m.dispose()}for(const m of moving)scene.remove(m.m||m);sets=[];moving=[];items=[];itemM=null;
    for(const w of walls){const L=WALLS[_cell(w.x,w.z)];if(L){const i=L.indexOf(w);if(i>=0)L.splice(i,1)}}walls=[];
  }
  const block=c=>{wallsAdd(c);walls.push(c)};
  // ---------- leaves, petals and butterflies in the air ----------
  const FALLN=TOUCH?46:80,falls=Array.from({length:FALLN},()=>({x:rnd(0,44),y:rnd(0,13),z:rnd(0,44),r:rnd(0,6),v:rnd(.8,1.7),p:rnd(0,6)})),FMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),WMAT=FMAT.clone();// coloured and plain instances may not share a material
  let fallM=null,fallS=null,wingM2=null;const flies=[];
  function build(s,h){
    clear();cur={s,h};const q=SEASONS[s],H=h&&HOLIDAYS[h];
    // colours
    SEAU.uSeaA.value.set(q.leaf[0]);SEAU.uSeaB.value.set(q.leaf[1]);SEAU.uSeaC.value.set(q.leaf[2]);SEAU.uSeaK.value=q.k;SEAU.uGrass.value.set(...q.grass);if(tuftM)tuftM[0].material.color.setRGB(...q.grass);
    WXPLAN=q.wx;WX.step=WX.step%WXPLAN.length;WX.left=Math.min(WX.left,40);if(S.wx==='auto'&&!WXPLAN.some(p=>p[0]===WX.now)){WX.step=0;WX.left=WXPLAN[0][1];setWeather(WXPLAN[0][0])}
    // small things of the season, and of the holiday between them
    const sz={sunflowers:1.1,icepop:1.35,anemones:1.15,mushrooms:1.1,sled:1.15,shofar:1.5,lulav:1.15,almond:1.1,grogger:1.25,hamantash:1.2,handflag:1.6,cake:1.2,wheat_:1.35,rake:1},mine=small.filter((p,i)=>!H||i%2),theirs=H?small.filter((p,i)=>i%2===0):[];
    q.small.forEach((k,j)=>{const L=mine.filter((p,i)=>k==='rake'?i%3===0:i%q.small.filter(a=>a!=='rake').length===j).map(p=>({...p,s:sz[k]||1,x:p.x+(k==='rake'?1.2:0)}));add(k,L,95)});
    if(q.fall){fallM=new THREE.InstancedMesh(geo('leaf1',{'#e9453e':'#ffffff'}),FMAT,FALLN);falls.forEach((f,i)=>fallM.setColorAt(i,_c.set(q.fall[i%q.fall.length])));fallM.frustumCulled=false;scene.add(fallM);moving.push(fallM);fallS=q.fs}else fallM=null;
    wingM2=null;flies.length=0;if(s==='spring'||s==='summer'){mine.filter((p,i)=>i%3===0).slice(0,16).forEach((p,i)=>flies.push({x:p.x,z:p.z,ph:i*1.9}));wingM2=new THREE.InstancedMesh(geo('wing',s==='spring'?{'#e9453e':'#ff8fc0','#ffc62d':'#ffd9ea'}:null),WMAT,flies.length*2);wingM2.frustumCulled=false;scene.add(wingM2);moving.push(wingM2)}
    if(!H)return;
    const paint={'#e9453e':H.c[0],'#ffc62d':H.c[1]};
    // lamp posts
    add(h==='atzmaut'?'flag_il':'banner',lampList.map(([x,z,ox,oz])=>({x,z,y:SW,ry:Math.atan2(oz,-ox)+Math.PI})),105,h==='atzmaut'?null:paint);
    H.small.forEach((k,j)=>{const L=theirs.filter((p,i)=>i%H.small.length===j).map((p,i)=>({...p,s:sz[k]||1,ph:i*1.3,ry0:p.ry})),e=add(k,L,95);if(e&&(k==='dreidel'||k==='frog')){e.live=k}if(k==='almond')for(const p of L)block({x:p.x,z:p.z,r:.32,h:4})});
    add(H.big,big,230,paint);
    for(const p of big){
      if(H.r)block({x:p.x,z:p.z,r:H.r,h:4});
      else{const f=Math.cos(p.ry)>0?1:-1;for(const [x,z,w,d] of[[0,-1.62,4.4,.2],[-2.12,0,.2,3.3],[2.12,0,.2,3.3]])block({x:p.x+x*f,z:p.z+z*f,w:w/2,d:d/2,h:3});block({x:p.x,z:p.z-.5*f,w:1.1,d:.5,h:.87})}
    }
    if(h==='hanukkah'){// the shamash and one candle for every night
      const n=S.hol==='auto'?candles(NOW):8,L=[];for(const p of big){const c=Math.cos(p.ry),q=Math.sin(p.ry),on=[0];for(let i=0;i<n;i++)on.push((i<4?4-i:3-i));for(const k of on){const dx=k*.52;L.push({x:p.x+dx*c,z:p.z-dx*q,y:p.y+(k?3.94:4.28),ph:k*1.7+p.x,ry:p.ry})}}
      const e=add('flame',L,170,null,new THREE.MeshBasicMaterial({vertexColors:true}),false);e.live='flame';
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L.flatMap(p=>[p.x,p.y+.2+window.HILL(p.x,p.z),p.z]),3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:GLOWTEX,color:'#ffb04a',size:2.6,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.frustumCulled=false;scene.add(m);moving.push(m);m.userData.glow=true;
    }
    if(h==='atzmaut'){// big flags that wave in the wind
      const m=new THREE.InstancedMesh(geo('bigflag'),new THREE.MeshLambertMaterial({vertexColors:true}),big.length);m.material.onBeforeCompile=s=>{s.uniforms.uT=TUFTU;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat wv=position.x*.32;transformed.z+=sin(position.x*1.9-uT*5.)*.24*wv;transformed.y+=sin(position.x*1.4-uT*4.)*.06*wv;')};m.material.customProgramCacheKey=()=>'bigflag';
      m.frustumCulled=false;m.castShadow=true;big.forEach((p,i)=>put(m,i,{...p,y:p.y+6.9},0,p.ry+.3));scene.add(m);moving.push(m);
    }
    // ten things to collect on the roads
    items=Array.from({length:10},(_,i)=>{for(let n=0;;n++){const c=G.spot();if(n>60||far(items||[],c.x,c.z,30))return {x:c.x,z:c.z,y:c.z>W?.25:.35,got:false,ph:i}}});
    for(let i=0;i<10;i++)for(let n=0;n<60&&items.some((q,j)=>j<i&&Math.hypot(q.x-items[i].x,q.z-items[i].z)<34);n++)Object.assign(items[i],G.spot(),{y:.35});
    itemM=new THREE.InstancedMesh(geo(H.item),MAT,10);itemM.frustumCulled=false;itemM.castShadow=true;scene.add(itemM);moving.push(itemM);got=0;
  }
  let got=0,fwT=1;
  // ---------- fireworks ----------
  const FN=210,fwP=[],fwG=new THREE.BufferGeometry();fwG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(FN*3),3));fwG.setAttribute('color',new THREE.BufferAttribute(new Float32Array(FN*3),3));
  const fwM=new THREE.Points(fwG,new THREE.PointsMaterial({map:GLOWTEX,size:3.4,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));fwM.frustumCulled=false;fwM.visible=false;scene.add(fwM);
  function fireworks(dt,cam,night){
    if(cur.h==='atzmaut'&&night>.5&&!G.room()&&(fwT-=dt)<0){
      fwT=rnd(.9,1.8);const d=new THREE.Vector3();cam.getWorldDirection(d);const l=Math.hypot(d.x,d.z)||1,a=Math.atan2(d.z,d.x)+rnd(-.55,.55),r=rnd(75,110),x=cam.position.x+Math.cos(a)*r,z=cam.position.z+Math.sin(a)*r,y=rnd(32,50),c=pick([[1,.35,.35],[1,.85,.4],[.4,.7,1],[.6,1,.6],[1,.55,.95],[1,1,1]]);
      for(let i=0;i<64;i++){const u=rnd(-1,1),t=rnd(0,6.28),s=Math.sqrt(1-u*u)*13,k=rnd(.75,1);fwP.push({x,y,z,vx:Math.cos(t)*s*k,vy:u*13*k+2,vz:Math.sin(t)*s*k,l:1.7,c})}while(fwP.length>FN)fwP.shift();tone(90,.35,'triangle',.05,.5);tone(1400,.25,'triangle',.012,.5,.12);
    }
    fwM.visible=fwP.length>0&&!G.room();if(!fwP.length)return;const p=fwG.attributes.position,c=fwG.attributes.color;let n=0;
    for(let i=fwP.length-1;i>=0;i--){const q=fwP[i];q.l-=dt;if(q.l<=0){fwP.splice(i,1);continue}q.vy-=6*dt;const k=Math.exp(-dt*.9);q.vx*=k;q.vy*=k;q.vz*=k;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const b=Math.min(1,q.l);p.setXYZ(n,q.x,q.y,q.z);c.setXYZ(n++,q.c[0]*b,q.c[1]*b,q.c[2]*b)}
    fwG.setDrawRange(0,n);p.needsUpdate=c.needsUpdate=true;
  }
  // ---------- hats on the people in the street ----------
  const HATN=170;let hatM=null,hatK=null,hn=0;const HATCOL=['#e9453f','#2f86f0','#3fae5a','#8a5cc2','#ff9430','#ff7fb0'].map(c=>new THREE.Color(c)),_hm=new THREE.Matrix4(),_hq=new THREE.Quaternion(),_hs=new THREE.Vector3(1,1,1),_hp=new THREE.Vector3(),_up2=new THREE.Vector3(0,1,0);
  const hatOf=()=>cur.h==='purim'?'hat_purim':cur.s==='winter'?'hat_wool':cur.s==='summer'?'hat_straw':null;
  // the top of the head of every kind of person
  const topOf=g=>{if(g.userData.top)return g.userData.top;const p=g.attributes.position,l=g.userData.limb;let y=0;for(let i=0;i<p.count;i++)if(!l||!l[i])y=Math.max(y,p.getY(i));let x=0,z=0,n=0;for(let i=0;i<p.count;i++)if((!l||!l[i])&&p.getY(i)>y-.5){x+=p.getX(i);z+=p.getZ(i);n++}return g.userData.top=[x/n,y,z/n]};
  function hatStart(){const k=hatOf();if(k!==hatK){hatK=k;if(hatM){scene.remove(hatM);hatM.dispose();hatM=null}if(k){const w={'#e9453e':'#ffffff'};hatM=new THREE.InstancedMesh(geo(k,k==='hat_purim'?{'#e9453e':'#ffffff','#ffc62d':'#ffe27a'}:w),new THREE.MeshLambertMaterial({vertexColors:true}),HATN);for(let i=0;i<HATN;i++)hatM.setColorAt(i,HATCOL[0]);hatM.frustumCulled=false;hatM.castShadow=true;scene.add(hatM)}}hn=0}
  function hatAt(g,kind,x,y,z,a,ph){if(!hatM||hn>=HATN||(kind+'').startsWith('officer')||hatK!=='hat_purim'&&(ph*7.3)%1>.55)return;const t=topOf(g),c=Math.cos(a),s=Math.sin(a);_hp.set(x+t[0]*c-t[2]*s,y+t[1]-(hatK==='hat_purim'?.12:.2),z+t[0]*s+t[2]*c);_hq.setFromAxisAngle(_up2,-a);_hm.compose(_hp,_hq,_hs);hatM.setMatrixAt(hn,_hm);hatM.setColorAt(hn++,HATCOL[Math.floor(ph*9)%6])}
  function hatEnd(){if(!hatM)return;hatM.count=hn;hatM.visible=hn>0&&!G.room();hatM.instanceMatrix.needsUpdate=true;hatM.instanceColor.needsUpdate=true}
  // ---------- every frame ----------
  function step(dt,time,cam,night){
    const show=!G.room();for(const s of sets)s.m.visible=show&&(s.live||s.m.count>0);for(const m of moving)m.visible=show;fireworks(dt,cam,night);if(!show)return;
    redraw(cam);const cx=cam.position.x,cz=cam.position.z;
    for(const s of sets)if(s.live){let n=0;for(const q of s.list){if((q.x-cx)**2+(q.z-cz)**2>s.view*s.view)continue;
      if(s.live==='dreidel'){_o.position.set(q.x,q.y+.05,q.z);_o.rotation.set(Math.sin(time*2+q.ph)*.14,time*5+q.ph,Math.cos(time*2+q.ph)*.14);_o.scale.setScalar(1.1);_o.updateMatrix();s.m.setMatrixAt(n++,_o.matrix)}
      else if(s.live==='frog'){const f=(time*.7+q.ph)%2.4,j=f<.55?f/.55:-1,y=j<0?0:Math.sin(j*Math.PI)*1.1,k=Math.floor((time*.7+q.ph)/2.4)%2?-1:1,u=(j<0?1:j)*k+(k<0?1:0);put(s.m,n++,q,y,q.ry0+(k<0?Math.PI:0)*0+Math.PI/2*k,1.15);_o.position.x+=(u-.5)*1.6*-1;_o.updateMatrix();s.m.setMatrixAt(n-1,_o.matrix)}
      else{_o.position.set(q.x,q.y,q.z);_o.rotation.set(0,q.ry,Math.sin(time*9+q.ph)*.09);const k=1.15+Math.sin(time*13+q.ph*3)*.12;_o.scale.set(1.15,k,1.15);_o.updateMatrix();s.m.setMatrixAt(n++,_o.matrix)}}
      s.m.count=n;s.m.instanceMatrix.needsUpdate=true}
    for(const m of moving)if(m.userData.glow)m.material.opacity=.25+.6*night;
    if(fallM&&moving.includes(fallM)){const B=44,wr=(a,c)=>{const v=(a-c+B/2)%B;return (v<0?v+B:v)-B/2+c};
      falls.forEach((f,i)=>{f.y-=f.v*dt*(fallS<1?.7:1);if(f.y<.1){f.y=13;f.x=rnd(0,B);f.z=rnd(0,B)}const x=wr(f.x+Math.sin(time*.9+f.p)*1.4+time*.8,cx),z=wr(f.z+Math.cos(time*.7+f.p)*1.2,cz);_o.position.set(x,f.y,z);_o.rotation.set(time*1.4+f.r,f.r+time*.6,Math.sin(time*2+f.p));_o.scale.setScalar((x-cx)**2+(z-cz)**2<9?.001:fallS);_o.updateMatrix();fallM.setMatrixAt(i,_o.matrix)});fallM.instanceMatrix.needsUpdate=true}
    if(wingM2&&flies.length){flies.forEach((f,i)=>{const a=time*.5+f.ph,x=f.x+Math.sin(a*1.3)*2.4,z=f.z+Math.cos(a)*2.2,y=1.5+Math.sin(a*2.7)*.6,w=Math.sin(time*13+i)*.95;for(const s of[0,1]){_o.position.set(x,y,z);_o.rotation.set(-1.25,0,0);_o.rotation.set(0,a+s*Math.PI,0);_o.rotateZ(.25+w*.6);_o.rotateX(-1.2*(s?-1:1));_o.scale.setScalar(1.05);_o.updateMatrix();wingM2.setMatrixAt(i*2+s,_o.matrix)}});wingM2.instanceMatrix.needsUpdate=true}
    if(itemM){const A=G.me();items.forEach((q,i)=>{
      if(!q.got&&!G.paused()&&(q.x-A.x)**2+(q.z-A.z)**2<(G.onFoot()?2.6:7)&&A.y<2.6){q.got=true;got++;sfx.coin();sfx.ring();burst(q.x,1.4,q.z,26);G.addCoins(2);
        if(got===10){G.addCoins(20);setTimeout(()=>{sfx.win();G.tell(`אספתם את כל ${HOLIDAYS[cur.h].all}! +20`);burst(G.me().x,3,G.me().z,110)},700);setTimeout(()=>{if(itemM){got=0;for(const q of items)Object.assign(q,G.spot(),{y:.35,got:false})}},60000)}
        else G.toast(`${HOLIDAYS[cur.h].it}: ${got} מתוך 10  +2`)}
      put(itemM,i,q,.25+Math.sin(time*2.2+i)*.16,time*1.7+i,q.got?.001:cur.h==='sukkot'?1.05:1.6)});itemM.instanceMatrix.needsUpdate=true}
  }
  // ---------- the menu ----------
  let opened=false;
  const nice=()=>{const h=holiday();return h?HOLIDAYS[h].n:'בלי חג'};
  function fill(){
    $('seaT').textContent=`עכשיו: ${SEASONS[season()].n}, ${nice()}`+(S.hol==='auto'&&!holiday()?` · החג הבא: ${HOLIDAYS[nextHoliday(NOW)].n}`:'');
    const row=(id,list,val,set)=>{const L=$(id);L.textContent='';for(const [k,n,pic] of list){const b=document.createElement('button'),i=document.createElement('i'),t=document.createElement('span');if(pic>=0){i.style.backgroundPosition=`${pic/11*100}% 0`;b.append(i)}else b.className='plain';t.textContent=n;b.append(t);if(k===val)b.classList.add('on');b.setAttribute('aria-pressed',k===val);b.onclick=()=>{set(k);sfx.pick();apply(true);fill()};L.append(b)}};
    row('seaL',[['auto','לפי התאריך',-1],...SEAORDER.map((k,i)=>[k,SEASONS[k].n,i])],S.sea,k=>S.sea=k);
    row('holL',[['auto','לפי התאריך',-1],['none','בלי חג',-1],...HOLORDER.map((k,i)=>[k,HOLIDAYS[k].n,i+4])],S.hol,k=>S.hol=k);
  }
  function hello(){const H=cur.h&&HOLIDAYS[cur.h];return H?`${H.g} אוספים ${H.it} ברחובות!`:SEASONS[cur.s].t}
  function apply(speak){const s=season(),h=holiday();if(s===cur.s&&h===cur.h)return;const hc=h!==cur.h;build(s,h);G.save();if(speak){if(hc&&h){sfx.jingle();burst(G.me().x,3,G.me().z,80)}G.tell(hello(),3)}}
  function open(){opened=true;fill();$('seaS').hidden=false;G.pause(true)}
  $('sea').onclick=()=>{if(!opened&&G.canOpen())open()};
  $('seaX').onclick=()=>{opened=false;$('seaS').hidden=true;G.pause(false);sfx.pick()};
  apply(false);
  return {step,hatStart,hatAt,hatEnd,topOf,hatKind:()=>hatOf(),hatGeo:k=>geo(k,{'#e9453e':'#f0434f'}),hello,open,apply,get cur(){return cur},get items(){return cur.h?items:[]},big,small,dots:()=>cur.h?items.filter(q=>!q.got):[]};
}
