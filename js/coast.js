// coast.js: everything south of the city and around it: beach, sea, pier, railway, and the animals there
const SEAY=-.35,PIERX=rc(4),MAPW=W+62,MAPO=31;// MAPW, MAPO: the part of the world that the small map shows
const beachH=z=>{const d=z-W;return d<34?0:-(d-34)*.065};
const HELIPAD={x:rc(5)+20,z:W+19},LIGHTH={x:104,z:W+112},ISLE={x:429,z:W+104},BUOYS=[[200,W+80],[273,W+118],[349,W+82],[495,W+74],[40,W+76],[330,W+126]];
const STATIONS=[{x:rc(CITY.station||3),z:-6,ry:0},{x:W+6,z:rc(3),ry:-Math.PI/2},{x:-6,z:W+18,ry:Math.PI/2}];
const BEACHGOAL={name:CITY.beach,door:{x:rc(3)+28,z:W+3.4}};
for(const s of STATIONS){s.c=Math.round(Math.cos(s.ry));s.s=Math.round(Math.sin(s.ry))}
const stAt=(s,lx,lz)=>[s.x+lx*s.c+lz*s.s,s.z-lx*s.s+lz*s.c];
const stLoc=(s,x,z)=>[(x-s.x)*s.c-(z-s.z)*s.s,(x-s.x)*s.s+(z-s.z)*s.c];
const onStation=(x,z)=>STATIONS.find(s=>{const [a,b]=stLoc(s,x,z);return Math.abs(a)<8.8&&b>-5.1&&b<5});
const onPier2=(x,z)=>Math.abs(x-PIERX)<1.95&&z>W+30&&z<W+63.6;
// where people may walk outside the city streets
function beyond(x,z){
  if(z>=W-1&&z<W+50&&x>1&&x<W-1)return true;
  return onPier2(x,z)||STATIONS.some(s=>{const [a,b]=stLoc(s,x,z);return Math.abs(a)<8.8&&b>-5&&b<8});
}
// ---------- things that stand still ----------
const COASTR={station:12,lighthouse:13,isle:9,pier:36,rail:8,bridge:8,railcurve:16,bridgecurve:16,kiosk:5,lifeguard:4,palm:4,helipad:6};
const CASTLES=[[rc(1)+28,W+31],[rc(4)+22,W+29],[rc(6)+20,W+31]];
function placeCoast(){
  const r=k=>{const q=Math.sin(k*127.1)*43758.5;return q-Math.floor(q)},put=(t,x,z,ry=0,s=1)=>prop(t,x,Math.max(beachH(z),-1),z,ry,s);
  for(const s of STATIONS)prop('station',s.x,0,s.z,s.ry);
  // the railway: 13.5 long pieces and four round corners; it crosses the water on a bridge
  const NX=Math.round((W-2)/13.5);for(let k=0;k<NX;k++){const x=1+13.5*(k+.5),up=railY(x),wet=RIVER&&RIVER.col&&RIVER.has(x,-13,6);if(up>5.55&&Math.abs(x-HX)<14)prop('c_via',x,0,-13);else if(Math.max(up,railY(x-6.7),railY(x+6.7))>.03&&!wet)prop('c_ramp',x,up-RAILUP,-13);else prop(wet?'bridge':'rail',x,up,-13);prop('bridge',1+13.5*(k+.5),0,W+148)}
  for(let k=0;k<NX+10;k++)for(const x of[-13,W+13]){const z=1+13.5*(k+.5);prop(z>W+32||RIVER&&!RIVER.col&&RIVER.has(x<0?0:W,z,5)?'bridge':'rail',x,0,z,Math.PI/2)}
  prop('railcurve',W-1,0,1);prop('railcurve',1,0,1,Math.PI/2);prop('bridgecurve',W-1,0,W+134,-Math.PI/2);prop('bridgecurve',1,0,W+134,Math.PI);
  prop('pier',PIERX,0,W+30);CITY.harbor?prop(CITY.harbor.k,LIGHTH.x,SEAY+.1,LIGHTH.z,Math.PI,CITY.harbor.s):prop('lighthouse',LIGHTH.x,SEAY+.1,LIGHTH.z);prop('isle',ISLE.x,SEAY+.1,ISLE.z);
  for(const [x,z] of BUOYS)prop('buoy',x,SEAY,z);
  prop('helipad',HELIPAD.x,.02,HELIPAD.z);put('lifeguard',PIERX-34,W+27);put('lifeguard',rc(6)+34,W+27);put('kiosk',PIERX+22,W+11.5);put('kiosk',rc(1)+6,W+11.5);put('surfboards',PIERX-20,W+13);put('surfboards',rc(6)+4,W+13);
  for(let k=0;k<18;k++){const x=14+k*29.3;if(Math.abs(x-PIERX)>5&&Math.abs(x-HELIPAD.x)>9)put('palm',x,W+8.6,r(k)*6,.9+r(k+50)*.3);prop('lamp',x+14,0,W+6.8,0)}
  let n=0;
  for(let k=0;k<58;k++){
    const x=12+(k%29)*18+r(k+9)*7,z=W+(k<29?16:24.5)+r(k+31)*4,near=(q,d)=>Math.hypot(q[0]-x,q[1]-z)<d;
    if(near([PIERX,z],7)||near([HELIPAD.x,HELIPAD.z],11)||CASTLES.some(c=>near(c,6))||near([PIERX-34,W+27],7)||near([rc(6)+34,W+27],7)||near([PIERX+22,W+11.5],9)||near([rc(1)+6,W+11.5],9))continue;
    if(k%4===3){put('deckchair',x,z,Math.PI+r(k)*.6);put('deckchair',x+2,z+.4,Math.PI+r(k+1)*.6)}else put('parasol_'+'abc'[n++%3],x,z,Math.PI+(r(k+3)-.5)*.8);
  }
  for(let k=0;k<5;k++)for(const x of[-3.5,W+3.5])if(k!==1&&k!==2||x>0)put('rocks',x,W+4+k*8.5,r(k+x)*6,1+r(k)*.5);
}
// ---------- sand, sea and foam ----------
const SEAT={value:0};
let foamM=null;
function buildCoast(){
  const D=COAST_LAND,pal=palOf(D),mesh=(k,m)=>{const o=new THREE.Mesh(unpack(D,D.p[k].body,pal),m);o.position.set(W/2,0,W);scene.add(o);return o};
  {const l=mesh('land',MAT);l.receiveShadow=true;l.renderOrder=2}
  scene.children.slice(-1)[0].userData.flat=true;
  const sm=new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x8fb8c8});
  sm.onBeforeCompile=s=>{
    s.uniforms.uT=SEAT;
    Object.assign(s.uniforms,SKYU);s.vertexShader='uniform float uT;varying vec2 vW;varying vec3 vW3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position.xz;transformed.y+=(sin(position.x*.09+uT*1.1)+sin(position.z*.12+uT*.8))*.05;vW3=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='uniform float uT;varying vec2 vW;varying vec3 vW3;\n'+SKYGLSL+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+(viewMatrix*vec4(sin(vW.x*.9+uT*1.7)+sin(vW.x*.37+vW.y*.6-uT*1.3),0.,sin(vW.y*1.1-uT*1.5)+sin(vW.y*.45-vW.x*.5+uT),0.)).xyz*.07);`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      float w=sin(vW.x*.55+sin(vW.y*.7+uT)*1.6)*sin(vW.y*.8-uT*.9+sin(vW.x*.33)*1.4);diffuseColor.rgb*=vec3(.34,.56,.74);diffuseColor.rgb+=smoothstep(.72,.95,w)*.07;`).replace('#include <tonemapping_fragment>',`
      {vec3 V=normalize(vW3-cameraPosition),N=normalize(vec3((sin(vW.x*.9+uT*1.7)+sin(vW.x*.37+vW.y*.6-uT*1.3))*.05,1.,(sin(vW.y*1.1-uT*1.5)+sin(vW.y*.45-vW.x*.5+uT))*.05));vec3 r=reflect(V,N);r.y=abs(r.y);gl_FragColor.rgb=mix(gl_FragColor.rgb,skyIn(r),.02+.3*pow(1.-max(0.,dot(-V,N)),5.));}
      #include <tonemapping_fragment>`);
  };
  mesh('sea',sm).renderOrder=3;
  foamM=mesh('foam',new THREE.MeshLambertMaterial({color:'#ffffff',transparent:true,opacity:.8,depthWrite:false}));
  for(const [t,x,y,z] of[[CITY.beach,PIERX-30,10,W+12],['תחנת רכבת',STATIONS[0].x,9.5,-6],['תחנת רכבת',W+6,9.5,STATIONS[1].z],['תחנת רכבת',-6,9.5,STATIONS[2].z]]){
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(labelCanvas(t,'#ffd23f','#1d3557')),transparent:true}));sp.scale.set(13,3.25,1);sp.position.set(x,y,z);scene.add(sp);
  }
}
const _mv={};let _mpal=null;
// geometry of a moving thing; swap repaints it
function moveGeo(k,swap){
  const key=k+JSON.stringify(swap||'');if(_mv[key])return _mv[key];
  _mpal=_mpal||palOf(COAST_MOVE);let pal=_mpal;if(swap){pal=_mpal.slice();for(const h in swap)pal[COAST_MOVE.pal.indexOf(h)]=new THREE.Color(swap[h])}
  return _mv[key]=k==='loco'?oldVeh(k,COAST_MOVE,COAST_MOVE.p[k].body,pal):unpack(COAST_MOVE,COAST_MOVE.p[k].body,pal);
}
function moveMesh(k,swap,mat=MAT){const m=new THREE.Mesh(moveGeo(k,swap),mat);m.castShadow=true;return m}
function moveMany(k,n,mat=MAT){const m=new THREE.InstancedMesh(moveGeo(k),mat,n);m.frustumCulled=false;m.castShadow=true;scene.add(m);return m}

// ---------- the train ----------
const NS=W-2,EW=W+133,ARC=7*Math.PI,LOOP=2*(NS+EW)+4*ARC;
function trackAt(s){
  s=((s%LOOP)+LOOP)%LOOP;const cor=(cx,cz,a0)=>{const a=a0+s/14;return [cx+Math.cos(a)*14,cz+Math.sin(a)*14,a+Math.PI/2]};
  if(s<NS)return [1+s,-13,0];if((s-=NS)<ARC)return cor(W-1,1,-Math.PI/2);
  if((s-=ARC)<EW)return [W+13,1+s,Math.PI/2];if((s-=EW)<ARC)return cor(W-1,W+134,0);
  if((s-=ARC)<NS)return [W-1-s,W+148,Math.PI];if((s-=NS)<ARC)return cor(1,W+134,Math.PI/2);
  if((s-=ARC)<EW)return [-13,W+134-s,-Math.PI/2];s-=EW;return cor(1,1,Math.PI);
}
const STOPS=[STATIONS[0].x-1,NS+ARC+STATIONS[1].z-1,2*NS+3*ARC+EW+W+134-STATIONS[2].z].map(s=>s+11.5),TRAINS=[];
let trainCall=-1;// the station where the player waits
function buildTrains(){
  [[STOPS[0]-120,CITY.train||['#3a86ff','#e9453f','#2ec4b6']],[STOPS[0]-120+LOOP/2,['#ff9430','#8a5cc2','#3fae5a']]].forEach(([s,cols],i)=>{
    const cars=[moveMesh('loco',i?{'#e9453f':'#2a9d5c'}:null),...cols.map(c=>moveMesh('wagon',{'#3a86ff':c}))];
    for(const c of cars)scene.add(c);
    const t={s:((s%LOOP)+LOOP)%LOOP,v:0,hold:0,at:-1,cars,puff:0};t.next=STOPS.reduce((b,q,k)=>((q-t.s+LOOP)%LOOP)<((STOPS[b]-t.s+LOOP)%LOOP)?k:b,0);TRAINS.push(t);
  });
}
const wagonAt=(t,k)=>trackAt(t.s-(k?7.1+(k-1)*6.9:0));
function stepTrains(dt,onArrive,cam){
  // only the train that gets there first hurries to the waiting player
  let first=null;if(trainCall>=0)first=TRAINS.reduce((a,b)=>((STOPS[trainCall]-a.s+LOOP)%LOOP)<=((STOPS[trainCall]-b.s+LOOP)%LOOP)?a:b);
  for(const t of TRAINS){
    const o=TRAINS[t===TRAINS[0]?1:0],gap=(o.s-t.s+LOOP)%LOOP,rush=t===first&&t.at!==trainCall;
    if(t.hold>0){t.hold-=rush?dt*4:dt;t.v=0;if(t.hold<=0){t.at=-1;onArrive(t,-1)}}
    else{
      const d=(STOPS[t.next]-t.s+LOOP)%LOOP,want=Math.min(rush?46:23,Math.sqrt(2*7*d)+.5,Math.max(0,(gap-50)*.9));
      t.v+=Math.max(-14*dt,Math.min(6*dt,want-t.v));if(want<t.v&&d<60)t.v=want;const st=Math.min(d,t.v*dt);t.s=(t.s+st)%LOOP;
      if(d-st<.05){t.v=0;t.hold=7;t.at=t.next;t.next=(t.next+1)%STOPS.length;onArrive(t,t.at)}
    }
    t.cars.forEach((c,k)=>{const [x,z,a]=wagonAt(t,k);const up=z<-12.9?railY(x):0;c.position.set(x,.06+up+(t.v>1?Math.sin(t.s*1.4+k)*.02:0),z);c.rotation.y=-a;c.rotation.z=up?Math.atan((railY(x+3)-railY(x-3))/6):0;const q=(x-cam.x)**2+(z-cam.z)**2;c.visible=q<52900;c.castShadow=q<5000});
  }
}

// ---------- animals, balls, castles, shells ----------
const DOLPHINS=[],GULLS=[],CRABS=[],BBALLS=[],CASTLE=[],SHELLS=[],BEACHFOLK=[];
let gullM,wingM,crabM,shellM,fishM;
const seaSpot=()=>{for(let k=0;k<60;k++){const x=rnd(14,W-14),z=rnd(W+56,W+138);if(boatFree(x,z,3))return {x,z}}return {x:PIERX+30,z:W+90}};
function boatFree(x,z,r=0){
  if(x<5+r||x>W-5-r||z<W+45||z>W+144-r)return false;
  if(Math.abs(x-PIERX)<3.3+r&&z<W+65+r)return false;
  return Math.hypot(x-LIGHTH.x,z-LIGHTH.z)>10.5+r&&Math.hypot((x-ISLE.x)/1.2,z-ISLE.z)>7.5+r&&!BUOYS.some(b=>Math.hypot(x-b[0],z-b[1])<1.9+r);
}
// keeps the boat on the water: it slides round islands, buoys and the pier instead of getting stuck
function boatSlide(x,z){
  let hit=false;const out=(cx,cz,r,sx=1)=>{const dx=(x-cx)/sx,dz=z-cz,d=Math.hypot(dx,dz);if(d<r&&d>0){x=cx+dx/d*r*sx;z=cz+dz/d*r;hit=true}};
  out(LIGHTH.x,LIGHTH.z,10.6);out(ISLE.x,ISLE.z,7.6,1.2);for(const b of BUOYS)out(b[0],b[1],2);
  if(Math.abs(x-PIERX)<3.4&&z<W+65){hit=true;if(W+65-z<3.4-Math.abs(x-PIERX))z=W+65;else x=PIERX+(x<PIERX?-3.4:3.4)}
  const nx=Math.max(5,Math.min(W-5,x)),nz=Math.min(W+144,z);if(nx!==x||nz!==z)hit=true;return [nx,nz,hit];
}
function buildBeachLife(){
  for(let i=0;i<(CITY.beach==='חוף הים'?2:0);i++){const m=moveMesh('dolphin');m.visible=false;scene.add(m);DOLPHINS.push({m,t:-i*3-2})}
  fishM=moveMesh('fish');fishM.visible=false;scene.add(fishM);
  gullM=moveMany('gull',9);wingM=moveMany('wing',18);for(let i=0;i<9;i++)GULLS.push({x:rnd(30,W-30),z:rnd(W+30,W+100),y:rnd(11,22),r:rnd(10,26),sp:rnd(.18,.34)*(i%2?1:-1),ph:i*2});
  crabM=moveMany('crab',6);for(let i=0;i<6;i++)CRABS.push({x:25+i*88+rnd(-8,8),z:W+rnd(29,35),d:1,t:rnd(0,3),a:0});
  for(const [x,z] of[[PIERX-12,W+22],[rc(2)+10,W+24],[rc(6)+12,W+20]]){const m=moveMesh('beachball');scene.add(m);BBALLS.push({m,x,z,y:.55,vx:0,vz:0,vy:0,hx:x,hz:z})}
  for(const [x,z] of CASTLES){const g=[1,2,3].map(k=>{const m=moveMesh('castle'+k);m.scale.setScalar(.001);m.receiveShadow=true;m.position.set(x,0,z);scene.add(m);return m});CASTLE.push({x,z,g,n:0,s:[0,0,0],t:0})}
  shellM=moveMany('shell',9);for(let i=0;i<9;i++)SHELLS.push(seaSpot());
}
// people on the beach: some stroll along the water, some stand and look at the sea
function makeBeachFolk(){
  for(let k=0;k<(TOUCH?14:28);k++){
    const still=k%3===2,x=rnd(12,W-12),z=W+(k%3===0?rnd(1.5,5):rnd(11,31)),d=Math.random()<.5?1:-1;
    BEACHFOLK.push({p:[x,z,still?Math.PI/2+rnd(-.6,.6):d>0?0:Math.PI],y:0,still,d,sp:rnd(1.1,1.8),x0:Math.max(6,x-45),x1:Math.min(W-6,x+45),jump:0,c:pick(SHIRT),hr:pick(HAIR)});
  }
  return BEACHFOLK;
}
const _bo=new THREE.Object3D();
// me: the player on foot or in the vehicle ({x,z,y,v}); splash(x,z,n) makes drops
function stepBeach(dt,time,me,splash){
  SEAT.value=time;const near=me.z>W-150;
  foamM.position.z=W+Math.sin(time*.7)*.7;foamM.material.opacity=.6+.25*Math.sin(time*.7+1.4);
  for(const w of BEACHFOLK)if(!w.still){w.p[0]+=w.d*w.sp*dt;if(w.p[0]>w.x1)w.d=-1;else if(w.p[0]<w.x0)w.d=1;w.p[2]=w.d>0?0:Math.PI}
  gullM.visible=wingM.visible=crabM.visible=shellM.visible=near;if(!near)return;
  GULLS.forEach((g,i)=>{
    const a=time*g.sp+g.ph,f=Math.sin(time*(3+i%3)+i)*(.25+.3*Math.max(0,Math.sin(time*.5+i))),ry=-(a+(g.sp>0?Math.PI/2:-Math.PI/2));
    _bo.position.set(g.x+Math.cos(a)*g.r,g.y+Math.sin(time*.6+i)*1.2,g.z+Math.sin(a)*g.r);_bo.scale.setScalar(1.5);_bo.rotation.set(0,ry,0);_bo.updateMatrix();gullM.setMatrixAt(i,_bo.matrix);
    for(const s of[0,1]){_bo.rotation.set(0,ry+s*Math.PI,0);_bo.rotateX(f+.12);_bo.updateMatrix();wingM.setMatrixAt(i*2+s,_bo.matrix)}
  });
  gullM.instanceMatrix.needsUpdate=wingM.instanceMatrix.needsUpdate=true;
  CRABS.forEach((c,i)=>{
    const dx=c.x-me.x,dz=c.z-me.z,shy=dx*dx+dz*dz<30;c.t-=dt;if(c.t<0){c.t=rnd(1,3.5);c.d=pick([-1,1,0])}
    if(shy&&!c.shy)c.d=Math.sign(dx)||1;c.shy=shy;const v=shy?5.5:1.1;c.x=Math.max(8,Math.min(W-8,c.x+c.d*v*dt));if(c.x<=8||c.x>=W-8)c.d=-c.d;
    _bo.scale.setScalar(1.25);_bo.rotation.set(0,-Math.PI/2,Math.sin(time*(shy?26:9)+i)*.07*Math.abs(c.d));_bo.position.set(c.x,0,c.z);_bo.updateMatrix();crabM.setMatrixAt(i,_bo.matrix);
  });
  crabM.instanceMatrix.needsUpdate=true;
  // soft balls to kick
  for(const b of BBALLS){
    const dx=b.x-me.x,dz=b.z-me.z,l=Math.hypot(dx,dz),r=.6+(me.r||.5);
    if(l<r&&l>0&&me.y<1.6){const p=Math.max(5,Math.abs(me.v)*1.25);b.vx=dx/l*p;b.vz=dz/l*p;b.vy=3+p*.35;me.kick&&me.kick(b)}
    b.vy-=16*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;const g=Math.max(beachH(b.z),SEAY-.15)+.55;
    if(b.y<g){b.y=g;b.vy=b.vy<-2?-b.vy*.55:0;const k=Math.exp(-dt*1.2);b.vx*=k;b.vz*=k}
    if(b.x<4||b.x>W-4)b.vx=-b.vx*.7,b.x=Math.max(4,Math.min(W-4,b.x));if(b.z<W+8||b.z>W+40)b.vz=-b.vz*.7,b.z=Math.max(W+8,Math.min(W+40,b.z));
    b.m.position.set(b.x,b.y,b.z);b.m.rotation.z-=b.vx*dt/.55;b.m.rotation.x+=b.vz*dt/.55;
  }
  // castles grow part by part and are washed away after a while
  for(const c of CASTLE){
    if(c.n===3&&(c.t-=dt)<0)c.n=0;
    c.g.forEach((m,k)=>{c.s[k]+=((k<c.n?1:0)-c.s[k])*Math.min(1,dt*5);const s=Math.max(.001,c.s[k]);m.scale.set(.6+.4*s,s,.6+.4*s);m.visible=s>.02});
  }
  SHELLS.forEach((s,i)=>{_bo.scale.setScalar(2);_bo.rotation.set(0,time*1.6+i,0);_bo.position.set(s.x,SEAY+.35+Math.sin(time*1.7+i)*.12,s.z);_bo.updateMatrix();shellM.setMatrixAt(i,_bo.matrix)});shellM.instanceMatrix.needsUpdate=true;
  // dolphins jump next to the boat, or far out when nobody sails
  DOLPHINS.forEach((d,i)=>{
    d.t+=dt;if(d.t<0){d.m.visible=false;return}
    if(!d.on){d.on=true;d.t=0;const a=me.boat?me.a+(i?.5:-.5):rnd(0,6.28),q=me.boat?{x:me.x+Math.cos(a)*13,z:me.z+Math.sin(a)*13}:seaSpot();if(!boatFree(q.x,q.z,1))Object.assign(q,seaSpot());d.x=q.x;d.z=q.z;d.a=me.boat?me.a:rnd(0,6.28);splash(d.x,d.z,10)}
    const f=d.t/1.5,x=d.x+Math.cos(d.a)*f*8,z=d.z+Math.sin(d.a)*f*8;d.m.visible=true;d.m.scale.setScalar(1.25);
    d.m.position.set(x,SEAY-1.2+Math.sin(f*Math.PI)*4,z);d.m.rotation.set(0,-d.a,Math.cos(f*Math.PI)*.95,'YZX');
    if(f>=1){splash(x,z,14);d.on=false;d.m.visible=false;d.t=-rnd(me.boat?1.5:4,me.boat?4:9)}
  });
  {const f=(time%3.4)/1,x=PIERX+7*(Math.floor(time/3.4)%2?1:-1);fishM.visible=f<1;fishM.position.set(x+f*2.4,SEAY-.4+Math.sin(f*Math.PI)*1.9,W+52+(Math.floor(time/3.4)%3)*4);fishM.rotation.z=Math.cos(f*Math.PI)*1}
}
