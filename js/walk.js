// walk.js: walking around the city on foot: what you cannot walk through, the person you play and the hidden stars
// ---------- walls (filled in while world.js builds the blocks) ----------
const WALLS={};
const CELL=9,_cell=(x,z)=>Math.floor(x/CELL)+'_'+Math.floor(z/CELL);
// a wall is known in every cell that it touches, with room for somebody who walks beside it
const wallsAdd=(c,e)=>{e=(e===undefined?Math.hypot(c.w||0,c.d||0)+(c.r||0)+Math.max(c.rx||0,c.rz||0):e)+1.6;for(let j=Math.floor((c.z-e)/CELL);j<=Math.floor((c.z+e)/CELL);j++)for(let i=Math.floor((c.x-e)/CELL);i<=Math.floor((c.x+e)/CELL);i++){const k=i+'_'+j;(WALLS[k]||(WALLS[k]=[])).push(c)}};
// h: how high it is; people can stand on low things. ry: how it is turned
function wall(x,z,w,d,h=9,ry=0){const c={x,z,w:w/2,d:d/2,h};if(ry){c.c=Math.cos(ry);c.s=Math.sin(ry)}wallsAdd(c)}
function pole(x,z,r,h=5){wallsAdd({x,z,r,h})}
function lakeWall(x,z,rx,rz){wallsAdd({x,z,rx,rz,h:9})}
const _in=(c,x,z,r)=>{
  let dx=x-c.x,dz=z-c.z;
  if(c.rx)return (dx/(c.rx+r))**2+(dz/(c.rz+r))**2<1;
  if(c.r)return dx*dx+dz*dz<(c.r+r)**2;
  if(c.s){const q=dx*c.c-dz*c.s;dz=dx*c.s+dz*c.c;dx=q}
  const qx=Math.max(0,Math.abs(dx)-c.w),qz=Math.max(0,Math.abs(dz)-c.d);return qx*qx+qz*qz<r*r||(qx===0&&qz===0);
};
const NOWALLS=[],wallsAt=(x,z)=>WALLS[_cell(x,z)]||NOWALLS;
const onPier=(x,z)=>pondB&&x>pondB.x+20.5+12.3&&x<pondB.x+20.5+18&&Math.abs(z-pondB.z-20.5)<1.05;
function footBlocked(x,z,y,r=.38){
  if(room)return roomBlocked(x,z,y,r);
  if((x<1||z<1||x>W-1||z>W-1)&&!(z<1.5&&landWalk(x,z))&&!beyond(x,z))return true;
  if(RIVER&&RIVER.wet(x,z,r))return true;
  if(groundH(x,z)-y>.6)return true;
  const pier=onPier(x,z);
  return wallsAt(x,z).some(c=>!c.step&&y<c.h-.2&&!(c.rx&&pier)&&_in(c,x,z,r));
}
// height of the ground under a walking person at height y
function footH(x,z,y){
  if(room)return roomH(x,z,y);
  if(x<1.5||z<1.5||x>W-1.5||z>W-1){
    if(onStation(x,z))return .5;if(onPier2(x,z))return .49;
    if(z>W-1){const g=beachH(z);for(const c of wallsAt(x,z))if(c.h<1&&y>=c.h-.2&&_in(c,x,z,.1))return c.h;return g}
  }
  if(z<0)return landFoot(x,z,y);
  if(RIVER){const h=RIVER.height(x,z);if(h!==null)return h}
  if(stuntB){const g=groundH(x,z,1);if(g>.05)return g}
  if(onPier(x,z))return .97;
  let h=NET.carD(x,z)>0?0:NET.streetD(x,z)>0?.26:blockAt(x,z)?.31:.28;
  for(const c of wallsAt(x,z))if(c.step?_in(c,x,z,.1):c.h<2&&!(c.w<.3||c.d<.3)&&y>=c.h-.2&&_in(c,x,z,.1))h=Math.max(h,c.h);
  return h;
}
function landFoot(x,z,y){let h=NET.carD(x,z)<0&&NET.streetD(x,z)>0?.26:blockAt(x,z)?.31:landH(x,z);for(const c of wallsAt(x,z))if(c.step?_in(c,x,z,.1):c.h<2&&!(c.w<.3||c.d<.3)&&y>=c.h-.2&&_in(c,x,z,.1))h=Math.max(h,c.h);return h}
// how far the camera may stand behind the person before a building gets in between
function clearBack(x,z,dx,dz,d){
  if(room)return d;
  for(let s=1;s<=d;s+=.5){const px=x+dx*s,pz=z+dz*s;if(wallsAt(px,pz).some(c=>c.h>3&&!c.step&&!c.rx&&!(c.r<1.5)&&_in(c,px,pz,.35)))return Math.max(1.3,s-.6)}
  return d;
}

// ---------- the person you play ----------
const HEROES=[['boy','הילד עם הכובע'],['girl','הילדה עם הקוקיות'],['curly','הילד המתולתל'],['bob','הילדה עם הקשת'],['mom','אמא'],['dad','אבא'],['grandma','סבתא'],['officer','שוטר'],['officer_f','שוטרת']];
function makeHero(){
  const g=new THREE.Group(),mesh=()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),MAT);m.castShadow=true;return m};
  const body=mesh(),limbs={armL:mesh(),legR:mesh(),legL:mesh()},piv={},armR=new THREE.Group(),am=mesh();
  g.add(body);armR.add(am);g.add(armR);
  for(const k in limbs){piv[k]=new THREE.Group();piv[k].add(limbs[k]);g.add(piv[k])}
  g.visible=false;scene.add(g);
  const cache={};
  return {g,piv,armR,eye:1.75,look(type){
    const l=look(type),q=l.q;
    if(!cache[type]){
      const ix=l.main.index.array,lb=l.main.userData.limb,part=n=>{
        const o=new THREE.BufferGeometry();for(const a of['position','normal','color'])o.setAttribute(a,l.main.attributes[a]);
        const id=[];for(let i=0;i<ix.length;i+=3)if(lb[ix[i]]===n)id.push(ix[i],ix[i+1],ix[i+2]);o.setIndex(id);return o};
      cache[type]=[part(0),part(2),part(3),part(4)];
    }
    const [b,a,r,le]=cache[type];body.geometry=b;limbs.armL.geometry=a;limbs.legR.geometry=r;limbs.legL.geometry=le;am.geometry=l.arm;armR.position.fromArray(q.arm.o);
    for(const [k,y] of[['armL',q.sh],['legR',q.hip],['legL',q.hip]]){piv[k].position.y=y;limbs[k].position.y=-y}
    this.eye=q.sh+.55;this.hip=q.hip;
  },
  // ph: step phase, amp: how wide the steps are (over 1 when running), wave 0..1, sit 0..1
  pose(ph,amp,wave,sit,time,air){
    const s=Math.sin(ph)*amp;
    piv.legR.rotation.z=air?.5:-s*.8+(1.45-0)*sit;piv.legL.rotation.z=air?-.35:s*.8+1.45*sit;
    piv.armL.rotation.set(air?2.1:0,0,air?0:-s*.7);
    armR.rotation.set(wave>0?-2.2+Math.sin(time*10)*.35:air?-2.1:0,0,wave>0||air?0:s*.7);
  },
  // on two wheels: feet (right, left) and hands as angles
  hip:.5,ride(o){piv.legR.rotation.z=o.turn===undefined?1.2:.95+Math.sin(o.turn)*.38;piv.legL.rotation.z=o.stop?.12:o.turn===undefined?1.2:.95-Math.sin(o.turn)*.38;piv.armL.rotation.set(0,0,1.15+o.steer*.12);armR.rotation.set(o.wave?-2.2:0,0,o.wave?0:1.15-o.steer*.12)}};
}

// ---------- stars hidden where only people can go ----------
const STARS=[];let starMesh=null;
function placeStars(){
  const spots=[...parks,pondB,...['school','zoo','toys','library','bakery','grandma'].map(byKey)];
  for(const b of spots){
    const {cx,cz}=b;
    if(b===pondB){STARS.push({x:cx+13.6,z:cz,y:2});continue}
    let p=null;
    for(let n=0;n<200&&!p;n++){const lx=sr(b.r[0]+2,b.r[1]-2),lz=sr(b.r[2]+2,b.r[3]-2),[x,z]=lotAt(b,lx,lz);if(!footBlocked(x,z,.3,1.3)&&(b.type==='park'||Math.abs(lx)>4))p={x,z,y:1.35}}
    {const [x,z]=lotAt(b,b.r[1]-1.5,b.r[3]-1.5);STARS.push(p||{x,z,y:1.35})};
  }
  const s=new THREE.Shape();for(let k=0;k<10;k++){const r=k%2?.3:.62,a=Math.PI*k/5;s[k?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
  const g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:1});g.translate(0,0,-.08);
  starMesh=new THREE.InstancedMesh(g,nglow(new THREE.MeshPhongMaterial({color:'#ffd23f',shininess:80}),'#ffb92e',.75),STARS.length);
  starMesh.frustumCulled=false;starMesh.castShadow=true;scene.add(starMesh);
}
const _so=new THREE.Object3D();
function drawStars(found,time){
  STARS.forEach((s,i)=>{_so.position.set(s.x,s.y+Math.sin(time*2.4+i)*.14,s.z);_so.rotation.y=time*1.8+i;_so.scale.setScalar(found.includes(i)?0:1);_so.updateMatrix();starMesh.setMatrixAt(i,_so.matrix)});
  starMesh.instanceMatrix.needsUpdate=true;
}

// ---------- walls of the pieces that props.js places; positions are relative to the piece ----------
const HOUSESIZE={house_a:[8.9,7.7],house_b:[8.2,7.6],house_c:[7.6,7.9],house_d:[8.9,7.7]};
const PLACEWALLS={// [x,z,width,depth,height] or [x,z,radius,height]
  pizza:[[0,-3,25.4,16.4,9],[7,10.2,.9,1.3],[-7,10.2,.9,1.3]],
  school:[[0,-2.5,31.6,13.4,9],[0,-2.7,10.4,15.8,9],[2.7,6.7,.35,4],[-2.7,6.7,.35,4],[-13.5,10,.25,9],[14.6,10.5,.25,5]],
  vet:[[0,-2.5,25.4,15.4,9],[-9.5,11,1.2,3],[-13.4,10.4,3,3.2,3]],
  library:[[0,-2.7,26.4,15.8,9],[2.9,7.2,.65,6],[-2.9,7.2,.65,6],[5.1,7.2,.65,6],[-5.1,7.2,.65,6]],
  ice:[[0,-2.2,23.4,14.8,9],[2.6,6.9,.3,4],[-2.6,6.9,.3,4],[7.4,10.4,.9,1.3],[-7.4,10.4,.9,1.3]],
  zoo:[[0,-10.5,30.4,9.4,5],[4.6,12,2,2,6],[-4.6,12,2,2,6],[11.4,12,11.4,.4,1.9],[-11.4,12,11.4,.4,1.9],[-9.5,2.5,2.1,9],[8.8,3.5,3,5],[0,6.6,2.7,1.5]],
  fire:[[0,-3.2,26.4,16.8,9]],
  bakery:[[0,-2.5,24.4,15.4,9],[4.1,7.2,.9,2.5],[-4.1,7.2,.9,2.5],[8.5,10.6,.9,1.3],[-11.5,11,.3,4]],
  pool:[[0,-11.5,26.4,9.4,6],[0,6,27,15,3],[15.6,9,.9,1.3],[-15.6,9,.9,1.3]],
  cinema:[[0,-3.5,27.4,17.4,9],[11.6,4.7,3.8,3,9],[-11.6,4.7,3.8,3,9]],
  police:[[0,-2.75,28.4,15.9,9],[4.5,8.2,.42,5],[2.6,8.2,.42,5],[-4.5,8.2,.42,5],[-2.6,8.2,.42,5],[5.9,6.4,.35,5],[-5.9,6.4,.35,5],[12.6,11,.2,8]],
  toys:[[0,-2.7,25.4,15.8,9],[12,4.4,2.2,9],[-12,4.4,2.2,9],[9.8,10.5,1.4,5],[-9.5,10.5,1.4,2.6]],
  park:[[0,0,4.4,3],[8.4,-13.6,.2,5],[6.2,-13.6,.2,5],[8.4,-11.4,.2,5],[-10,-10,3.3,2.9,1.5]],
  stunt:[[10.6,-18.3,9.8,3.2,3],[16.4,16,1.7,5],[6.6,19.2,.6,7],[-6.6,19.2,.6,7],[5.35,-2.2,.4,7],[-5.35,-2.2,.4,7],[-18.4,18.4,.9,1.6],[-16.6,18.6,.9,1.2],[18.4,-18.4,.9,1.6],[18.4,18.5,.9,1.2],[-18.4,-18.4,.9,1.6],[-18.5,-16.6,.9,1.2]]};
// houses with stairs, railings or only a gate in front do not become shops
const NOSHOP={newyork:'a',london:'acg',rome:'be'}[CITYID];let nShop=0;
function propWalls(type,x,z,ry,s,cols){
  // everything is given as seen from the piece itself and turned with it
  const at=(a,b)=>{const q=NET.turn(ry,a,b);return [x+q[0],z+q[1]]},box=(a,b,w,d,h)=>{const [X,Z]=at(a,b);wall(X,Z,w,d,h,ry)},post=(a,b,r,h)=>{const [X,Z]=at(a,b);pole(X,Z,r,h)},all=L=>{for(const q of L)if(q.length===6){const [X,Z]=at(q[0],q[1]);wallsAdd({x:X,z:Z,w:q[2]/2,d:q[3]/2,h:q[4]+.28,step:1,c:Math.cos(ry),s:Math.sin(ry)})}else q.length===5?box(...q):post(...q)},door=(a,b,id,c)=>{const [X,Z]=at(a,b);addDoor(X,Z,ry,id,c)};
  if(type in KT_NEAR.p){
    if(LANDWALLS[type]){all(LANDWALLS[type]);return}
    if(type.startsWith('rh_')){const k=type.slice(3),q=PLAN.mods[k],p=(CITY.c==='ny'||CITY.c==='js')&&k!=='v2';box(0,p?-.75:0,q.w-.1,q.d-(p?1.6:.15),9);if(!p&&nShop++%3===1){door(0,q.d/2,'market');DOORS[DOORS.length-1].house=1}return}
    if(type==='c_fence'||type==='c_guard')box(0,0,6.05,CITY.c==='ln'&&type==='c_fence'?.6:.3,1.1);else if(type==='c_hay')box(0,0,1.7,1.4,1.7);else if(type.startsWith('c_tree')||/^cr_(orange|olive|apple)/.test(type))pole(x,z,.42*s);else if(type==='cr_vines'){box(0,-1.15,5.8,.7,1.6);box(0,1.15,5.8,.7,1.6)}else if(type==='c_sign')pole(x,z,.2);else if(type==='c_gantry'){post(6.5,0,.5,9);post(-6.5,0,.5,9)}else if(type==='c_via'||type==='c_ramp'){if(type==='c_ramp')box(0,0,13.5,5.2,9);else{box(-6.38,0,.9,5.4,9);box(6.38,0,.9,5.4,9)}}
    if(!/^k\d/.test(type))return;
    const m=Object.values(CITY.marks).find(m=>m.k===type);if(m)all(m.w);return;
  }
  if(ST_NEAR&&type in ST_NEAR.p){
    if(type.startsWith('rh_')){const q=PLAN.mods[type.slice(3)];box(0,0,q.w-.1,q.d-.15,q.h);if(!(NOSHOP||'').includes(type.slice(3))&&nShop++%(NOSHOP?3:5)===1){door(0,q.d/2,'market');DOORS[DOORS.length-1].house=1}return}
    if(type==='bollard')pole(x,z,.22,1.1);else if(type==='planter')box(0,0,2.4,1,.95);else if(type==='cafe')pole(x,z,.75,3);else if(type==='stall')box(0,0,2.9,1.5,3);else if(type==='fountain')pole(x,z,4.2,1.2);else if(type==='archway'){box(-2.6,0,.7,1.8,9);box(2.6,0,.7,1.8,9)}else if(type==='wallseg')box(0,0,12.4,1.7,9);
    return;
  }
  if(CITY.map){
    const m=Object.values(CITY.marks).find(m=>m.k===type);if(m){all(m.w);return}
    if(type==='dock'||type==='skyline'||type.startsWith('br_')||type===CITY.harbor.k)return;
    if(type==='st_lamp'){pole(x,z,.26);return}
    if(type==='walltower'){box(0,0,3.8,3.8,9);return}
    if(type==='citygate'){for(const q of[-1,1]){box(q*7.65*s,0,.5*s,2.8*s,9);box(q*11*s,0,3.6*s,1.8*s,9)}return}
    if(type.startsWith('st_')){const r={st_bench:.8,st_kiosk:CITY.c==='pa'?.95:1.35,st_stand:CITY.c==='bp'?.85:1.3,st_metro:1.7,st_extra:.85}[type];pole(x,z,r,type==='st_bench'?.9:3);return}
  }
  const list=PLACEWALLS[type];
  if(PLACEDOOR[type]){
    // the steps in front of the door carry people, and the ring lies on top of them
    const [a,b]=PLACEDOOR[type],top=type==='police'?.72:type==='zoo'?.31:.58;door(a,b,type);DOORS[DOORS.length-1].y=top+.05;
    if(type!=='zoo'){const [X,Z]=at(a,b+(type==='police'?1.9:.85));wallsAdd({x:X,z:Z,w:type==='police'?3.7:2.1,d:type==='police'?2.1:.95,h:top,step:1,c:Math.cos(ry),s:Math.sin(ry)})}
  }
  else if(HOUSESIZE[type])door(DOORX[type]*s,HOUSESIZE[type][1]/2*s,s>1.1?'grandma':'home',s>1.1?null:cols[0]);
  else if(type==='tw_base')door(-2.85,13.1,'market');
  if(PLACES_NEAR.p[type]&&PLACES_NEAR.p[type].walls)all(PLACES_NEAR.p[type].walls);// what only this city has in front of the door
  if(list)all(list);
  else if(HOUSESIZE[type])box(0,0,HOUSESIZE[type][0]*s,HOUSESIZE[type][1]*s,8);
  else if(type==='tw_base')box(0,0,26.3,26.3,20);
  else if(type==='lake')lakeWall(x,z,14.3,11.3);
  else if(type.startsWith('tree')||type==='pine')pole(x,z,.42*s);
  else if(type==='lamp'||type==='tlight')pole(x,z,.3);
  else if(type==='bench')box(0,0,2.4,.9,.85);
  else if(type==='fence')box(0,0,3.5,.2,1.1);
  else if(type==='busstop'){box(0,-1.4,5,.2,2.9);box(0,-.95,3,.6,.95);post(3.35,.15,.12)}// glass at the back, a bench, and the pole of the sign
  else if(type==='palm')pole(x,z,.36);
  else if(type.startsWith('parasol'))pole(x,z,.16,2.4);
  else if(type==='deckchair')box(0,0,1.1,1.6,.6);
  else if(type==='lifeguard')wall(x,z,3.2,3,6);
  else if(type==='kiosk')wall(x,z,4.4,2.9,6);
  else if(type==='surfboards')wall(x,z,3.6,.7,2.8);
  else if(type==='rocks')pole(x,z,1.9*s,1.2);
  else if(type==='station'){
    const st=STATIONS.find(o=>o.x===x&&o.z===z),flip=Math.abs(st.s)>.5;
    for(const lx of[-6.8,-2.6,2.6,6.8])for(const lz of[1.4,-2.6]){const q=stAt(st,lx,lz);pole(q[0],q[1],.2)}
    for(const lx of[-4.7,4.7]){const q=stAt(st,lx,-.5);wall(q[0],q[1],flip?.8:2.6,flip?2.6:.8,1.05)}
  }
  else if(type==='mailbox')pole(x,z,.28,1.7);
  else if(type==='hydrant')pole(x,z,.3,1);
}
// the slide in the parks: up the ladder, over the platform and down; [x,height,z,speed] from the middle of the park
const SLIDE=[[5.4,.3,-12.5,3],[6.2,2.7,-12.5,3],[7.3,2.75,-12.5,3],[7.3,2.8,-11.3,3.4],[7.3,2.6,-10.3,5],[7.3,1.5,-8.7,8],[7.3,.95,-7.5,8],[7.3,.8,-6.6,7],[7.3,.31,-5.2,4]];
