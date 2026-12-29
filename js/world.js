// world.js: city layout, merged static meshes, collision and ground height
if(!window.THREE){const g=document.getElementById('go');g.textContent='לא הצלחנו לטעון את המשחק. נסו לרענן';throw new Error('three.js missing')}

const W=WORLD,SW=.26,PLAN=PLANS[CITYID];
const rc=k=>7.5+k*(W-15)/7;// places along the beach
let seed=20261222;
const srnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const sr=(a,b)=>a+srnd()*(b-a);
const spick=a=>a[Math.floor(srnd()*a.length)];
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

const PLACES=[
 {n:'פיצריה',c:'#e63946',k:'pizza'},{n:'בית ספר',c:'#f4a261',k:'school'},{n:'וטרינר',c:'#2a9d8f',k:'vet'},
 {n:'ספרייה',c:'#6a4c93',k:'library'},{n:'גלידרייה',c:'#ff8fab',k:'ice'},{n:'גן חיות',c:'#588157',k:'zoo'},
 {n:'תחנת כיבוי',c:'#d62828',k:'fire'},{n:'מאפייה',c:'#bc6c25',k:'bakery'},{n:'הבית של סבתא',c:'#4ea8de',k:'grandma'},
 {n:'בריכה',c:'#219ebc',k:'pool'},{n:'קולנוע',c:'#3a0ca3',k:'cinema'},{n:'חנות צעצועים',c:'#fb8500',k:'toys'}];
const HOUSE=['#ffadad','#ffd6a5','#fdffb6','#caffbf','#9bf6ff','#a0c4ff','#bdb2ff','#ffc6ff'];
const ROOF=['#c1121f','#e76f51','#6d597a','#355070','#bc4749','#8d5524'];
const DOOR=['#2a9d8f','#ff8c42','#3a86ff','#ef476f','#7b5ea7'];
const ACCENT=['#ef7f5a','#5aa9c9','#7fb069','#c77dab','#e0a84f'];
const LEAVES=[['#4fae5b','#74c96b'],['#3f9d58','#63bd6a'],['#6bb84f','#8fd06a']];
// walls of the realistic look: limestone, brick, painted plaster
const RWALL={pa:['#ece0c8','#e6d8bc','#f0e6d2','#e2d4bb','#eadcc0'],ln:['#c9a27a','#a8604a','#b98a66','#d2b08a','#9a5644','#c09070'],ny:['#a05a44','#b87860','#8a4a3c','#c49a78','#a86a50','#b89080'],bp:['#ecd08e','#e6c2a0','#dfe0c4','#f0e0bc','#d8c0a4','#c9d4cc','#ecd0b8'],rm:['#e2a868','#d8946a','#ecc890','#e0b088','#c98058','#e8c078','#ecd8b0'],ad:['#f0dcb0','#e8c0a0','#d4dcc0','#f2e6c8','#c8d4dc','#ecd0b4','#e0c8b8']};
const TOWER=['#ffcad4','#cde7f0','#fff1c1','#d8f3dc','#e4d9ff','#ffe5d9','#bde0fe'];
if(CITY.walls)TOWER.splice(0,99,...CITY.walls);if(CITY.leaves)LEAVES.splice(0,9,...CITY.leaves);
if(CITY.names)for(const p of PLACES)if(CITY.names[p.k])p.n=CITY.names[p.k];
const SHIRT=['#ef476f','#ffd166','#06d6a0','#118ab2','#f78c6b','#9b5de5','#00bbf9','#f15bb5'];
const HAIR=['#3d2b1f','#f2c14e','#a0522d','#2f2823','#d9a066'];
const SKIN=['#f1c27d','#e0ac69','#c68642','#8d5524','#ffdbac'];

// ---------- layout ----------
// the river bends a little: u runs along it, v across; the water is 92 wide
const RL=PLAN.river&&riverLine(PLAN.river);
const RIVER=PLAN.river?(()=>{
  const col=PLAN.river.dir==='col',{uv,at}=RL,keep=Object.values(PLAN.bridges),isle=PLAN.isle&&[PLAN.bridges[PLAN.isle]+28,28];
  const road=u=>Math.max(...keep.map(k=>7.5-Math.abs(u-k)));
  return {col,keep,uv,at,isle,half:46,has:(x,z,m=0)=>Math.abs(uv(x,z)[1])<46+m,
    // water under somebody on foot: not on a bridge, the quay, the island or its little bridge
    wet(x,z,r){const [u,v]=uv(x,z);if(col&&z<-1)return Math.abs(v)<45.6+r;if(Math.abs(v)>=46+r*.5||u<-1||u>W+1||road(u)>-2.3+r)return false;
      if(isle){const p=u-isle[0],q=v-isle[1];if(Math.abs(p)<13.4-r&&Math.abs(q)<13.4-r||p<=-12.5&&p>-19.5&&Math.abs(q)<2.2-r*.6)return false}return true},
    height(x,z){if(z<0)return null;const [u,v]=uv(x,z);if(Math.abs(v)>=48.5||u<0||u>W)return null;return road(u)>=0?0:isle&&Math.abs(u-isle[0])<14&&Math.abs(v-isle[1])<14?.3:.27},
    dry(x,z){const [u,v]=uv(x,z);return Math.abs(v)>=48.5||road(u)>.6}};
})():null;
// the streets, the lots and the hills (net.js), drawn after the real city (plans.js)
const NET=buildNet(PLAN,W,RL,window.NETPRE),H=NET.H;window.HILL=H;
const slopeAt=(x,z)=>[(H(x+1.2,z)-H(x-1.2,z))/2.4,(H(x,z+1.2)-H(x,z-1.2))/2.4];
// b: a lot with a sight, a special place or a park; cx,cz its middle, ry its direction, r its edges
const blocks=[];
{
  const TY={c_farm:'farm',c_church:'church',c_gas:'gas',c_lake:'clake',park:'park',pond:'pond',stunt:'stunt',luna:'luna',home:'home',flats:'tower'},add=(L,type,o)=>{const b=Object.assign({i:blocks.length,type,cx:L.cx,cz:L.cz,ry:L.ry,r:L.r,x:L.cx-20.5,z:L.cz-20.5,w:41,h:41,door:L.door,maxH:1,L},o);if(b.type==='stunt')b.ramps=rampsOf(b);blocks.push(b);return b};
  const names={park:CITY.park||'פארק',pond:'אגם הברווזים',stunt:'פארק קפיצות',luna:'לונה פארק',c_farm:LAND.farm,c_church:LAND.church,c_gas:'תחנת דלק',c_lake:LAND.lake};
  for(const L of NET.lots){
    const P=PLACES.find(p=>p.k===L.k)||(L.k==='police'?{n:'תחנת משטרה',c:'#3f78d8',k:'police'}:null);
    if(P)add(L,'place',{place:P,name:P.n});else if(CITY.marks&&CITY.marks[L.k])add(L,'mark',{mark:CITY.marks[L.k],name:CITY.marks[L.k].n});else add(L,TY[L.k],{name:names[L.k]});
  }
  if(RIVER&&RIVER.isle){const m=Object.values(CITY.marks).find(m=>m.isle),[cx,cz]=RIVER.at(...RIVER.isle),[dx,dz]=RIVER.at(PLAN.bridges[PLAN.isle],28);add({cx,cz,ry:-Math.PI/2,r:[-14,14,-14,14],door:{x:dx,z:dz}},'mark',{mark:m,name:m.n})}
}
function rampsOf(b){return [[20.5,33,3,9,7,2.8],[5,8,0,8,6,2.4],[36,16,2,8,6,2.4]].map(([rx,rz,d,len,wid,h])=>
      ({x:b.x+rx,z:b.z+rz,d,len,wid,h,fx:Math.round(Math.cos(d*Math.PI/2)),fz:Math.round(Math.sin(d*Math.PI/2))}))}
const places=blocks.filter(b=>b.type==='place');
const parks=blocks.filter(b=>b.type==='park');
const stuntB=blocks.find(b=>b.type==='stunt');
const pondB=blocks.find(b=>b.type==='pond');
const byKey=k=>places.find(b=>b.place.k===k);

// ---------- collision & ground ----------
// a point of a lot, seen from its middle with the front towards +z, on the map; and back
const lotAt=(b,x,z)=>{const q=NET.turn(b.ry,x,z);return [b.cx+q[0],b.cz+q[1]]},lotIn=(b,x,z)=>NET.turn(-b.ry,x-b.cx,z-b.cz);
function blockAt(x,z){
  for(const b of blocks){const dx=x-b.cx,dz=z-b.cz;if(dx*dx+dz*dz>880)continue;const [u,v]=lotIn(b,x,z);if(u>=b.r[0]&&u<=b.r[1]&&v>=b.r[2]&&v<=b.r[3])return b}
  return null;
}
// how high something stands at a point (for the camera and the helicopter), on squares of 2 x 2
const TN=Math.ceil(W/2),TZ=Z0/2,TALL=new Float32Array(TN*(TN-TZ)),tallAt=(x,z)=>x<0||z<Z0||x>=W||z>=W?0:TALL[(Math.floor(z/2)-TZ)*TN+Math.floor(x/2)];
const setTall=(cx,cz,ry,w,d,h)=>NET.cover(cx,cz,ry,[-w/2,w/2,-d/2,d/2],(x,z)=>{if(x>=0&&z>=Z0&&x<W&&z<W){const k=(Math.floor(z/2)-TZ)*TN+Math.floor(x/2);TALL[k]=Math.max(TALL[k],h)}},1.4);
// how deep inside the places where vehicles may go: the streets, the jump park with its way in, and the beach
function driveD(x,z){
  if(inLand(z))return 6;// open country
  let d=NET.carD(x,z);if(stuntB){const [u,v]=lotIn(stuntB,x,z),r=stuntB.r;d=Math.max(d,Math.min(u-r[0],r[1]-u,v-r[2],r[3]+stuntB.L.gap+4-v))}
  return Math.max(d,z-W+1.2);
}
function solid(x,z,r){
  if(inLand(z))return landSolid(x,z,r);
  if(x<r||x>W-r||z>W+43)return true;
  if(z<r)return NET.carD(x,z)<r;// through the gate under the railway
  if(z>W-r+2)return onPier2(x,z)||wallsAt(x,z).some(c=>c.h>.9&&_in(c,x,z,r*.7));
  return driveD(x,z)<r;
}
let lunaB;
function groundH(x,z,foot){
  if(z>W)return beachH(z);if(z<0)return landH(x,z);
  // where a street touches the square of the fair one drives on its raised floor
  if(!foot){if(lunaB===undefined)lunaB=blocks.find(q=>q.type==='luna')||null;if(lunaB&&Math.abs(x-lunaB.cx)<34&&Math.abs(z-lunaB.cz)<34){const [u,v]=lotIn(lunaB,x,z),r=lunaB.r;if(u>r[0]&&u<r[1]&&v>r[2]&&v<r[3])return .31}}
  const b=stuntB;if(!b||Math.abs(x-b.cx)>21||Math.abs(z-b.cz)>21)return 0;
  let h=0;
  for(const r of b.ramps){
    const dx=x-r.x,dz=z-r.z,al=dx*r.fx+dz*r.fz,ac=-dx*r.fz+dz*r.fx;
    if(al>=0&&al<=r.len&&Math.abs(ac)<=r.wid/2)h=Math.max(h,r.h*al/r.len);
  }
  return h;
}

// ---------- geometry builder: many shapes, one mesh, vertex colours ----------
const scene=new THREE.Scene();
// ---------- the hills: everything is counted on flat ground and lifted when it is drawn ----------
{const set=THREE.InstancedMesh.prototype.setMatrixAt;THREE.InstancedMesh.prototype.setMatrixAt=function(i,m){
  set.call(this,i,m);if(this.userData.flat)return;const a=this.instanceMatrix.array,k=i*16,x=a[k+12],z=a[k+14],h=H(x,z);if(!h)return;a[k+13]+=h;
  if(this.userData.lay){const [gx,gz]=slopeAt(x,z);for(let c=0;c<12;c+=4)a[k+c+1]+=gx*a[k+c]+gz*a[k+c+2]}}}// lay: lies on the slope
function liftScene(){for(const o of scene.children){if(!o.visible||o.userData.flat)continue;const e=o.matrixWorld.elements,h=H(e[12],e[14]);if(h)o.traverse(q=>{q.matrixWorld.elements[13]+=h})}}
const MAT=new THREE.MeshLambertMaterial({vertexColors:true});lookGround(MAT,false);
const U={};
{
  const ni=g=>g.index?g.toNonIndexed():g;
  U.box=ni(new THREE.BoxGeometry(1,1,1)).translate(0,.5,0);
  U.cyl=ni(new THREE.CylinderGeometry(.5,.5,1,14)).translate(0,.5,0);
  U.cylc=ni(new THREE.CylinderGeometry(.5,.5,1,18));
  U.cone=ni(new THREE.ConeGeometry(.5,1,12)).translate(0,.5,0);
  U.ico=ni(new THREE.IcosahedronGeometry(.5,1));U.ico.computeVertexNormals();
  U.sph=ni(new THREE.SphereGeometry(.5,14,10));
  const pr=new THREE.CylinderGeometry(1,1,1,3,1,false,Math.PI/2);
  pr.rotateZ(Math.PI/2);pr.translate(0,.5,0);pr.scale(1,1/1.5,1/Math.sqrt(3));
  U.prism=ni(pr);U.prism.computeVertexNormals();
  U.quad=ni(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2));
  const A=[0,0,-.5],B=[1,0,-.5],Cc=[1,1,-.5],D=[0,0,.5],E=[1,0,.5],F=[1,1,.5];
  const wg=new THREE.BufferGeometry();
  wg.setAttribute('position',new THREE.Float32BufferAttribute([A,Cc,B,D,E,F,B,Cc,F,B,F,E,A,B,E,A,E,D,A,D,F,A,F,Cc].flat(),3));
  wg.computeVertexNormals();U.wedge=wg;
}
const _v=new THREE.Vector3(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_m=new THREE.Matrix4(),_nm=new THREE.Matrix3(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_c=new THREE.Color();
class GB{
  constructor(lift=0){this.p=[];this.n=[];this.c=[];this.s=[];this.lift=lift}
  put(g,col,x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0){
    const P=g.attributes.position.array,Nn=g.attributes.normal.array,p=this.p,n=this.n,c=this.c;
    _e.set(rx,ry,rz);_q.setFromEuler(_e);_m.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz));_nm.getNormalMatrix(_m);_c.set(paintOf(col));const sf=SURF[col]||(g===U.quad&&col==='#ffd23f'?7:0);
    for(let i=0;i<P.length;i+=3){
      _v.set(P[i],P[i+1],P[i+2]).applyMatrix4(_m);p.push(_v.x,_v.y+this.lift,_v.z);
      _v.set(Nn[i],Nn[i+1],Nn[i+2]).applyMatrix3(_nm).normalize();n.push(_v.x,_v.y,_v.z);
      c.push(_c.r,_c.g,_c.b);this.s.push(sf);
    }
    return this;
  }
  box(x,y,z,w,h,d,col,ry=0){return this.put(U.box,col,x,y,z,ry,w,h,d)}
  quad(x,y,z,w,d,col,ry=0){return this.put(U.quad,col,x,y,z,ry,w,1,d)}
  geo(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('aSurf',new THREE.Float32BufferAttribute(this.s,1));g.computeBoundingSphere();return g;
  }
  mesh(mat=MAT,cast=true,recv=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=cast;m.receiveShadow=recv;return m}
}
// parts that light up at night (windows, lamp bulbs, marquee bulbs) share one mesh
const GLOW=new THREE.MeshLambertMaterial({vertexColors:true});
const glowGB=new GB(),lampList=[],signMats=[];

// ---------- small props ----------
// trees, lamps, benches and houses are pieces from Blender (see props.js); g is the block's own merged mesh
function tree(g,x,z,s=1,y=SW,kind){
  const r=kind===undefined?srnd():.2,k=srnd()*6.28,z0=s*.95;
  if(r<.42)prop('tree_a',x,y,z,k,z0,spick(LEAVES));
  else if(r<.58)prop('tree_b',x,y,z,k,z0,['#2f8f57','#4fae5b']);
  else if(r<.72)prop('tree_c',x,y,z,k,z0,['#ffb3cf','#ffd0e0']);
  else prop('pine',x,y,z,k,z0);
}
function lamp(x,z,ox,oz){prop(CITY.map?'st_lamp':'lamp',x,SW,z,Math.atan2(oz,-ox));lampList.push([x,z,ox,oz])}
function bench(g,x,z,rot){prop('bench',x,SW,z,rot?-Math.PI/2:Math.PI)}
const HOUSES=['house_a','house_b','house_c','house_d'],DOORX={house_a:-1.9,house_b:0,house_c:-1.7,house_d:-2};
// f: 1 when the door looks towards +z, -1 towards -z
function house(kind,x,z,ry,wall,roof,s=1,h){prop(kind,x,.3,z,ry,s,[wall,kind==='house_d'?spick(HOUSE):roof,spick(DOOR)],srnd()<.75,h)}
// flat slab with rounded corners
const _slabs={};
function slab(g,col,cx,cz,w,d,r,y0,y1,ry=0){
  const key=[w,d,r].join();
  if(!_slabs[key]){
    const a=w/2,b=d/2,s=new THREE.Shape();
    s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);
    s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5);
    const e=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:5});_slabs[key]=(e.index?e.toNonIndexed():e).rotateX(-Math.PI/2);
  }
  g.put(_slabs[key],col,cx,y0,cz,ry,1,y1-y0,1);
}

// ---------- lots: sights, special places, parks ----------
function buildBlock(b){
  const {cx,cz,ry,r}=b,g=new GB(b.L.h||0),at=(x,z)=>lotAt(b,x,z),lh=b.L.h||0,isle=b.mark&&b.mark.isle;
  const put=(t,x,y,z,a=0,s=1,c=[],lit=true)=>{const [X,Z]=at(x,z);prop(t,X,y,Z,ry+a,s,c,lit,lh)},plant=(x,z,s)=>{const [X,Z]=at(x,z);tree(g,X,Z,s,.3)};
  const base=col=>{const [X,Z]=at((r[0]+r[1])/2,(r[2]+r[3])/2);slab(g,col,X,Z,r[1]-r[0],r[3]-r[2],1.4,-1.2,.3,ry)};
  // a paved way from the front to the street
  if(!isle&&b.L.gap!==undefined&&b.L.gap>1&&b.L.gap<40&&b.type!=='stunt'){const [x1,z1]=at(0,r[3]-.4),q=NET.at(b.L.e,b.L.es),d=cz<0?(()=>{let k=.4;while(k<30){const [x,z]=at(0,r[3]+k);if(NET.carD(x,z)>-.15)break;k+=.25}return k})():b.L.gap+4-b.L.e.w/2-b.L.e.sw+.6;if(d>.6){const [x2,z2]=at(0,r[3]+d);b.path=[x1,z1,x2,z2]}}
  if(b.type==='home'||b.type==='place'&&b.place.k==='grandma'){
    const gr=b.type!=='home',s=gr?1.15:1,w=(r[1]-r[0])/2;base('#82cc66');const [X,Z]=at(0,-2);house('house_a',X,Z,ry,gr?'#ffdbe6':spick(HOUSE),gr?'#9d6bd6':spick(ROOF),s,lh);b.maxH=9.5;b.house=[X,Z];
    if(gr)for(let n=0;n<34;n++){const [x,z]=at(sr(r[0]+1.2,r[1]-1.2),sr(5,r[3]-1.4));g.put(U.sph,spick(['#ff006e','#ffbe0b','#fb5607','#8338ec','#ffffff','#f15bb5']),x,.55,z,0,.7,.7,.7)}
    const dx=DOORX.house_a*s;for(let k=0;k<4;k++){const [x,z]=at(dx+(k%2?.14:-.14),r[3]-.8-k*1.05);g.put(U.cyl,'#cfc8b8',x,.3,z,0,.95,.04,.95)}
    for(let x=-w+1.9;x<w-1;x+=3.6){if(Math.abs(x-dx)>2.7)put('fence',x,.3,r[3]-.4);put('fence',x,.3,r[2]+.4,Math.PI)}put('mailbox',dx+1.5,.3,r[3]-.6,0,1,[spick(DOOR)]);
    plant(r[0]+2,r[2]+2.2,.85);plant(r[1]-2,r[2]+2.2,.85);if(gr)b.sign=REAL?{x:0,y:4.35,z:3.2,w:4.4}:{x:0,y:5.15,z:1.35,w:6};
  }else if(b.type==='tower'){
    base('#ece5d6');const fl=3+Math.floor(srnd()*4),cols=[spick(TOWER),spick(ACCENT)],o=Math.floor(srnd()*2);
    put('tw_base',0,.3,0,0,1,cols);for(let k=0;k<fl;k++)put((k+o)%2?'tw_floor_a':'tw_floor_b',0,4.3+k*3.3,0,0,1,cols);put('tw_top',0,4.3+fl*3.3,0,0,1,cols);b.maxH=4.3+fl*3.3+3;for(const x of[-9,9])put('flowerbed',x,.3,15);
  }else if(b.type==='place'){
    const k=b.place.k;base(CITY.map&&k!=='zoo'?'#ece5d6':'#82cc66');
    // the building, its yard and the board for the name come from Blender (places.py)
    const q=REAL&&RH_NEAR.p[k]||PLACES_NEAR.p[k];put(k,0,.3,0);b.sign={x:q.sign[0],y:.3+q.sign[1],z:q.sign[2]+.03,w:q.sign[3]};b.maxH=.3+q.top;
    if(['pizza','library','ice','cinema','vet','police'].includes(k))for(const x of[-14.6,14.6])plant(x,15,.8);
    put('bench',-8,.3,17.4,Math.PI);put('bench',9,.3,17.4,Math.PI);
  }else if(b.type==='park'){
    // fountain, paths, playground and picnic are one piece; the trees change from park to park
    base('#82cc66');put('park',0,.3,0);const set=[];
    for(let n=0;n<60&&set.length<13;n++){const x=sr(-16,16),z=sr(-16,16);if(Math.abs(x)<4||Math.abs(z)<4||x*x+z*z<72||(x>0&&z<0)||(x+9.6)**2+(z-9.4)**2<20||(x+10)**2+(z+10)**2<14||set.some(([a,c])=>(a-x)**2+(c-z)**2<15))continue;set.push([x,z]);plant(x,z,sr(.8,1.1))}
    for(const [x,z,a] of[[-3,12.5,Math.PI/2],[3,12.5,-Math.PI/2],[-12.5,-3,0],[12.5,3,Math.PI]])put('bench',x,.3,z,a);put('flowerbed',8,.3,16.6);put('flowerbed',-8,.3,16.6);b.maxH=8;
  }else if(b.type==='pond'){
    base('#82cc66');put('lake',0,.3,0);for(const [x,z] of[[-15.5,-14.5],[15.5,-14.5],[-16.3,10.6],[16.3,10.6],[0,-16.2]])plant(x,z,sr(.8,1.05));put('bench',-8,.3,16.6,Math.PI);put('bench',8,.3,16.6,Math.PI);
    b.pond={cx,cz,rx:9.9,rz:7.3,y:.45};b.maxH=6;
  }else if(b.type==='mark'){
    const m=b.mark;put(m.k,0,isle?0:.28,0);b.maxH=m.h;if(m.h>40){const [X,Z]=at(-13,18);b.labelAt=[X,8,Z]}
  }else if(['farm','church','gas','clake'].includes(b.type)){put(b.L.k,0,.27,0);b.maxH=b.type==='church'?(CITY.c==='js'?11:19):b.type==='farm'?11:b.type==='gas'?8:4;if(b.type==='clake')b.pond={cx,cz,rx:9,rz:6,y:.45};
  }else if(b.type==='luna'){base('#ece5d6');put('luna',0,0,0);b.maxH=12;b.labelY=25;
  }else if(b.type==='stunt'){base('#ece5d6');put('stunt',0,0,0);b.sign={x:0,y:6.3,z:19.6,w:6.4};b.maxH=10.5}
  if(b.maxH>5&&!['park','pond','farm','gas'].includes(b.type)&&!(b.mark&&/k[12]/.test(b.mark.k)&&b.maxH<11))setTall(cx,cz,ry,r[1]-r[0]-3,r[3]-r[2]-4,b.maxH);
  if(b.path){const [x1,z1,x2,z2]=b.path;strip(g,x1,z1,x2,z2,b.type==='gas'?26:b.type==='farm'?6.6:b.type==='mark'?9:4.4,b.type==='gas'?SOILC.road:cz<0?'#dccba4':'#e2dac8',.3-g.lift*0)}
  if(!g.p.length)return new THREE.Group();const m=g.mesh(MAT,false,true);m.userData.flat=true;return m;
}
// ---------- the houses along the streets ----------
let nHouse=0;
function buildHouses(){
  const KH=['house_a','house_b','house_c','house_d'];
  for(const h of NET.houses){nHouse++;
    if(h.k==='h'){// a small house with a garden
      const k=KH[nHouse%4],[bx,bz]=NET.turn(h.ry,0,-1.4);house(k,h.x+bx,h.z+bz,h.ry,spick(HOUSE),spick(ROOF),1,h.y);const f=(x,z)=>{const q=NET.turn(h.ry,x,z);return [h.x+q[0],h.z+q[1]]};
      for(const x of[-4.4,4.4])if(Math.abs(x-DOORX[k])>2.6){const [a,b]=f(x,h.d/2-.5);prop('fence',a,.27,b,h.ry)}const [a,b]=f(DOORX[k]+1.5,h.d/2-.6);prop('mailbox',a,.27,b,h.ry,1,[spick(DOOR)]);if(srnd()<.6){const [a,b]=f(DOORX[k]-3,h.d/2-1.5);prop('flowerbed',a,.27,b,h.ry)}
      setTall(h.x,h.z,h.ry,9,8,9);continue}
    const w=spick(REAL&&RWALL[CITY.c]||(h.k[0]==='v'&&h.z<0?LAND.walls:TOWER)),a=spick(CITY.awn||DOOR);prop('rh_'+h.k,h.x,.2,h.z,h.ry,1,[w,a],true,h.y);setTall(h.x,h.z,h.ry,h.w,h.d,h.h);
  }
}
// ---------- roads, edges, far scenery ----------
function buildOutskirts(){
  const g=new GB();
  // the river comes from the hills, 4.5 below the streets; quays with railings along the banks
  const E=430,inR=(x,z)=>RIVER&&RIVER.has(x,Math.max(z,Z0),RIVER.col&&z<0?30:5)&&(RIVER.col?z<4:x<4||x>W-4);
  const NF=760,quad4=(p,cl)=>{const k=_c.set(paintOf(cl)),sf=SURF[cl]||0;for(const i of[0,2,1,0,3,2]){g.p.push(p[i][0],-.05,p[i][1]);g.n.push(0,1,0);g.c.push(k.r,k.g,k.b);g.s.push(sf)}};
  const part=(x0,x1,z0,z1,cl)=>{if(x1>x0&&z1>z0)quad4([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],cl)};
  // around a real city the ground is paved as far as the houses go, then come the fields. The north is open country, which ground.js makes
  const land=(x0,x1,z0,z1)=>{const a=Math.max(x0,-150),b=Math.min(x1,W+150),c=Math.max(z0,-22);if(!CITY.map||a>=b||c>=z1)return part(x0,x1,z0,z1,'#7cc36b');part(a,b,c,z1,'#ece5d6');part(x0,a,z0,z1,'#7cc36b');part(b,x1,z0,z1,'#7cc36b');part(a,b,z0,c,'#7cc36b')},far0=W/2-800,far1=W/2+800,FN=Z0-420;
  const col=RIVER&&RIVER.col;
  // left and right of the country and behind it; a river that comes from the north cuts through
  if(!col){part(far0,0,FN,0,'#7cc36b');part(W,far1,FN,0,'#7cc36b');part(0,W,FN,Z0,'#7cc36b')}
  else{const mid=u=>RIVER.at(Math.max(u,Z0),0)[0],st=6;for(let u=FN;u<0;u+=st){const e=Math.min(0,u+st),a0=mid(u),a1=mid(e),cut=(L)=>{// one strip from x0 to x1 (at its two ends), without the country
        const [p0,q0,p1,q1]=L;if(q0<=p0&&q1<=p1)return;if(u<Z0)return quad4([[p0,u],[q0,u],[q1,e],[p1,e]],'#7cc36b');
        const l0=Math.min(q0,0),l1=Math.min(q1,0);if(l0>p0||l1>p1)quad4([[Math.min(p0,l0),u],[l0,u],[l1,e],[Math.min(p1,l1),e]],'#7cc36b');const r0=Math.max(p0,W),r1=Math.max(p1,W);if(r0<q0||r1<q1)quad4([[r0,u],[Math.max(q0,r0),u],[Math.max(q1,r1),e],[r1,e]],'#7cc36b')};
      cut([far0,a0-46.3,far0,a1-46.3]);cut([a0+46.3,far1,a1+46.3,far1])}}
  if(!RIVER)land(far0,far1,0,W);
  else{
    // outside the city it goes on straight
    const m0=RIVER.at(0,0)[col?0:1],m1=RIVER.at(W,0)[col?0:1],ra=m0-46.3,rb=m0+46.3,uA=col?-NF:-E,uEnd=col?W:W+E,mid=u=>u<=0?(col?RIVER.at(Math.max(u,Z0),0)[0]:m0):u>=W?m1:RIVER.at(u,0)[col?0:1],pt=(u,v)=>col?[mid(u)+v,u]:[u,mid(u)+v];
    const seg=(u0,u1,v,w,y0,y1,cl)=>{const [x1,z1]=pt(u0,v),[x2,z2]=pt(u1,v),l=Math.hypot(x2-x1,z2-z1);g.box((x1+x2)/2,y0,(z1+z2)/2,l+.05,y1-y0,w,cl,-Math.atan2(z2-z1,x2-x1))};
    {const wg=new GB(),st=12;for(let u=uA;u<uEnd;u+=st){const e=Math.min(uEnd,u+st),a=pt(u,-46.6),b=pt(e,-46.6),c=pt(e,46.6),d=pt(u,46.6),k=_c.set(paintOf('#3a93d4')),tri=(col?[a,c,b,a,d,c]:[a,b,c,a,c,d]).reverse();for(const q of tri){wg.p.push(q[0],-4.5,q[1]);wg.n.push(0,1,0);wg.c.push(k.r,k.g,k.b);wg.s.push(6)}}const wm=wg.mesh(MAT,false,true);wm.renderOrder=2;wm.userData.flat=true;scene.add(wm)}
    if(col){land(far0,0,0,W);land(W,far1,0,W);const [x]=pt(W,0);g.box(x,-5,W-.35,93,4.9,.5,'#c9c2b4')}
    else{land(far0,0,0,ra);land(far0,0,rb,W);land(W,far1,0,m1-46.3);land(W,far1,m1+46.3,W);land(far0,-E,ra,rb);land(W+E,far1,m1-46.3,m1+46.3)}
    const K9=RIVER.keep;
    for(const sd of[-1,1]){
      if(col)for(let u=-NF;u<0;u+=6)seg(u,u+6,sd*46.6,1.1,-5,.02,'#a99a72');else{seg(-E,0,sd*46.5,.6,-5,-.02,'#c9c2b4');seg(W,W+E,sd*46.5,.6,-5,-.02,'#c9c2b4')}
      for(let u=0;u<W;u+=6){const e=Math.min(W,u+6),c=(u+e)/2;seg(u,e,sd*46.2,.5,-5,.2,'#c9c2b4');if(K9.some(k=>Math.abs(c-k)<12.5))continue;for(const y of[.62,1.2])seg(u,e,sd*46.15,.1,y,y+.1,CITY.rail);for(const q of[0,3]){const [x,z]=pt(u+q,sd*46.15);g.box(x,.2,z,.14,1.1,.14,CITY.rail)}}
    }
  }
  // hedges, with gaps at the railway stations, the motorway and the river; the south side is open to the beach
  const hedge=(x0,x1,z,o)=>{// o: along z instead of x
    const mv=RIVER&&RIVER.at(o&&x0>=0&&z>0?W:0,0)[RIVER.col?0:1],cut=[...(RIVER&&(o?!RIVER.col:RIVER.col)?[[mv-47,mv+47]]:[]),...(o?[]:[[HX-13.6,HX+13.6]])].sort((a,b)=>a[0]-b[0]),put=(a,b)=>{const cl=CITY.map?'#c9c2b4':'#2f7d32',h=CITY.map?.95:1.4,t=CITY.map?.7:1.8;if(b-a>1)o?g.box(z,0,(a+b)/2,t,h,b-a,cl):g.box((a+b)/2,0,z,b-a,h,t,cl)};
    let a=x0;for(const [p,q] of cut){put(a,Math.min(x1,p));a=Math.max(a,q)}put(a,x1)};
  const q0=STATIONS[0].x,q1=STATIONS[1].z;hedge(0,W,-1.3,true);hedge(0,q1-9.5,W+1.3,true);hedge(q1+9.5,W,W+1.3,true);hedge(-2,q0-9.5,-1.3);hedge(q0+9.5,W+2,-1.3);
  for(let n=0;n<(CITY.map?0:230);n++){// around a real city stands more city: placeSights
    const x=sr(-80,W+80),z=sr(-20,W+80);
    if(x>-21&&x<W+21||z>W-6||inR(x,z))continue;
    tree(g,x,z,sr(.9,1.6),0);
  }
  const near=g.mesh(MAT,true,true);near.userData.flat=true;
  const hg=unpack(HILLS,HILLS.p.hills,palOf(HILLS));
  // the hills around the city are drawn apart, so that they also stand around the country
  {const p=hg.attributes.position,q=407/2,f=(-Z0*407/W+q*2+34)/(q*2+34);for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z<q)p.setZ(i,q-(q-z)*f)}p.needsUpdate=true}
  if(RIVER){const p=hg.attributes.position,ix=hg.index.array,k=[];for(let i=0;i<ix.length;i+=3)if(![0,1,2].some(q=>inR(p.getX(ix[i+q])*W/407+W/2,p.getZ(ix[i+q])*W/407+W/2)))k.push(ix[i],ix[i+1],ix[i+2]);hg.setIndex(k)}
  // in twelve slices round the horizon, so that only those in the picture are drawn
  const far=new THREE.Group(),cut=Array.from({length:12},()=>[]);{const p=hg.attributes.position,ix=hg.index.array,cz=(Z0/2)*407/W;for(let i=0;i<ix.length;i+=3){const x=p.getX(ix[i]),z=p.getZ(ix[i]);cut[Math.floor((Math.atan2(z-cz,x)/6.2832+.5)*11.999)].push(ix[i],ix[i+1],ix[i+2])}}
  for(const L of cut)if(L.length){const g=new THREE.BufferGeometry(),map=new Map(),id=L.map(v=>{let k=map.get(v);if(k===undefined)map.set(v,k=map.size);return k});for(const n in hg.attributes){const a=hg.attributes[n],s=a.itemSize,r=new a.array.constructor(map.size*s);for(const [v,k] of map)for(let q=0;q<s;q++)r[k*s+q]=a.array[v*s+q];g.setAttribute(n,new THREE.BufferAttribute(r,s,a.normalized))}g.setIndex(id);const m=new THREE.Mesh(g,MAT);m.renderOrder=2;far.add(m)}
  far.position.set(W/2,0,W/2);far.userData.flat=true;far.scale.x=far.scale.z=W/407;if(CITY.map&&!CITY.tram)far.scale.y=.34;// Paris and New York are flat
  buildClouds(scene);const clouds=cloudM;
  return {near,far,clouds};
}

// ---------- signs ----------
function labelCanvas(text,bg,fg){
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;
  const x=cv.getContext('2d');x.font='800 62px Rubik, Arial, sans-serif';x.direction='rtl';
  const tw=Math.min(500,x.measureText(text).width+70);
  x.beginPath();if(x.roundRect)x.roundRect(256-tw/2,8,tw,112,34);else x.rect(256-tw/2,8,tw,112);
  x.fillStyle=bg;x.fill();x.lineWidth=8;x.strokeStyle='#1d3557';x.stroke();
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,68,440);
  return cv;
}
function addLabels(){
  for(const b of blocks){
    if(!b.name)continue;
    const tex=new THREE.CanvasTexture(labelCanvas(b.name,b.type==='place'?'#ffffff':'#ffd23f','#1d3557'));
    tex.anisotropy=4;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));
    sp.scale.set(13,3.25,1);b.labelAt?sp.position.set(...b.labelAt):sp.position.set(b.cx,b.labelY||b.maxH+4,b.cz);scene.add(sp);
    if(b.sign){
      const sm=new THREE.MeshLambertMaterial({map:tex,transparent:true,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:0});signMats.push(sm);
      const pl=new THREE.Mesh(new THREE.PlaneGeometry(b.sign.w,b.sign.w/4),sm);
      {const [X,Z]=lotAt(b,b.sign.x,b.sign.z);pl.position.set(X,b.sign.y,Z);pl.rotation.y=b.ry}scene.add(pl);
    }
  }
}
// the famous bridge, and the landing stage of the river boats
function placeSights(){
  if(!CITY.map)return;
  if(RIVER){
    const ry=RIVER.col?0:Math.PI/2;for(const q of CITY.bridges){const [x,z]=RIVER.at(q.u,0);prop(q.k,x,0,z,ry)}
    const [du,q]=CITY.dockAt,[dx,dz]=RIVER.at(du,q*46);prop('dock',dx,0,dz,RIVER.col?(q>0?-Math.PI/2:Math.PI/2):(q>0?Math.PI:0));
  }
  if(PLAN.wall){// walls round the old city, a gate over every street that leads in, towers at the corners
    const P=PLAN.wall,L=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/12)),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);prop('walltower',a[0],.2,a[1],ry);
      for(let k=0;k<n;k++){const f=(k+.5)/n,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;L.push([x,z,ry])}}
    for(const [x,z,ry] of L){const e=NET.nearest(x,z,e=>1,9);if(e&&e.d<8.4){if(L.used===e.e||NET.gates.some(g=>Math.hypot(g[0]-e.q[0],g[1]-e.q[1])<20)){continue}NET.gates.push([e.q[0],e.q[1]]);prop('citygate',e.q[0],0,e.q[1],ry,e.e.w<7?.62:.7)}else prop('wallseg',x,.26,z,ry)}
  }
  // more of the city, far behind the railway
  for(let n=0;n<11;n++)for(const o of[0,1]){
    const t=-30+n*60+o*26,far=48+o*52;
    for(const [x,z,r] of[[-far,t,Math.PI/2],[W+far,t,-Math.PI/2]])if(z>-24&&!(RIVER&&Math.abs(RIVER.col?x-RIVER.at(0,0)[0]:z-RIVER.at(x<0?0:W,0)[1])<80)&&z<W-20&&!(CITY.tram&&x<0&&o))prop('skyline',x,-.1,z,r);
  }
}
function buildWorld(){
  const under=m=>{m.renderOrder=2;scene.add(m)};
  buildGround();for(const b of blocks)under(buildBlock(b));buildHouses();buildLines();
  const o=buildOutskirts();placeLights();placeCoast();placeStops();placeSights();placeCountry();buildStreets();plantYards();buildProps();buildLamps();buildCoast();under(o.near);under(o.far);buildShades(scene);buildHalos(scene,lampList);
  addLabels();if(REAL){o.far.visible=false;cloudM.visible=false;RS.build()}
  return o;
}
