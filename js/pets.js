// pets.js: pets that follow the player everywhere. They are adopted at the vet, fed, petted, dressed up, and they fetch, learn tricks and dig up coins
// [name, price after the first (free) one, size, sound]
const PETINFO={dog:['כלב',30,1],cat:['חתול',30,1],bunny:['ארנב',30,1],turtle:['צב על סקייטבורד',50,1],parrot:['תוכי',60,.8],unicorn:['חד־קרן',120,1],dragon:['דרקון קטן',150,1]};
const PETWEAR={hat:['כובע מסיבה',10],crown:['כתר',25],flower:['פרח',8],bow:['פפיון',10]};
const PETNAMES=['לוקי','שוקו','מוקה','נמש','פופקורן','לימון','תותי','כוכב','מנגו','פלפל','קוקוס','ענן','בוטן','קינמון','חמוצי','זיגי','טופי','במבי'];
const PETTRICKS=['spin','jump','roll','dance','show'];
// where the pet sits on every vehicle: [forward, height, scale]
const PETSEAT={car:[-.35,2.1,.72],ice:[1.35,2.95,.75],fire:[1.7,3.0,.8],bus:[1.2,3.3,.9],race:[-1.15,.98,.62],police:[-1.15,2.14,.62],tractor:[-.72,3.62,.8],trash:[-1,3.22,.95],heli:[-2.6,2.5,.6],taxi:[-1.5,1.95,.66],tram:[-3.1,2.1,1],bike:[.49,.80,.42],scooter:[-1.02,.85,.42]};

function makePets(G){
  const {$,S,F}=G,D=()=>S.pets&&S.pets.own?S.pets:(S.pets={own:{},cur:null,wear:[]}),mine=()=>D().own[D().cur];
  const p={x:0,z:0,y:0,a:0,v:0,ph:0,still:0,task:null,room:undefined,look:0,sit:0,fly:0,stuck:0};
  let pet=null,sheetOpen=false,bar=false,nextDig=55,cd=0;
  const geos={},thing=k=>{const m=new THREE.Mesh(geos[k]||(geos[k]=unpack(PETKIT,PETKIT.p.things[k],palOf(PETKIT))),MAT);m.castShadow=true;return m};
  const ballM=thing('ball'),foodM=thing('bowl'),boneM=thing('bone');for(const m of[ballM,foodM,boneM]){m.visible=false;scene.add(m)}ballM.scale.setScalar(1.25);
  const ball={live:false,x:0,y:0,z:0,vx:0,vy:0,vz:0};
  // ---------- building a pet out of its parts ----------
  function build(){
    if(pet&&pet.root.parent)pet.root.parent.remove(pet.root);pet=null;const k=D().cur,o=mine();if(!o)return;
    const q=PETKIT.p[k],pal=palOf(PETKIT),coat=q.coats[o.c]||q.coats[0];q.coats[0].forEach((h,i)=>{pal[PETKIT.pal.indexOf(h)]=new THREE.Color(coat[i])});
    const root=new THREE.Group(),rig=new THREE.Group(),part={};root.add(rig);
    for(const n in q.parts){const g=new THREE.Group(),m=new THREE.Mesh(unpack(PETKIT,q.parts[n],pal),MAT);m.castShadow=true;g.position.fromArray(q.parts[n].o);g.add(m);rig.add(g);part[n]=g}
    if(o.w&&PETWEAR[o.w]){const m=thing(o.w),[x,y,s]=o.w==='bow'?q.neck:q.hat;m.scale.setScalar(s);if(o.w==='bow'){m.position.set(x,y,0);rig.add(m)}else{const h=q.parts.head.o;m.position.set(x-h[0],y-h[1],-h[2]);part.head.add(m)}}
    const sh=new THREE.Mesh(new THREE.CircleGeometry(.42,16).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.2,depthWrite:false}));root.add(sh);
    pet={k,root,rig,part,sh,q,size:PETINFO[k][2]};scene.add(root);p.room=undefined;p.task=null;p.sit=0;
  }
  const name=()=>mine().n;
  // ---------- sounds ----------
  function voice(){
    const t=G.tone;({dog(){t(420,.09,'sawtooth',.06,.55);t(400,.1,'sawtooth',.06,.5,.16)},cat(){t(620,.34,'triangle',.08,1.5);t(900,.25,'triangle',.05,.6,.26)},bunny(){t(1150,.06,'triangle',.05,1.3);t(1300,.07,'triangle',.05,1.2,.1)},turtle(){t(300,.18,'triangle',.08,1.25)},
      parrot(){t(1300,.09,'square',.03,1.5);t(1700,.12,'square',.03,.7,.12)},unicorn(){for(let i=0;i<5;i++)t([784,988,1175,1568,1976][i],.16,'triangle',.05,0,i*.07)},dragon(){t(170,.34,'sawtooth',.06,1.7);t(330,.2,'triangle',.05,.6,.3)}})[pet.k]();
  }
  const SAY={dog:'הב הב!',cat:'מיאו!',bunny:'ניף ניף!',turtle:'יו־הו!',parrot:'שלום! שלום!',unicorn:'נצנצים!',dragon:'גררר!'};
  const say=(t,l=1.3)=>G.floatText(t,p.x,p.y+1.9,p.z,l);
  // ---------- love: five hearts, each one brings a new trick ----------
  const hearts=o=>1+Math.min(4,Math.floor((o.l|0)/10));
  function love(n){
    const o=mine(),h=hearts(o);o.l=Math.min(50,(o.l|0)+n);G.floatText('❤️',p.x+rnd(-.4,.4),p.y+1.7,p.z,1.2);
    if(hearts(o)>h){G.addCoins(5);setTimeout(()=>{G.sfx.unlock();G.toast(`${o.n} למד טריק חדש! +5`,2.6);G.burst(p.x,2,p.z,50)},700)}
    G.save();
  }
  // ---------- moving ----------
  function beside(){const ca=Math.cos(F.a),sa=Math.sin(F.a);for(const [f,r] of[[-1.3,1],[-1.3,-1],[-1.9,0],[.2,1.3],[.2,-1.3],[1.4,0]]){const x=F.x+ca*f-sa*r,z=F.z+sa*f+ca*r;if(!footBlocked(x,z,F.y,.3))return [x,z]}return [F.x,F.z]}
  function jumpTo(x,z,puff){if(puff)for(let i=0;i<5;i++)G.addPuff(x+rnd(-.3,.3),F.y+.4,z+rnd(-.3,.3),.22,.7,true);p.x=x;p.z=z;p.y=footH(x,z,F.y);p.v=0;p.stuck=0}
  const D2=(x,z)=>Math.hypot(x-p.x,z-p.z);
  function moveTo(x,z,sp,dt,stop=.25){
    const d=D2(x,z),want=d<stop?0:Math.min(sp,Math.max(1.2,(d-stop)*3.4));p.v+=(want-p.v)*Math.min(1,dt*8);
    if(d>.05&&want){
      p.a=G.lerpA(p.a,Math.atan2(z-p.z,x-p.x),Math.min(1,dt*10));const st=Math.min(d,p.v*dt),nx=p.x+(x-p.x)/d*st,nz=p.z+(z-p.z)/d*st,free=footBlocked(p.x,p.z,p.y,.25);let ok=false;
      if(free||pet.k==='parrot'||!footBlocked(nx,p.z,p.y,.25)){p.x=nx;ok=true}if(free||pet.k==='parrot'||!footBlocked(p.x,nz,p.y,.25)){p.z=nz;ok=ok&&true}else ok=false;
      p.stuck=ok?Math.max(0,p.stuck-dt):p.stuck+dt;
    }
    return d;
  }
  // ---------- things to do ----------
  function act(k){
    if(!pet||!G.onFoot()||cd>0||F.train||F.boat||F.bus||F.lu)return;const o=mine();
    if(k==='pet'){const [x,z]=[F.x+Math.cos(F.a)*1.25,F.z+Math.sin(F.a)*1.25];p.task={k,t:0,x:footBlocked(x,z,F.y,.25)?p.x:x,z:footBlocked(x,z,F.y,.25)?p.z:z};F.wave=1.2}
    else if(k==='food'){
      let [x,z]=[F.x+Math.cos(F.a)*1.9,F.z+Math.sin(F.a)*1.9];if(footBlocked(x,z,F.y,.3))[x,z]=beside();
      foodM.visible=true;foodM.position.set(x,footH(x,z,F.y),z);G.sfx.pop();p.task={k,t:0,x,z,n:0};
    }else if(k==='ball'){
      const s=G.room()?5:11;Object.assign(ball,{live:true,x:F.x+Math.cos(F.a)*.6,y:F.y+1.5,z:F.z+Math.sin(F.a)*.6,vx:Math.cos(F.a)*s,vz:Math.sin(F.a)*s,vy:6});F.wave=.35;G.sfx.jump();p.task={k,t:0,got:false};
    }else if(k==='trick'){const l=PETTRICKS.slice(0,hearts(o)),fresh=l.filter(q=>q!==p.last),n=p.last=pick(fresh.length?fresh:l);p.task={k,t:0,n,len:n==='dance'?2.6:n==='show'?2.4:1.3};voice();say(SAY[pet.k])}
    cd=.5;
  }
  function doTask(dt,time){
    const T=p.task,o=mine();T.t+=dt;p.still=0;
    if(T.k==='pet'){if(T.t<1.2&&!T.on&&moveTo(T.x,T.z,9,dt,.2)>.35)return;if(!T.on){T.on=true;T.t=0;voice();say(SAY[pet.k]);love(1)}p.v*=.8;p.a=G.lerpA(p.a,Math.atan2(F.z-p.z,F.x-p.x),dt*8);if(T.t>.5&&!T.b){T.b=true;G.floatText('❤️',p.x+.4,p.y+1.6,p.z,1)}if(T.t>1.4)p.task=null}
    else if(T.k==='food'){
      const a=Math.atan2(T.z-p.z,T.x-p.x),r=pet.q.mouth[0]-.05;if(!T.on){if(moveTo(T.x-Math.cos(a)*r,T.z-Math.sin(a)*r,12,dt,.12)<.3||T.t>4){T.on=true;T.t=0}return}
      p.v*=.7;p.a=G.lerpA(p.a,a,dt*9);p.eat=1;if(T.t>T.n*.45){T.n++;G.tone(300+T.n%2*90,.05,'triangle',.06,.7)}
      if(T.t>2.2){foodM.visible=false;p.eat=0;p.task=null;say(pick(['יאמי!','טעים!','עוד!']));love(1)}
    }else if(T.k==='ball'){
      if(!T.got){if(T.t>.4&&moveTo(ball.x,ball.z,15,dt,.15)<.75&&ball.y<p.y+1.1){T.got=true;ball.live=false;G.sfx.pick();T.t=0}if(T.t>7){T.got=true;ball.live=false}}
      else{const a=F.a,x=F.x+Math.cos(a)*1.3,z=F.z+Math.sin(a)*1.3;if(moveTo(footBlocked(x,z,F.y,.25)?F.x:x,footBlocked(x,z,F.y,.25)?F.z:z,14,dt,.3)<.7||T.t>7){ballM.visible=false;p.task=null;voice();love(1);if(Math.random()<.35){G.addCoins(1);G.sfx.coin();say('מצאתי גם מטבע! +1',1.8)}else say(SAY[pet.k])}}
    }else if(T.k==='trick'){p.v*=.8;if(T.n==='show'&&!T.b&&T.t>.5){T.b=true;show()}if(T.t>T.len){p.task=null;G.sfx.win();G.burst(p.x,1.5,p.z,26);if(Math.random()<.5)love(1)}}
    else if(T.k==='dig'){
      if(!T.on){if(moveTo(T.x,T.z,11,dt,.2)<.4){T.on=true;T.t=0}else if(T.t>4)p.task=null;return}
      p.v=0;if(Math.random()<dt*9)G.addPuff(p.x+Math.cos(p.a)*.5,p.y+.2,p.z+Math.sin(p.a)*.5,.2,.6,false);
      if(T.t>1.5){p.task=null;const n=pick([2,2,3,5]);G.addCoins(n);G.sfx.unlock();G.burst(p.x,1.2,p.z,30);say(`${o.n} מצא מטבעות! +${n}`,2)}
    }else if(T.k==='sleep'){
      if(!T.on){if(moveTo(T.x,T.z,5,dt,.1)<.3||T.t>5){T.on=true;T.t=0;p.x=T.x;p.z=T.z}return}
      p.v=0;p.y=.24;p.nap=1;if((T.z0=(T.z0||0)-dt)<0){T.z0=1.8;G.floatText('זזז...',p.x,1.4,p.z,1.4)}
      if(T.t>T.min&&(Math.abs(F.v)>1&&Math.hypot(F.x-p.x,F.z-p.z)>4.2||!G.room())){p.nap=0;p.task=null;say('בוקר טוב!')}
    }
  }
  function show(){// the last trick is different for every pet
    const k=pet.k;G.sfx.unlock();
    if(k==='dragon')for(let i=0;i<14;i++)G.addPuff(p.x+Math.cos(p.a)*(1.2+i*.14),p.y+1.1+i*.05,p.z+Math.sin(p.a)*(1.2+i*.14),.16+i*.02,.9,true);
    G.burst(p.x+Math.cos(p.a),1.8,p.z+Math.sin(p.a),k==='unicorn'?90:55);say({dog:'אני כלב־על!',cat:'פררר...',bunny:'הופ הופ הופ!',turtle:'סלטה!',parrot:'תוכי חכם! תוכי חכם!',unicorn:'קסם!',dragon:'קונפטי!'}[k],1.8);
  }
  function stepBall(dt){
    if(ball.live){
      ball.vy-=16*dt;const nx=ball.x+ball.vx*dt,nz=ball.z+ball.vz*dt;if(footBlocked(nx,ball.z,ball.y,.15))ball.vx*=-.5;else ball.x=nx;if(footBlocked(ball.x,nz,ball.y,.15))ball.vz*=-.5;else ball.z=nz;
      ball.y+=ball.vy*dt;const g=footH(ball.x,ball.z,ball.y)+.2;if(ball.y<g){ball.y=g;ball.vy=ball.vy<-1.5?-ball.vy*.55:0;const k=Math.exp(-dt*14);ball.vx*=k;ball.vz*=k}
      ballM.position.set(ball.x,ball.y,ball.z);ballM.rotation.z-=ball.vx*dt*4;ballM.visible=true;
    }else if(p.task&&p.task.k==='ball'&&p.task.got){const [m,h]=pet.q.mouth;ballM.visible=true;ballM.position.set(p.x+Math.cos(p.a)*m,p.y+h+(p.lift||0),p.z+Math.sin(p.a)*m)}
    else ballM.visible=false;
  }
  // ---------- every frame ----------
  const _seat={};
  function frame(dt,time){
    if(!pet){hud();return}
    const foot=G.onFoot(),k=pet.k,seat=!foot||F.train||F.boat||F.bus||F.lu;cd-=dt;p.lift=0;
    if(!foot){// on the vehicle, next to whatever else is on the roof
      if(pet.root.parent!==G.tilt)G.tilt.add(pet.root);const s=PETSEAT[S.veh]||PETSEAT.car,c=G.cargoOn()&&!TWO[S.veh]?.9:0;pet.root.position.set(s[0]+c,s[1],0);pet.root.rotation.set(0,0,0);pet.root.scale.setScalar(s[2]*(c?.75:1));
      p.v=0;p.task=null;p.room=undefined;ball.live=false;ballM.visible=foodM.visible=false;p.y=0;
    }else{
      if(pet.root.parent!==scene)scene.add(pet.root);
      if(p.room!==G.room()||F.ride&&D2(F.x,F.z)>14){p.room=G.room();const [x,z]=beside();jumpTo(x,z);p.a=F.a;p.task=null;ball.live=false;foodM.visible=false;p.nap=p.eat=0}
      if(F.lu){const q=G.luna().pet(_seat);p.x=q.x;p.z=q.z;p.y=q.y+.14;p.a=q.a;p.v=0;p.task=null}
      else if(F.train||F.boat||F.bus){const f=F.boat?2.6:.1,r=F.boat?0:F.bus?-1.24:.72;p.x=F.x+Math.cos(F.a)*f-Math.sin(F.a)*r;p.z=F.z+Math.sin(F.a)*f+Math.cos(F.a)*r;p.y=F.y+(F.boat?.02:.14);p.a=F.a;p.v=0;p.task=null}
      else if(G.deco())p.v=0;
      else if(p.task)doTask(dt,time);
      else{
        const ca=Math.cos(F.a),sa=Math.sin(F.a),run=Math.abs(F.v),d0=D2(F.x,F.z);
        // stay a little behind and to the side; do not turn round with every step of the player
        if(k==='parrot'){const w=run>1?[-1,.9]:[0,.02],x=F.x+ca*w[0]-sa*w[1],z=F.z+sa*w[0]+ca*w[1];moveTo(x,z,17,dt,.04);if(run<1&&D2(x,z)<.4)p.a=G.lerpA(p.a,F.a,dt*6)}
        else if(d0>2.3||run>1.2){const x=F.x-ca*1.5-sa*1,z=F.z-sa*1.5+ca*1,b=footBlocked(x,z,F.y,.25);moveTo(b?F.x-ca*.9:x,b?F.z-sa*.9:z,Math.max(6,run*1.35+2),dt,.3)}
        else{p.v+=(0-p.v)*Math.min(1,dt*9)}
        p.still=p.v<.4&&run<.3?p.still+dt:0;if(p.still>.6&&k!=='parrot')p.a=G.lerpA(p.a,Math.atan2(F.z-p.z,F.x-p.x),dt*2.5);
        // sleeping place at home
        const bed=p.still>5&&G.petBed();if(bed)p.task={k:'sleep',t:0,x:bed[0],z:bed[1],min:3};
        if(!G.room()&&(nextDig-=dt)<0&&k!=='turtle'&&k!=='parrot'&&!F.ride){nextDig=rnd(70,120);const x=F.x+ca*rnd(3,5)-sa*rnd(-2,2),z=F.z+sa*rnd(3,5)+ca*rnd(-2,2);if(!footBlocked(x,z,F.y,.4)){p.task={k:'dig',t:0,x,z};voice();say('הרחתי משהו!',1.4)}}
        else if(!G.room()&&nextDig<0){nextDig=rnd(70,120);G.addCoins(2);G.sfx.coin();say(`${name()} מצא מטבעות! +2`,1.8)}
      }
      if(!seat&&!G.deco()&&(D2(F.x,F.z)>(p.task?26:13)||p.stuck>1.1)){const [x,z]=beside();jumpTo(x,z,true);if(p.task&&p.task.k!=='sleep'){p.task=null;ball.live=false;foodM.visible=false;p.eat=0}}
      if(!seat&&!p.nap){const g=footH(p.x,p.z,p.y+.4);p.y+=(g-p.y)*Math.min(1,dt*14)}
      if(!seat)stepBall(dt);else ballM.visible=foodM.visible=false;
      pet.root.rotation.set(0,-p.a,0);pet.root.scale.setScalar(pet.size);
    }
    pose(dt,time,foot,seat);
    if(foot)pet.root.position.set(p.x,p.y,p.z);
    pet.root.visible=!G.garage();hud();
  }
  function pose(dt,time,foot,seat){
    const q=pet.part,r=pet.rig,k=pet.k,m=Math.min(1,p.v/5),T=p.task,st=(n,v,s=8)=>{p[n]=(p[n]||0)+(v-(p[n]||0))*Math.min(1,dt*s)};
    p.ph+=p.v*dt*(k==='bunny'?1.5:k==='unicorn'?1.9:2.6);const s=Math.sin(p.ph)*m*.85,c=Math.cos(p.ph)*m;
    st('sit',!p.nap&&!p.eat&&!(T&&T.k==='trick')&&(seat||p.still>1.6)?1:0,5);st('lie',p.nap?1:0,4);st('down',p.eat?1:0);
    r.position.set(0,0,0);r.rotation.set(0,0,0);
    if(q.leg_fl){
      if(k==='bunny'){const h=Math.abs(Math.sin(p.ph));r.position.y=h*.42*m;r.rotation.z=Math.cos(p.ph*2)*.16*m;for(const n of['leg_fl','leg_fr'])q[n].rotation.z=h*.9*m;for(const n of['leg_bl','leg_br'])q[n].rotation.z=-h*.9*m+.1}
      else{q.leg_fl.rotation.z=q.leg_br.rotation.z=s;q.leg_fr.rotation.z=q.leg_bl.rotation.z=-s;r.position.y=Math.abs(c)*.07}
      if(p.sit>.01&&k!=='bunny'){const a=p.sit;r.rotation.z+=.42*a;r.position.y-=.05*a;for(const n of['leg_fl','leg_fr'])q[n].rotation.z-=.42*a;for(const n of['leg_bl','leg_br'])q[n].rotation.z+=.85*a}
      if(p.lie>.01)r.position.y-=.2*p.lie;
    }
    if(q.tail)q.tail.rotation.y=Math.sin(time*(k==='cat'?2.6:p.still>0||T?11:7))*(k==='cat'?.3:k==='parrot'?.1:.45)*(1-p.lie);
    const hy=foot&&!seat&&!T?Math.max(-.7,Math.min(.7,Math.atan2(Math.sin(-(Math.atan2(F.z-p.z,F.x-p.x)-p.a)),Math.cos(Math.atan2(F.z-p.z,F.x-p.x)-p.a)))):0;st('look',k==='parrot'||p.v>2?0:hy,5);
    q.head.rotation.set(0,p.look,Math.sin(time*1.7)*.04+(p.v>6?.05:0)-(p.sit*.3)*(k==='bunny'||!q.leg_fl?0:1)-p.lie*.35-p.down*(.85+Math.sin(time*14)*.12),'YZX');
    if(q.wing_l){
      const flying=k==='parrot'?(p.v>.8||seat?0:0)+(p.v>.8?1:0):(p.v>7||T&&T.k==='trick'?1:0);st('fly',flying,6);const f=p.fly*(Math.sin(time*(k==='parrot'?22:15))*.8+.55)+Math.sin(time*2)*.05;q.wing_l.rotation.x=-f;q.wing_r.rotation.x=f;
      if(k==='dragon')p.lift=p.fly*(.35+Math.sin(time*7)*.08);
      else if(foot&&!seat){// the parrot flies next to the head and rests on the shoulder
        const near=Math.hypot(F.x-p.x,F.z-p.z)<.5&&!T;st('up',T&&T.k==='food'?0:near?1:1.55,5);p.lift=p.up+(near?0:Math.sin(time*5)*.08);if(near&&p.up<1.06){const w=.36;p.x+=(F.x-Math.sin(F.a)*w-p.x)*Math.min(1,dt*20);p.z+=(F.z+Math.cos(F.a)*w-p.z)*Math.min(1,dt*20);p.lift=1.08+(F.y-p.y)}
      }
    }
    if(!q.leg_fl&&k==='turtle'){r.rotation.x=Math.sin(p.ph*.8)*.05*m;r.position.y=0}
    if(foot&&!F.ground&&!seat&&p.v>1&&k!=='parrot')p.lift=Math.max(p.lift,.35);
    if(T&&T.k==='trick'){
      const u=T.t/T.len,e=Math.sin(Math.min(1,u)*Math.PI);
      if(T.n==='spin')r.rotation.y=u*Math.PI*4;else if(T.n==='jump'){r.position.y+=e*1.5;r.rotation.z=u*Math.PI*2}else if(T.n==='roll'){r.position.y+=.45+e*.1;r.rotation.x=u*Math.PI*2;}
      else if(T.n==='dance'){r.rotation.y=Math.sin(T.t*9)*.6;r.position.y+=Math.abs(Math.sin(T.t*9))*.35}else{r.position.y+=e*1.1;r.rotation.y=u*Math.PI*6}
      if(T.n==='jump'){r.position.x=-Math.sin(u*Math.PI*2)*.5;r.position.y+=(1-Math.cos(u*Math.PI*2))*.35}
    }else if(T&&T.k==='pet'&&T.on)r.position.y+=Math.abs(Math.sin(T.t*8))*.22;
    else if(T&&T.k==='dig'&&T.on){r.rotation.z=-.25;if(q.leg_fl){q.leg_fl.rotation.z=Math.sin(time*26)*.8;q.leg_fr.rotation.z=-Math.sin(time*26)*.8}}
    r.position.y+=p.lift;pet.sh.visible=foot&&!seat;pet.sh.position.y=.05;pet.sh.scale.setScalar(k==='parrot'?.7:1);
  }
  // ---------- buttons and the adoption sheet ----------
  const pic=(el,k)=>{const i=PETPICS.n.indexOf(k);el.style.backgroundImage=`url(${PETPICS.src})`;el.style.backgroundPosition=`${i%7*100/6}% ${Math.floor(i/7)*100}%`};
  let shown='';
  function hud(){
    const v=G.onFoot()&&!G.paused()&&!G.deco()&&!F.train&&!F.boat&&!F.bus&&!F.lu,key=v+(D().cur||'')+bar;if(key===shown)return;shown=key;if(!v)bar=false;
    $('paw').hidden=!v;$('petBar').hidden=!v||!bar||!pet;document.body.classList.toggle('petbar',v&&bar&&!!pet);pic($('paw').firstElementChild,D().cur||'dog');$('paw').classList.toggle('none',!pet);
  }
  $('paw').onclick=()=>{if(!pet){G.room()==='vet'?open():G.toVet(open);return}bar=!bar;G.sfx.pick();hud()};
  for(const k of['pet','food','ball','trick'])$('p_'+k).onclick=()=>act(k);
  $('p_more').onclick=()=>open();
  function open(){sheetOpen=true;$('petS').hidden=false;fill()}
  $('petX').onclick=()=>{sheetOpen=false;$('petS').hidden=true};
  function adopt(k){
    const d=D(),n=Object.keys(d.own).length,cost=n?PETINFO[k][1]:0;
    if(!d.own[k]){if(S.coins<cost)return;if(cost)G.spend(cost);const used=Object.values(d.own).map(o=>o.n);d.own[k]={n:pick(PETNAMES.filter(q=>!used.includes(q))),c:0,w:null,l:0};d.cur=k;build();G.sfx.unlock();G.burst(F.x,2,F.z,90);G.toast(`${d.own[k].n} הצטרף אליכם!`,2.6);if(G.onFoot()){bar=true;sheetOpen=false;$('petS').hidden=true;setTimeout(()=>pet&&voice(),500)}}
    else{d.cur=k;build();voice()}
    G.save();shown='';hud();fill();
  }
  function fill(){
    if(!sheetOpen)return;const d=D(),L=$('petList'),M=$('petMine'),first=!Object.keys(d.own).length;L.textContent=M.textContent='';
    $('petT').textContent=first?'בוחרים חבר חדש. הראשון במתנה!':`יש לכם ${S.coins} מטבעות`;
    for(const k in PETINFO){
      const [n,cost]=PETINFO[k],o=d.own[k],b=document.createElement('button'),i=document.createElement('i'),t=document.createElement('div'),s=document.createElement('span');pic(i,k);
      t.textContent=o?o.n:n;s.textContent=o?(d.cur===k?'איתכם עכשיו':'לקחת איתי'):first?'במתנה':cost+' מטבעות';b.className=d.cur===k?'on':o?'own':'';b.disabled=!o&&!first&&S.coins<cost;b.append(i,t,s);b.onclick=()=>adopt(k);L.append(b);
    }
    const o=mine();if(!o)return;
    const row=(t,...els)=>{const r=document.createElement('div'),h=document.createElement('b');h.textContent=t;r.append(h,...els);M.append(r)},btn=(t,f,c='')=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;b.className=c;return b};
    row(`${o.n} ${'❤️'.repeat(hearts(o))}`,btn('שם אחר',()=>{o.n=pick(PETNAMES.filter(q=>q!==o.n));G.sfx.pick();G.save();fill()}));
    row('צבע',...PETKIT.p[d.cur].coats.map((c,i)=>{const b=btn('',()=>{o.c=i;build();G.sfx.pick();G.save();fill()},'dot'+(o.c===i?' on':''));b.style.background=`linear-gradient(135deg,${c[0]} 55%,${c[1]} 55%)`;b.setAttribute('aria-label','צבע '+(i+1));return b}));
    row('מה ללבוש?',btn('בלי',()=>{o.w=null;build();G.save();fill()},o.w?'':'on'),...Object.keys(PETWEAR).map(w=>{const [n,cost]=PETWEAR[w],has=d.wear.includes(w),b=btn('',()=>{if(!has){if(S.coins<cost)return;G.spend(cost);d.wear.push(w);G.sfx.unlock()}else G.sfx.pick();o.w=w;build();G.save();fill()},'wear'+(o.w===w?' on':'')),i=document.createElement('i'),s=document.createElement('span');pic(i,'x_'+w);s.textContent=has?n:cost+' מטבעות';b.disabled=!has&&S.coins<cost;b.setAttribute('aria-label',n);b.append(i,s);return b}));
  }
  build();
  return {frame,act,build,adopt,open,p,get pet(){return pet},get bar(){return bar},out:()=>pet&&G.onFoot()&&!G.room()&&pet.k!=='parrot'&&!F.train&&!F.boat&&!F.bus&&!F.lu,has:()=>!!pet,sleep(x,z){if(pet){p.task={k:'sleep',t:0,x,z,min:4};return true}},reload(){build();shown=''}};
}
