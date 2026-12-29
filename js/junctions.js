// junctions.js: who may drive through a crossing. Every way through a crossing knows which other ways it cuts (net.js); a car takes its way when none of those is in use.
// Big crossings also have traffic lights, with a turn in which all cars wait and the people walk across
const TOUCH=matchMedia('(hover:none),(pointer:coarse)').matches,JN=NET.nodes.filter(n=>n.ways.length);
for(const n of JN){n.lit=NET.lit.includes(n);n.locks=[];n.ph=Math.floor(Math.random()*2)*3;n.t=Math.random()*5;n.walking=0;n.hurry=0;n.dirty=true;
  // two groups of streets take turns: the widest one with the street opposite to it, and the others
  if(n.lit){const L=n.sig,m=L.reduce((a,b)=>b.e.w>a.e.w?b:a);let o=null,best=2.2;for(const l of L)if(l!==m){const d=Math.abs(((l.a-m.a)%6.2832+9.4248)%6.2832-3.1416),v=Math.abs(d-3.1416);const w=Math.PI-v;if(3.1416-Math.abs(3.1416-Math.abs(((l.a-m.a)%6.2832+6.2832)%6.2832))>best){best=3.1416-Math.abs(3.1416-Math.abs(((l.a-m.a)%6.2832+6.2832)%6.2832));o=l}}for(const l of L)l.g=l===m||l===o?0:1}}
// between two crossings close to each other lie streets shorter than a car: whoever waits there stands in the way of others. w.tight: the short streets this way passes so closely
for(const n of JN){const L=NET.lanes.filter(l=>l.len<9&&(l.from===n||l.to===n));for(const w of n.ways)w.tight=L.filter(l=>l!==w.from&&l!==w.to&&l.p.some(a=>w.p.some(b=>(a[0]-b[0])**2+(a[1]-b[1])**2<7.8)))}
const LIT=JN.filter(j=>j.lit),legOf=(n,l)=>n.legs.find(q=>q.e===l.e&&q.d===-l.d);// the leg on which lane l comes in
const isGreen=(j,l)=>!j.lit||j.ph===(legOf(j,l).g?3:0);
// ph: 0 the first group goes, 1 yellow, 2 all wait, 3 the others go, 4 yellow, 5 all wait, 6 people go
function stepLights(dt){
  for(const j of LIT){
    j.t+=j.hurry>0&&!j.walking?dt*3.2:dt;j.hurry-=dt;const p=j.ph,empty=!j.locks.length;let nx=p;
    if(p===0||p===3)nx=j.t>6.5?p+1:p;
    else if(p===1||p===4)nx=j.t>1.3?p+1:p;
    else if(p===2)nx=j.t>.5&&empty||j.t>6?3:p;
    else if(p===5)nx=j.t>.5&&empty?6:j.t>6?0:p;
    else{if(j.t>3.2&&!j.late){j.late=true;j.dirty=true}if(j.t>4&&!j.walking||j.t>14)nx=0}
    if(nx!==p){j.ph=nx;j.t=0;j.late=false;j.dirty=true}
  }
}
// the room a vehicle needs, from its middle to its nose
const noseOf=c=>2.6+(c.bus?1.8:c.big||0);
// is there room for the car in the street behind the crossing?
function roomBehind(c,way){
  const n=way.node,to=way.to,need=2*noseOf(c)+2.2;let last=1e9;for(const o of to.cars)last=Math.min(last,o.s-noseOf(o));
  for(const k of n.locks)if(k.way.to===to&&k.c!==c)last=Math.min(last,k.c.path===to?1e9:-2*noseOf(k.c));
  return last>=Math.min(need,to.len-1)||to.cars.length>0&&to.cars.every(o=>o.cur>5)&&last>4;
}
// takes the way if the light is green, no way that cuts it is in use, and there is room behind the crossing
function enterJunction(c,way,P){
  const n=way.node;if(!isGreen(n,way.from))return false;
  // whoever has waited long at a crossing without lights goes next, but holds nobody up while there is no room for him: the others may be the ones who make it
  const w=n.want;if(w&&w!==c){if(w.path&&w.path.to===n&&!w.lock&&w.wants>9){if(w.way&&roomBehind(w,w.way))return false}else n.want=null}
  for(const k of n.locks)if(k.way.hits.has(way.i))return false;
  if(!roomBehind(c,way))return false;
  // somebody stands on the way in a short street: let him out first, but not for ever
  if(!(c.wants>6))for(const l of way.tight)for(const o of l.cars){const q=NET.along(l.p,l.cum,o.s);if(way.p.some(b=>(b[0]-q[0])**2+(b[1]-q[1])**2<7.8))return false}
  const to=way.to;if(Math.abs(P.v)<2&&P.y<3)for(const q of[0,Math.min(8,to.len)]){const a=NET.along(to.p,to.cum,q);if((a[0]-P.x)**2+(a[1]-P.z)**2<16)return false}
  c.lock={way,c};n.locks.push(c.lock);c.wants=0;if(n.want===c)n.want=null;return true;
}
function leaveJunction(c){const L=c.lock,a=L.way.node.locks,i=a.indexOf(L);if(i>=0)a.splice(i,1);c.lock=null}

// ---------- the traffic lights themselves ----------
let lampMesh=null;const POLES=[];
function placeLights(){
  for(const j of LIT)for(const l of j.sig){if(l.e.one&&l.d===1&&!l.e.lane[-1])continue;// nobody comes in here
    const s=l.t+.7,q=NET.at(l.e,l.d>0?s:l.e.len-s),hx=-q[2]*l.d,hz=-q[3]*l.d,o=(l.e.w/2+.95)*NET.LS,x=q[0]-hz*o,z=q[1]+hx*o,ry=-Math.atan2(hz,hx)+(NET.LS<0?Math.PI:0);POLES.push({j,l,x,z,ry});prop('tlight',x,SW,z,ry)}}
const LAMPON=['#ff3b30','#ffc21a','#2fe36b'].map(c=>new THREE.Color(c)),LAMPOFF=['#5a1d22','#57441a','#17472c'].map(c=>new THREE.Color(c));
function buildLamps(){
  const o=new THREE.Object3D(),pt=new THREE.Vector3();
  lampMesh=new THREE.InstancedMesh(new THREE.CircleGeometry(1,16),new THREE.MeshBasicMaterial(),Math.max(1,POLES.length*5));
  lampMesh.frustumCulled=false;lampMesh.userData.flat=true;let n=0;
  for(const p of POLES){
    const h=H(p.x,p.z),put=(lx,y,lz,turn,s)=>{if(NET.LS<0&&Math.abs(turn)<2){lx=-lx;turn+=Math.PI}pt.set(lx,0,lz).applyAxisAngle(o.up,p.ry);o.position.set(p.x+pt.x,h+SW+y,p.z+pt.z);o.rotation.set(0,p.ry+turn,0);o.scale.setScalar(s);o.updateMatrix();lampMesh.setMatrixAt(n,o.matrix);lampMesh.setColorAt(n++,LAMPOFF[0])};
    for(const y of[8.45,7.6,6.75])put(-.27,y,-5.17,-Math.PI/2,.35);
    for(const y of[2.93,2.47])put(0,y,-.4,Math.PI,.19);
  }
  scene.add(lampMesh);
}
function drawLamps(){
  let ch=false;POLES.forEach((p,k)=>{
    const j=p.j;if(!j.dirty)return;ch=true;
    const n=k*5,g=j.ph===(p.l.g?3:0),y=j.ph===(p.l.g?4:1),w=j.ph===6&&!j.late;
    [!g&&!y,y,g].forEach((on,i)=>lampMesh.setColorAt(n+i,(on?LAMPON:LAMPOFF)[i]));
    lampMesh.setColorAt(n+3,(w?LAMPOFF:LAMPON)[0]);lampMesh.setColorAt(n+4,(w?LAMPON:LAMPOFF)[2]);
  });
  if(ch){for(const j of LIT)j.dirty=false;lampMesh.instanceColor.needsUpdate=true}
}

// ---------- people who cross at the lights ----------
const CROSSERS=[];
// a waits beside street l of crossing j; s: 1 on the right when one looks out of the crossing, -1 on the left
const waitSpot=(w,s)=>{const l=w.j.sig[w.k],d=l.t+1.3+w.a,q=NET.at(l.e,l.d>0?d:l.e.len-d),o=s*(l.e.w/2+w.r)*l.d;return [q[0]-q[3]*o,q[1]+q[2]*o]};
function makeCrossers(){
  for(const j of LIT)for(let k=0;k<(TOUCH?3:6);k++){
    const w={j,k:k%j.sig.length,turn:k%2?1:-1,a:Math.random()*1.4,r:.7+Math.random()*.9,sp:rnd(2.8,3.3),late:Math.random()*.7,go:false,jump:0,c:pick(SHIRT),hr:pick(HAIR),p:[0,0,0],still:true};
    const [x,z]=waitSpot(w,-w.turn);w.p=[x,z,0];CROSSERS.push(w);
  }
  return CROSSERS;
}
// they wait at the kerb, walk over when it is their turn, and then go round the corner to the next street
function stepCrossers(dt){
  for(const w of CROSSERS){
    if(!w.go&&w.j.ph===6&&w.still&&w.j.t>w.late&&w.j.t<1.1){w.go=true;w.j.walking++}
    const [tx,tz]=waitSpot(w,w.go?w.turn:-w.turn),dx=tx-w.p[0],dz=tz-w.p[1],l=Math.hypot(dx,dz),st=(w.go?w.sp:1.5)*dt;
    if(l>st){w.p[0]+=dx/l*st;w.p[1]+=dz/l*st;w.p[2]=Math.atan2(dz,dx);w.still=false;continue}
    w.p[0]=tx;w.p[1]=tz;
    if(w.go){w.go=false;w.j.walking--;const n=w.j.sig.length;w.k=(w.k+(w.turn>0?1:n-1))%n;continue}
    w.still=true;const [ox,oz]=waitSpot(w,w.turn);w.p[2]=Math.atan2(oz-tz,ox-tx);// look over the road
  }
}
// pavement height under somebody who may be on the road
const kerbY=w=>{if(w.bus)return w.y;if(!w.j)return beachH(w.p[1]);return NET.carD(w.p[0],w.p[1])>0?.03:SW};
