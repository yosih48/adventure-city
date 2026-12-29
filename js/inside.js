// inside.js: doors in the city and the rooms behind them. The rooms (rooms.js) load in the background after the game
const DOORS=[],RX=3000,RZ=3000;let room=null,doorMesh=null;
// name, who works there, what they say, what happens at the yellow ring
const ROOMINFO={
  pizza:['פיצרייה','dad','רוצים משולש פיצה?','יאמי! פיצה חמה!'],
  school:['בית הספר','mom','בוקר טוב, תלמידים!','1 + 2 = 3, כל הכבוד!'],
  vet:['הווטרינר','mom','בואו ללטף בעדינות','הכלב שמח לראות אתכם!'],
  library:['ספרייה','grandma','ששש... קוראים פה','איזה סיפור יפה!'],
  ice:['גלידרייה','mom','איזה טעם תרצו?','גלידה! איזה כיף!'],
  zoo:['בית הדגים','dad','שלום! בואו לראות דגים','הדגים באים להגיד שלום!'],
  fire:['תחנת הכיבוי','dad','רוצים להיות כבאים?','מוכנים לקריאה!'],
  bakery:['מאפייה','dad','הלחם יצא מהתנור!','לחמנייה חמה! תודה!'],
  grandma:['הבית של סבתא','grandma','בואו, הכנתי עוגיות!','עוגייה של סבתא!'],
  home:['בבית','bob','ברוכים הבאים!','איזו תוכנית מצחיקה!'],
  pool:['בריכת הכדורים','girl','קופצים פנימה!','כדורים בכל מקום!'],
  cinema:['קולנוע','boy','הסרט מתחיל!','איזה סרט מצחיק!'],
  toys:['חנות הצעצועים','curly','אפשר לקפוץ על הטרמפולינה!','גבוה גבוה!'],
  police:['תחנת המשטרה','officer_f','שלום! באתם לעזור לנו?',''],
  market:['מכולת','mom','יש לנו פירות טריים!','תפוח עסיסי! תודה!']};
const PLACEDOOR={pizza:[0,5.2],school:[0,5.2],vet:[0,5.2],library:[0,5.2],ice:[0,5.2],zoo:[3.4,-5.8],police:[0,5.2],fire:[6.4,5.2],bakery:[0,5.2],pool:[0,-6.8],cinema:[0,5.2],toys:[0,5.2]};
// x,z: middle of the door; f: +1 when it opens towards +z, -1 towards -z
function addDoor(x,z,ry,id,wall=null){const nx=Math.sin(ry),nz=Math.cos(ry);DOORS.push({x:x+nx*.85,z:z+nz*.85,ry,nx,nz,wx:x,wz:z,id,wall})}
const roomsReady=id=>REAL?id==='mine'||!!RR.d[id]:typeof ROOMS!=='undefined';
const _rooms={},ROOMMAT=new THREE.MeshBasicMaterial({vertexColors:true});
const RINGMAT=new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.85,depthWrite:false});
const _ringG=new THREE.RingGeometry(.5,.8,28).rotateX(-Math.PI/2);
function buildDoors(){
  doorMesh=new THREE.InstancedMesh(_ringG,RINGMAT,DOORS.length);doorMesh.userData.lay=true;doorMesh.frustumCulled=false;doorMesh.visible=false;doorMesh.renderOrder=1;scene.add(doorMesh);
}
// yellow rings in front of the doors around the person who walks
const _do=new THREE.Object3D();
function drawDoors(on,x,z,time){
  doorMesh.visible=on;if(!on)return;let n=0;
  for(const d of DOORS)if((d.x-x)**2+(d.z-z)**2<3600){if(REAL&&!d.act&&!d.mine&&(d.x-x)**2+(d.z-z)**2<150)RR.load(d.id);_do.position.set(d.x,d.y||.36,d.z);_do.scale.setScalar(1+Math.sin(time*4)*.1);_do.updateMatrix();doorMesh.setMatrixAt(n++,_do.matrix)}
  doorMesh.count=n;doorMesh.instanceMatrix.needsUpdate=true;
}
// the light is painted into the colours, so a room looks the same by day and by night
function roomScene(id,wall){
  if(REAL)return RR.scene(id,wall);
  const key=id+(wall||'');if(_rooms[key])return _rooms[key];
  const D=ROOMS,q=D.p[id],pal=palOf(D);
  if(wall)pal[D.pal.indexOf('#ffe3a3')]=new THREE.Color(wall).lerp(new THREE.Color('#ffffff'),.25);
  D.shade=.16;const g=unpack(D,q.body,pal),c=g.attributes.color.array,n=g.attributes.normal.array,p=g.attributes.position.array;
  const fl=[0,0,0];let fn=0,top=[1,1,1];
  for(let i=0;i<c.length;i+=3){
    const s=(.84+.15*Math.max(0,n[i+1])+.06*Math.max(0,-n[i+1])+.07*n[i+2]+.03*n[i])*(p[i+1]<.06?1:.88+.12*Math.min(1,p[i+1]/1.4));
    c[i]*=s;c[i+1]*=s;c[i+2]*=s;
    if(p[i+1]<.01&&n[i+1]>.9){fl[0]+=c[i];fl[1]+=c[i+1];fl[2]+=c[i+2];fn++}
    if(p[i+1]>5.55&&n[i+1]<-.9)top=[c[i],c[i+1],c[i+2]];
  }
  const grp=new THREE.Group(),host=makePerson(ROOMINFO[id][1]),ring=new THREE.Mesh(_ringG,RINGMAT),shade=new THREE.Mesh(new THREE.CircleGeometry(.5,18).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.22,depthWrite:false}));
  const hs=shade.clone();
  // the floor and the ceiling go on behind the camera, so a tall phone screen never shows the empty space under the room
  const mat=new THREE.Mesh(new THREE.PlaneGeometry(60,14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(fl[0]/fn*.9,fl[1]/fn*.9,fl[2]/fn*.9)}));
  mat.position.set(0,-.01,14.4);
  const up=new THREE.Mesh(new THREE.PlaneGeometry(60,14).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(...top)}));
  up.position.set(0,5.61,14.4);
  host.g.position.set(q.host[0],0,q.host[1]);host.g.rotation.y=-Math.PI/2;hs.position.set(q.host[0],.07,q.host[1]);const spot=id==='toys'?[.7,2.6]:q.spot;ring.position.set(spot[0],.1,spot[1]);// the toy shop has its trampoline on the old place
  grp.add(mat,up,new THREE.Mesh(g,ROOMMAT),host.g,ring,shade,hs);grp.position.set(RX,0,RZ);grp.visible=false;scene.add(grp);
  return _rooms[key]={id,grp,host,ring,shade,walls:q.walls,hostAt:q.host,spot,tramp:q.spot};
}
// walls inside; people can stand on low furniture
const _rin=(c,x,z,r)=>Math.abs(x-c[0])<c[2]/2+r&&Math.abs(z-c[1])<c[3]/2+r;
function roomBlocked(x,z,y,r){
  const lx=x-RX,lz=z-RZ;if(Math.abs(lx)>9.8-r||lz<-7.3+r||lz>7.45)return true;
  return room.walls.some(c=>y<c[4]-.2&&_rin(c,lx,lz,r));
}
function roomH(x,z,y){
  let h=0;const lx=x-RX,lz=z-RZ;
  if(room.id==='toys'&&(lx-room.tramp[0])**2+(lz-room.tramp[1])**2<3.6)h=.72;
  for(const c of room.walls)if(c[4]<1.7&&y>=c[4]-.2&&_rin(c,lx,lz,.1))h=Math.max(h,c[4]);
  return h;
}
