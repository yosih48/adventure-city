// home.js: the player's own house. An empty room to paint, a shop with furniture and toys, dragging things to their place, and playing with them
// key: [name, price, tab]
const HOMETHINGS={
  bed:['מיטה',30,0],loft:['מיטת קומותיים',60,0],sofa:['ספה',35,0],armchair:['כורסה',20,0],beanbag:['פוף',12,0],dining:['שולחן וכיסאות',25,0],desk:['שולחן מחשב',30,0],bookshelf:['ארון ספרים',25,0],wardrobe:['ארון בגדים',35,0],kitchen:['מטבח',45,0],fridge:['מקרר',30,0],tv:['טלוויזיה',40,0],
  toychest:['ארגז צעצועים',18,1],teddy:['דובי ענק',22,1],trampoline:['טרמפולינה',45,1],tipi:['אוהל',30,1],slide:['מגלשה',50,1],piano:['פסנתר',55,1],rocket:['חללית',40,1],robot:['רובוט',45,1],trainset:['רכבת צעצוע',35,1],dollhouse:['בית בובות',35,1],drums:['תופים',40,1],ballpit:['בריכת כדורים',45,1],
  rug_round:['שטיח עגול',10,2],rug_rainbow:['שטיח קשת',12,2],rug_star:['שטיח כוכב',12,2],plant:['עציץ',8,2],floorlamp:['מנורה',12,2],aquarium:['אקווריום',35,2],pic_cat:['תמונת חתול',8,2],pic_rocket:['תמונת חללית',8,2],flags:['דגלונים',8,2],clock:['שעון',10,2],
  petbed:['מיטה לחיה',15,2],petbowls:['קערות לחיה',8,2],cattree:['עמוד טיפוס',30,2]};
const HOMETABS=['רהיטים','צעצועים','קישוטים','צבעים'];
const HOMEPAINT={wall:['קירות',['#fdeec1','#ffd3e0','#cfe8ff','#d3f2d0','#e6dcff','#ffdcbc','#ffffff','#b9ecec']],floor:['רצפה',['#e0b884','#f3e3c8','#9fd0f5','#ffb9cf','#a9dfa6','#c9b8f2']],out:['הבית מבחוץ',['#ffadad','#ffd6a5','#fdffb6','#caffbf','#9bf6ff','#a0c4ff','#bdb2ff','#ffc6ff']],roof:['הגג',['#c1121f','#e76f51','#355070','#6d597a','#2a9d8f','#ffb703']]};
const homeNew=()=>({items:[{k:'bed',x:-8.4,z:-5.1,r:0},{k:'rug_round',x:0,z:0,r:0}],box:{},wall:'#fdeec1',floor:'#e0b884',out:null,roof:null,seen:0});
const STORIES=['היה היה דרקון קטן שפחד מהחושך, עד שגילה שהוא יכול להדליק נר בעצמו.','ארנבת אחת מצאה מפתח זהב. הוא פתח דלת סודית אל גן מלא גזרים!','ירח קטן ירד לבקר ילדים, שיחק איתם מחבואים, וחזר לשמיים לפני הבוקר.','חתול אחד רצה לעוף. הציפורים לימדו אותו, והוא נחת ישר על ענן רך.'];
const homeSize=(k,r)=>{const [w,d,h]=HOMEKIT.p[k].size;return r%2?[d,w,h]:[w,d,h]};

// G: what the game lends us (state, sounds, messages)
function makeHome(G){
  const {$,S,F,K}=G,H=()=>S.home&&Array.isArray(S.home.items)?S.home:(S.home=homeNew());
  let rm=null,geo={},list=[],sel=null,drag=null,tab=0,on=false,use=null,busy=null;
  // ---------- the house in the street ----------
  const lot=blocks.find(b=>b.type==='home'),door=DOORS.filter(d=>d.id==='home').reduce((a,b)=>(a.x-lot.cx)**2+(a.z-lot.cz)**2<(b.x-lot.cx)**2+(b.z-lot.cz)**2?a:b);door.mine=true;
  let house=null;for(const t in PROPS)if(t.startsWith('house'))for(const o of PROPS[t])if(!house||(o.x-door.x)**2+(o.z-door.z)**2<(house.x-door.x)**2+(house.z-door.z)**2)house=o;
  const was=[house.c[0].slice(),house.c[1].slice()];
  // the colour spreads slowly when somebody paints
  // the front of the house is often in the shade: brighter there, so that pink really looks pink
  let fadeJ=null;const coat=(c,i)=>new THREE.Color(c).multiplyScalar(i?1:1.75).toArray();
  function recolor(part,c,len){const i=part==='roof'?1:0,h=H();h[part]=c;fadeJ={i,a:house.c[i].slice(),b:coat(c,i),t:0,len};G.save()}
  function fade(dt){if(!fadeJ)return;const j=fadeJ;j.t+=dt;const f=Math.min(1,j.t/j.len);for(let k=0;k<3;k++)house.c[j.i][k]=j.a[k]+(j.b[k]-j.a[k])*f;_last.x=1e9;if(f>=1)fadeJ=null}
  function outside(){const h=H();[h.out,h.roof].forEach((c,i)=>{const q=c?coat(c,i):was[i];for(let k=0;k<3;k++)house.c[i][k]=q[k]});_last.x=1e9}
  {
    const a=new THREE.Mesh(unpack(HOMEKIT,HOMEKIT.p.arch.body,palOf(HOMEKIT)),MAT);a.castShadow=true;a.position.set(door.x+door.nx*4.6,.3,door.z+door.nz*4.6);a.rotation.y=door.ry;scene.add(a);for(const q of[-1.35,1.35])pole(a.position.x+q*door.nz,a.position.z-q*door.nx,.16);
    const l=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(labelCanvas('הבית שלי','#ff8fb3','#1d3557')),transparent:true}));l.scale.set(12,3,1);l.position.set(house.x,12.5,house.z);scene.add(l);
  }
  // ---------- the room ----------
  function lit(k,swap){// light painted into the colours, the same from every side so that things can be turned
    const pal=palOf(HOMEKIT);for(const h in swap||{})pal[HOMEKIT.pal.indexOf(h)]=new THREE.Color(swap[h]);
    HOMEKIT.shade=k==='shell'?0:.5;// the corners of a closed room would make its big walls dark
    const g=unpack(HOMEKIT,HOMEKIT.p[k].body,pal),c=g.attributes.color.array,n=g.attributes.normal.array,p=g.attributes.position.array;
    for(let i=0;i<c.length;i+=3){const s=(.86+.14*Math.max(0,n[i+1])+.05*Math.abs(n[i+2])-.03*Math.abs(n[i]))*(k==='shell'&&p[i+1]<.06?1:.9+.1*Math.min(1,p[i+1]/1.2));c[i]*=s;c[i+1]*=s;c[i+2]*=s}
    return REAL?RR.home(g,k,HOMEKIT):g;
  }
  const flat=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false});
  let shellM,matM,mark,friend,tvM,tvC,glow;
  function paint(){
    const h=H(),f2='#'+new THREE.Color(h.floor).multiplyScalar(.93).getHexString();
    shellM.geometry=lit('shell',{'#fdeec1':h.wall,'#e0b884':h.floor,'#d6ab74':f2});matM.material.color.set(h.floor).multiplyScalar(.88);
  }
  function build(){
    const grp=new THREE.Group();shellM=new THREE.Mesh(new THREE.BufferGeometry(),REAL?RR.mat('mine'):ROOMMAT);
    matM=new THREE.Mesh(new THREE.PlaneGeometry(60,14).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial());matM.position.set(0,-.01,14.4);
    const up=new THREE.Mesh(new THREE.PlaneGeometry(60,14).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#e2ded5'}));up.position.set(0,5.61,14.4);
    const ring=new THREE.Mesh(_ringG,RINGMAT),shade=new THREE.Mesh(new THREE.CircleGeometry(.5,18).rotateX(-Math.PI/2),flat('#000000',.22));
    mark=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),flat('#2ec46b',.45));mark.visible=false;mark.renderOrder=2;
    friend=makePerson('girl');friend.g.visible=false;
    tvC=document.createElement('canvas');tvC.width=160;tvC.height=90;tvM=new THREE.Mesh(new THREE.PlaneGeometry(2.75,1.55),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(tvC)}));tvM.visible=false;
    glow=new THREE.Mesh(new THREE.PlaneGeometry(7,7).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:GLOWTEX,color:'#ffd27a',transparent:true,opacity:.55,depthWrite:false}));glow.visible=false;glow.renderOrder=1;
    grp.add(shellM,matM,up,ring,shade,mark,friend.g,tvM,glow);grp.position.set(RX,0,RZ);grp.visible=false;scene.add(grp);
    rm={id:'mine',mine:true,grp,host:friend,ring,shade,walls:[],hostAt:[0,99],spot:[0,99]};
  }
  function place(it,i){
    const kind=HOMEKIT.p[it.k].kind,y=kind===2?({flags:3.7,clock:3}[it.k]||2.2):kind===1?.006*(i%9):0;
    it.m.position.set(it.x,y+(sel===it&&on&&kind===0?.18:0),kind===2?-7.36:it.z);it.m.rotation.set(0,it.r*Math.PI/2,0);it.m.scale.setScalar(1);
    const [w,d]=homeSize(it.k,it.r);it.sh.visible=kind===0;it.sh.position.set(it.x,.035+.002*(i%9),it.z);it.sh.scale.set(w+.25,1,d+.25);
  }
  const shG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),shM=flat('#3a2a10',.13);
  function show(it){it.m=new THREE.Mesh(geo[it.k]||(geo[it.k]=lit(it.k)),REAL?RR.mat('mine'):ROOMMAT);it.sh=new THREE.Mesh(shG,shM);it.m.userData.it=it;rm.grp.add(it.m,it.sh);list.push(it);place(it,list.length-1)}
  function hide(it){rm.grp.remove(it.m,it.sh);list.splice(list.indexOf(it),1)}
  function walls(){
    rm.walls=list.filter(o=>HOMEKIT.p[o.k].kind===0).map(o=>{const [w,d,h]=homeSize(o.k,o.r);return [o.x,o.z,w-.1,d-.1,h]});
    // a friend comes to see the room once it is nicely furnished
    rm.hostAt=[0,99];friend.g.visible=false;
    if(list.length>=6)for(const [x,z] of[[3.2,4.6],[-3.2,4.6],[4.6,2.5],[-4.6,2.5],[6.5,5],[-6.5,5],[2.5,0],[-2.5,0]])if(!rm.walls.some(c=>_rin(c,x,z,.7))){rm.hostAt=[x,z];friend.g.visible=true;friend.g.position.set(x,0,z);friend.g.rotation.y=-Math.atan2(5-z,-x);break}
  }
  function keep(){H().items=list.map(({k,x,z,r})=>({k,x,z,r}));walls();G.save()}
  function enter(){
    if(!rm)build();sel=null;for(const it of[...list])hide(it);paint();
    for(const o of H().items)if(HOMEKIT.p[o.k])show({k:o.k,x:+o.x||0,z:+o.z||0,r:(o.r|0)%4});
    tvM.visible=glow.visible=false;walls();
    if(!H().seen){H().seen=1;setTimeout(()=>{G.addCoins(40);G.sfx.unlock();G.burst(RX,2.5,RZ,90);G.toast('מתנה לבית החדש! +40')},700);G.save()}
    return rm;
  }
  // ---------- arranging ----------
  const clampTo=(it,x,z)=>{const [w,d]=homeSize(it.k,it.r),c=(v,a,b)=>Math.max(a,Math.min(b,v)),q=v=>Math.round(v*4)/4;return [c(q(x),-9.85+w/2,9.85-w/2),HOMEKIT.p[it.k].kind===2?-7.36:c(q(z),-7.35+d/2,7.2-d/2)]};
  function fits(it,x=it.x,z=it.z){
    const kind=HOMEKIT.p[it.k].kind,[w,d]=homeSize(it.k,it.r);if(kind===1)return true;
    if(kind===0&&Math.abs(x)<1.5+w/2&&z+d/2>5.1)return false;// the way to the door
    return !list.some(o=>{if(o===it||HOMEKIT.p[o.k].kind!==kind)return false;const [a,b]=homeSize(o.k,o.r);return Math.abs(o.x-x)<(a+w)/2-.05&&(kind===2||Math.abs(o.z-z)<(b+d)/2-.05)});
  }
  function pickItem(it){sel=it;list.forEach(place);buttons()}
  function buttons(){
    $('dturn').disabled=!sel||HOMEKIT.p[sel.k].kind===2;$('dbox').disabled=!sel;
    mark.visible=on&&!!sel;if(sel){const [w,d]=homeSize(sel.k,sel.r),kind=HOMEKIT.p[sel.k].kind,ok=fits(sel);mark.material.color.set(ok?'#2ec46b':'#ff4d5e');
      if(kind===2){mark.position.set(sel.x,.09,-7.1);mark.scale.set(w+.3,1,.5)}else{mark.position.set(sel.x,.09,sel.z);mark.scale.set(w+.5,1,d+.5)}}
  }
  const ray=new THREE.Raycaster(),nd=new THREE.Vector2(),floorP=new THREE.Plane(new THREE.Vector3(0,1,0),0),wallP=new THREE.Plane(new THREE.Vector3(0,0,1),-(RZ-7.36)),pt=new THREE.Vector3();
  const aim=e=>{nd.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(nd,G.camera)};
  const at=kind=>ray.ray.intersectPlane(kind===2?wallP:floorP,pt)?[pt.x-RX,pt.z-RZ]:null;
  const cv=$('view');
  cv.addEventListener('pointerdown',e=>{
    if(!on||!$('shop').hidden)return;aim(e);
    // rugs lie under everything: other things win even if the rug is hit too
    const hits=ray.intersectObjects(list.map(o=>o.m)),h=hits.find(q=>HOMEKIT.p[q.object.userData.it.k].kind!==1)||hits[0];
    if(!h){pickItem(null);return}
    const it=h.object.userData.it;pickItem(it);const p=at(HOMEKIT.p[it.k].kind);if(!p)return;
    drag={it,dx:it.x-p[0],dz:it.z-p[1],x:it.x,z:it.z};try{cv.setPointerCapture(e.pointerId)}catch(_){}G.sfx.pick();
  });
  cv.addEventListener('pointermove',e=>{
    if(!drag)return;aim(e);const it=drag.it,p=at(HOMEKIT.p[it.k].kind);if(!p)return;
    [it.x,it.z]=clampTo(it,p[0]+drag.dx,p[1]+drag.dz);if(fits(it)){drag.x=it.x;drag.z=it.z}place(it,list.indexOf(it));buttons();
  });
  const drop=()=>{if(!drag)return;const it=drag.it;if(!fits(it)){it.x=drag.x;it.z=drag.z;G.toast('אין שם מקום')}drag=null;place(it,list.indexOf(it));buttons();keep()};
  for(const ev of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(ev,drop);
  function spot(it){// the free place nearest to the middle of the room
    let b=null,bd=1e9;for(let r=0;r<2&&!b;r++){if(r){if(HOMEKIT.p[it.k].kind)break;it.r=1}for(let x=-9.5;x<=9.5;x+=.5)for(let z=-7;z<=7;z+=.5){const [a,c]=clampTo(it,x,z),d=a*a+(c+.5)**2;if(d<bd&&fits(it,a,c)){bd=d;b=[a,c]}}}
    if(b){it.x=b[0];it.z=b[1]}return !!b;
  }
  $('dturn').onclick=()=>{
    if(!sel)return;const r0=sel.r,x0=sel.x,z0=sel.z;
    for(let k=1;k<4;k++){sel.r=(r0+k)%4;[sel.x,sel.z]=clampTo(sel,x0,z0);if(fits(sel)){G.sfx.pick();place(sel,list.indexOf(sel));buttons();keep();return}}
    sel.r=r0;sel.x=x0;sel.z=z0;G.toast('אין מקום לסובב כאן');
  };
  $('dbox').onclick=()=>{if(!sel)return;const h=H(),it=sel;h.box[it.k]=(h.box[it.k]|0)+1;hide(it);pickItem(null);G.sfx.pop();G.toast('שמרנו במחסן');keep()};
  $('dshop').onclick=()=>{$('shop').hidden=false;fill()};
  $('dend').onclick=()=>deco(false);$('shopX').onclick=()=>{$('shop').hidden=true};
  function deco(v){
    if(v===on)return;on=v;drag=null;document.body.classList.toggle('deco',v);$('shop').hidden=true;for(const k in K)K[k]=0;F.sit=F.path=null;
    pickItem(null);if(!v){keep();Object.assign(F,{x:RX,z:RZ+5.4,y:0,a:-Math.PI/2,v:0,vy:0,ground:true})}G.showMis();
  }
  // ---------- the shop ----------
  function fill(){
    const T=$('shopTabs'),L=$('shopList'),h=H();T.textContent=L.textContent='';
    HOMETABS.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.className=i===tab?'on':'';b.onclick=()=>{tab=i;L.scrollTop=0;fill()};T.append(b)});
    L.className=tab===3?'paints':'';$('shopC').textContent='יש לכם '+S.coins+' מטבעות';
    if(tab===3){
      const note=document.createElement('p');note.textContent='את הבית מבחוץ צובעים בצבע מחנות הצבע. הכפתור "קניות" מראה את הדרך!';L.append(note);
      for(const k of['wall','floor']){const row=document.createElement('div'),t=document.createElement('b');t.textContent=HOMEPAINT[k][0];row.append(t);
        for(const c of HOMEPAINT[k][1]){const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label',HOMEPAINT[k][0]);if(h[k]===c)b.className='on';b.onclick=()=>{h[k]=c;G.sfx.pick();k==='wall'||k==='floor'?paint():(outside(),G.toast('הבית נצבע מבחוץ!'));G.save();fill()};row.append(b)}L.append(row)}
      return;
    }
    for(const k in HOMETHINGS){
      const [n,cost,t]=HOMETHINGS[k];if(t!==tab)continue;
      const b=document.createElement('button'),i=HOMEPICS.n.indexOf(k),pic=document.createElement('i'),nm=document.createElement('div'),pr=document.createElement('span'),own=h.box[k]|0;
      pic.style.cssText=`background-image:url(${HOMEPICS.src});background-position:${i%7*100/6}% ${Math.floor(i/7)*20}%`;nm.textContent=n;pr.textContent=own?'במחסן: '+own:cost+' מטבעות';if(own)b.className='own';
      b.disabled=!own&&S.coins<cost;b.append(pic,nm,pr);b.onclick=()=>get(k);L.append(b);
    }
  }
  function get(k){
    const h=H(),own=h.box[k]|0,cost=HOMETHINGS[k][1];if(!own&&S.coins<cost)return;
    if(list.length>=45){G.toast('החדר מלא!');return}
    const it={k,x:0,z:0,r:0};if(!spot(it)){G.toast('אין מקום בחדר. שימו משהו במחסן');$('shop').hidden=true;return}
    if(own)h.box[k]=own-1;else G.spend(cost);
    show(it);$('shop').hidden=true;pickItem(it);keep();G.sfx.unlock();G.burst(RX+it.x,2,RZ+it.z,40);G.toast(own?'הנה זה!':'איזה יופי! גוררים למקום');
  }
  // ---------- playing with the things ----------
  const loc=(it,x,z)=>{const a=it.r*Math.PI/2,c=Math.cos(a),s=Math.sin(a);return [RX+it.x+x*c+z*s,RZ+it.z-x*s+z*c]},face=(it,back)=>(back?-1:1)*Math.PI/2-it.r*Math.PI/2;
  const say=(it,t,y=3.4)=>G.floatText(t,RX+it.x,y,RZ+it.z,1.6),sit=(it,x,z,y,back)=>{const [a,b]=loc(it,x,z),[c,d]=loc(it,x,back?z+1.3:homeSize(it.k,0)[1]/2+.7);F.sit={x:a,z:b,y,a:face(it,back),ox:c,oz:d,arm:false};F.v=0;G.sfx.pick()};
  const act=(it,len,f,end)=>{busy={it,t:0,len,f,end}},notes=(fs,st,ty='triangle')=>fs.forEach((f,i)=>f&&G.tone(f,st*1.1,ty,.08,0,i*st));
  const puffs=(it,y,n,w=true)=>{for(let i=0;i<n;i++)G.addPuff(RX+it.x+rnd(-.6,.6),y,RZ+it.z+rnd(-.4,.4),.28,1.1,w)};
  const sleep=()=>{G.toast('לילה טוב... חלומות מתוקים');$('fade').classList.add('on');busy={it:list[0],t:0,len:1.7,f(){},end(){$('fade').classList.remove('on');if(S.sky==='auto')S.tod=.05;G.sfx.win();F.wave=1.5;G.toast('בוקר טוב!')}}};
  const TW=[523,523,784,784,880,880,784,0,698,698,659,659,587,587,523],SONGS=[TW,[659,587,523,587,659,659,659,0,587,587,587,0,659,784,784],[523,587,659,523,523,587,659,523,659,698,784,0,659,698,784]];
  let song=0,story=0,chan=-1;
  const USE={
    bed:['לישון',sleep],loft:['לישון',sleep],sofa:['לשבת',it=>sit(it,0,.1,.72)],armchair:['לשבת',it=>sit(it,0,.1,.72)],beanbag:['לשבת',it=>sit(it,0,.1,.62)],dining:['לשבת',it=>sit(it,F.x>RX+it.x?1.55:-1.55,.1,.62)],
    desk:['לצייר',it=>{G.sfx.ring();G.burst(RX+it.x,2.2,RZ+it.z,26);say(it,pick(['ציור של פרפר!','ציור של ארמון!','ציור של כלב!']))}],
    bookshelf:['לקרוא סיפור',()=>{G.sfx.pick();G.toast(STORIES[story++%STORIES.length],5.5)}],
    wardrobe:['להחליף דמות',()=>{G.nextHero();G.burst(F.x,2,F.z,24)}],
    kitchen:['לבשל',it=>{G.sfx.pop();puffs(it,2.4,10);say(it,pick(['מרק חם!','פנקייקים!','פסטה!']))}],
    fridge:['לקחת חטיף',it=>{G.sfx.pop();F.wave=1;say(it,pick(['תפוח! יאמי!','יוגורט! יאמי!','תות! יאמי!']),4.3)}],
    tv:['טלוויזיה',it=>{chan=chan>=2?-1:chan+1;tvM.visible=chan>=0;if(chan>=0){const [x,z]=loc(it,0,.16);tvM.position.set(x-RX,1.9,z-RZ);tvM.rotation.y=it.r*Math.PI/2;tvM.userData.it=it}G.sfx.beep(chan<0?330:660)}],
    toychest:['לפתוח',it=>{G.sfx.unlock();G.burst(RX+it.x,1.6,RZ+it.z,60);say(it,'הפתעה!')}],
    teddy:['חיבוק',it=>{G.sfx.ring();say(it,'חיבוק!',4);act(it,1.2,(t,m)=>m.scale.set(1+Math.sin(t*14)*.05,1-Math.sin(t*14)*.05,1))}],
    trampoline:['לקפוץ',it=>{[F.x,F.z]=[RX+it.x,RZ+it.z];F.y=.8;F.vy=11;F.ground=false;G.sfx.jump()}],
    ballpit:['לקפוץ פנימה',it=>{[F.x,F.z]=[RX+it.x,RZ+it.z];F.y=.8;F.vy=8;F.ground=false;G.sfx.jump();G.burst(F.x,1,F.z,50)}],
    tipi:['להתחבא',it=>{F.hide=G.time()+1.8;G.sfx.pick();say(it,'איפה אני?',4.2);act(it,1.8,(t,m)=>m.rotation.z=Math.sin(t*9)*.03,()=>{say(it,'הנה אני!',4.2);F.wave=1;G.sfx.pop()})}],
    slide:['להתגלש',it=>{F.path={p:[[0,-2.5,0],[0,-2.1,1.6],[0,-1.6,2.2],[0,-.5,1.75],[0,1.0,.5],[0,2.5,0]].map(([x,z,y])=>[...loc(it,x,z),y]),k:0,t:0,a:face(it)};G.sfx.jump()}],
    piano:['לנגן',it=>{sit(it,0,1.15,.45,true);const s=SONGS[song++%SONGS.length];notes(s,.24);let n=0;act(it,s.length*.24,t=>{if(t/.24>n){if(s[n])G.floatText('♪',RX+it.x+rnd(-1,1),2.6,RZ+it.z,1);n++}})}],
    drums:['לתופף',it=>{for(let i=0;i<8;i++){G.tone(i%2?190:105,.12,'triangle',.16,.5,i*.2);if(i%2)G.tone(2400,.05,'square',.012,0,i*.2)}act(it,1.7,(t,m)=>m.position.y=Math.abs(Math.sin(t*15.7))*.08);say(it,'בום בום טאק!')}],
    rocket:['לשגר',it=>{G.toast('3... 2... 1... המראה!');G.sfx.jump();act(it,3.4,(t,m)=>{m.position.y=Math.sin(Math.min(1,t/3.4)*Math.PI)*1.65;m.rotation.z=Math.sin(t*7)*.03;if(Math.random()<.5)puffs(it,.3,1,false)},()=>{G.sfx.land();puffs(it,.3,8);say(it,'נחתנו!',4.4)})}],
    robot:['לדבר',it=>{[440,660,550,880,440].forEach((f,i)=>G.tone(f,.09,'square',.04,0,i*.13));say(it,pick(['ביפ בופ! שלום!','אני רובוט חבר!','ביפ! בוא נרקוד!']),4);act(it,2.2,(t,m)=>{m.rotation.y=it.r*Math.PI/2+Math.sin(t*8)*.45;m.position.y=Math.abs(Math.sin(t*8))*.14})}],
    trainset:['להפעיל',it=>{G.sfx.choo();act(it,4,(t,m)=>m.rotation.y=it.r*Math.PI/2-t/4*Math.PI*2)}],
    dollhouse:['לשחק',it=>{G.sfx.ring();say(it,pick(['הבובות אוכלות עוגה!','הבובה הולכת לישון','מסיבת תה!']),4)}],
    plant:['להשקות',it=>{G.sfx.splash();act(it,1.4,(t,m)=>m.scale.setScalar(1+Math.sin(t/1.4*Math.PI)*.18),()=>say(it,'תודה!',3))}],
    floorlamp:['להדליק',it=>{const o=glow.visible&&glow.userData.it===it;glow.visible=!o;glow.userData.it=it;glow.position.set(it.x,.07,it.z);G.sfx.beep(o?330:880)}],
    petbed:['להרדים את החיה',it=>{G.pets().sleep(RX+it.x,RZ+it.z)?G.sfx.pick():G.toast('קודם מאמצים חיה אצל הווטרינר')}],
    petbowls:['להאכיל את החיה',()=>{G.pets().has()?G.pets().act('food'):G.toast('קודם מאמצים חיה אצל הווטרינר')}],
    cattree:['לשחק עם החיה',()=>{G.pets().has()?G.pets().act('trick'):G.toast('קודם מאמצים חיה אצל הווטרינר')}],
    aquarium:['להאכיל דגים',it=>{G.sfx.splash();puffs(it,2.7,6);say(it,'בלופ בלופ!')}]};
  function doUse(){if(!use||on||busy||F.path||F.sit)return;USE[use.k][1](use)}
  $('use').onclick=()=>{if(G.inside())doUse()};
  // every frame while the player walks in the room; true: the player is sitting or sliding
  function step(dt){
    if(busy){const b=busy;b.t+=dt;if(b.t<b.len)b.f(b.t,b.it.m);else{busy=null;place(b.it,list.indexOf(b.it));if(b.end)b.end()}}
    if(F.path){
      const q=F.path,a=q.p[q.k],b=q.p[q.k+1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);q.t+=dt*(q.k<2?2.6:7)/l;const f=Math.min(1,q.t);
      F.x=a[0]+(b[0]-a[0])*f;F.z=a[1]+(b[1]-a[1])*f;F.y=a[2]+(b[2]-a[2])*f;F.a=q.a;F.v=0;if(q.k<2)F.ph+=dt*9;
      if(q.t>=1){q.t=0;if(q.k===2)say({x:F.x-RX,z:F.z-RZ},'וויייי!');if(++q.k>=q.p.length-1){F.path=null;F.ground=true;F.y=0;F.wave=1;G.burst(F.x,.6,F.z,16)}}
      return true;
    }
    if(F.sit){
      const s=F.sit;F.x=s.x;F.z=s.z;F.y=s.y;F.a=s.a;F.v=0;if(!K.u&&!K.d)s.arm=true;
      if(s.arm&&(K.u||K.d)){F.x=Math.max(RX-9.3,Math.min(RX+9.3,s.ox));F.z=Math.max(RZ-6.8,Math.min(RZ+6.8,s.oz));F.y=0;F.sit=null}
      return true;
    }
    if(F.ground&&F.y>.5&&list.some(o=>o.k==='trampoline'&&Math.hypot(F.x-RX-o.x,F.z-RZ-o.z)<1.6)){F.vy=11;F.ground=false;G.sfx.jump()}
    let best=null,bd=1.05;for(const o of list){if(!USE[o.k])continue;const [w,d]=homeSize(o.k,o.r),e=Math.hypot(Math.max(0,Math.abs(F.x-RX-o.x)-w/2),Math.max(0,Math.abs(F.z-RZ-o.z)-d/2));if(e<bd){bd=e;best=o}}
    use=best;return false;
  }
  function frame(time){
    const b=$('use'),v=!!use&&!on&&!busy&&!F.sit&&!F.path&&G.inside();b.hidden=!v;if(v&&b.textContent!==USE[use.k][0])b.textContent=USE[use.k][0];
    if(!G.inside())return;
    if(on&&sel)mark.material.opacity=.4+Math.sin(time*5)*.12;
    if(tvM.visible){
      if(!list.includes(tvM.userData.it)){tvM.visible=false;chan=-1}
      else if(!(frame.n=((frame.n||0)+1)%4)){const x=tvC.getContext('2d'),q=(time*34)%210-25;x.fillStyle=['#8fd8ff','#ffe08a','#2b2f77'][chan];x.fillRect(0,0,160,90);x.fillStyle=['#4fae5b','#7d8793','#46509c'][chan];x.fillRect(0,68,160,22);x.font='44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.save();x.translate(q,48-Math.abs(Math.sin(time*5))*(chan===1?3:14));if(chan<2)x.scale(-1,1);x.fillText(['🐤','🚗','🚀'][chan],0,0);x.restore();tvM.material.map.needsUpdate=true}
    }
    if(glow.visible&&!list.includes(glow.userData.it))glow.visible=false;
  }
  function camera(cam){// from high up in front, far enough to see the whole room
    const t=Math.tan(cam.fov*Math.PI/360),d=Math.max((cam.aspect<.8?10.4:10.8)/(t*cam.aspect)+(cam.aspect<.8?2.6:4.5),9.5/t+1);
    const up=cam.aspect<.8;
    cam.position.set(RX,d*(up?.93:.8),RZ+d*(up?.3:.6));cam.lookAt(RX,0,RZ+(up?.4:.6));
  }
  outside();
  return {house,data:H,recolor,fade,paintIn(part,c){H()[part]=c;paint();G.save()},door,enter,outside,deco,step,frame,camera,doUse,get on(){return on},get list(){return list},get sel(){return sel},get,fill,get use(){return use},get busy(){return busy}};
}
