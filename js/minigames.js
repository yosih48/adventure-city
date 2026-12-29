// minigames.js: a small game in every building, played on a little theatre with a table. Everything on it was modelled in Blender (games.py)
const GAMEINFO={
  pizza:['פיצה לפי הזמנה','שמים על הפיצה את מה שמצויר על הלוח','#ffb36b','#ff9d4d','#e8453f'],
  ice:['מגדל גלידה','בונים את הגלידה לפי הסדר שעל הלוח','#ffc4dc','#ffaccd','#59c9b8'],
  market:['רשימת קניות','שמים בסל את מה שמצויר על הלוח','#a8dfae','#8fd097','#3a86ff'],
  school:['חשבון עם תפוחים','סופרים את התפוחים ובוחרים את התשובה','#8fd0c0','#79c2b0','#f0a63c'],
  vet:['מרפאת החיות','בוחרים מה יעזור לחיה','#9fe0d4','#86d2c4','#ff8fab'],
  police:['של מי הצל?','מוצאים איזה חפץ מסתתר בצל','#9fbcf2','#88a9ea','#2456b8'],
  home:['מסדרים צעצועים','שמים כל כדור בארגז בצבע שלו','#ffe0a0','#ffd383','#8a5cc2'],
  library:['משחק זיכרון','מוצאים שתי תמונות זהות','#cdb4f0','#bda0ea','#5a3d9a'],
  bakery:['לחמניות נופלות','מזיזים את המגש ותופסים','#ffd9a0','#ffcb84','#b0713a'],
  cinema:['פופקורן!','מזיזים את הדלי ותופסים','#8d7bd0','#7c69c4','#c1121f'],
  zoo:['דגים צבעוניים','נוגעים רק בדגים שבצבע של הלוח','#6fc3ea','#58b4e0','#2a9d8f'],
  pool:['כדורים קופצים','נוגעים רק בכדורים שבצבע של הלוח','#9fe6f5','#86daec','#ff9430'],
  fire:['מכבים את האש','נוגעים בלהבות ומתיזים מים','#a9d8f5','#94cbee','#e8453f'],
  toys:['הרובוט אומר','מסתכלים, מקשיבים וחוזרים על הסדר','#ffc98f','#ffba73','#3a86ff'],
  grandma:['איפה העוגייה?','עוקבים אחרי הכוס עם העוגייה','#ffc9dd','#ffb5d0','#d977a8']};
const GAMEMAT=new THREE.MeshPhongMaterial({vertexColors:true,shininess:50,specular:0x191919});lookShiny(GAMEMAT,.03);GAMEMAT.customProgramCacheKey=()=>'game';
const GAMELIT=new THREE.MeshBasicMaterial({vertexColors:true});
const GCOL={red:['#f04545','#c92f2f','אדום'],blue:['#3a86ff','#2466d1','כחול'],green:['#3fc063','#2b9a4a','ירוק'],yellow:['#ffcf33','#e0ab12','צהוב'],pink:['#ff8fc0','#e76aa2','ורוד'],purple:['#9a6be0','#7a4cc2','סגול'],orange:['#ff9430','#dc7414','כתום'],mint:['#8ee8c8','#66cda8','מנטה'],choc:['#8a5a3a','#6d4428','שוקולד'],cream:['#fff2d6','#ecd9b2','וניל']};
// a pet put together out of its parts; legs and tail can be moved by the game
function petFigure(k,coat=0){
  const q=PETKIT.p[k],pal=palOf(PETKIT);q.coats[0].forEach((h,i)=>{pal[PETKIT.pal.indexOf(h)]=new THREE.Color(q.coats[coat][i])});
  const g=new THREE.Group(),part={};for(const n in q.parts){const p=new THREE.Group(),m=new THREE.Mesh(unpack(PETKIT,q.parts[n],pal),MAT);m.castShadow=true;p.position.fromArray(q.parts[n].o);p.add(m);g.add(p);part[n]=p}
  g.userData.part=part;return g;
}
function makeGames(G){
  const {$,S,K}=G,AT={x:RX,z:RZ-300},root=new THREE.Group();root.position.set(AT.x,0,AT.z);root.visible=false;scene.add(root);
  let id=null,g=null,tw=[],hits=[],stageM=null,T=0,over=false,wideX=5.6;// wideX: how far to the side things may swim
  const rec=()=>S.games||(S.games={});
  // ---------- things ----------
  const geos={},geo=(D,k,swap)=>{const key=D.s+k+JSON.stringify(swap||0);if(geos[key])return geos[key];const pal=palOf(D);for(const h in swap||{})pal[D.pal.indexOf(h)]=new THREE.Color(swap[h]);return geos[key]=unpack(D,D.p[k].body,pal)};
  const paint=c=>({'#ff5d73':GCOL[c][0],'#e23b56':GCOL[c][1]});
  function put(o,x=0,y=1,z=0,s=1,ry=0){o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(0,ry,0);root.add(o);return o}
  const thing=(k,c,D=GAMEKIT)=>{const m=new THREE.Mesh(geo(D,k,c),GAMEMAT);m.castShadow=m.receiveShadow=true;return m};
  const homeThing=k=>{HOMEKIT.shade=.5;return thing(k,null,HOMEKIT)};
  function textPlane(t,w,h,size=150,col='#1d3557'){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d');x.font=`800 ${size}px Rubik, Arial, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=col;x.fillText(t,256,c.height*.54,500);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));return m}
  const picImg={};function picPlane(P,k,s){
    const c=document.createElement('canvas');c.width=c.height=128;const t=new THREE.CanvasTexture(c),i=P.n.indexOf(k),im=picImg[P.src.length]||(picImg[P.src.length]=Object.assign(new Image(),{src:P.src})),draw=()=>{const q=im.width/7;c.getContext('2d').drawImage(im,i%7*q,Math.floor(i/7)*q,q,q,0,0,128,128);t.needsUpdate=true};
    im.complete&&im.width?draw():im.addEventListener('load',draw,{once:true});return new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:t,transparent:true}));
  }
  const drop=o=>{root.remove(o);tw=tw.filter(t=>t.o!==o);hits=hits.filter(h=>h!==o)};
  const click=(o,f)=>{o.userData.hit=f;hits.push(o);return o};
  // ---------- movement ----------
  const ease=u=>u<.5?2*u*u:1-(2-2*u)**2/2,back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2;
  function go(o,to,d=.4,f=ease,end,hop=0){const from={x:o.position.x,y:o.position.y,z:o.position.z,s:o.scale.x,ry:o.rotation.y};tw=tw.filter(t=>t.o!==o||t.keep);tw.push({o,from,to,t:0,d,f,end,hop})}
  const wait=(d,end)=>tw.push({o:null,t:0,d,end});
  const shake=o=>{const x=o.position.x;tw.push({o,t:0,d:.45,keep:true,wig:x,end:()=>{o.position.x=x}})};
  const pos=o=>o.getWorldPosition(new THREE.Vector3());
  function good(o,n=22){G.sfx.coin();const p=pos(o);G.burst(p.x,p.y+.6,p.z+.4,n)}
  function bad(o){g.mist++;G.sfx.bump();if(o)shake(o);hint('ננסה שוב!')}
  const hint=t=>{$('gHint').textContent=t;if(t)G.say(t)};
  function progress(){$('gStep').textContent='●'.repeat(Math.min(g.done,g.rounds))+'○'.repeat(Math.max(0,g.rounds-g.done))}
  const cheer=()=>hint(pick(['כל הכבוד!','מצוין!','יופי!','אלופים!']));
  function clear(){for(const o of[...root.children])if(o!==stageM&&!o.userData.stay)root.remove(o);tw=[];hits=[];g.objs=[]}
  function nextRound(){g.busy=true;g.done++;progress();cheer();G.sfx.pick();wait(1.15,()=>{if(g.done>=g.rounds)finish();else{clear();g.busy=false;hint(GAMEINFO[id][1]);g.play(g.done)}})}
  function finish(){
    clear();over=true;const st=g.stars!==undefined?g.stars:g.mist<=1?3:g.mist<=4?2:1,first=!rec()[id],n=2+st*2+(first?4:0);rec()[id]=Math.max(rec()[id]|0,st);
    const m=put(thing('medal'),0,8,-.4,1.7);go(m,{y:1.6},.8,back);tw.push({o:m,t:0,d:1e9,keep:true,spin:1.4});G.sfx.win();G.addCoins(n);G.burst(AT.x,4,AT.z+1,110);
    $('gStars').textContent='⭐'.repeat(st)+'☆'.repeat(3-st);$('gWon').textContent=`זכיתם ב־${n} מטבעות`;$('gEnd').hidden=false;hint('');G.save();
  }
  const row=(n,gap,i)=>(i-(n-1)/2)*gap;
  const board=()=>put(thing('board'),0,5.75,-2.7,1.02);
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const some=(a,n)=>shuffle(a).slice(0,n);
  // ---------- fill an order: pizza, ice cream, shopping ----------
  function order(o){
    return {rounds:3,play(r){
      const keys=o.keys(r),need=o.ordered?Array.from({length:o.count[r]},()=>pick(keys)):some(keys,o.count[r]),left=need.slice();let k=0;board();
      const minis=need.map((q,i)=>{const m=put(o.make(q),row(need.length,1.35,i),o.miniY,-2.3,.01,0);m.rotation.x=o.tilt||0;go(m,{s:o.mini},.4,back);return m});
      const base=o.base();
      keys.forEach((q,i)=>{
        const wide=Math.min(2.1,(o.gap?7.4:8.6)/keys.length),half=keys.length/2,x=row(keys.length,wide,i)+(o.gap?(i<half?-o.gap:o.gap):0),b=o.dish?put(thing('bowl',paint(o.dish)),x,1,2.05,1.05):null,m=put(o.make(q),x,o.dish?1.3:1,2.05,o.size);
        const f=()=>{
          if(g.busy)return;const at=o.ordered?(left[0]===q?0:-1):left.indexOf(q);if(at<0){bad(m);return}
          const idx=o.ordered?need.length-left.length:need.indexOf(q);left.splice(at,1);good(m,12);
          const mk=minis[idx];go(mk,{s:o.mini*.45},.3);const v=put(textPlane('✓',1,1,420,'#22a855'),mk.position.x,5.75,-2.2,.01);go(v,{s:1.1},.35,back);
          o.place(q,k++,x,base);if(!left.length){g.busy=true;wait(.75,()=>{g.busy=false;G.burst(AT.x,3,AT.z,60);nextRound()})}
        };click(m,f);if(b)click(b,f);
      });
    }};
  }
  // ---------- choose one of three ----------
  function quiz(q,rounds){return {rounds,play(r){const a=q(r);a.opts.forEach((o,i)=>{click(o,()=>{if(g.busy)return;if(i!==a.ok){bad(o);return}g.busy=true;good(o,40);const end=()=>{g.busy=false;nextRound()};if(a.win)a.win(o,end);else{go(o,{y:o.position.y+1.1},.25,ease,()=>go(o,{y:o.position.y-1.1},.25,ease,end))}})})}}}
  // ---------- touch the right ones ----------
  const flameAt=[-2.8,0,2.8].flatMap(x=>[1.2,3.6].map(z=>[x*.92,z*.92]));
  function tapColour(o){return {rounds:3,play(r){
    const cs=some(o.cols,Math.min(4,3+r)),want=cs[0],n=3+r;let got=0;board();const t=put(o.make(want),0,o.boardY,-2.2,o.mini,o.turn||0);t.userData.show=true;hint(`${GAMEINFO[id][1].split(' ')[0]} רק ב${o.name} בצבע ${GCOL[want][2]}`);
    const add=(c,i)=>{const m=o.make(c);put(m,0,1,0,o.size);const u={c,side:i%2?1:-1,sp:rnd(1.1,1.9)+r*.25,y:1.5+(i%4)*.82+rnd(-.1,.1),x:rnd(-5,5),ph:rnd(0,6)};m.userData.u=u;m.position.z=rnd(-1.2,1.6);g.objs.push(m);
      click(m,()=>{if(g.busy||m.userData.gone)return;if(c!==want){bad(null);u.wob=.6;return}m.userData.gone=true;hits=hits.filter(h=>h!==m);good(m,16);G.sfx.pop();go(m,{s:.01,y:m.position.y+1.2},.3,ease,()=>drop(m));if(++got>=n){g.busy=true;wait(.5,()=>{g.busy=false;nextRound()})}})};
    for(let i=0;i<n;i++)add(want,i);for(let i=0;i<6+r;i++)add(cs[1+i%(cs.length-1)],i+n);
  },step(dt){for(const m of g.objs){const u=m.userData.u;if(!u||m.userData.gone)continue;o.move(m,u,dt);if(u.wob>0){u.wob-=dt;m.rotation.z=Math.sin(u.wob*40)*.25}else m.rotation.z=0}}}}
  const ENG={
    pizza:()=>order({keys:r=>['tomato','mushroom','olive','pepper','corn'].slice(0,3+r),count:[2,3,4],make:k=>thing(k),mini:2.1,miniY:5.55,tilt:1.0,size:1.5,dish:'cream',base:()=>put(thing('pizza'),0,1,-.85,1.22),
      place(k,i,x){for(let q=0;q<5;q++){const a=q*1.257+i*.5,rr=(.62+(q+i)%2*.62)*1.1,m=put(thing(k),x,1.6,2,.9);go(m,{x:Math.cos(a)*rr,y:1.4,z:-.75+Math.sin(a)*rr,ry:a*3},.45+q*.05,ease,null,1.6)}}}),
    ice:()=>order({keys:r=>['pink','mint','yellow','choc','cream'].slice(0,3+r),count:[2,3,4],ordered:true,make:k=>thing('scoop',paint(k)),mini:.92,miniY:5.2,gap:.75,size:.82,dish:'blue',base:()=>{put(thing('conestand'),0,1,.2,.95);return put(thing('cone'),0,1.2,.2,.95)},
      place(k,i,x){const m=put(thing('scoop',paint(k)),x,1.4,2,.82);go(m,{x:0,y:2.72+i*.72,z:.2,s:.96-.05*i},.45,ease,()=>G.sfx.pop(),1.4)}}),
    market:()=>order({keys:r=>['apple','banana','carrot','milk','bread','eggs'].slice(0,4+r),count:[2,3,4],make:k=>thing(k),mini:1.5,miniY:5.15,size:1.35,base:()=>put(thing('basket'),0,1,-.7,1.25),
      place(k,i,x){const m=put(thing(k),x,1.2,2,1.2);go(m,{x:rnd(-.6,.6),y:1.45+.18*i,z:-.7+rnd(-.35,.35),ry:rnd(-1,1)},.5,ease,()=>G.sfx.pop(),2.4)}}),
    school:()=>quiz(r=>{
      const top=[4,5,7,9,10][r],s=3+Math.floor(Math.random()*(top-2)),a=1+Math.floor(Math.random()*(s-1)),b=s-a;board();put(textPlane(`${a} + ${b} = ?`,5.6,1.8,185),0,5.75,-2.35);
      const heap=(n,cx)=>{for(let i=0;i<n;i++){const m=put(thing('apple'),cx+(i%3-1)*.95,1,-2.3+Math.floor(i/3)*1.0,.01);go(m,{s:1.1},.25+i*.07,back)}};heap(a,-2.5);heap(b,2.5);put(textPlane('+',1,1,400),0,2.0,-1.1,1.5);
      const w=[...new Set([s,s+1,s>2?s-1:s+2])],o=shuffle(w);return {ok:o.indexOf(s),opts:o.map((v,i)=>{const m=thing('cube',paint(['red','blue','green'][i]));const t=textPlane(String(v),1,1,360);t.position.set(0,.7,.73);m.add(t);return put(m,row(3,2.6,i),1,2.2,.95)})};
    },5),
    vet:()=>quiz(r=>{
      const T=[['thermo','לי חם מדי'],['bandage','יש לי פצע קטן'],['soap','אני מלוכלך'],['bowl','אני רעב'],['ball','משעמם לי']],[k,t]=T[(g.off=(g.off??Math.floor(Math.random()*5))+1)%5],pet=pick(['dog','cat','bunny','turtle','unicorn']);
      const tool=q=>q==='bowl'||q==='ball'?new THREE.Mesh(unpack(PETKIT,PETKIT.p.things[q],palOf(PETKIT)),GAMEMAT):thing(q),sz={thermo:1.15,bandage:1.25,soap:1.25,bowl:2.2,ball:3.2},lift={ball:.55};
      const p=put(petFigure(pet,Math.floor(Math.random()*3)),-1.5,1,-.6,1.75,-.75);p.userData.pet=true;const b=put(thing('bubble'),1.9,4.6,-1.4,.01);go(b,{s:1.25},.45,back);const m=put(tool(k),1.9,k==='ball'?4.6:4.05,-.75,.01);go(m,{s:sz[k]*.85},.55,back);hint(`"${t}"`);
      if(r>2)wait(2,()=>{go(m,{s:.01},.3);const q=put(textPlane('?',1.6,1.6,400),1.9,4.6,-.7);q.scale.setScalar(1)});
      const o=shuffle([k,...some(T.map(q=>q[0]).filter(q=>q!==k),2)]);return {ok:o.indexOf(k),opts:o.map((q,i)=>put(tool(q),row(3,2.7,i),1+(lift[q]||0),2.2,sz[q])),win(x,end){go(x,{x:-1,y:2.4,z:.8},.4,ease,()=>{G.sfx.unlock();G.floatText('❤️',AT.x-1.5,4,AT.z,1.3);go(p,{y:2},.2,ease,()=>go(p,{y:1},.2,ease,end))},1)}};
    },5),
    police:()=>quiz(r=>{
      const all=[['teddy',.8],['rocket',.62],['robot',.72],['slide',.68],['piano',1.0],['dollhouse',.7],['drums',.9],['plant',.95],['tipi',.66],['sofa',.7]],o=some(all,3),ok=Math.floor(Math.random()*3);board();
      const s=homeThing(o[ok][0]);s.material=new THREE.MeshBasicMaterial({color:'#23345c'});put(s,0,4.82,-2.0,o[ok][1]*.74,r>1?rnd(-1,.2):-.45);if(r>2)s.userData.spin=.7;
      return {ok,opts:o.map(([k,z],i)=>put(homeThing(k),row(3,2.9,i),1,1.2,z,-.25))};
    },5),
    home:()=>quiz(r=>{
      const cs=some(['red','blue','green','yellow','purple','orange'],3),ok=Math.floor(Math.random()*3),b=put(thing('ballc',paint(cs[ok])),0,8,-.9,1.15);go(b,{y:1.2},.6,back);
      return {ok,opts:cs.map((c,i)=>put(thing('crate',paint(c)),row(3,2.8,i),1,1.9,1.35)),win(x,end){go(b,{x:x.position.x,y:1.5,z:1.9,s:.8},.55,ease,()=>{G.sfx.pop();end()},2.6)}};
    },6),
    library:()=>({rounds:2,play(r){
      const n=r?4:3,pics=some([['dog'],['cat'],['bunny'],['turtle'],['parrot'],['unicorn'],['dragon'],['rocket',1],['robot',1],['piano',1],['teddy',1]],n),deck=shuffle([...pics,...pics]);let open=[],found=0;
      deck.forEach(([k,h],i)=>{
        const c=put(thing('card',paint('purple')),row(n,2.05,i%n),i<n?3.75:1.2,.2,.01,Math.PI);go(c,{s:1.3},.3+i*.05,back);const f=picPlane(h?HOMEPICS:PETPICS,k,1.2);f.position.set(0,.98,.065);c.add(f);c.userData.k=k;
        click(c,()=>{if(g.busy||c.userData.up)return;c.userData.up=true;G.sfx.pick();go(c,{ry:0},.3);open.push(c);if(open.length<2)return;g.busy=true;
          wait(.75,()=>{const [a,b]=open;open=[];g.busy=false;if(a.userData.k===b.userData.k){good(a);good(b);go(a,{s:1.42},.2,ease,()=>go(a,{s:1.3},.2));go(b,{s:1.42},.2,ease,()=>go(b,{s:1.3},.2));if(++found===n)nextRound()}else{g.seen=(g.seen||0)+1;if(g.seen>n)g.mist+=.5;G.sfx.beep(260);for(const q of[a,b]){q.userData.up=false;go(q,{ry:Math.PI},.3)}}})});
      });
    }}),
    toys:()=>({rounds:4,play(r){
      const cs=['red','yellow','green','blue'],f=[392,494,587,784],pads=cs.map((c,i)=>put(thing('pad',paint(c)),row(4,2.35,i),1,1.7,1.08)),rb=put(homeThing('robot'),0,1,-1.2,1.05),seq=Array.from({length:r+2},()=>Math.floor(Math.random()*4));let at=0;g.seq=seq;g.pads=pads;
      const flash=i=>{const p=pads[i];G.tone(f[i],.28,'triangle',.1);p.material=GAMELIT;go(p,{s:1.24},.12,ease,()=>go(p,{s:1.08},.16,ease,()=>{p.material=GAMEMAT}));rb.rotation.y=(i-1.5)*.35;rb.userData.hop=.3};g.robot=rb;
      const show=()=>{g.busy=true;at=0;hint('מסתכלים...');seq.forEach((i,q)=>wait(.8+q*.62,()=>flash(i)));wait(.9+seq.length*.62,()=>{g.busy=false;hint('עכשיו אתם!')})};show();
      pads.forEach((p,i)=>click(p,()=>{if(g.busy)return;flash(i);if(seq[at]!==i){g.busy=true;bad(null);wait(.9,show);return}if(++at===seq.length){g.busy=true;wait(.5,()=>{g.busy=false;good(rb,40);nextRound()})}}));
    },step(dt){const b=g.robot;if(b&&b.userData.hop>0){b.userData.hop-=dt;b.position.y=1+Math.sin(Math.max(0,b.userData.hop)/.3*Math.PI)*.35}}}),
    grandma:()=>({rounds:3,play(r){
      const X=[-2.8,0,2.8],cups=X.map((x,i)=>put(thing('cup',paint(['red','blue','green'][i])),x,1,.6,1.15)),c=put(thing('cookie'),0,1,.6,1.05),order=[0,1,2];let w=Math.floor(Math.random()*3);c.position.x=X[w];g.busy=true;hint('שימו לב איפה העוגייה!');
      const cup=cups[w];go(cup,{y:3.3},.5,ease,()=>wait(.9,()=>go(cup,{y:1},.4,ease,()=>{c.visible=false;mix([4,6,8][r])})));
      const mix=n=>{if(!n){g.busy=false;c.position.x=cup.position.x;c.visible=true;hint('איפה העוגייה?');return}const [a,b]=some([0,1,2],2),A=cups[order[a]],B=cups[order[b]],d=[.5,.4,.32][r];[order[a],order[b]]=[order[b],order[a]];A.userData.arc=1;B.userData.arc=-1;go(A,{x:X[b]},d);go(B,{x:X[a]},d,ease,()=>{A.userData.arc=B.userData.arc=0;A.position.z=B.position.z=.6;G.sfx.beep(420);mix(n-1)})};
      cups.forEach(q=>click(q,()=>{if(g.busy)return;g.busy=true;const ok=q===cup;go(q,{y:3.3},.35,ease,()=>{if(ok){good(c,40);g.busy=false;nextRound();hint('יאמי! עוגייה!')}else{bad(null);wait(.6,()=>go(q,{y:1},.3,ease,()=>{g.busy=false}))}})}));
    },step(){for(const t of tw)if(t.o&&t.o.userData.arc){const u=Math.min(1,t.t/t.d);t.o.position.z=.6+Math.sin(u*Math.PI)*1.3*t.o.userData.arc}}}),
    zoo:()=>tapColour({cols:['orange','pink','yellow','purple','red'],name:'דגים',make:c=>{const m=new THREE.Mesh(geo(COAST_MOVE,'fish',{'#ff9430':GCOL[c][0],'#ffc62e':GCOL[c][1]}),GAMEMAT);m.castShadow=true;return m},boardY:5.75,mini:1.7,size:1.45,
      move(m,u,dt){u.x+=u.side*u.sp*dt;if(u.x>wideX)u.side=-1;if(u.x<-wideX)u.side=1;m.position.x=u.x;m.position.y=u.y+Math.sin(T*2+u.ph)*.18;m.rotation.y+=((u.side>0?0:Math.PI)-m.rotation.y)*Math.min(1,dt*7)}}),
    pool:()=>tapColour({cols:['red','blue','green','yellow','purple','orange'],name:'כדורים',make:c=>thing('ballc',paint(c)),boardY:5.15,mini:1.1,size:1.0,
      move(m,u,dt){u.x+=u.side*u.sp*.7*dt;if(u.x>wideX-.8)u.side=-1;if(u.x<.8-wideX)u.side=1;const h=Math.abs(Math.sin(T*(1.5+u.sp*.35)+u.ph));m.position.x=u.x;m.position.y=1+h*(1.4+u.y*.45)}}),
    fire:()=>({rounds:3,play(r){put(thing('house'),0,.85,-1.7,.92);g.need=5+r*2;g.next=.3;g.cap=2+r},step(dt){
      if(g.busy||g.need===undefined)return;g.next-=dt;const live=g.objs.filter(o=>!o.userData.gone);
      if(g.next<0&&live.length<Math.min(g.cap,g.need)){g.next=.45;const free=flameAt.filter(p=>!live.some(o=>o.userData.p===p)),p=pick(free),m=put(thing('flame'),p[0],p[1]+.28,-1.1,.01);m.userData.p=p;m.userData.ph=rnd(0,6);g.objs.push(m);go(m,{s:1.05},.35,back);
        click(m,()=>{if(m.userData.gone)return;m.userData.gone=true;hits=hits.filter(h=>h!==m);const d=put(thing('drop'),0,1.2,4,.9);G.sfx.splash();go(d,{x:p[0],y:p[1]+.6,z:-.9},.28,ease,()=>{drop(d);for(let i=0;i<6;i++)G.addPuff(AT.x+p[0]+rnd(-.3,.3),p[1]+1,AT.z-.9,.25,.8,true);good(m,10);go(m,{s:.01},.2,ease,()=>drop(m));if(--g.need===0){g.busy=true;g.need=undefined;wait(.7,()=>{g.busy=false;g.objs=[];nextRound()})}},.8)})}
      for(const m of live)if(!tw.some(t=>t.o===m)){const s=1.05+Math.sin(T*9+m.userData.ph)*.07;m.scale.set(1.05,s,1.05)}
    }}),
    bakery:()=>fall('tray','blue','bun',1.05),cinema:()=>fall('bucket','red','popcorn',1.35)};
  // ---------- catch what falls ----------
  function fall(pan,c,what,size){return {rounds:1,play(){g.pan=put(thing(pan,pan==='tray'?paint(c):null),0,1,.9,pan==='tray'?1.05:.95);g.left=16;g.next=.6;g.got=0;g.tx=0;hint(GAMEINFO[id][1])},step(dt){
    if(!g.pan)return;g.tx=Math.max(-4.1,Math.min(4.1,g.tx+((K.r?1:0)-(K.l?1:0))*8*dt));const p=g.pan.position;p.x+=(g.tx-p.x)*Math.min(1,dt*14);g.next-=dt;
    if(g.left&&g.next<0){g.left--;g.next=Math.max(.55,1.05-(16-g.left)*.03);const m=put(thing(what),rnd(-3.8,3.8),9.5,.9,size,rnd(0,6));m.userData.v=3.2+(16-g.left)*.12;g.objs.push(m)}
    for(const m of[...g.objs]){if(m.userData.in){m.position.x=p.x+m.userData.in[0];continue}
      m.position.y-=m.userData.v*dt;m.rotation.y+=dt*2;m.rotation.x+=dt*1.6;
      if(m.position.y<1.75&&m.position.y>1&&Math.abs(m.position.x-p.x)<1.55){const a=rnd(0,6),r=rnd(0,.75);m.userData.in=[Math.cos(a)*r,0];m.position.y=(pan==='tray'?1.2:1.9)+g.got*.045;m.position.z=.9+Math.sin(a)*r*.8;m.rotation.x=0;m.scale.setScalar(size*.72);g.got++;G.sfx.coin();G.floatText('+1',AT.x+p.x,3.4,AT.z+1,.7);hint(`תפסתם ${g.got} מתוך 16`)}
      else if(m.position.y<.4){g.objs.splice(g.objs.indexOf(m),1);G.addPuff(AT.x+m.position.x,1,AT.z+.9,.3,.6,true);drop(m)}}
    if(!g.left&&!g.objs.some(m=>!m.userData.in)&&!g.busy){g.busy=true;g.stars=g.got>=13?3:g.got>=9?2:1;wait(.6,()=>{g.done=1;progress();finish()})}
  }}}
  // ---------- start and stop ----------
  function start(k){
    if(!ENG[k])return;id=k;over=false;const [n,h,a,b,c]=GAMEINFO[k];if(stageM)root.remove(stageM);stageM=new THREE.Mesh(geo(GAMEKIT,'stage',{'#ff5d73':a,'#e23b56':b,'#3a86ff':c,'#2f6fd6':'#'+new THREE.Color(c).multiplyScalar(.86).getHexString()}),MAT);stageM.receiveShadow=stageM.castShadow=true;stageM.userData.stay=true;root.add(stageM);
    g={mist:0,done:0,objs:[],busy:false};clear();Object.assign(g,ENG[k]());root.visible=true;document.body.classList.add('gaming');$('gEnd').hidden=true;$('gameBar').hidden=false;$('gName').textContent=n;hint(h);G.say(n+'. '+h);progress();G.sfx.unlock();g.play(0);
  }
  function stop(){if(!id)return;clear();root.visible=false;id=null;g=null;over=false;document.body.classList.remove('gaming');$('gameBar').hidden=$('gEnd').hidden=true;for(const k in K)K[k]=0;G.back()}
  $('gX').onclick=()=>{G.sfx.pick();stop()};$('gDone').onclick=()=>{G.sfx.pick();stop()};$('gAgain').onclick=()=>start(id);
  const ray=new THREE.Raycaster(),nd=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),-(AT.z+.9)),pt=new THREE.Vector3(),aim=e=>{nd.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(nd,G.camera)};
  const tapAt=o=>{while(o&&!o.userData.hit)o=o.parent;if(o)o.userData.hit()};
  function slide(e){if(!g||!g.pan)return;aim(e);if(ray.ray.intersectPlane(plane,pt))g.tx=Math.max(-4.1,Math.min(4.1,pt.x-AT.x))}
  $('view').addEventListener('pointerdown',e=>{
    if(!id||over)return;slide(e);aim(e);const h=ray.intersectObjects(hits,true)[0];if(h){tapAt(h.object);return}
    // small fingers: the nearest thing within a finger's width counts as well
    let best=null,bd=Math.min(innerWidth,innerHeight)*.09;for(const o of hits){const v=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).project(G.camera),d=Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY);if(d<bd){bd=d;best=o}}if(best)best.userData.hit();
  });
  $('view').addEventListener('pointermove',slide);
  addEventListener('keydown',e=>{if(!id)return;if(e.code==='Escape')stop();const n=+e.key;if(!over&&n>0&&!e.repeat){const o=hits.filter(h=>!h.userData.gone).sort((a,b)=>a.position.x-b.position.x)[n-1];if(o)o.userData.hit()}});
  function step(dt,time){
    if(!id)return;T=time;
    for(const t of[...tw]){
      if(!tw.includes(t))continue;t.t+=dt;const u=Math.min(1,t.t/t.d),o=t.o;
      if(o&&t.to){const f=t.f(u);for(const k of['x','y','z'])if(t.to[k]!==undefined)o.position[k]=t.from[k]+(t.to[k]-t.from[k])*f+(k==='y'&&t.hop?Math.sin(u*Math.PI)*t.hop:0);if(t.to.s!==undefined)o.scale.setScalar(Math.max(.001,t.from.s+(t.to.s-t.from.s)*f));if(t.to.ry!==undefined)o.rotation.y=t.from.ry+(t.to.ry-t.from.ry)*f}
      if(t.wig!==undefined)o.position.x=t.wig+Math.sin(u*28)*.16*(1-u);if(t.spin)o.rotation.y+=t.spin*dt;
      if(u>=1){tw.splice(tw.indexOf(t),1);if(t.end)t.end();if(!id)return}
    }
    for(const o of root.children){if(o.userData.spin)o.rotation.y+=o.userData.spin*dt;if(o.userData.show)o.rotation.z=Math.sin(T*2)*.06;if(o.userData.pet){const p=o.userData.part;if(p.tail)p.tail.rotation.y=Math.sin(T*9)*.4;p.head.rotation.z=Math.sin(T*1.8)*.06}}
    if(!over&&g.step)g.step(dt);
  }
  function camera(cam){const t=Math.tan(cam.fov*Math.PI/360),up=cam.aspect<.8,d=Math.max(10.4,4.75/(t*cam.aspect)+1.2);cam.position.set(AT.x,2.6+d*(up?.46:.44),AT.z+d*.9);cam.lookAt(AT.x,up?3.7:2.95,AT.z-.6);wideX=up?3.9:5.6}
  return {start,stop,step,camera,at:AT,has:k=>!!ENG[k],stars:k=>rec()[k]|0,get on(){return !!id},get g(){return g},get hits(){return hits},get over(){return over},get id(){return id}};
}
