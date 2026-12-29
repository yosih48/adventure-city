// models.js: vehicles, people, coins, markers, cargo and effects
const VMAT=new THREE.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x3a3a3a});lookShiny(VMAT,.025);
// parts that take the colour of the instance keep only their baked shading
function aoTint(g,t){const c=g.attributes.color.array,a=g.userData.ao;for(let i=0;i<t.length;i++)if(t[i]>0&&t[i]<3.5)c[i*3]=c[i*3+1]=c[i*3+2]=a?a[i]:1}
// head and tail lights are unlit, so they glow at night and look normal by day
const LIGHTMAT=new THREE.MeshBasicMaterial({vertexColors:true});
const VEH=[
 {id:'car',n:'מכונית קטנה',need:0,max:30,l:4.4,w:2.2,c:'#ff5d73',eye:[.97,1.65,.42,.5],cargo:[-.44,2.11]},
 {id:'bike',n:'אופניים',need:0,max:15,l:1.8,w:.7,c:'#c23440',eye:[0,0,0,0],cargo:[-.56,.76],two:1},
 {id:'scooter',n:'קטנוע',need:0,max:27,l:2,w:.8,c:'#58b3a4',eye:[0,0,0,0],cargo:[-1,.84],two:1},
 {id:'ice',n:'משאית גלידה',need:25,max:29,l:5.6,w:2.7,c:'#fff0f3',eye:[2.87,1.85,.5,.6],cargo:[-2.2,3.2],tall:1},
 {id:'fire',n:'כבאית',need:60,max:33,l:6.2,w:2.6,c:'#e63946',eye:[3.17,2.0,.55,.6],cargo:[-2.35,2.25],nozzle:[3.82,4.1],siren:1},
 {id:'bus',n:'אוטובוס צהוב',need:100,max:28,l:7.2,w:2.9,c:'#ffc300',eye:[3.66,2.65,.6,.65],cargo:[-1.5,3.28]},
 {id:'police',n:'ניידת משטרה',need:130,max:36,l:4.9,w:2.2,c:'#2563d9',eye:[.82,1.68,.38,.4],cargo:[-1.15,2.18],siren:1},
 {id:'race',n:'מכונית מירוץ',need:160,max:42,l:4.8,w:2.1,c:'#3a86ff',eye:[.47,1.12,.3,.4],cargo:[-1,.86]},
 {id:'tractor',n:'טרקטור',need:210,max:25,l:6.2,w:2.7,c:'#4cb548',eye:[.17,2.62,.4,.4],cargo:[-.72,3.6]},
 {id:'trash',n:'משאית זבל',need:270,max:28,l:6.9,w:2.7,c:'#19b5a5',eye:[3.35,2.13,.44,.4],cargo:[1.9,2.92]},
 {id:'heli',n:'מסוק',need:350,max:32,l:5.6,w:2.6,c:'#2f8ef0',eye:[1.93,2.12,.42,.4],cargo:[-1.3,3.2],fly:1},
 // only for special missions, not in the garage
 {id:'taxi',n:'מונית',need:1e9,hidden:1,max:33,l:4.4,w:2.2,c:'#ffc62e',eye:[.97,1.65,.42,.5],cargo:[-1.3,2.05]},
 {id:'tram',n:'חשמלית',need:1e9,hidden:1,max:19,l:8.6,w:2.6,c:'#ffc62e',eye:[4.4,1.55,.4,.3],cargo:[-3,2]}];

// ---------- models made in Blender ----------
// unpacks a mesh from truck.js, car.js, people.js or walkers.js. pal: palette to use, keep(x,y,z): which triangles to keep
// trams, town buses and trains are the old models in both looks; the realistic one has them without a face and with metal, glass and paint
const FACES={tram:(x,y,z)=>!(x>4.36&&Math.abs(z)<.86&&y>.84&&y<1.94),bus:(x,y,z)=>!(x>3.6&&Math.abs(z)<.86&&(y>1.44&&y<2.3||y>.87&&y<1.26)),loco:(x,y,z)=>!(x>3.02&&Math.abs(z)<.74&&y>1.38&&y<2.53)};
const OLDCODE={'#dfe5ea':40,'#ffc62e':40,'#e23b4a':40,'#ffffff':40,'#fff3dc':40,'#f04545':40,'#c92f2f':40,'#a9dcf7':41,'#3a4350':44,'#7a4a20':44,'#1d3557':44,'#2c3440':45,'#5b6675':45,'#2b2d33':42,'#8f9aa6':43,'#c9d1d9':43};
function oldVeh(k,D,d,pal){if(!REAL)return unpack(D,d,pal);const g=unpack(D,d,pal,FACES[k]),s=g.attributes.aSurf.array;if(D!==COAST_MOVE)g.userData.pal.forEach((c,i)=>{s[i]=k==='bus'&&D.pal[c]==='#a9dcf7'?56:OLDCODE[D.pal[c]]||51});return g}
const palOf=D=>D.pal.map(h=>{const c=new THREE.Color(paintOf(h)),k=D.sight?surfOf(D,h):0;return k===19||k===18||k===31?c.multiplyScalar(1.28):c});
function unpack(D,d,pal,keep){
  const raw=t=>{if(t.buffer)return t.buffer;const s=atob(t),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a.buffer};
  const p=new Int16Array(raw(d.p)),n=new Int8Array(raw(d.n)),c=new Uint8Array(raw(d.c)),ix=new (p.length>196605?Uint32Array:Uint16Array)(raw(d.i));
  const pos=new Float32Array(p.length),nor=new Float32Array(p.length),col=new Float32Array(p.length);
  for(let i=0;i<p.length;i++){pos[i]=p[i]/D.s;nor[i]=n[i]/127}
  c.forEach((k,i)=>pal[k].toArray(col,i*3));
  // the soft shading that Blender baked into every point
  const K=D.shade===undefined?.6:D.shade,ao=d.a&&K?Float32Array.from(new Uint8Array(raw(d.a)),v=>1-K+K*v/255):null;if(ao)for(let i=0;i<ao.length;i++){col[i*3]*=ao[i];col[i*3+1]*=ao[i];col[i*3+2]*=ao[i]}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
  let idx=ix;if(keep){idx=[];for(let i=0;i<ix.length;i+=3){const k=ix[i]*3;if(keep(pos[k],pos[k+1],pos[k+2]))idx.push(ix[i],ix[i+1],ix[i+2])}}
  g.setIndex(new THREE.BufferAttribute((p.length>196605?Uint32Array:Uint16Array).from(idx),1));
  g.setAttribute('aSurf',new THREE.BufferAttribute(Float32Array.from(c,k=>D.sc?D.sc[k]:surfOf(D,D.pal[k])),1));g.userData.ao=ao;
  g.userData.pal=c;g.userData.limb=d.l&&new Uint8Array(raw(d.l));return g;
}
// player vehicles: body, lights, one geometry per eye and four wheels that turn around their own centre
const VMODEL={ice:ICE_TRUCK,car:SMALL_CAR,fire:FIRE_TRUCK,bus:BUS,race:RACE_CAR,police:POLICE_CAR,tractor:TRACTOR,trash:GARBAGE_TRUCK,heli:HELI},_veh={};
// swap: {'#old':'#new'} repaints the model
function vehParts(id,swap={}){
  const key=id+JSON.stringify(swap);if(_veh[key])return _veh[key];
  if(id==='tram'){const T=UB_MOVE,p=palOf(T),body=oldVeh('tram',T,T.p.tram.body,p);body.userData.lights=unpack(T,T.p.tram.glow,p);return _veh[key]={body,beacons:[],eyes:[],spins:[],wheels:[]}}
  if(id==='taxi')swap={'#ff5d73':'#ffc62e','#e23b56':'#e0a010'};
  const D=VMODEL[id==='taxi'?'car':id];
  const q=D.parts,pal=palOf(D);for(const h in swap)pal[D.pal.indexOf(h)]=new THREE.Color(swap[h]);
  const body=unpack(D,q.body,pal);body.userData.lights=unpack(D,q.lights,pal);
  const beacons=['beacon_L','beacon_R'].filter(k=>q[k]).map(k=>unpack(D,q[k],pal));
  return _veh[key]={body,beacons,eyes:q.pupils?[unpack(D,q.pupils,pal,(x,y,z)=>z<0),unpack(D,q.pupils,pal,(x,y,z)=>z>0)]:[],
    spins:['spin_main','spin_tail'].filter(k=>q[k]).map(k=>({geo:unpack(D,q[k],pal),at:q[k].o,main:k==='spin_main'})),
    wheels:['wheel_FL','wheel_FR','wheel_BL','wheel_BR'].filter(k=>q[k]).map((k,i)=>({geo:unpack(D,q[k],pal),at:q[k].o,front:k.includes('_F')}))};
}

const addWheels=(tk,m)=>tk.wheels.map(w=>{const o=new THREE.Mesh(w.geo,VMAT);o.position.fromArray(w.at);o.rotation.order='YZX';o.userData=w;m.add(o);return o});
const rollWheel=(w,v,dt)=>{w.rotation.z=(w.rotation.z-v*dt/w.userData.at[1])%(Math.PI*2)};

// ---------- people ----------
// a person is one body mesh and a right arm that hangs down and turns at the shoulder. shirt and hair colours can be changed
const _looks={},STRIPE='#b98bf0';
function look(type,shirt,hair){
  const key=[type,shirt,hair].join();if(_looks[key])return _looks[key];
  const D=PEOPLE,q=D.people[type],pal=palOf(D);
  if(shirt){pal[D.pal.indexOf(q.shirt)]=new THREE.Color(shirt);if(type==='girl')pal[D.pal.indexOf(STRIPE)]=new THREE.Color(shirt).lerp(new THREE.Color('#ffffff'),.4)}
  if(hair&&q.hair)pal[D.pal.indexOf(q.hair)]=new THREE.Color(hair);
  return _looks[key]={q,pal,main:unpack(D,q.main,pal),arm:unpack(D,q.arm,pal)};
}
function makePerson(...first){
  const g=new THREE.Group(),arm=new THREE.Group(),body=new THREE.Mesh(new THREE.BufferGeometry(),MAT),am=new THREE.Mesh(new THREE.BufferGeometry(),MAT);
  body.castShadow=am.castShadow=true;arm.add(am);g.add(body,arm);
  const p={g,arm,hip:.5,look(...a){const l=look(...a);body.geometry=l.main;am.geometry=l.arm;arm.position.fromArray(l.q.arm.o);p.hip=l.q.hip}};
  p.look(...first);return p;
}
// ducks, ducklings and the kitten come from animals.js
const _animals={};
function animal(k,mat=MAT){const m=new THREE.Mesh(_animals[k]||(_animals[k]=unpack(ANIMALS,ANIMALS.p[k].body,palOf(ANIMALS))),mat);m.castShadow=true;return m}
function makeKitten(){const g=new THREE.Group();g.add(animal('kitten'));return g}

// ---------- walkers on sidewalks (instanced) ----------
// one light mesh per kind of person; the shader swings arms and legs and colours shirt and hair, so a full street stays cheap
const WALKT={value:0},WALKKIND=['girl','dad','bob','boy','mom','curly','grandma'];
function walkShader(m,tint){
  m.onBeforeCompile=s=>{
    s.uniforms.uT=WALKT;
    s.vertexShader='uniform float uT;attribute float iPhase;attribute vec2 aLimb;'+(tint?'attribute vec3 iShirt;attribute vec3 iHair;attribute float aTint;':'')+'\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        if(aLimb.x!=0.){float w=sin(uT*6.+iPhase)*aLimb.x*step(iPhase,99.),c=cos(w),s=sin(w);vec2 q=vec2(transformed.x,transformed.y-aLimb.y);transformed.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c+aLimb.y);}`);
    if(tint)s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
        if(aTint>2.5)vColor*=mix(iShirt,vec3(1.),.4);else if(aTint>1.5)vColor*=iHair;else if(aTint>.5)vColor*=iShirt;`);
  };
  m.customProgramCacheKey=()=>'walk'+tint;return m;
}
function makeWalkers(){
  // people walk round the blocks, one lane for each way, and up and down the streets without cars. How many: by the kind of the street
  const list=[],per={av:11,st:17,nr:22,al:20,pd:7,fa:13,sr:14,br:30},T0=TOUCH?1.9:1;let cop=0;
  const lane=(p,n,sp,closed)=>{if(p.length<8||n<1)return;const q=closed?[...p,p[0]]:p,L={p:q,cum:NET.cumOf(q)};L.len=L.cum[L.cum.length-1];const t0=Math.random(),v=sp/L.len;for(let i=0;i<n;i++){const w={t:t0+(i+Math.random()*.45)/n,s:v,c:pick(SHIRT),hr:pick(HAIR),jump:0};if(++cop%46===0){w.cop=cop%92?'officer':'officer_f';w.c='#5b9bec';w.hr='#2f2018'}list.push({b:L,w})}};
  for(const loop of NET.loops){let n=0;for(const [e] of loop)n+=e.len/per[e.t]/2;for(const [a,back] of[[.62,0],[1.65,1]]){let p=NET.walkPath(loop,a);
      // where a way is cut (the edge of the map, a river) people turn round instead of flying over the gap
      const parts=[];let c=[];for(let i=0;i<p.length;i++){if(c.length&&Math.hypot(p[i][0]-c[c.length-1][0],p[i][1]-c[c.length-1][1])>19){parts.push(c);c=[]}c.push(p[i])}parts.push(c);
      const whole=parts.length===1&&p.length>8&&Math.hypot(p[0][0]-p[p.length-1][0],p[0][1]-p[p.length-1][1])<19;
      for(let q of parts){if(q.length<8)continue;const k=Math.max(1,Math.round(n/2/T0*q.length/p.length));if(whole){if(back)q=q.slice().reverse();lane(q,k,rnd(1.35,2.1),true)}else if(!back)lane([...q,...q.slice(1,-1).reverse()],k,rnd(1.35,2),true)}}}
  for(const e of NET.edges)if(e.t==='pd'&&e.len>24){const go=(o,d)=>{const p=[];for(let s=4;s<e.len-4;s+=2.6){const q=NET.at(e,d>0?s:e.len-s);p.push([q[0]-q[3]*o*d,q[1]+q[2]*o*d])}return p};for(const o of e.w>=8?[1.15,2.5]:[.9])lane([...go(o,1),...go(o,-1)],Math.round(e.len/11/T0),rnd(1.1,1.7),true)}
  for(const w of makeCrossers())list.push({w});
  for(const w of makeBeachFolk())list.push({w});
  for(const w of makeQuayFolk())list.push({w});
  // somebody always waits for the bus
  for(const q of BUSSTOPS)for(let k=0;k<(q.i%3?1:2);k++){const a=k?2.1:-1.9,f=-.1-k*.25;list.push({w:{p:[q.px-q.rz*a+q.rx*f,q.pz+q.rx*a+q.rz*f,Math.atan2(-q.rz,-q.rx)],y:SW+.12,still:true,c:pick(SHIRT),hr:pick(HAIR),jump:0,bus:true}})}
  if(REAL){for(const [t,L] of RS.folk)for(const o of PROPS[t]||[])L.forEach(([a,b],i)=>{const c=Math.cos(o.ry),s=Math.sin(o.ry),x=o.x+a*c+b*s,z=o.z-a*s+b*c,to=t==='kotel'?-1:1;list.push({w:{p:[x,z,Math.atan2(to*c,to*s)+(i%3-1)*.35],y:.3,still:true,c:'#888888',hr:'#2f2018',jump:0,wall:t==='kotel'}})});return RCAST.walkers(list)}
  const pals=new Map([WALKERS,LP_NEAR].filter(Boolean).map(D=>[D,palOf(D)])),mat=walkShader(new THREE.MeshLambertMaterial({vertexColors:true}),true),depth=walkShader(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),false);
  const folk=list.filter(o=>!o.w.cop),own=LOCALS?LOCALS.folk:[],turn=LOCALS?Array.from({length:7*own.length*2},(_,i)=>i%2?own[(i>>1)%own.length]:WALKKIND[(i>>1)%7]):WALKKIND,kinds=[...WALKKIND,...own,'officer','officer_f'].map((k,j)=>{
    const mine=own.includes(k),D=mine?LP_NEAR:WALKERS,who=mine||WALKKIND.includes(k)?folk.filter((o,i)=>turn[i%turn.length]===k):list.filter(o=>o.w.cop===k),q=D.people[k],g=unpack(D,q.main,pals.get(D)),n=who.length;if(mine)g.userData.own='officer';// they wear their own hats
    const si=D.pal.indexOf(q.shirt),hi=q.hair?D.pal.indexOf(q.hair):-1,st=k==='girl'?D.pal.indexOf(STRIPE):-1,limb=[];
    g.userData.limb.forEach(l=>limb.push([0,.5,-.5,-.6,.6][l],l<3?q.sh:q.hip));
    g.setAttribute('aLimb',new THREE.BufferAttribute(new Float32Array(limb),2));
    g.setAttribute('aTint',new THREE.BufferAttribute(Float32Array.from(g.userData.pal,c=>c===si?1:c===hi?2:c===st?3:0),1));
    aoTint(g,g.attributes.aTint.array);
    g.setAttribute('iPhase',new THREE.InstancedBufferAttribute(new Float32Array(n),1));
    for(const a of['iShirt','iHair'])g.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(n*3),3));
    const m=new THREE.InstancedMesh(g,mat,n);m.customDepthMaterial=depth;m.frustumCulled=false;m.castShadow=false;/* they have a soft shade under their feet; real shadows of so many people cost too much */scene.add(m);
    who.forEach((o,i)=>{o.shirt=new THREE.Color(mine?q.shirt:o.w.c);o.hair=new THREE.Color(mine?q.hair||'#ffffff':o.w.hr);o.ph=(i*1.7+j)%6.28;o.sx=o.sz=0});
    return {m,g,who};
  });
  return {list,kinds};
}

// ---------- coins (instanced) ----------
function makeCoins(n){
  const geo=unpack(COINKIT,COINKIT.p.coin,palOf(COINKIT)),mat=new THREE.MeshPhongMaterial({vertexColors:true,emissive:'#6a4500',shininess:90,specular:0x777755});lookShiny(mat,.12);
  mat.customProgramCacheKey=()=>'coin';const m=new THREE.InstancedMesh(geo,mat,n);
  m.frustumCulled=false;m.castShadow=true;scene.add(m);return m;
}

// ---------- mission marker and guide arrow ----------
function makeMarker(){
  const g=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.TorusGeometry(5,.35,8,48),new THREE.MeshBasicMaterial({color:'#ffd23f'}));ring.rotation.x=Math.PI/2;ring.position.y=.25;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(5,5,26,40,1,true),new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=13;
  const arr=new THREE.Mesh(new THREE.ConeGeometry(1.5,3,16),new THREE.MeshLambertMaterial({color:'#ff5d73',emissive:'#5a0010'}));arr.rotation.x=Math.PI;arr.position.y=10;
  g.add(ring,beam,arr);scene.add(g);
  return {g,ring,beam,arr};
}

// ---------- cargo shown on the roof ----------
function makeCargo(){
  const L=c=>new THREE.MeshLambertMaterial({color:c});
  const box=new THREE.Group();
  const bx=new THREE.Mesh(new THREE.BoxGeometry(1.5,.6,1.5).translate(0,.3,0),L('#ffffff'));
  const rib1=new THREE.Mesh(new THREE.BoxGeometry(1.54,.62,.25).translate(0,.3,0),L('#ff5d73'));
  const rib2=new THREE.Mesh(new THREE.BoxGeometry(.25,.62,1.54).translate(0,.3,0),L('#ff5d73'));
  box.add(bx,rib1,rib2);
  const cat=new THREE.Group();
  const crate=new THREE.Mesh(new THREE.BoxGeometry(1.6,1,1.2).translate(0,.5,0),L('#bde0fe'));crate.material.transparent=true;crate.material.opacity=.45;
  const k=makeKitten();k.scale.setScalar(.7);cat.add(k,crate);
  const friend=new THREE.Group();
  const p=makePerson('boy');friend.add(p.g);
  for(const g of[box,cat,friend]){g.visible=false;g.traverse(o=>{if(o.isMesh)o.castShadow=true})}
  return {box,cat,friend,ribs:[rib1,rib2],person:p};
}

// ---------- confetti and ducks ----------
function makeConfetti(n){
  const m=new THREE.InstancedMesh(new THREE.BoxGeometry(.35,.35,.06),new THREE.MeshLambertMaterial({color:'#ffffff'}),n);
  const col=new THREE.Color(),cs=['#ff5d73','#ffd23f','#3a86ff','#2ec4b6','#b388eb'];
  for(let i=0;i<n;i++)m.setColorAt(i,col.set(cs[i%cs.length]));
  m.frustumCulled=false;m.count=0;scene.add(m);return m;
}
function makeDucks(){// mother duck first, the ducklings swim behind her
  if(!pondB)return [];
  return ['duck','drake','drake'].map((n,k)=>{const g=new THREE.Group();g.add(animal(n));g.scale.setScalar(k?1:1.15);scene.add(g);return {g,ph:k*2.1,sp:.25+k*.06}});
}

// ---------- mission props ----------
// materials listed here glow a little at night: game.js sets emissive = base * glow * night
const NIGHTGLOW=[];
function nglow(m,base,k){m.userData.base=new THREE.Color(base);m.userData.glow=k;NIGHTGLOW.push(m);return m}
function makeDuckling(){
  const m=animal('duckling',nglow(new THREE.MeshLambertMaterial({vertexColors:true}),'#ffd23f',.3));
  m.scale.setScalar(1.45);m.visible=false;scene.add(m);return m;
}
// the mesh origin is the bottom of the string, so rotating it sways the balloon around the knot
function makeBalloon(col){
  const g=new GB();
  g.put(U.cyl,'#f1f3f5',0,0,0,0,.05,1.8,.05);
  g.put(U.cone,col,0,1.66,0,0,.3,.26,.3);
  g.put(U.sph,col,0,2.62,0,0,1.56,1.84,1.56);
  const m=new THREE.Mesh(g.geo(),nglow(new THREE.MeshPhongMaterial({vertexColors:true,shininess:80,specular:0x777777}),col,.45));
  m.castShadow=true;m.visible=false;scene.add(m);return m;
}
// a child: one merged body mesh plus a waving arm that can hold an ice cream, and a party hat
const KIDS=[['boy'],['girl'],['curly'],['bob'],['boy','#06d6a0','#1c1a22'],['girl','#f15bb5','#5a3621']];
function makeKid(kind){
  const p=makePerson(...kind);
  // the cone sits in the hand; game.js turns it back upright whatever the arm does
  const cg=new GB();cg.put(U.cone,'#e9c46a',0,.55,0,0,.34,.55,.34,Math.PI);cg.put(U.sph,'#ffafcc',0,.68,0,0,.44,.4,.44);
  const cone=new THREE.Mesh(cg.geo(),MAT);cone.position.set(.06,-.58,.15);cone.scale.setScalar(.72);cone.visible=false;p.arm.add(cone);
  const hg=new GB();hg.put(U.cone,'#ff006e',0,0,0,0,.52,.66,.52);hg.put(U.sph,'#ffd23f',0,.66,0,0,.2,.2,.2);
  const hat=new THREE.Mesh(hg.geo(),MAT);hat.position.set(-.04,2.1,0);hat.rotation.z=.15;hat.visible=false;
  p.g.add(hat);p.g.visible=false;scene.add(p.g);
  return Object.assign(p,{cone,hat});
}
// local +x faces the road
function makeBusStop(){
  const m=new THREE.Mesh(unpack(CITYBUS,CITYBUS.p.busstop.body,palOf(CITYBUS)).rotateY(Math.PI/2),MAT);m.castShadow=true;m.visible=false;scene.add(m);return m;
}
// cartoon flame drawn once on a canvas and shown on camera-facing sprites
const FLAMEMAT=(()=>{
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  const drop=(w,h,col)=>{const b=126,t=b-h;x.beginPath();x.moveTo(64,t);
    x.bezierCurveTo(64+w*.12,t+h*.38,64+w*.5,t+h*.46,64+w*.5,t+h*.74);
    x.bezierCurveTo(64+w*.5,b,64-w*.5,b,64-w*.5,t+h*.74);
    x.bezierCurveTo(64-w*.5,t+h*.46,64-w*.12,t+h*.38,64,t);x.fillStyle=col;x.fill()};
  drop(116,124,'#ff5a1f');drop(84,92,'#ff9f1c');drop(52,58,'#ffe066');
  return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});
})();
function makeFire(){
  const grp=new THREE.Group(),g=new GB();
  for(let k=0;k<3;k++)g.put(U.cylc,'#7f5539',0,.25,0,k*Math.PI/3,.42,2.4,.42,0,Math.PI/2);
  for(let k=0;k<9;k++){const a=k/9*Math.PI*2;g.put(U.sph,'#8d99ae',Math.cos(a)*1.4,.12,Math.sin(a)*1.4,-a,.62,.42,.55)}
  const base=new THREE.Mesh(g.geo(),MAT);base.castShadow=true;
  const flames=[[0,0,2.6,3.4],[-.55,.25,1.7,2.3],[.55,-.2,1.6,2.1]].map(([x,z,w,h])=>{const s=new THREE.Sprite(FLAMEMAT);s.center.set(.5,0);s.position.set(x,.35,z);s.userData={w,h};return s});
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(11,11).rotateX(-Math.PI/2),glowMat('#ff8a3d'));glow.position.y=.32;glow.renderOrder=1;
  grp.add(base,glow,...flames);grp.visible=false;scene.add(grp);
  return {g:grp,base,flames,glow};
}
// rings for the ring race; the last one wears a chequered finish pattern
const RINGGEO=new THREE.TorusGeometry(5.2,.5,10,44);
const CHECKTEX=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');
  x.fillStyle='#ffffff';x.fillRect(0,0,32,32);x.fillStyle='#1d3557';x.fillRect(0,0,16,16);x.fillRect(16,16,16,16);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;return t})();
const checkTex=(u,v)=>{const t=CHECKTEX.clone();t.needsUpdate=true;t.repeat.set(u,v);return t};
const FINISHMAT=new THREE.MeshBasicMaterial({map:checkTex(24,2),transparent:true});
function makeRing(col){
  const mat=new THREE.MeshLambertMaterial({color:col,transparent:true}),m=new THREE.Mesh(RINGGEO,mat);
  m.userData={mat,col:new THREE.Color(col)};m.castShadow=true;m.visible=false;scene.add(m);return m;
}
function makeStartLine(){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(10.5,2.4),new THREE.MeshBasicMaterial({map:checkTex(10,2),polygonOffset:true,polygonOffsetFactor:-2}));
  m.visible=false;scene.add(m);return m;
}
function makeSpray(n){const m=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,6,4),new THREE.MeshBasicMaterial({color:'#9be7ff'}),n);m.count=0;m.frustumCulled=false;scene.add(m);return m}
function makePuffs(n){
  const m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5,0),new THREE.MeshLambertMaterial({color:'#ffffff'}),n),c=new THREE.Color('#9aa3ad');
  for(let i=0;i<n;i++)m.setColorAt(i,c);
  m.count=0;m.frustumCulled=false;scene.add(m);return m;
}
// children looking out of the bus windows (added to the vehicle group)
function makeBusHeads(){// the six children look out of the bus windows
  return [[1.7,1],[1.7,-1],[.55,1],[.55,-1],[-.6,1],[-.6,-1]].map(([x,s],i)=>{
    if(REAL){const p=makePerson(...KIDS[i]);p.sit();const t=RC_VEH.bus.seat,m=new THREE.Group();m.add(p.g);p.g.scale.setScalar(.93);p.g.position.y=t[1]-.40;m.position.set([1.55,.75,-.05][i>>1]+.02,0,s*Math.abs(t[2]));m.rotation.y=-s*.25;m.visible=false;return m}
    const l=look(...KIDS[i]),m=new THREE.Mesh(unpack(PEOPLE,l.q.main,l.pal,(px,y)=>y>1.27).translate(0,-1.7,0),MAT);
    m.scale.setScalar(.62);m.position.set(x,2.42,s*1.34);m.rotation.y=-s*Math.PI/2;m.visible=false;return m;
  });
}
