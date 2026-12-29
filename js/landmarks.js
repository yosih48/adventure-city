// landmarks.js: visiting the sights of the city, the lift to the top, and sailing on the river
const FACE={s:[0,0,1],e:[Math.PI/2,1,0],w:[-Math.PI/2,-1,0],n:[Math.PI,0,-1]};
// a point of a sight (x to the right, z to its front) on the map
const turnBy=(ry,x,z)=>NET.turn(ry,x,z);
// every sight with the place where one stops the car
const SIGHTS=[];
if(CITY.map){
  for(const b of blocks)if(b.mark){const q=b.mark,fx=Math.sin(b.ry),fz=Math.cos(b.ry),x=b.cx,z=b.cz;SIGHTS.push({k:q.k,n:q.n,name:q.n,t:q.t,x,z,r:Math.max(37,Math.hypot(b.door.x-x,b.door.z-z)+7),q,b,door:b.door,ry:b.ry,fx,fz})}
  for(const g of CITY.bridges||[]){const [x,z]=RIVER.at(g.u,0);SIGHTS.push({k:g.k,n:g.n,name:g.n,t:g.t,x,z,r:38,line:9.5,bridge:g,door:{x,z}})}
  {const h=CITY.harbor;SIGHTS.push({k:h.k,n:h.n,name:h.n,t:h.t,x:LIGHTH.x,z:LIGHTH.z,r:112,min:W+1,door:{x:LIGHTH.x,z:W+3.4}})}
}
// people who stroll over the bridges and along the quays
const QUAYFOLK=[];
function makeQuayFolk(){
  if(!RIVER)return QUAYFOLK;const add=(cross,fix,a,b)=>{const d=Math.random()<.5?1:-1,w={p:[0,0,0],y:.27,bus:true,cross,fix,a,b,t:rnd(a,b),d,sp:rnd(1.2,2),c:pick(SHIRT),hr:pick(HAIR),jump:0};w.ang=RIVER.col===cross?(d>0?0:Math.PI):(d>0?Math.PI/2:-Math.PI/2);QUAYFOLK.push(w)};
  for(const k of RIVER.keep)for(let n=0;n<(TOUCH?3:7);n++)add(true,k+(n%2?8.6:-8.6)+rnd(-.3,.3),-46,46);
  const K9=[...RIVER.keep].sort((a,b)=>a-b);for(let n=0;n<(TOUCH?6:16);n++){const q=n%(K9.length-1);add(false,(n%2?1:-1)*47.2,K9[q]+12,K9[q+1]-12)}stepQuayFolk(0);return QUAYFOLK;
}
function stepQuayFolk(dt){
  for(const w of QUAYFOLK){w.t+=w.d*w.sp*dt;if(w.t>w.b||w.t<w.a){w.d=w.t>w.b?-1:1;w.t=Math.max(w.a,Math.min(w.b,w.t));w.ang+=Math.PI}const [x,z]=w.cross?RIVER.at(w.fix,w.t):RIVER.at(w.t,w.fix);w.p[0]=x;w.p[1]=z;w.p[2]=w.ang}
}
function makeLandmarks(G){
  const {S,F,K,sfx,tone,burst}=G,seen=()=>{S.marks=S.marks||{};return S.marks[CITYID]=S.marks[CITYID]||[]};
  if(!CITY.map)return {step(){},left:()=>[],seen:()=>[],arrive(){}};
  // ---------- postcards ----------
  {const v=seen(),ok=v.filter(k=>SIGHTS.some(s=>s.k===k));v.splice(0,v.length,...ok)}// a saved game may still know bridges that were replaced
  let cool=0;const left=()=>SIGHTS.filter(s=>!seen().includes(s.k));
  function visit(s){
    const v=seen();if(v.includes(s.k))return false;v.push(s.k);const all=v.length===SIGHTS.length;G.addCoins(all?30:5);sfx.unlock();const A=G.me();burst(A.x,(A.y||0)+3,A.z,80);
    G.floatText(`גלויה חדשה! +${all?30:5}`,A.x,(A.y||0)+4.4,A.z,2.4);G.toast(all?`${s.n}! ביקרתם בכל הסמלים!`:`${s.n}!`,3);G.say(`${s.n}. ${s.t}${all?' ביקרתם בכל הסמלים של העיר. כל הכבוד!':''}`,true);G.showMis();return true;
  }
  // ---------- up to the top ----------
  const lifts=[];
  for(const s of SIGHTS)if(s.q&&s.q.lift){
    const [lx,lz,h,rho,ox=0,oz=0]=s.q.lift,[ax,az]=turnBy(s.ry,lx,lz),[bx,bz]=turnBy(s.ry,ox,oz),L={s,x:s.x+ax,z:s.z+az,y:.3,h:h+.28,rho,cx:s.x+bx,cz:s.z+bz};lifts.push(L);
    DOORS.push({x:L.x,z:L.z,f:1,y:.36,act(){if(!F.lu)ride(L)}});
  }
  function ride(L){
    const a=Math.atan2(L.s.fz,L.s.fx);F.lu={k:'lift',t:0,arm:false,ext:LIFT,L,a};F.v=0;F.vy=0;F.ground=true;F.a=a;sfx.ring();G.tell(`עולים למעלה, אל ${L.s.n}!`);G.showMis();
  }
  const ease=t=>t*t*(3-2*t);
  const LIFT={
    text:()=>[F.lu.t<4?'עולים במעלית...':`${F.lu.L.s.n}, מלמעלה!`,F.lu.t<4?'עוד רגע רואים את כל העיר':'חצים כדי להסתכל מסביב · קדימה כדי לרדת'],
    pet(o){o.x=F.x-Math.cos(F.a)*.2-Math.sin(F.a)*1.1;o.z=F.z-Math.sin(F.a)*.2+Math.cos(F.a)*1.1;o.y=F.y;o.a=F.a},
    cam(mode,dt,snap,pos,look){
      const l=F.lu,c=Math.cos(F.a),s=Math.sin(F.a),up=l.t>=4&&!l.down,near=l.L.s.k!=='arc',d=up?(near?-.1:mode===2?5.5:3.4):9,side=up&&!near?1.3:0,h=up?(near?1.95:2.7):3.2,k=snap||l.t<.05?1:1-Math.exp(-dt*(up?4:7));
      _t.set(F.x-c*d-s*side,F.y+h,F.z-s*d+c*side);pos.lerp(_t,k);_t.set(F.x+c*14,F.y+(up?-2.4:1.4),F.z+s*14);if(l.t<.05)look.copy(_t);else look.lerp(_t,1-Math.exp(-dt*7));
    },
    step(dt){
      const l=F.lu,L=l.L;l.t+=dt;if(!K.u)l.arm=true;
      if(l.down){l.d+=dt;const f=ease(Math.min(1,l.d/3));F.y=L.h+(L.y-L.h)*f;F.x=l.x+(L.x-l.x)*f;F.z=l.z+(L.z-l.z)*f;if(l.d>=3){Object.assign(F,{lu:null,p:0,x:L.x+L.s.fx*1.6,z:L.z+L.s.fz*1.6,v:0,vy:0,ground:true,a:Math.atan2(L.s.fz,L.s.fx)});F.y=footH(F.x,F.z,.6);F.hide=0;G.landed();G.showMis()}else F.hide=G.time()+.1;return}
      const f=ease(Math.min(1,l.t/4)),st=(K.r?1:0)-(K.l?1:0);if(l.t>4)F.a+=st*1.15*dt;
      const tx=L.cx+Math.cos(F.a)*L.rho,tz=L.cz+Math.sin(F.a)*L.rho;F.y=L.y+(L.h-L.y)*f;F.x=L.x+(tx-L.x)*f;F.z=L.z+(tz-L.z)*f;F.v=0;if(l.t<3.6||L.s.k!=='arc')F.hide=G.time()+.1;// narrow lookouts are seen through the eyes of the person
      if(!l.top&&l.t>4){l.top=true;burst(F.x,F.y+2,F.z,40);F.wave=1.5;const v=S.lifts=S.lifts||[];if(!v.includes(L.s.k)){v.push(L.s.k);G.addCoins(4);G.tell('איזה נוף! +4')}else G.tell('איזה נוף!');G.showMis()}
      if(l.t>5&&l.arm&&K.u){l.down=true;l.d=0;l.x=F.x;l.z=F.z;sfx.ring()}
    }};
  const _t=new THREE.Vector3();
  // ---------- boats on the river ----------
  const pal=palOf(LM_MOVE),geo=k=>unpack(LM_MOVE,LM_MOVE.p[k].body,pal);let sailing=()=>{},boats=[],dock=null;
  if(RIVER){
  const sg=CITY.dockAt[1],DU=CITY.dockAt[0],U0=27,U1=W-29,LANE=9,SIDE=41.2,STR=U1-U0,ARCL=Math.PI*LANE,LOOPB=2*STR+2*ARCL;
  const off=u=>{const d=Math.abs(u-DU),t=Math.max(0,Math.min(1,(58-d)/46));return LANE+(SIDE-LANE)*t*t*(3-2*t)};
  // one lane goes there, the other comes back; near the landing stage the boat turns towards it
  function path(s){
    s=((s%LOOPB)+LOOPB)%LOOPB;if(s<STR)return [U0+s,sg*off(U0+s)];s-=STR;
    if(s<ARCL){const a=s/LANE;return [U1+Math.sin(a)*LANE,sg*Math.cos(a)*LANE]}s-=ARCL;
    if(s<STR)return [U1-s,-sg*LANE];s-=STR;const a=s/LANE;return [U0-Math.sin(a)*LANE,-sg*Math.cos(a)*LANE];
  }
  const boatG=geo('tourboat'),STOPB=DU-U0,both=[0,1].map(i=>{
    const g=new THREE.Group(),m=new THREE.Mesh(boatG,VMAT);m.castShadow=true;g.add(m);scene.add(g);
    const folk=[[.4,.95],[-1.2,-.95],[-2.8,.95],[-4.4,-.95],[.4,-.95]].map(([f,r],j)=>{const p=makePerson(...KIDS[(j*2+i*3+1)%KIDS.length]);p.g.traverse(o=>{o.castShadow=false});p.g.position.set(f+.1,.75,r);if(p.sit)p.sit();g.add(p.g);return p});
    return {g,folk,s:i*LOOPB/2+STOPB-60,v:0,hold:0,x:0,z:0,a:0,wake:0};
  });
  const place=(b,s)=>{const [u,v]=path(s),[u2,v2]=path(s+.6),[x,z]=RIVER.at(u,v),[x2,z2]=RIVER.at(u2,v2);b.x=x;b.z=z;b.a=Math.atan2(z2-z,x2-x)};
  boats=both;const [DX0,DZ0]=RIVER.at(DU,sg*47.2),nx=RIVER.col?sg:0,nz=RIVER.col?0:sg;let call=0,said=0;dock=[DX0,DZ0];
  DOORS.push({x:DX0,z:DZ0,f:1,y:.36,act(){
    if(F.lu)return;const b=both.find(b=>b.hold>.3);
    if(b){b.hold=1.3;F.lu={k:'boat',t:0,arm:false,ext:SAIL,b,fx:F.x,fz:F.z,fy:F.y};F.v=0;F.vy=0;F.ground=true;sfx.choo();G.tell(`יוצאים לשייט על ${CITY.rname}!`);G.showMis();return}
    call=1;if(said<G.time()){said=G.time()+7;G.tell('הסירה כבר מגיעה!')}
  }});
  const SAIL={
    text:()=>[`שטים על ${CITY.rname}!`,'הסירה חוזרת אל הרציף'],
    pet(o){const b=F.lu.b,c=Math.cos(b.a),s=Math.sin(b.a);o.x=b.x+c*2.1+s*.95;o.z=b.z+s*2.1-c*.95;o.y=-3.45;o.a=b.a},
    cam(mode,dt,snap,pos,look,port){const b=F.lu.b,c=Math.cos(b.a),s=Math.sin(b.a),d=(mode===2?17:11.5)*(port?1.2:1);_t.set(b.x-c*d-s*3.2,mode===2?8.5:3.7,b.z-s*d+c*3.2);pos.lerp(_t,snap?1:1-Math.exp(-dt*3));_t.set(b.x+c*9,-.4,b.z+s*9);if(F.lu.t<.05)look.copy(_t);else look.lerp(_t,1-Math.exp(-dt*5))},
    step(dt){
      const l=F.lu,b=l.b,c=Math.cos(b.a),s=Math.sin(b.a),f=Math.min(1,l.t/.9);l.t+=dt;const x=b.x+c*2.1-s*.95,z=b.z+s*2.1+c*.95,y=-3.4;
      F.x=l.fx+(x-l.fx)*f;F.z=l.fz+(z-l.fz)*f;F.y=l.fy+(y-l.fy)*f+Math.sin(f*Math.PI)*1.6;F.a=b.a;F.v=0;F.p=0;if(b.v>1)l.went=true;if(l.went&&b.hold>0)off2();
    }};
  function off2(){
    Object.assign(F,{lu:null,p:0,x:DX0+nx*.4+(RIVER.col?0:2),z:DZ0+nz*.4+(RIVER.col?2:0),v:0,vy:0,ground:true,a:Math.atan2(nz,nx)});F.y=footH(F.x,F.z,.6);F.wave=1.3;G.landed();burst(F.x,2,F.z,40);
    if(!(S.sail=S.sail||[]).includes(CITYID)){S.sail.push(CITYID);G.addCoins(5);G.tell('איזה שייט יפה! +5')}else G.tell('איזה שייט יפה!');G.showMis();
  }
  sailing=(dt,time,cam)=>{
    both.forEach((b,i)=>{
      const o=both[1-i],to=(STOPB-b.s%LOOPB+LOOPB)%LOOPB,gap=(o.s-b.s+2*LOOPB)%LOOPB,mine=F.lu&&F.lu.b===b,rush=call&&to<=((STOPB-o.s%LOOPB+LOOPB)%LOOPB);
      if(b.hold>0){b.hold-=dt;b.v=0;if(b.hold<=0)b.s+=.02}
      else{const want=Math.min(rush?34:mine?24:7.5,Math.sqrt(2*3.2*to)+.35,Math.max(0,(gap-22)*.8));b.v+=Math.max(-9*dt,Math.min(3.4*dt,want-b.v));if(want<b.v&&to<20)b.v=want;const st=Math.min(to,b.v*dt);b.s+=st;if(to-st<.04){b.v=0;b.hold=mine?5:rush?7:6;call=0;const d=Math.hypot(cam.position.x-b.x,cam.position.z-b.z);if(d<60)tone(262,.5,'triangle',.05)}}
      place(b,b.s);const d=(b.x-cam.position.x)**2+(b.z-cam.position.z)**2;b.g.visible=d<52900&&!G.room();if(!b.g.visible)return;
      b.g.position.set(b.x,-4.5+Math.sin(time*1.6+i)*.05,b.z);b.g.rotation.set(Math.sin(time*1.1+i)*.02,-b.a,0);
      b.folk.forEach((p,j)=>{p.g.visible=d<4900;p.arm.rotation.x=Math.sin(time*.6+j*2+i)>.5?-2.4+Math.sin(time*9+j)*.3:0});
      if(b.v>3&&d<3600&&(b.wake-=dt)<0){b.wake=.2;G.splash(b.x-Math.cos(b.a)*6.4,b.z-Math.sin(b.a)*6.4,2,-4.5)}
    });
  }
  }
  // ---------- sails of the windmill, sparkles on the tower ----------
  let sails=null,spark=null;
  for(const s of SIGHTS){
    if(s.q&&s.q.sails){const [x,y,z]=s.q.sails,[ax,az]=turnBy(s.ry,x,z);sails=new THREE.Mesh(geo('sails'),MAT);sails.castShadow=true;{const [ox,oz]=turnBy(s.ry,0,1.6);sails.position.set(s.x+ax+ox,y+.28,s.z+az+oz);sails.rotation.y=s.ry;sails.userData.spin=s.q.spin}scene.add(sails)}
    if(s.q&&s.q.spark){const P=[];for(let i=0;i<(REAL?420:150);i++){const y=Math.pow(Math.random(),1.35)*52+1,r=y<10.5?12.6-y*.47:y<21?7.7-(y-10.5)*.31:Math.max(.8,4.4-(y-21)*.115),a=pick([0,1,2,3])*Math.PI/2+Math.PI/4+rnd(-.3,.3);P.push(s.x+Math.cos(a)*r*1.3,y+H(s.x,s.z),s.z+Math.sin(a)*r*1.3)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(P.length),3));spark=new THREE.Points(g,new THREE.PointsMaterial({map:GLOWTEX,size:REAL?1.7:5.5,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));spark.visible=false;spark.userData.flat=true;spark.frustumCulled=false;scene.add(spark)}
  }
  let sparkT=0,steamT=0;
  // people who float on the Dead Sea
  const lazy=CITY.float?[[PIERX-26,W+52,0],[PIERX-20,W+58,2],[rc(6)+6,W+53,4],[rc(1)+20,W+55,1]].map(([x,z,k])=>{const p=makePerson(...KIDS[k]);scene.add(p.g);return {p,x,z,k}}):[];
  function floaters(dt,time,cam){for(const q of lazy){q.p.g.visible=!G.room()&&(q.x-cam.position.x)**2+(q.z-cam.position.z)**2<14000;q.p.g.position.set(q.x+Math.sin(time*.3+q.k)*1.2,SEAY+.12+Math.sin(time*1.4+q.k)*.05,q.z);q.p.g.rotation.set(0,time*.06+q.k,1.36,'YXZ');q.p.arm.rotation.x=Math.sin(time*.9+q.k*2)>.4?-2.4+Math.sin(time*8)*.3:0}}
  function step(dt,time,cam,night){
    if(F.lu&&F.lu.ext)F.lu.ext.step(dt);
    stepQuayFolk(dt);
    // steam comes out of the street in New York
    if(CITY.steam&&!G.room()&&(steamT-=dt)<0){steamT=.3;const q=MANHOLES.filter(m=>(m[0]-cam.position.x)**2+(m[1]-cam.position.z)**2<4200);if(q.length){const m=pick(q);G.addPuff(m[0]+rnd(-.3,.3),.3,m[1]+rnd(-.3,.3),.5,2.4,true)}}
    sailing(dt,time,cam);floaters(dt,time,cam);if(sails){sails.rotation.z=-time*(sails.userData.spin||.5);sails.visible=!G.room()}
    if(spark){spark.visible=night>.3&&!G.room();if(spark.visible&&(sparkT-=dt)<0){sparkT=.09;const c=spark.geometry.attributes.color;for(let i=0;i<c.count;i++){const k=(Math.random()<.24?1:.22)*night;c.setXYZ(i,k,k*.86,k*.55)}c.needsUpdate=true}}
    if(G.paused()||G.room()||(cool-=dt)>0)return;const A=G.me();
    for(const s of SIGHTS)if(!seen().includes(s.k)&&(A.x-s.x)**2+(A.z-s.z)**2<s.r*s.r&&(!s.line||Math.abs(RIVER.uv(A.x,A.z)[0]-s.bridge.u)<s.line)&&!(s.min&&A.z<s.min)&&A.y<8){if(visit(s))cool=5;break}
  }
  return {step,left,seen,lifts,boats,visit,dock};
}
