// citymissions.js: the special missions of every city. game.js adds them to its own missions
function makeCityMissions(G){
  const {P,S,K,near,pickSpots,spotAt,setKid,placeKid,sfx,burst,floatText,toast,tell}=G,kids=G.kids(),pal=palOf(MISKIT),cache={};
  const mesh=k=>{const m=new THREE.Mesh(cache[k]||(cache[k]=unpack(MISKIT,MISKIT.p[k].body,pal)),VMAT);m.castShadow=true;return m};
  const drop=m=>{if(m&&m.parent)m.parent.remove(m)},hideKids=()=>kids.forEach(k=>{if(k.state==='wait'||k.state==='board')setKid(k,'off')}),nearest=l=>l.reduce((a,b)=>(a.x-P.x)**2+(a.z-P.z)**2<(b.x-P.x)**2+(b.z-P.z)**2?a:b);
  const sight=k=>SIGHTS.find(s=>s.k===k),some=(l,n)=>l.map(q=>[Math.random(),q]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(q=>q[1]);
  // for a while the player drives something else; the own vehicle comes back afterwards
  const borrow=id=>{const was=S.veh;S.vehKeep=was;S.veh=id;G.setVehicle();return ()=>{S.veh=was;delete S.vehKeep;G.setVehicle()}};
  // ---------- things that lie in the streets and have to be brought somewhere ----------
  function gather(o){
    const to=o.to(),its=(o.at?o.at():pickSpots(o.k.length,['tower','park','place','houses','mark'],25,210,45).map(s=>spotAt(s,-2.8))).map((p,i)=>{const m=o.mesh?o.mesh(i):mesh(o.k[i]);m.scale.setScalar(o.s||1.45);m.position.set(p.x,.1,p.z);scene.add(m);return {x:p.x,z:p.z,m,i,name:o.names&&o.names[i]}});let left=its.slice(),t=0,cur=null;
    return {title:o.title,to,base:o.base||18,slow:o.slow||14,doneT:o.doneT,phase:0,
      hint(){if(this.phase===0&&P.z>-20&&o.at)return `נוסעים באוטוסטרדה ${LAND.to}`;return this.phase===0?(o.names&&left.length<3?'חסר עוד: '+left.map(q=>q.name).join(', '):`${o.what}: ${this.got} מתוך ${its.length}`):'עכשיו אל: '+to.name},
      tg(){if(this.phase===1)return to.door;if(!left.includes(cur))cur=nearest(left);return cur},dots(){return this.phase===0?left:null},
      step(dt){
        t+=dt;for(const q of left){q.m.rotation.y=t*1.3+q.i;q.m.position.y=.15+Math.abs(Math.sin(t*3+q.i))*.4}
        if(this.phase===1){if(near(to.door,56)){if(o.end)o.end(to.door);G.finish(to.door.x,to.door.z,o.fixed)}return}
        for(const q of left)if(near(q,24)){
          left=left.filter(a=>a!==q);this.got++;this.started=true;(o.sound||sfx.pick)();burst(q.x,1.6,q.z,26);floatText((q.name||'יש!')+(q.name?'!':''),q.x,3.4,q.z,1.5);if(q.name)G.say(q.name);
          const c=G.veh().cargo,i=this.got-1;G.tilt().add(q.m);q.m.scale.setScalar(.42);q.m.position.set(c[0]-.55+(i%3)*.5,c[1]-.05,i<3?-.32:.32);q.m.rotation.set(0,i,0);
          if(!left.length){this.phase=1;toast('הכול איתנו!')}G.showMis();break;
        }
      },clean(){its.forEach(q=>drop(q.m))}};
  }
  // ---------- the tram: it follows its rails, one only drives and brakes ----------
  function rails(l){
    const len=lineLen(l),at=s=>{const q=linePos(l,s);return {x:q.x,z:q.z,a:q.a}},find=(x,z)=>{let b=0,d=1e9;for(let s=0;s<len;s+=.5){const p=at(s),e=(p.x-x)**2+(p.z-z)**2;if(e<d){d=e;b=s}}return b};return {len,at,find};
  }
  function tram(){
    const l=LINES[1]||LINES[0],R=rails(l),stops=l.stops.map(q=>({q,s:q.gs})).sort((a,b)=>a.s-b.s),mod=v=>((v%R.len)+R.len)%R.len;
    // our tram takes the place of the one that runs on this line
    const own=BUSES.filter(b=>b.bus===l),cars=G.cars();for(const b of own){if(b.lock)leaveJunction(b);putOn(b,null,0);const i=cars.indexOf(b);if(i>=0)cars.splice(i,1);b.away=true;b.g.visible=false}
    const back=borrow('tram'),aboard=[],sit=(who,f,r)=>{const p=makePerson(...who);p.g.position.set(f,BUSSEAT-.32,r);if(p.sit)p.sit();p.g.traverse(o=>{o.castShadow=false});G.tilt().add(p.g);aboard.push(p.g)};sit([S.who||'dad'],3.35,0);let k=stops.reduce((a,b,i)=>(b.q.x-P.x)**2+(b.q.z-P.z)**2<(stops[a].q.x-P.x)**2+(stops[a].q.z-P.z)**2?i:a,0),s=mod(stops[k].s-34),hold=0,stuck=0,seats=0;
    const folk=()=>{const q=stops[k].q;for(const j of[0,1]){const c=kids[(seats+j)%6];if(c.state!=='board')placeKid(c,{x:q.px-q.rx*.6+q.rz*(j*1.3-.4),z:q.pz-q.rz*.6-q.rx*(j*1.3-.4)},Math.atan2(q.rz,-q.rx),'wait')}};
    const put=()=>{const p=R.at(s);P.x=p.x;P.z=p.z;P.a=p.a;P.y=0;P.ground=true;P.vy=0};P.v=0;put();G.face();folk();
    return {title:CITY.tramT||'נוהגים בחשמלית!',base:20,slow:18,doneT:'הגענו! תודה לנהגים!',rail:true,own:true,phase:0,
      hint(){return hold>0?'הנוסעים עולים...':`התחנה הבאה: ${stops[k].q.name} · עוזבים את הגז כדי לעצור`},tg(){return {x:stops[k].q.x,z:stops[k].q.z,soft:true}},dots(){return [stops[k].q]},
      drive(dt){
        const d=mod(stops[k].s-s+R.len/2)-R.len/2,fx=Math.cos(P.a),fz=Math.sin(P.a);let max=19;
        for(const c of cars){const dx=c.x-P.x,dz=c.z-P.z,al=dx*fx+dz*fz;if(al>0&&al<17&&Math.abs(dz*fx-dx*fz)<2.1&&Math.cos(c.rot)*fx-Math.sin(c.rot)*fz>.5)max=Math.min(max,Math.max(0,(al-9.6)*1.6))}
        stuck=max<.5?stuck+dt:0;if(stuck>5)max=6;// never wait for ever
        if(hold>0){hold-=dt;P.v=0;if(hold<=0){k=(k+1)%stops.length;this.phase++;for(const j of[0,1]){const n=aboard.length-1;if(n<8)sit(KIDS[(seats-2+j)%6],2.2-1.3*(n>>1),n%2?.62:-.62)}if(this.got>=4){G.finish(P.x,P.z);return}folk();G.showMis()}return}
        if(K.u)P.v=Math.min(max,P.v+8*dt);else{P.v=Math.max(0,P.v-(K.d?20:4)*dt);if(d>0&&d<46)P.v=Math.min(Math.max(P.v,Math.min(3,d+.3)),Math.sqrt(2*6.5*d)+.15)}// lets go of the gas: it rolls into the stop by itself
        P.v=Math.min(P.v,max);s=mod(s+P.v*dt);put();
        if(Math.abs(d)<3&&P.v<.9&&!K.u){hold=2;P.v=0;this.got++;this.started=true;sfx.ring();for(const j of[0,1]){const c=kids[(seats+j)%6];setKid(c,'board');c.t=-j*.3}seats+=2;floatText('עולים!',P.x,5,P.z);burst(P.x,3,P.z,24);G.showMis()}
        else if(d<-9){for(const j of[0,1])setKid(kids[(seats+j)%6],'off');k=(k+1)%stops.length;toast('פספסנו! עוצרים בתחנה הבאה');folk();G.showMis()}
      },step(){},
      clean(){
        hideKids();P.v=0;aboard.forEach(drop);back();
        for(const b of own){b.away=false;for(let i=0;i<40;i++){const p=linePos(l,l.stops[0].gs+i*17),{x,z}=p;if(i<39&&(p.ls>l.rt.seg[p.k].l.len-9||Math.hypot(x-P.x,z-P.z)<40||cars.some(c=>Math.hypot(c.x-x,c.z-z)<16)))continue;setBus(b,p);b.cur=0;b.hold=0;b.at=b.last=null;break}cars.push(b)}
      }};
  }
  // something good to eat or drink for four people who wait in the streets
  function serve(o){
      const from=byPlace(o.from),ss=pickSpots(4,['tower','mark','place'],40,210,55),tray=mesh(o.k),c=G.veh().cargo;tray.position.set(c[0],c[1]-.1,0);tray.visible=false;G.tilt().add(tray);
      kids.forEach(k=>setKid(k,'off'));const wait=ss.map((s,i)=>{const k=kids[i];placeKid(k,spotAt(s,1.1),s.rot,'wait');k.door=spotAt(s,-4.6);k.door.k=k;return k});
      return {title:o.title,base:18,slow:15,doneT:o.doneT,phase:0,left:()=>wait.filter(k=>k.state==='wait').map(k=>k.door),
        hint(){return this.phase===0?o.take+from.name:`${o.what}: ${this.got} מתוך 4`},tg(){if(this.phase===0)return from.door;const l=this.left();if(!l.includes(this.cur))this.cur=nearest(l);return this.cur},dots(){return this.left()},
        step(){
          if(this.phase===0){if(near(from.door,44)){this.phase=1;this.started=true;tray.visible=true;sfx.pick();burst(P.x,3,P.z,30);toast(o.smell);G.showMis()}return}
          for(const k of wait)if(k.state==='wait'&&near(k.door,48)){setKid(k,'cheer');this.got++;sfx.jingle();floatText(pick(o.say),k.x,3.4,k.z,1.4);burst(k.x,2,k.z,24);if(this.got===4){G.finish(k.door.x,k.door.z);return}G.showMis()}
        },clean(){drop(tray);hideKids()}};
  }
  // the missions of the country: what grows there, and the animals that ran away
  const farm=()=>{const b=byLand('c_farm');return {name:LAND.farm,door:b.door}},kit=k=>{const m=new THREE.Mesh(G.land().geoOf(k),MAT);m.castShadow=true;return m};
  // the harvest: a tractor drives over a field until nothing stands there any more
  function reap(){
    // only fields that one reaches from a country road, with nothing in between
    const b=byLand('c_farm'),clear=(x,z,X,Z)=>{const l=Math.hypot(X-x,Z-z),n=Math.ceil(l/1.5);for(let i=0;i<=n;i++)if(landSolid(x+(X-x)*i/n,z+(Z-z)*i/n,2.1))return false;return true};
    const start=f=>{const n=NET.nearest(f[0],f[1],e=>e.car&&!e.quiet,60);if(!n||n.d>36||n.e.t==='hw')return null;const d=n.e.lane[1]?1:-1,l=n.e.lane[d],s=Math.max(3,Math.min(l.len-3,(d>0?n.s-(n.e.len-l.len)/2:n.e.len-n.s-(n.e.len-l.len)/2)-22)),q=NET.along(l.p,l.cum,s),T=PROPS['cr_'+LAND.crops[f[3]]].filter(o=>(o.x-f[0])**2+(o.z-f[1])**2<240),by=(x,z)=>T.reduce((a,o)=>Math.hypot(o.x-x,o.z-z)<Math.hypot(a.x-x,a.z-z)?o:a),t1=by(q[0],q[1]),t2=by(n.q[0],n.q[1]);return clear(q[0],q[1],t1.x,t1.z)&&clear(n.q[0],n.q[1],t2.x,t2.z)?{q,T}:null};
    const all=NET.fields.filter(f=>!LANDTREES.includes(LAND.crops[f[3]])&&LAND.crops[f[3]]!=='vines').map(f=>[Math.hypot(f[0]-b.cx,f[1]-b.cz),f]).sort((a,b)=>a[0]-b[0]),L=[];for(const [,f] of all){const s=start(f);if(s)L.push(s);if(L.length>4)break}
    const go=pick(L),q=go.q,T=go.T.map(o=>({o,x:o.x,z:o.z,up:true})),back=borrow('tractor'),bales=[];Object.assign(P,{x:q[0],z:q[1],a:Math.atan2(q[3],q[2]),v:0,y:0,vy:0,ground:true});G.face();const redraw=()=>setNear(NEAR);
    return {title:'עונת הקציר! נוהגים בטרקטור',base:28,slow:16,doneT:'קצרנו את כל השדה!',own:true,phase:0,
      hint(){return `נוסעים על השדה: ${this.got} מתוך ${T.length}`},tg(){const l=T.filter(t=>t.up);if(!l.includes(this.cur))this.cur=nearest(l);return {x:this.cur.x,z:this.cur.z,soft:true}},dots(){return T.filter(t=>t.up)},
      step(){let ch=false;for(const t of T)if(t.up&&(t.x-P.x)**2+(t.z-P.z)**2<15){t.up=false;t.o.m[13]-=60;ch=true;this.got++;this.started=true;sfx.pop();burst(t.x,1,t.z,14);if(this.got%6===0){const h=new THREE.Mesh(G.land().geoOf('c_hay'),MAT);h.castShadow=true;h.position.set(t.x,.25,t.z);h.rotation.y=Math.random()*3;scene.add(h);bales.push(h);floatText('חבילה!',t.x,3.4,t.z,1.2)}}
        if(ch){redraw();G.showMis();if(this.got>=T.length)G.finish(P.x,P.z)}},
      clean(){back();setTimeout(()=>{for(const t of T)if(!t.up)t.o.m[13]+=60;redraw();bales.forEach(drop)},9000)}};
  }
  return {
    reap,
    goods:()=>gather({k:Array(5).fill(0),at:()=>landSpots(5,95),mesh:()=>kit('c_item'),to:farm,title:LAND.item[1],what:LAND.item[2],doneT:LAND.item[3],base:26,slow:22}),
    herd:()=>gather({k:Array(4).fill(0),at:()=>landSpots(4,110),mesh:i=>kit('an_'+i%3),names:[0,1,2,3].map(i=>LAND.an[i%3]),to:farm,title:'החיות ברחו מהחווה!',what:'מחזירים חיות',doneT:'כל החיות חזרו לחווה!',base:26,slow:22,s:1.3}),
    tram,
    croissant:()=>serve({from:'bakery',k:'tray',title:'מחלקים קרואסונים חמים!',take:'לוקחים קרואסונים מ: ',what:'קיבלו קרואסון',smell:'איזה ריח טוב!',say:['מרסי!','יאמי!','טעים!'],doneT:'מרסי! כולם אכלו קרואסון!'}),
    tea:()=>serve({from:'bakery',k:'teatray',title:'השעה חמש, הגיע הזמן לתה!',take:'לוקחים תה ועוגיות מ: ',what:'קיבלו תה',smell:'תה חם ועוגיות!',say:['ת׳נק יו!','לאבלי!','צ׳ירס!'],doneT:'מסיבת התה הצליחה!'}),
    pizzas:()=>serve({from:'pizza',k:'pizzaboxes',title:'משלוח פיצות ברחבי רומא!',take:'לוקחים פיצות מ: ',what:'קיבלו פיצה',smell:'פיצה חמה מהתנור!',say:['גראציה!','מאמא מיה!','בואונו!'],doneT:'כולם אכלו פיצה! גראציה!'}),
    crown:()=>gather({k:Array(5).fill('crownjewel'),to:()=>sight('towerlondon'),title:'העורבים לקחו את הכתרים!',what:'אוספים כתרים',doneT:'הכתרים חזרו למצודה!'}),
    mosaic:()=>gather({k:Array(5).fill('mosaic'),to:()=>sight('colosseum'),title:'הפסיפס העתיק התפרק!',what:'אוספים חלקי פסיפס',doneT:'הפסיפס שוב שלם!'}),
    painting:()=>gather({k:Array(5).fill('painting'),to:()=>sight('louvre'),title:'הרוח העיפה ציורים מהלובר!',what:'אוספים ציורים',doneT:'הציורים חזרו למוזיאון!'}),
    rubber:()=>gather({k:Array(6).fill('rubberduck'),to:()=>byPlace('pool'),title:'ברווזי הגומי ברחו מהמרחצאות!',what:'אוספים ברווזים',doneT:'הברווזים חזרו לאמבטיה!',sound:sfx.quack}),
    shabbat:()=>gather({k:['challah','juice','candles','bouquet','hummus'],names:['חלה','מיץ ענבים','נרות','פרחים','חומוס'],to:()=>byPlace('grandma'),title:'קניות לשבת עם סבתא!',what:'אוספים קניות',doneT:'שבת שלום!',s:1.7}),
    treasure:()=>gather({k:Array(4).fill('mapscroll'),to:()=>G.beach,title:'מפת האוצר נקרעה!',what:'מוצאים חלקים של המפה',doneT:'מצאנו את האוצר!',fixed:35,
      end(d){const c=mesh('chest');c.scale.setScalar(1.7);c.position.set(d.x+6,.05,d.z+3);c.rotation.y=-.5;scene.add(c);burst(d.x+6,3,d.z+3,120);setTimeout(()=>drop(c),14000)}}),
    // three rides in a yellow taxi
    cabbie(){
      const back=borrow('taxi'),ss=pickSpots(3,['tower','place','park'],30,200,50),to=some(SIGHTS,3),call=i=>{const k=kids[i],s=ss[i];placeKid(k,spotAt(s,1.1),s.rot,'wait');k.door=spotAt(s,-4.4)};kids.forEach(k=>setKid(k,'off'));call(0);
      return {title:'נוהגים במונית צהובה!',base:22,slow:17,doneT:'נהגי המונית הכי טובים בעיר!',own:true,phase:0,
        hint(){const i=this.phase>>1;return this.phase%2?`מסיעים אל: ${to[i].n}`:`אוספים נוסע · נסיעה ${i+1} מתוך 3`},tg(){const i=this.phase>>1;return this.phase%2?to[i].door:kids[i].door},
        step(){
          const i=this.phase>>1;
          if(this.phase%2===0){if(near(kids[i].door,46)){setKid(kids[i],'board');this.phase++;this.told=this.phase;this.started=true;sfx.pick();tell(`${pick(['שלום!','היי!','בוקר טוב!'])} נוסעים אל ${to[i].n}, בבקשה!`,3);G.showMis()}return}
          if(near(to[i].door,80)){this.got++;G.addCoins(3);sfx.coin();floatText('תודה! טיפ +3',P.x,5,P.z,1.6);burst(P.x,3,P.z,30);if(this.got===3){G.finish(P.x,P.z);return}this.phase++;call(this.phase>>1);G.showMis()}
        },clean(){hideKids();back()}};
    },
    // a giant balloon on strings, and children who cheer along the way
    parade(){
      const b=mesh('paradeballoon'),rope=[-1.2,0,1.2].map(x=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,5).translate(0,.5,0),new THREE.MeshBasicMaterial({color:'#f4f4f4'}));m.userData.x=x;G.tilt().add(m);return m}),ss=pickSpots(5,['tower','mark','place'],35,200,50);
      kids.forEach(k=>setKid(k,'off'));const wait=ss.map((s,i)=>{const k=kids[i];placeKid(k,spotAt(s,1.1),s.rot,'wait');k.door=spotAt(s,-4.6);k.door.k=k;return k});G.tilt().add(b);let t=0;const up=new THREE.Vector3(0,1,0),v=new THREE.Vector3();
      return {title:'מצעד הבלונים! מובילים את הדינוזאור',base:20,slow:15,doneT:'איזה מצעד!',max:17,far:true,phase:0,left:()=>wait.filter(k=>k.state==='wait').map(k=>k.door),
        hint(){return `נוסעים לאט ליד הקהל: ${this.got} מתוך 5`},tg(){const l=this.left();if(!l.includes(this.cur))this.cur=nearest(l);return this.cur},dots(){return this.left()},
        step(dt){
          t+=dt;const y0=G.veh().cargo[1];b.position.set(1.2+Math.sin(t*.7)*.5-P.v*.03,10.2+Math.sin(t*1.1)*.4,Math.sin(t*.9)*.8);b.rotation.set(Math.sin(t*.8)*.08,Math.sin(t*.5)*.12,Math.sin(t*.6)*.06);
          for(const r of rope){v.set(b.position.x+r.userData.x*1.4,b.position.y-1.9,b.position.z).sub(r.position.set(0,y0,0));r.scale.set(1,v.length(),1);r.quaternion.setFromUnitVectors(up,v.normalize())}
          for(const k of wait)if(k.state==='wait'&&near(k.door,60)){setKid(k,'cheer');this.got++;this.started=true;sfx.jingle();floatText(pick(['הידד!','וואו!','דינוזאור!']),k.x,3.6,k.z,1.5);burst(k.x,4,k.z,70);burst(P.x,8,P.z,50);if(this.got===5){G.finish(k.door.x,k.door.z);return}G.showMis()}
        },clean(){drop(b);rope.forEach(drop);hideKids()}};
    }};
}
const byPlace=k=>places.find(b=>b.place.k===k);
