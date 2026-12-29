// pov.js: the driver's view. The cabin from cockpit.js hangs on the vehicle in place of its outside; game.js calls povStep every frame
const POV={
  car:{at:[-.05,1.8,-.4],paint:['#ff5d73','#e23b56'],hood:true},
  ice:{at:[1.7,2.3,-.4],paint:['#ff8fab','#ff5d73']},
  fire:{at:[1.9,2.35,-.4],paint:['#e63946','#b3202f']},
  bus:{at:[2.5,2.7,-.4],paint:['#ffc92e','#f09d13'],wheel:1.18},
  police:{at:[-.05,1.9,-.4],paint:['#2563d9','#16387f'],hood:true},
  race:{at:[-.1,1.55,-.4],paint:['#3a86ff','#1f5fc9'],hood:true},
  tractor:{at:[-.55,2.55,-.4],paint:['#4cb548','#2f8a3a'],wheel:1.12},
  trash:{at:[2.0,2.35,-.4],paint:['#b6e34b','#19b5a5'],wheel:1.12},
  heli:{at:[.75,2.2,-.4],paint:['#2f8ef0','#1b5fb8']},
  taxi:{at:[-.05,1.8,-.4],paint:['#ffc62e','#e0a010'],hood:true},
  tram:{at:[2.7,2.75,0],paint:['#c9a227','#7a4a20'],wheel:1.1}};
const CABREAL={'#fff0d8':'#7d7a75','#3a4256':'#1d1f23','#262b38':'#141518','#1d3557':'#1a1c20','#bfe6ff':'#a9bfca'},CABLOW={car:1.5,taxi:1.5,police:1.5,race:1.25};
const _cabs={},GHOST=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
const CABMAT=new THREE.MeshPhongMaterial({vertexColors:true,shininess:40,specular:0x222222}),CABGLOW=new THREE.MeshBasicMaterial({vertexColors:true});
function cabin(id){
  if(_cabs[id])return _cabs[id];
  const o=POV[id],D=COCKPIT,pal=palOf(D);
  ['#ff5d73','#e23b56'].forEach((h,i)=>pal[D.pal.indexOf(h)]=new THREE.Color(o.paint[i]));
  const skin=pal.slice();
  if(REAL){// dark plastic and grey cloth as in a true car; only the bonnet keeps the colour of the body
    for(const h in CABREAL)pal[D.pal.indexOf(h)]=new THREE.Color(CABREAL[h]);['#ff5d73','#e23b56'].forEach((h,i)=>pal[D.pal.indexOf(h)]=new THREE.Color(['#34373c','#26282c'][i]));if(CABLOW[id])o.at[1]=CABLOW[id]}
  const mesh=(k,mat=CABMAT)=>new THREE.Mesh(unpack(D,D.p[k],k==='hood'?skin:k.startsWith('toy_')?skin:pal),mat);
  const g=new THREE.Group(),column=new THREE.Group(),wheel=mesh('wheel'),needle=mesh('needle'),charm=mesh('charm');
  g.add(mesh('dash'),mesh('glow',CABGLOW),mesh(D.p['toy_'+id]?'toy_'+id:'toy_car'));if(o.hood){const h=mesh('hood');h.position.y=.13;g.add(h)}
  // the game's own map, zoomed in around the vehicle, on the screen of the dashboard
  const map=new THREE.CanvasTexture(document.getElementById('mini'));map.minFilter=THREE.LinearFilter;map.generateMipmaps=false;map.repeat.set(.42,.247);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.4,.235),new THREE.MeshBasicMaterial({map}));scr.position.set(.918,-.285,.53);scr.rotation.y=-Math.PI/2;g.add(scr);
  column.position.set(.78,-.42,0);column.rotation.z=-.4;column.scale.setScalar(o.wheel||1);column.add(wheel);
  needle.position.set(.852,-.29,-.14);charm.position.set(.79,.19,.42);
  g.add(column,needle,charm);g.position.fromArray(o.at);g.visible=false;
  return _cabs[id]={g,wheel,needle,charm,map,at:o.at,turn:0,speed:0,swing:0,sv:0,n:0};
}
let _cab=null,_ghost=null;
const _pq=new THREE.Quaternion(),_pf=new THREE.Quaternion(),_pe=new THREE.Euler(0,0,0,'YXZ');
// shows the cabin of vehicle id, or goes back to the outside view with id=null
function povShow(id,holder,tilt,body){
  if(!_ghost){_ghost=new THREE.Mesh(body,GHOST);_ghost.castShadow=true;holder.add(_ghost)}// keeps the vehicle's shadow on the road
  if(_cab){_cab.g.visible=false;_cab=null}
  tilt.visible=!id;_ghost.visible=!!id;_ghost.geometry=body;
  if(id){_cab=cabin(id);if(!_cab.g.parent)holder.add(_cab.g);_cab.g.visible=true}
}
function povStep(cam,holder,P,max,dt,time){
  const c=_cab,st=P.steer||0,q=Math.min(1,dt*9),sp=Math.min(1,Math.abs(P.v)/max);
  c.turn+=(st*1.7-c.turn)*q;c.wheel.rotation.x=c.turn;
  if(++c.n%3===0){const r=c.map.repeat,cl=(v,s)=>Math.max(0,Math.min(1-s,v-s/2));c.map.offset.set(cl((P.x+MAPO)/MAPW,r.x),cl(1-P.z/MAPW,r.y));c.map.needsUpdate=true}
  c.speed+=(sp-c.speed)*Math.min(1,dt*5);c.needle.rotation.x=(-120+240*c.speed)*Math.PI/180;
  c.sv+=(-st*sp*.7-c.swing)*dt*30-c.sv*dt*2.2;c.swing+=c.sv*dt;c.charm.rotation.set(c.swing+Math.sin(time*2.3)*.03*(1+sp*2),0,P.pitch*.8);
  // half of the body's tilt, so that jumps and bumps stay gentle on the eyes
  c.g.rotation.set(P.roll*.5,0,P.pitch*.5);c.g.position.set(c.at[0],c.at[1]+Math.sin(time*13)*.005*sp,c.at[2]);
  holder.updateMatrixWorld(true);c.g.getWorldQuaternion(_pq);cam.position.set(0,.08,0);c.g.localToWorld(cam.position);// a little above the middle of the cabin, to see more road
  _pe.set(-.06,-Math.PI/2-st*.1*sp,0);cam.quaternion.copy(_pq).multiply(_pf.setFromEuler(_pe));cam.updateMatrixWorld();
}
