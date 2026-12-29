// luna.js: the amusement park. Everything that turns, and riding on it
const LUNAB=blocks.find(b=>b.type==='luna'),LX=LUNAB.cx,LZ=LUNAB.cz;
const LWHEEL=[-6.5,-9.5,10.3],LWR=8.2,LCAR=[-8.6,5.6],LCUP=[5.2,5.4];
PLACEWALLS.luna=[...LUNA_MOVE.posts.map(([x,z,h])=>[x,z,.3,h]),[-6.5,-9.5,5.2,3.4,4],[-10.8,-7.2,.45,5],[-2.2,-7.2,.45,5],[-10.8,-11.8,.45,5],[-2.2,-11.8,.45,5],[...LCAR,5.75,5],[...LCUP,4.85,3],
  [8.3,-5.4,3.2,2.2,4],[4,-7.6,3.2,2.2,4],[1.6,-2.2,.45,4],[-3.2,18,.85,6],[3.2,18,.85,6],[-4.8,13.2,1.15,4],[9.6,-11,.4,4],[12.4,-12.6,.4,4],[12.2,-9.8,.4,4],[-3.4,1,.15,4],
  [15,5.5,1.5,17,3],[12.4,15.2,5.4,1.3,3],[-3.5,-16.9,13,1.3,3],[11.25,1.9,.2,2.2,1.4],[11.25,7.1,.2,2.2,1.4],[11.25,9.7,.2,2.2,1.4]];
const LRIDES=[{k:'wheel',n:'הגלגל הענק',x:-6.5,z:-5.75,y:.44},{k:'horse',n:'הקרוסלה',x:-8.6,z:12.35,y:.38},{k:'cup',n:'כוסות התה',x:5.2,z:11.2,y:.38},{k:'train',n:'רכבת ההרים',x:12.5,z:4.4,y:.37}];
function makeLuna(G){
  const {S,F,K,sfx,tone,burst}=G,TR=LUNA_MOVE.track,LEN=LUNA_MOVE.len,NT=TR.length,root=new THREE.Group();root.position.set(LX,0,LZ);scene.add(root);
  const cache={},pal0=palOf(LUNA_MOVE);
  const geo=(k,swap)=>{const key=k+JSON.stringify(swap||'');if(cache[key])return cache[key];let p=pal0;if(swap){p=pal0.slice();for(const h in swap)p[LUNA_MOVE.pal.indexOf(h)]=new THREE.Color(swap[h])}return cache[key]=unpack(LUNA_MOVE,LUNA_MOVE.p[k].body,p)};
  const mesh=(k,swap,mat=MAT)=>{const m=new THREE.Mesh(geo(k,swap),mat);m.castShadow=m.receiveShadow=true;root.add(m);return m};
  // ---------- pieces ----------
  const wheel=mesh('wheel');wheel.position.set(LWHEEL[0],LWHEEL[2],LWHEEL[1]);
  const cabins=['#2f86f0','#f0434f','#3fae5a','#8a5cc2','#2f86f0','#ff9430','#3fae5a','#ff7fb0'].map(c=>mesh('cabin',{'#2f86f0':c}));
  const carou=mesh('carousel');carou.position.set(LCAR[0],0,LCAR[1]);
  const horses=['#ff7fb0','#2f86f0','#ffc62e','#8a5cc2'].flatMap((c,i)=>[c,['#3fae5a','#f0434f','#19b5a5','#ff9430'][i]]).map((c,i)=>mesh('horse',{'#ff7fb0':c,...(i%3===1?{'#fff6ea':'#d9a066'}:i%3===2?{'#fff6ea':'#8b93a5'}:{})}));
  const cups=['#ff7fb0','#2f86f0','#ffc62e','#3fae5a','#8a5cc2'].map(c=>mesh('cup',{'#ff7fb0':c},VMAT));
  const pot=mesh('teapot',null,VMAT);pot.position.set(LCUP[0],.4,LCUP[1]);
  const cars=[mesh('dragon',{'#8a5cc2':'#3fae5a'},VMAT),mesh('car',{'#8a5cc2':'#f0434f'},VMAT),mesh('car',{'#8a5cc2':'#2f86f0'},VMAT),mesh('car',null,VMAT)];
  // ---------- the track ----------
  const _a={},_b={};
  function at(s,o){
    s=((s%LEN)+LEN)%LEN;const f=s/LEN*NT,i=Math.floor(f)%NT,j=(i+1)%NT,t=f-Math.floor(f),p=TR[i],q=TR[j],h=TR[(i+NT-1)%NT],r=TR[(j+1)%NT],l=k=>p[k]+(q[k]-p[k])*t,d=k=>(q[k]-h[k])*(1-t)+(r[k]-p[k])*t;
    o.x=l(0);o.y=l(1);o.z=l(2);o.bank=l(3);const dx=d(0),dy=d(1),dz=d(2),n=Math.hypot(dx,dy,dz)||1;o.tx=dx/n;o.ty=dy/n;o.tz=dz/n;return o;
  }
  const vT=new THREE.Vector3(),vR=new THREE.Vector3(),vN=new THREE.Vector3(),mB=new THREE.Matrix4(),UP=new THREE.Vector3(0,1,0);
  function frame3(p){vT.set(p.tx,p.ty,p.tz);vR.crossVectors(vT,UP).normalize();vN.crossVectors(vR,vT);const b=Math.asin(Math.max(-.7,Math.min(.7,p.bank)));vR.multiplyScalar(Math.cos(b)).addScaledVector(vN,Math.sin(b)).normalize();vN.crossVectors(vR,vT).normalize()}
  const STOP=8,GAP=2.3,train={s:STOP,v:0,hold:6,lap:0,went:0};let wa=0,ca=0,cu=0,near=false,call=null,callT=0;
  const cs=[0,1,2,3,4].map(i=>({a:i*1.3,v:.8}));
  // ---------- other children on the rides ----------
  const folk=[];[['wheel',1],['wheel',3],['wheel',5],['wheel',7],['horse',1],['horse',3],['horse',4],['horse',6],['cup',1],['cup',2],['cup',4],['train',1,-.3],['train',1,.3],['train',2,.3],['train',3,-.3]].forEach(([k,i,r],n)=>{
    const p=makePerson(...KIDS[(n*5+2)%KIDS.length]);p.g.traverse(o=>{o.castShadow=false});if(p.sit)p.sit();root.add(p.g);folk.push({p,k,i,r:r||0,ph:n})});
  const P0={x:0,y:0,z:0,a:0,p:0};
  // where somebody sits: seat of ride k, number i; r moves the seat to the right
  function seat(k,i,r,o,back=0){
    o.p=0;
    if(k==='wheel'){const a=wa+i*Math.PI/4;o.x=LWHEEL[0]+Math.cos(a)*LWR-r;o.y=LWHEEL[2]+Math.sin(a)*LWR-1.24;o.z=LWHEEL[1]-.35;o.a=Math.PI/2}
    else if(k==='horse'){const a=ca+i*Math.PI/4,b=a-back*.13;o.x=LCAR[0]+Math.cos(b)*3.75;o.z=LCAR[1]-Math.sin(b)*3.75;o.y=horses[i].position.y+1.17;o.a=-(a+Math.PI/2)}
    else if(k==='cup'){const a=cu+i*Math.PI*.4,c=cs[i].a+(back?Math.PI:0);o.x=LCUP[0]+Math.cos(a)*2.75+Math.cos(c)*.85;o.z=LCUP[1]-Math.sin(a)*2.75+Math.sin(c)*.85;o.y=.85;o.a=c+Math.PI}
    else{const p=at(train.s-i*GAP,_a);frame3(p);const f=-.18;o.x=p.x+vT.x*f+vR.x*r+vN.x*.72;o.y=p.y+vT.y*f+vR.y*r+vN.y*.72-.05;o.z=p.z+vT.z*f+vR.z*r+vN.z*.72;o.a=Math.atan2(p.tz,p.tx);o.p=Math.asin(p.ty)}
    o.x+=LX;o.z+=LZ;return o;
  }
  // ---------- lights ----------
  const pts=(L,size)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L.flat(),3));g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(L.length*3),3));
    const m=new THREE.Points(g,new THREE.PointsMaterial({map:GLOWTEX,size,vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.frustumCulled=false;m.visible=false;return m};
  const ring=(n,r,f)=>Array.from({length:n},(_,k)=>f(Math.cos(k/n*6.2832)*r,Math.sin(k/n*6.2832)*r));
  const wl=pts([...ring(32,LWR,(a,b)=>[a,b,1.15]),...ring(16,LWR-1.5,(a,b)=>[a,b,1.15]),...[0,1,2,3,4,5,6,7].flatMap(k=>[2.2,4,5.6].map(r=>[Math.cos(k*Math.PI/4)*r,Math.sin(k*Math.PI/4)*r,1.15]))],2.5);wheel.add(wl);
  const cl=pts([...ring(24,5.55,(a,b)=>[a,4.6,b]),...ring(12,2.3,(a,b)=>[a,6,b])],2.3);carou.add(cl);
  const tl=pts([...TR.filter((q,i)=>i%5===0).map(q=>[q[0],q[1]+.05,q[2]]),...ring(18,4.7,(a,b)=>[LCUP[0]+a,1.4,LCUP[1]+b])],2.1);root.add(tl);
  const COL=[[1,.35,.35],[1,.8,.25],[.35,1,.5],[.35,.65,1],[1,.45,.85]];let lt=0,li=0;
  function lights(dt,night){
    const on=night>.12&&near;for(const m of[wl,cl,tl]){m.visible=on;m.material.opacity=Math.min(1,night*1.1)}if(!on||(lt-=dt)>0)return;lt=.14;li++;
    for(const m of[wl,cl,tl]){const c=m.geometry.attributes.color;for(let i=0;i<c.count;i++){const q=COL[(i+li)%5],k=(i+li)%3?.55:1;c.setXYZ(i,q[0]*k,q[1]*k,q[2]*k)}c.needsUpdate=true}
  }
  // ---------- a small waltz that is heard near the park ----------
  const TUNE=[72,76,79, 84,79,76, 77,81,84, 81,77,0, 74,77,81, 86,81,77, 79,83,86, 83,79,0, 76,79,84, 88,84,79, 81,84,89, 84,81,0, 83,86,79, 84,83,81, 79,76,79, 72,0,0],BASS=[48,48,53,53,50,50,55,55,48,48,53,53,55,55,48,48],hz=n=>440*2**((n-69)/12);let mt=0,mi=0;
  function music(dt,d){
    if(d>46){mt=.2;return}if((mt-=dt)>0)return;mt+=.27;const v=.03*Math.min(1,(48-d)/26),n=TUNE[mi%48],b=mi%3;if(n)tone(hz(n),.3,'triangle',v);
    if(!b)tone(hz(BASS[Math.floor(mi/3)%16]),.3,'triangle',v*.9);else tone(hz(BASS[Math.floor(mi/3)%16]+(b===1?16:19)),.12,'triangle',v*.45);mi++;
  }
  // ---------- riding ----------
  const T2={wheel:'שמים לב לנוף!',horse:'דוהרים על הסוס!',cup:'חצים ימינה ושמאלה מסובבים את הכוס!',train:'מחזיקים חזק!'};
  function board(k,i){
    F.lu={k,i,t:0,arm:false,a0:wa,lap:0};F.v=0;F.ground=true;F.vy=0;call=null;const q=seat(k,i,k==='wheel'?.38:k==='train'?-.3:0,P0);F.a=q.a;
    sfx.unlock();sfx.jingle();G.tell(`עולים על ${LRIDES.find(r=>r.k===k).n}! ${T2[k]}`);G.showMis();
  }
  function leave(done){
    const l=F.lu;if(!l)return;const r=LRIDES.find(r=>r.k===l.k),z=r.z+(l.k==='train'?1.6:l.k==='wheel'?1.7:1.3);
    Object.assign(F,{lu:null,p:0,x:LX+r.x,z:LZ+z,v:0,vy:0,ground:true,a:l.k==='train'?Math.PI:Math.PI/2});F.y=footH(F.x,F.z,.6);G.landed();
    if(done){
      burst(F.x,2,F.z,50);F.wave=1.4;const v=S.rides=S.rides||[];
      if(!v.includes(l.k)){v.push(l.k);const all=v.length===LRIDES.length;G.addCoins(all?18:3);G.tell(all?'כל הכבוד! רכבתם על כל המתקנים! +18':'איזה כיף היה! +3')}else G.tell(pick(['איזה כיף היה!','עוד סיבוב?','וואו, איזו נסיעה!']));
    }
    G.showMis();
  }
  LRIDES.forEach(r=>DOORS.push({x:LX+r.x,z:LZ+r.z,f:1,y:r.y,act(){
    if(F.lu)return;
    if(r.k==='horse'||r.k==='cup'){const free=r.k==='horse'?[0,2,5,7]:[0,3];board(r.k,free.reduce((a,b)=>{const q=i=>{seat(r.k,i,0,P0);return (P0.x-F.x)**2+(P0.z-F.z)**2};return q(b)<q(a)?b:a}));return}
    if(r.k==='train'&&train.hold>0&&train.v===0){train.hold=1.4;train.lap=0;board('train',0);return}
    if(call!==r.k){call=r.k;G.tell(r.k==='wheel'?'רגע, התא כבר מגיע!':'רכבת ההרים כבר חוזרת!')}callT=1.2;
  }}));
  function step(dt,time,cam,night){
    const mine=!!F.lu&&!F.lu.ext;// the lift and the river boat are moved by landmarks.js
    const d=Math.hypot(cam.position.x-LX,cam.position.z-LZ),on=mine;near=d<270&&!G.room();root.visible=near;if(!near){if(on)leave();return}
    const sh=d<85;for(const m of root.children)if(m.isMesh)m.castShadow=sh;
    if(call&&(callT-=dt)<0&&!LRIDES.some(r=>r.k===call&&(LX+r.x-F.x)**2+(LZ+r.z-F.z)**2<9))call=null;
    // ferris wheel
    const w0=wa;wa+=dt*(call==='wheel'?.42:.145);wheel.rotation.z=wa;
    cabins.forEach((c,i)=>{const a=wa+i*Math.PI/4;c.position.set(LWHEEL[0]+Math.cos(a)*LWR,LWHEEL[2]+Math.sin(a)*LWR,LWHEEL[1]);c.rotation.z=Math.sin(time*1.3+i*2)*.035});
    if(call==='wheel'&&!on)for(const i of[0,2,4,6]){const a=((wa+i*Math.PI/4+Math.PI/2)%6.2832+6.2832)%6.2832;if(a<.05||a>6.23){board('wheel',i);break}}
    // carousel
    ca+=dt*(on&&F.lu.k==='horse'?.62:.4);carou.rotation.y=ca;
    horses.forEach((h,i)=>{const a=ca+i*Math.PI/4;h.position.set(LCAR[0]+Math.cos(a)*3.75,.72+.28*Math.sin(time*2.1+i*2.4),LCAR[1]-Math.sin(a)*3.75);h.rotation.y=a+Math.PI/2});
    // cups
    cu+=dt*.5;cs.forEach((c,i)=>{const me=on&&F.lu.k==='cup'&&F.lu.i===i,want=me?.7+((K.r?1:0)-(K.l?1:0))*5:.8+.5*Math.sin(time*.4+i);c.v+=(want-c.v)*Math.min(1,dt*1.6);c.a+=c.v*dt;const a=cu+i*Math.PI*.4;cups[i].position.set(LCUP[0]+Math.cos(a)*2.75,.4,LCUP[1]-Math.sin(a)*2.75);cups[i].rotation.y=-c.a});
    pot.rotation.y=-cu*.6;
    // roller coaster: pulled up slowly, then falls freely; soft brakes in the station
    if(train.hold>0){train.v=0;train.hold-=dt;if(train.hold<=0){train.went=0;if(d<70)tone(330,.5,'triangle',.05,1.6)}}
    else{
      const p=at(train.s-GAP*1.5,_b),left=LEN*(on&&F.lu.k==='train'?2:1)-train.went,climb=train.s%LEN>10&&train.s%LEN<30;let want=climb?6:Math.sqrt(26+2*7.6*Math.max(0,11.1-p.y));
      if(left<16)want=Math.min(want,Math.sqrt(2*5*Math.max(0,left))+.4);if(train.went<12&&left>20)want=Math.min(want,2.5+train.went*.5);
      train.v+=Math.max(-13*dt,Math.min(9*dt,want-train.v));const st=Math.min(left,train.v*dt);train.s=(train.s+st)%LEN;train.went+=st;
      if(on&&F.lu.k==='train'&&!climb&&p.ty<-.35&&!F.lu.y){F.lu.y=true;G.floatText('וויייי!',F.x,F.y+2.6,F.z,1.4);sfx.jump()}else if(on&&climb)F.lu.y=false;
      if(left-st<.02){train.s=STOP;train.v=0;train.hold=on&&F.lu.k==='train'?4:call==='train'?7:9;if(on&&F.lu.k==='train')leave(true)}
    }
    cars.forEach((c,i)=>{const p=at(train.s-i*GAP,_a);frame3(p);mB.makeBasis(vT,vN,vR);c.quaternion.setFromRotationMatrix(mB);c.position.set(p.x,p.y,p.z).addScaledVector(vN,.1)});
    // the player's own ride
    if(F.lu&&!F.lu.ext){
      const l=F.lu;l.t+=dt;if(!K.u)l.arm=true;
      const q=seat(l.k,l.i,l.k==='wheel'?.38:l.k==='train'?-.3:0,P0);F.x=q.x;F.y=q.y;F.z=q.z;F.a=q.a;F.p=q.p;F.v=0;
      if(l.k==='wheel'){if(wa-l.a0>6.2832)leave(true)}
      else if(l.k!=='train'&&(l.t>(l.k==='horse'?32:26)||l.arm&&K.u&&l.t>2.5))leave(true);
    }
    const close=d<75;for(const o of folk){
      const my=F.lu&&F.lu.k===o.k&&F.lu.i===o.i;o.p.g.visible=close&&!my;if(!close||my)continue;const q=seat(o.k,o.i,o.r,P0);o.p.g.position.set(q.x-LX,q.y-.32,q.z-LZ);o.p.g.rotation.set(0,-q.a,q.p);
      o.p.arm.rotation.x=o.k==='train'&&train.v>7||Math.sin(time*.5+o.ph*1.7)>.55?-2.5+Math.sin(time*9+o.ph)*.3:0;
    }
    lights(dt,night);if(!G.paused())music(dt,Math.hypot(F.x-LX,F.z-LZ)<60&&G.onFoot()?Math.hypot(F.x-LX,F.z-LZ):d);
  }
  // ---------- the camera on a ride ----------
  const vC=new THREE.Vector3(),vL=new THREE.Vector3();
  function cam(mode,dt,snap,pos,look,port){
    if(F.lu.ext){F.lu.ext.cam(mode,dt,snap,pos,look,port);return}
    const l=F.lu,far=mode===2?1.55:1,z=port?1.25:1;
    if(l.k==='wheel'){const up=(F.y+1.24-LWHEEL[2])/LWR;vC.set(F.x+3.4*far,F.y+(1.7+1.1*up)*far,F.z+6.6*far*z);vL.set(F.x-1.2,F.y+.75,F.z)}
    else if(l.k==='horse'){const a=-(ca+l.i*Math.PI/4)+.62,r=(3.75+5.2*far*z);vC.set(LX+LCAR[0]+Math.cos(a)*r,F.y+2.3*far,LZ+LCAR[1]+Math.sin(a)*r);vL.set(F.x,F.y+1.1,F.z)}
    else if(l.k==='cup'){vC.set(LX+LCUP[0]-3.2,5.2*far,LZ+LCUP[1]+7.6*far*z);vL.set(F.x*.6+(LX+LCUP[0])*.4,1.4,F.z*.6+(LZ+LCUP[1])*.4)}
    else{// beside the train, on the outer side, with the park behind it
      const p=at(train.s-5.4*z,_a);frame3(p);const l=Math.hypot(vR.x,vR.z)||1,o=4.9*far*z;vC.set(LX+p.x+vR.x/l*o,p.y+3.1*far,LZ+p.z+vR.z/l*o);const q=at(train.s+.6,_b);vL.set(LX+q.x,q.y+1.0,LZ+q.z)}
    const k=snap||l.t<.05?1:1-Math.exp(-dt*(l.k==='train'?9:5));pos.lerp(vC,k);if(l.t<.1||snap)look.copy(vL);else look.lerp(vL,1-Math.exp(-dt*9));
  }
  const text=()=>{if(F.lu.ext)return F.lu.ext.text();const l=F.lu,r=LRIDES.find(r=>r.k===l.k);return [r.n+'!',l.k==='cup'?'חצים מסובבים את הכוס · קדימה כדי לרדת':l.k==='horse'?'קדימה כדי לרדת':l.k==='wheel'?'סיבוב שלם ויורדים למטה':'שני סיבובים וחוזרים לתחנה']};
  return {step,cam,leave,text,train,seat,pet:o=>{const l=F.lu;if(l.ext){l.ext.pet(o);return o}seat(l.k,l.i,l.k==='wheel'?-.42:l.k==='train'?.34:0,o,1);return o},shades(f){if(!near)return;f(LX+LCAR[0],.32,LZ+LCAR[1],12,12,0)}};
}
