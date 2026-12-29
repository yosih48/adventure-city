// shops.js: shops in the street, a bag for what was bought, and what every thing is good for (eating, painting the house, planting, dressing up, helping people)
// id: [name, price, what it does, model]
const WARES={
  apple:['תפוח',2,'eat'],banana:['בננה',2,'eat'],bread:['לחם',3,'eat'],milk:['חלב',3,'eat'],cheese:['גבינה',4,'eat'],choc:['שוקולד',4,'eat'],juice:['מיץ',3,'eat'],melon:['אבטיח',5,'eat'],eggs:['ביצים',3,'eat'],
  slice:['משולש פיצה',4,'eat'],cone:['גלידה',4,'eat'],croissant:['קרואסון',3,'eat'],cake:['עוגת יום הולדת',8,'eat'],
  plaster:['פלסטר',3,'give'],tissues:['ממחטות',2,'give'],toothbrush:['מברשת שיניים',4,'self'],soap:['סבון',3,'self'],sunscreen:['קרם הגנה',5,'self'],bubbles:['בועות סבון',5,'self'],
  tulips:['צבעונים',6,'plant'],sunflower:['חמנייה',6,'plant'],roses:['ורדים',7,'plant'],lavender:['לבנדר',6,'plant'],cactus:['קקטוס',5,'plant'],bouquet:['זר פרחים',5,'give'],
  h_cap:['כובע מצחייה',12,'head'],h_sun:['כובע קש',12,'head'],h_bow:['סרט לשיער',10,'head'],h_wizard:['כובע קוסם',20,'head'],h_crown:['כתר',30,'head'],g_sun:['משקפי שמש',12,'eyes'],g_heart:['משקפי לב',15,'eyes'],
  b_scarf:['צעיף',12,'back'],b_pack:['תיק גב',18,'back'],b_cape:['גלימת גיבורים',25,'back'],balloon:['בלון',6,'hand']};
const PAINTS=[['#e9453f','אדום'],['#ff9430','כתום'],['#ffd23f','צהוב'],['#7bd06a','ירוק'],['#8fdcf5','תכלת'],['#3a7ae0','כחול'],['#a07be0','סגול'],['#ff9fc4','ורוד'],['#ffffff','לבן'],['#2fb8a6','טורקיז'],['#c98a5a','חום'],['#46506a','אפור']];
for(const [c,n] of PAINTS)WARES['can'+c]=['צבע '+n,5,'paint','can',c];
// key: [name, colour on the map, what is sold, how to say "in the shop"]
const SHOPKINDS={
  paint:['חנות הצבע','#3a6fd0',PAINTS.map(q=>'can'+q[0]),'בחנות הצבע'],
  market:['מכולת','#2f9e57',['apple','banana','bread','milk','cheese','eggs','juice','choc','melon'],'במכולת'],
  pharm:['בית מרקחת','#1f9d78',['plaster','tissues','toothbrush','soap','sunscreen','bubbles'],'בבית המרקחת'],
  flowers:['חנות פרחים','#c2407c',['tulips','sunflower','roses','lavender','cactus','bouquet'],'בחנות הפרחים'],
  clothes:['חנות בגדים','#6a4bc0',['h_cap','h_sun','h_bow','h_wizard','h_crown','g_sun','g_heart','b_scarf','b_pack','b_cape'],'בחנות הבגדים']};
// other places sell something small too
const SELLS=Object.assign({pizza:['slice','juice'],ice:['cone'],bakery:['bread','croissant','cake'],toys:['balloon','bubbles']},Object.fromEntries(Object.entries(SHOPKINDS).map(([k,q])=>[k,q[2]])));
Object.assign(ROOMINFO,{
  paint:['חנות הצבע','dad','באיזה צבע נצבע היום?',''],pharm:['בית מרקחת','mom','שלום! תרופות לוקחים רק עם ההורים',''],
  flowers:['חנות פרחים','grandma','איזה פרח הכי יפה?',''],clothes:['חנות בגדים','mom','רוצים למדוד משהו?','']});
const NEEDS=[
  ['איי! צריך פלסטר',['plaster'],'pharm','כבר לא כואב! תודה!'],['אפצ׳י! יש ממחטה?',['tissues'],'pharm','תודה! לבריאות!'],['השמש חזקה! יש קרם הגנה?',['sunscreen'],'pharm','עכשיו אני מוגן! תודה!'],
  ['אני כל כך רעב!',['apple','banana','bread','cheese','eggs','croissant','slice','cake','choc','melon'],'market','יאמי! תודה רבה!'],['אני צמא!',['juice','milk','melon'],'market','איזה טעים! תודה!'],['מחפשים זר פרחים לסבתא',['bouquet'],'flowers','סבתא תשמח! תודה!']];

function makeShops(G){
  const {$,S,F,P,sfx}=G,bag=()=>S.bag||(S.bag={}),clo=()=>S.clo||(S.clo=[]),wear=()=>S.wear||(S.wear={}),nameOf=id=>WARES[id][0],kindOf=id=>WARES[id][2],isWear=id=>['head','eyes','back','hand'].includes(kindOf(id));
  // ---------- pictures of the goods, taken once from the models ----------
  const pics={};
  function geoOf(id,col){const q=WARES[id],m=q&&q[3]||id,pal=palOf(SHOPKIT),c=col||q&&q[4];if(c)pal[SHOPKIT.pal.indexOf('#7ec4f5')]=new THREE.Color(c);SHOPKIT.shade=.35;return unpack(SHOPKIT,SHOPKIT.p[m].body,pal)}
  {
    const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,20),mat=new THREE.MeshLambertMaterial({vertexColors:true});
    r.setSize(112,112,false);r.outputEncoding=THREE.GammaEncoding;r.gammaFactor=2;sc.add(new THREE.HemisphereLight('#ffffff','#cfd6ea',.85));const l=new THREE.DirectionalLight('#ffffff',.55);l.position.set(-2,4,5);sc.add(l);
    const box=new THREE.Box3(),mid=new THREE.Vector3(),size=new THREE.Vector3();
    for(const id of[...Object.keys(WARES),'bag']){
      const m=new THREE.Mesh(geoOf(id),mat);if(isWearId(id))m.rotation.y=kindOf(id)==='back'?2.3:-1.0;sc.add(m);m.updateMatrixWorld();box.setFromObject(m);box.getCenter(mid);box.getSize(size);
      const h=Math.max(size.x*1.02,size.y*1.05)*.56;Object.assign(cam,{left:-h,right:h,top:h,bottom:-h});cam.updateProjectionMatrix();cam.position.set(mid.x+1.2,mid.y+2.2,mid.z+8);cam.lookAt(mid);r.render(sc,cam);
      pics[id]=r.domElement.toDataURL();sc.remove(m);m.geometry.dispose();
    }
    mat.dispose();r.dispose();r.forceContextLoss();
    document.documentElement.style.setProperty('--bag',`url(${pics.bag})`);
  }
  function isWearId(id){return !!WARES[id]&&isWear(id)}
  // ---------- the shops in the street: the doors under the tall houses, the nearest ones to the home first ----------
  const home=G.home(),doors=DOORS.filter(d=>d.id==='market').sort((a,b)=>Math.hypot(a.x-home.door.x,a.z-home.door.z)-Math.hypot(b.x-home.door.x,b.z-home.door.z)),KINDS=Object.keys(SHOPKINDS);
  doors.forEach((d,i)=>{d.id=KINDS[i%KINDS.length]});
  const frontMat=new THREE.MeshLambertMaterial({vertexColors:true});if(REAL)lookGround(frontMat);const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_1=new THREE.Vector3(1,1,1),_y=new THREE.Vector3(0,1,0);
  // only the fronts around the camera are drawn
  const fronts=[];let fx=1e9,fz=1e9;
  function drawFronts(p){if((p.x-fx)**2+(p.z-fz)**2<16)return;fx=p.x;fz=p.z;for(const m of fronts){let n=0;for(const d of m.userData.shops)if((d.x-p.x)**2+(d.z-p.z)**2<8100)m.setMatrixAt(n++,_m.compose(_v.set(d.wx,.28,d.wz),_q.setFromAxisAngle(_y,d.ry),_1));m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}}
  for(const k of KINDS){const L=doors.filter(d=>d.id===k);if(!L.length)continue;
    const g9=REAL&&RH_NEAR.p['f_'+k]?propGeo(RH_NEAR,RH_NEAR.p['f_'+k],palOf(RH_NEAR)):null;if(g9)for(const [a,z] of[['iA',3],['iB',3],['iC',4]])g9.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(L.length*z).fill(1),z));
    const m=new THREE.InstancedMesh(g9||(REAL?RS.calm(geoOf('f_'+k)):geoOf('f_'+k)),g9?TINTMAT:frontMat,L.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.userData.shops=L;m.count=0;fronts.push(m);scene.add(m)}
  const nearShop=(k,A=G.me())=>doors.filter(d=>d.id===k).reduce((a,b)=>!a||Math.hypot(b.x-A.x,b.z-A.z)<Math.hypot(a.x-A.x,a.z-A.z)?b:a,null);
  // ---------- little things that fly: drops of paint and soap bubbles ----------
  const DN=60,dropM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshLambertMaterial({color:'#ffffff'}),DN),bubM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,9),new THREE.MeshPhongMaterial({color:'#bfe9ff',transparent:true,opacity:.42,shininess:120,specular:0xffffff,depthWrite:false}),DN);
  const drops=[],bubs=[];for(const m of[dropM,bubM]){m.count=0;m.frustumCulled=false;scene.add(m)}
  const splat=(x,y,z,n,col)=>{dropM.material.color.set(col);for(let i=0;i<n&&drops.length<DN;i++)drops.push({x,y,z,vx:rnd(-4,4),vy:rnd(2,7),vz:rnd(-4,4),r:rnd(.07,.2),l:rnd(.7,1.3)})};
  const blow=(x,y,z,n)=>{for(let i=0;i<n&&bubs.length<DN;i++)bubs.push({x:x+rnd(-.3,.3),y:y+rnd(-.2,.2),z:z+rnd(-.3,.3),vx:rnd(-.9,.9),vy:rnd(.5,1.5),vz:rnd(-.9,.9),r:rnd(.09,.28),l:rnd(2.2,4.2)})};
  function fly(L,m,g,dt){let n=0;for(let i=L.length-1;i>=0;i--){const q=L[i];q.l-=dt;if(q.l<=0){L.splice(i,1);continue}q.vy-=g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;_v.set(q.x,q.y,q.z);_q.identity();m.setMatrixAt(n++,_m.compose(_v,_q,_s.setScalar(q.r*Math.min(1,q.l*3))))}m.count=n;m.instanceMatrix.needsUpdate=true}
  const _s=new THREE.Vector3();
  // ---------- the bag ----------
  let boost=0,blowT=0,nav=null,need=null,needT=12,hint='',open=null,job=null;
  const add=(id,n)=>{const b=bag();b[id]=(b[id]|0)+n;if(b[id]<=0)delete b[id];badge();G.save()};
  const count=()=>Object.keys(bag()).reduce((a,k)=>a+(WARES[k]?bag()[k]:0),0);
  function badge(){const n=count();$('bag').dataset.n=n||'';$('bag').classList.toggle('full',n>0)}
  for(const k in bag())if(!WARES[k])delete bag()[k];// things of an older game
  const btn=(id,t,small,fn,cls,off)=>{const b=document.createElement('button'),i=document.createElement('i'),n=document.createElement('div'),s=document.createElement('span');i.style.backgroundImage=`url(${pics[id]})`;n.textContent=t;s.textContent=small;b.append(i,n,s);b.className=cls||'';b.disabled=!!off;b.onclick=fn;return b};
  const grid=()=>{const d=document.createElement('div');d.className='wares';$('bagScroll').append(d);return d},head=t=>{const h=document.createElement('h3');h.textContent=t;$('bagScroll').append(h)};
  function show(what){
    if(open===null)G.pause(true);open=what;$('bagS').hidden=false;$('bagScroll').scrollTop=0;fill();
  }
  function close(){if(open===null)return;open=null;$('bagS').hidden=true;G.pause(false);G.showMis()}
  $('bagX').onclick=()=>{sfx.pick();close()};
  const DO={eat:'לאכול',give:'לתת למישהו',self:'להשתמש',plant:'לשתול ליד הבית',paint:'לצבוע'};
  function fill(){
    if(open===null)return;
    const L=$('bagScroll'),y=L.scrollTop;L.textContent='';const T=(a,b)=>{$('bagT').textContent=a;$('bagP').textContent=b};
    if(open==='bag'){
      const ids=Object.keys(bag()),c=clo();T('התיק שלי',ids.length?'נוגעים במשהו כדי להשתמש בו':'התיק ריק. לאיזו חנות הולכים?');
      if(ids.length){const g=grid();for(const id of ids)g.append(btn(id,nameOf(id)+(bag()[id]>1?' ×'+bag()[id]:''),DO[kindOf(id)],()=>use(id)))}
      if(c.length){head('הבגדים שלי');const g=grid();for(const id of c){const on=wear()[kindOf(id)]===id;g.append(btn(id,nameOf(id),on?'להוריד':'ללבוש',()=>dressUp(id),on?'on':''))}}
      head('לאן הולכים לקנות?');const g=grid();g.classList.add('five');
      for(const k of KINDS)if(nearShop(k)){const b=btn(SHOPKINDS[k][2][0],SHOPKINDS[k][0],'החץ יראה את הדרך',()=>{go(k);close()});b.style.background=new THREE.Color(SHOPKINDS[k][1]).lerp(new THREE.Color('#ffffff'),.72).getStyle();g.append(b)}
    }else if(open.can){
      const c=open.can;T('מה צובעים '+'ב'+nameOf(c)+'?','');const g=grid();
      const put=(t,s,fn)=>g.append(btn(c,t,s,()=>{close();fn()}));
      put('קירות הבית','מבחוץ',()=>paintHouse(c,'out'));put('הגג','מבחוץ',()=>paintHouse(c,'roof'));put('קירות החדר','בתוך הבית שלי',()=>paintRoom(c,'wall'));put('רצפת החדר','בתוך הבית שלי',()=>paintRoom(c,'floor'));put('המכונית','המכונית הקטנה',()=>paintCar(c));
    }else{
      const k=open.shop;T(ROOMINFO[k][0],`יש לכם ${S.coins} מטבעות`+(S.coins<3?' · אוספים עוד ברחוב ובמשימות':''));const g=grid();
      for(const id of SELLS[k]){const own=clo().includes(id),on=wear()[kindOf(id)]===id,n=bag()[id]|0,p=WARES[id][1];
        g.append(btn(id,nameOf(id),own?(on?'להוריד':'ללבוש'):p+' מטבעות',()=>own?dressUp(id):buy(id),on?'on':own?'own':'',!own&&S.coins<p));if(n){const b=document.createElement('em');b.textContent=n;g.lastChild.append(b)}}
    }
    L.scrollTop=y;
  }
  function buy(id){
    const p=WARES[id][1];if(S.coins<p)return;G.spend(p);sfx.coin();G.tone(1568,.14,'triangle',.05,0,.1);
    if(isWear(id)){clo().push(id);wear()[kindOf(id)]=id;G.save();$('bagP').textContent='';fill();$('bagP').textContent=`${nameOf(id)}: מתאים לכם! נשארו ${S.coins} מטבעות`}
    else{add(id,1);fill();$('bagP').textContent=`${nameOf(id)} בתיק! נשארו ${S.coins} מטבעות`}
    const m=G.mission();if(m&&m.type==='errand'&&m.phase===0&&m.item===id){m.phase=1;m.told=1;sfx.unlock();$('bagP').textContent=`קניתם ${nameOf(id)}! עכשיו חוזרים לרכב ונוסעים אל ${m.who}`}
  }
  function dressUp(id){const w=wear(),k=kindOf(id);if(w[k]===id)delete w[k];else w[k]=id;sfx.pick();G.save();fill()}
  // ---------- using things ----------
  const here=(up=2.4)=>{const A=G.me();return [A.x,(A.y||0)+up,A.z]},shout=(t,l=1.6)=>{const [x,y,z]=here(3.6);G.floatText(t,x,G.onFoot()?y:y+2,z,l)};
  const BITE={apple:'#e9453f',banana:'#ffd23f',choc:'#6b4226',melon:'#ff4d5e',juice:'#ff9430',milk:'#ffffff',cone:'#ffafcc'};
  function use(id){
    const k=kindOf(id);if(!(bag()[id]>0))return;
    if(k==='paint'){open={can:id};fill();return}
    if(k==='give'){close();const o=closest(7);if(!o){G.toast(G.onFoot()?'מתקרבים למישהו ברחוב ונותנים לו':'יורדים מהרכב ונותנים למישהו ברחוב',2.6);return}give(o,id);return}
    close();
    if(k==='plant'){plant(id);return}
    add(id,-1);const [x,y,z]=here(2);F.wave=1;
    if(k==='eat'){
      [330,290,340].forEach((f,i)=>G.tone(f,.07,'square',.04,.7,i*.16));splat(x,y,z,12,BITE[id]||'#e0a25a');shout(id==='cake'?'יום הולדת שמח!':id==='juice'||id==='milk'?'גלוק גלוק! יאמי!':'יאמי! '+nameOf(id)+'!');
      if(id==='cake'){sfx.jingle();G.burst(x,y+1,z,80)}
      if(G.onFoot()&&!G.room()){boost=G.time()+25;setTimeout(()=>G.toast('מלאים אנרגיה! רצים מהר יותר'),700)}
    }else{
      if(id==='toothbrush'){sfx.ring();G.burst(x,y,z,30);shout('שיניים נוצצות!');blow(x,y,z,8)}
      if(id==='soap'){sfx.splash();blow(x,y-.5,z,22);shout('ידיים נקיות!')}
      if(id==='sunscreen'){sfx.ring();splat(x,y,z,10,'#ffffff');shout('מוגנים מהשמש!')}
      if(id==='bubbles'){blowT=6;sfx.pop();shout('בועות!')}
    }
  }
  const closest=r=>{if(!G.onFoot()||G.room())return null;if(need&&dist(need.o)<r)return need.o;let b=null,bd=r;for(const o of G.walkers().list){const d=dist(o);if(d<bd){bd=d;b=o}}return b};
  const spotOf=o=>{const [x,z]=G.walkerPos(o.b,o.w,G.time());return [x+(o.sx||0),z+(o.sz||0)]},dist=o=>{const [x,z]=spotOf(o);return Math.hypot(x-F.x,z-F.z)};
  function give(o,id){
    const [x,z]=spotOf(o),n=need&&need.o===o&&need.q[1].includes(id)?need:null;add(id,-1);F.wave=1.3;o.w.jump=.55;sfx.unlock();G.burst(x,2.6,z,n?60:26);
    if(n){const c=WARES[id][1]+4;G.floatText(n.q[3]+' +'+c,x,4,z,2.4);G.say(n.q[3]);setTimeout(()=>G.addCoins(c),400);drop(16)}
    else G.floatText(id==='bouquet'?'איזה פרחים יפים! תודה!':'תודה! איזה נחמד!',x,3.8,z,2);
    G.showMis();
  }
  // ---------- somebody in the street needs something ----------
  function drop(t){if(need){scene.remove(need.s);need.s.material.map.dispose();need.s.material.dispose()}need=null;needT=t}
  function wish(){
    const L=G.walkers().list.filter(o=>o.b&&!o.w.cop&&!o.w.p&&dist(o)>9&&dist(o)<42);if(!L.length){needT=4;return}
    const o=pick(L),can=NEEDS.filter(q=>q[1].some(i=>bag()[i]>0)&&(q[2]!=='pharm'||q[1][0]!=='sunscreen'||G.night()<.3)),q=can.length&&Math.random()<.6?pick(can):pick(NEEDS.filter(q=>q[1][0]!=='sunscreen'||G.night()<.3));
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(labelCanvas(q[0],'#fff3b8','#c2264b')),transparent:true,depthTest:false}));s.scale.set(6.4,1.6,1);s.renderOrder=5;scene.add(s);need={o,q,s,t:110};
  }
  // ---------- the house ----------
  function paintHouse(id,part){
    if(!(bag()[id]>0))return;const c=WARES[id][4];
    G.toHouse(()=>{add(id,-1);job={t:0,len:2.8,part,c,sx:home.house.x};home.recolor(part,c,2.8);F.wave=2.6;G.toast(part==='out'?'צובעים את הבית!':'צובעים את הגג!',2.4)});
  }
  function paintRoom(id,part){if(!(bag()[id]>0))return;const c=WARES[id][4];G.toRoom(()=>{add(id,-1);home.paintIn(part,c);splat(RX,2.5,RZ,40,c);sfx.unlock();F.wave=2;G.burst(RX,2.5,RZ,40);G.toast(part==='wall'?'הקירות נצבעו!':'הרצפה נצבעה!')})}
  function paintCar(id){if(!(bag()[id]>0))return;const c=WARES[id][4];add(id,-1);S.carc=c;G.save();if(S.veh==='car')G.setVehicle();const A=S.veh==='car'?P:G.me();splat(A.x,2,A.z,40,c);sfx.unlock();G.burst(A.x,2.5,A.z,50);G.toast('המכונית הקטנה נצבעה!')}
  // pots stand in two rows at both sides of the door
  const SLOT=[[-2.2,.9],[2.2,.9],[-3.2,.9],[3.2,.9],[-2.7,2],[2.7,2],[-3.8,2],[3.8,2],[-4.3,.9],[4.3,.9]],pots=[];
  const garden=()=>{const h=home.data();return h.garden||(h.garden=[])};
  function grow(){for(const m of pots)scene.remove(m);pots.length=0;garden().forEach((k,i)=>{if(!SHOPKIT.p[k]||!SLOT[i])return;const m=new THREE.Mesh(geoOf(k),frontPot);m.castShadow=true;{const [a,b]=NET.turn(home.door.ry,SLOT[i][0],SLOT[i][1]+.2);m.position.set(home.door.wx+a,.3,home.door.wz+b)}m.rotation.y=home.door.ry;scene.add(m);pots.push(m)})}
  const frontPot=new THREE.MeshLambertMaterial({vertexColors:true});grow();
  function plant(id){G.toHouse(()=>{
    add(id,-1);const g=garden();let i=g.length;if(i>=SLOT.length){i=home.data().gi=((home.data().gi|0)+1)%SLOT.length;g[i]=id}else g.push(id);G.save();grow();const m=pots[i];if(m){m.scale.setScalar(.01);job={t:0,len:1.1,m};G.burst(m.position.x,1.6,m.position.z,36)}
    sfx.unlock();F.wave=1.5;G.toast(nameOf(id)+' ליד הבית! איזה יופי')})}
  // ---------- the way to a shop ----------
  function go(k){const d=nearShop(k);if(!d)return;G.clearMap();nav={k,near:false};sfx.pick();G.toast('החץ הצהוב מוביל אל: '+SHOPKINDS[k][0],2.6);G.showMis()}
  function navTo(){
    if(G.room())return null;const m=G.mission();
    if(nav){const d=nearShop(nav.k);return {x:d.x,z:d.z,soft:G.onFoot()}}
    if(G.onFoot()&&m&&m.type==='errand')return m.phase===0?{x:m.shop.x,z:m.shop.z,soft:true}:{x:P.x,z:P.z,soft:true};
    return null;
  }
  function errand(){
    const who=[['grandma','סבתא'],['school','המורה'],['fire','הכבאים'],['library','הספרנית'],['vet','הווטרינר'],['police','השוטרים']].filter(([k])=>G.byKey(k)),[tk,w]=pick(who),to=G.byKey(tk);
    const list=['market','pharm','flowers'].filter(k=>nearShop(k)).flatMap(k=>SHOPKINDS[k][2].map(id=>[k,id])).filter(([,id])=>WARES[id][1]<=Math.max(2,S.coins)),[k,item]=pick(list),shop=nearShop(k,P),had=bag()[item]>0;
    return {title:`קניות בשביל ${w}: ${nameOf(item)}`,base:20+WARES[item][1],slow:18,doneT:'תודה על הקניות!',item,who:w,shop,to,phase:had?1:0,
      hint(){return this.phase===0?`קונים ${nameOf(item)} ${SHOPKINDS[k][3]} · יורדים מהרכב ונכנסים`:`נוסעים אל ${w}`},
      tg(){return this.phase===0?shop:to.door},
      step(){if(this.phase===0&&bag()[item]>0){this.phase=1;G.showMis()}else if(this.phase===1&&G.near(to.door,44)){if(!(bag()[item]>0)){this.phase=0;G.showMis();return}add(item,-1);G.finish(to.door.x,to.door.z)}}};
  }
  // ---------- the button in front of the player ----------
  function offer(){
    const r=G.room();if(!G.onFoot()||open!==null||G.busy())return '';
    if(r)return !r.mine&&SELLS[r.id]&&Math.hypot(F.x-RX-r.hostAt[0],F.z-RZ-r.hostAt[1])<4.3?'לקנות':'';
    if(need&&dist(need.o)<3.6){const id=need.q[1].find(i=>bag()[i]>0);return id?'לתת '+nameOf(id):'איפה קונים?'}
    return '';
  }
  function act(){
    if(!hint)return false;const r=G.room();sfx.pick();
    if(r)show({shop:r.id});else if(need){const id=need.q[1].find(i=>bag()[i]>0);id?give(need.o,id):go(need.q[2])}
    return true;
  }
  $('use').addEventListener('click',()=>{const r=G.room();if(!(r&&r.mine))act()});
  $('bag').onclick=()=>{if(!G.canOpen())return;G.initAudio();sfx.pick();show('bag')};
  // ---------- clothes on the player ----------
  const worn={};let key='';const wearMat=new THREE.MeshLambertMaterial({vertexColors:true});
  function dress(){
    const who=S.who||'boy',w=wear(),k=who+JSON.stringify(w);if(k===key)return;key=k;const h=G.hero();for(const s in worn){h.g.remove(worn[s]);delete worn[s]}
    const sh=look(who).q.sh,hz=sh+.56,q9=look(who).q,at=REAL?{head:[q9.hx,q9.hy+q9.hs*.72,0],eyes:[q9.hx,q9.hy+.01,0],back:[-.02,sh+.30,0],hand:[.10,sh-.42,-q9.shz-.10]}:{head:[0,hz+.44,0],eyes:[0,hz,0],back:[0,hz,0],hand:[.05,sh-.45,-.5]};
    for(const s in at){const id=w[s];if(!id||!SHOPKIT.p[id]||s==='head'&&who.startsWith('officer'))continue;const m=new THREE.Mesh(geoOf(id),wearMat);m.castShadow=true;m.position.fromArray(at[s]);if(REAL)m.scale.setScalar({head:.26,eyes:.255,back:.62,hand:.6}[s]);h.g.add(m);worn[s]=m}
  }
  function frame(...a){drawFronts(G.camera.position);frame2(...a)}
  function frame2(dt,time){
    dress();if(worn.hand){worn.hand.scale.setScalar(REAL?.5:.72);worn.hand.rotation.set(-.5+Math.sin(time*1.3)*.08,0,-.1+Math.sin(time*1.9)*.06)};
    fly(drops,dropM,12,dt);fly(bubs,bubM,-.05,dt);
    if(blowT>0){blowT-=dt;if(Math.random()<dt*14){const A=G.me();blow(A.x+Math.cos(A.a)*.8,(A.y||0)+1.7,A.z+Math.sin(A.a)*.8,1);if(Math.random()<.2)G.tone(rnd(900,1500),.05,'sine',.03)}}
    if(job){job.t+=dt;const f=Math.min(1,job.t/job.len);if(job.m)job.m.scale.setScalar(Math.max(.01,1.15*Math.sin(f*Math.PI*.62)/Math.sin(Math.PI*.62)*(f<1?1:1/1.15)));
      else if(Math.random()<dt*26){const h=home.house,[a,b]=NET.turn(home.door.ry,rnd(-4,4),4.1);splat(h.x+a,job.part==='roof'?rnd(5.5,7.5):rnd(1,4.6),h.z+b,3,job.c);if(Math.random()<.3)sfx.splash()}
      if(f>=1){if(job.m)job.m.scale.setScalar(1);else{sfx.win();G.burst(home.house.x+home.door.nx*4,5,home.house.z+home.door.nz*4,90);G.toast('איזה בית יפה!')}job=null}}
    home.fade(dt);
    // needs
    if(G.onFoot()&&!G.room()&&!G.paused()){
      if(!need){if((needT-=dt)<0)wish()}
      else{const [x,z]=spotOf(need.o);need.t-=dt;need.s.position.set(x,4.1+Math.sin(time*3)*.08,z);if(need.t<0||Math.hypot(x-F.x,z-F.z)>75)drop(10)}
    }
    if(need)need.s.visible=G.onFoot()&&!G.room();
    // arrived at the shop?
    if(nav&&!G.room()){const d=nearShop(nav.k),A=G.me(),l=Math.hypot(d.x-A.x,d.z-A.z);if(!G.onFoot()&&l<17&&!nav.near){nav.near=true;G.toast('הגענו! יורדים מהרכב ונכנסים בדלת',2.8)}else if(l>30)nav.near=false}
    hint=offer();const r=G.room(),b=$('use');if(!(r&&r.mine)){b.hidden=!hint;if(hint&&b.textContent!==hint)b.textContent=hint}
  }
  badge();
  return {doors,kinds:SHOPKINDS,nav:navTo,navName:()=>nav&&!G.room()?SHOPKINDS[nav.k][0]:'',errand,frame,act,open:k=>show({shop:k}),bag:()=>show('bag'),close,buy,use,go,give,plant,isShop:k=>k in SHOPKINDS&&k!=='market',sells:k=>!!SELLS[k],
    entered(k){if(nav&&nav.k===k)nav=null},stop(){nav=null},head:()=>!!wear().head&&!String(S.who).startsWith('officer'),speed:()=>boost>G.time()?1.35:1,lift:()=>wear().hand==='balloon'?3:0,get on(){return open!==null},get need(){return need},wish,get pots(){return pots},pics,paintHouse,paintRoom,paintCar,count,get worn(){return worn}};
}
