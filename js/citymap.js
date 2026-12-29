// citymap.js: the big map. It shows the sights with their pictures; one picks a sight, and the yellow arrow leads there
function makeCityMap(G){
  const {$,S,F,sfx}=G,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  // ---------- the places. Their order is also the order of the pictures in real/map_<city>.jpg ----------
  const spots=(CITY.map?SIGHTS:blocks.filter(b=>b.mark).map(b=>({k:b.mark.k,n:b.mark.n,x:b.cx,z:b.cz,door:b.door}))).map(s=>({k:s.k,n:s.n,x:s.x,z:s.z,door:s.door,sight:!!CITY.map,far:!!s.min}));
  for(const t of['luna','stunt','farm']){const b=blocks.find(b=>b.type===t);if(b)spots.push({k:t,n:b.name||{luna:'לונה פארק',stunt:'פארק הקפיצות',farm:'החווה'}[t],x:b.cx,z:b.cz,door:b.door||{x:b.cx,z:b.cz}})}
  const PN=spots.length;spots.forEach((s,i)=>s.i=i);{const d=G.home().door;spots.push({k:'home',n:'הבית שלי',x:d.x,z:d.z,door:{x:d.x,z:d.z}})}
  for(const s of spots)s.land=s.z<-8;
  const seen=s=>s.sight&&G.seen().includes(s.k),face=(e,s)=>{if(s.k==='home')e.classList.add('mhome');else{e.style.backgroundImage=`url(real/map_${CITY.c||'ad'}.jpg)`;e.style.backgroundSize=PN*100+'% 100%';e.style.backgroundPosition=s.i/(PN-1)*100+'% 0'}};
  const card=$('mapS'),cv=$('mapC'),pins=$('mapP'),list=$('mapL'),Q=1100,base=[];let sel=null,land=false,on=false,nav=null;
  // ---------- pins: they step aside for each other, a line leads to the true place ----------
  const at=s=>[(s.x+MAPO)/MAPW,Math.max(.02,Math.min(.98,(s.z+(s.land?G.mapz:0))/MAPW))];
  function spread(L){
    const r=.105,P=L.map(s=>{const [x,y]=at(s);return {s,x,y,x0:x,y0:y}});
    for(let n=0;n<160;n++){for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){const a=P[i],b=P[j];let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d<1e-4){dx=.01*(i-j);dy=.01;d=Math.hypot(dx,dy)}if(d<r){const k=(r-d)/d*.5;a.x+=dx*k;a.y+=dy*k;b.x-=dx*k;b.y-=dy*k}}
      for(const p of P){p.x+=(p.x0-p.x)*.04;p.y+=(p.y0-p.y)*.04;p.x=Math.max(.055,Math.min(.945,p.x));p.y=Math.max(.055,Math.min(.945,p.y))}}
    return P}
  function draw(){
    const i=land?1:0,g=cv.getContext('2d'),s=Q/MAPW,oz=land?G.mapz:0;cv.width=cv.height=Q;g.drawImage(base[i]||(base[i]=G.drawMap(oz,Q)),0,0);
    const X=x=>(x+MAPO)*s,Y=z=>(z+oz)*s,A=G.me();g.lineJoin=g.lineCap='round';
    if(sel){const w=G.way({x:sel.door.x,z:sel.door.z})||[[A.x,A.z],[sel.door.x,sel.door.z]];for(const [c,l] of[['#1d3557',17],['#ffd23f',10]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(X(A.x),Y(A.z));for(const p of w)g.lineTo(X(p[0]),Y(p[1]));g.stroke()}}
    pins.textContent='';
    for(const p of spread(spots.filter(q=>q.land===land))){
      const q=p.s,b=el('button','mpin'+(q===sel?' on':'')+(seen(q)?' ok':''));
      if(Math.hypot(p.x-p.x0,p.y-p.y0)>.02){g.strokeStyle='#ffffff';g.lineWidth=9;g.beginPath();g.moveTo(p.x*Q,p.y*Q);g.lineTo(p.x0*Q,p.y0*Q);g.stroke();g.strokeStyle='#1d3557';g.lineWidth=4;g.stroke()}
      g.fillStyle='#ffffff';g.strokeStyle='#1d3557';g.lineWidth=5;g.beginPath();g.arc(p.x0*Q,p.y0*Q,10,0,7);g.fill();g.stroke();
      b.style.left=p.x*100+'%';b.style.top=p.y*100+'%';b.setAttribute('aria-label',q.n);b.title=q.n;face(b,q);b.onclick=()=>pickOne(q);if(q===sel)b.append(el('span',p.y<.2?'low':'',q.n));pins.append(b)}
    // the player, above the pictures
    if((A.z<-8)===land){const m=el('i','mme');m.style.left=(A.x+MAPO)/MAPW*100+'%';m.style.top=Math.min(.98,(Math.min(A.z,W+50)+oz)/MAPW)*100+'%';m.style.transform=`rotate(${A.a}rad)`;pins.append(m)}
  }
  function fill(){
    list.textContent='';const part=(t,L)=>{if(!L.length)return;list.append(el('h3','',t));const g=el('div','mlist');for(const s of L){const b=el('button',(s===sel?'on ':'')+(seen(s)?'ok':'')),i=el('i');face(i,s);b.append(i,el('b','',s.n));b.onclick=()=>pickOne(s);g.append(b)}list.append(g)};
    if(CITY.map){part('אתרים בעיר',spots.filter(s=>s.sight&&!s.land));part('אתרים מחוץ לעיר',spots.filter(s=>s.sight&&s.land));part('עוד מקומות',spots.filter(s=>!s.sight))}else{part('בעיר',spots.filter(s=>!s.land));part('מחוץ לעיר',spots.filter(s=>s.land))}
  }
  function text(){
    $('mapTown').classList.toggle('on',!land);$('mapLand').classList.toggle('on',land);$('mapGo').disabled=!sel;$('mapGo').textContent=sel?(G.onFoot()?'הולכים לשם!':'נוסעים לשם!'):'בוחרים מקום';$('mapStop').hidden=!nav;
    const n=spots.filter(s=>s.sight),v=n.filter(seen).length;$('mapT').textContent=sel?sel.n+(sel.sight?seen(sel)?' · כבר הייתם כאן':' · כאן מחכה גלויה חדשה':''):CITY.map?`ביקרתם ב-${v} מתוך ${n.length} אתרים. נוגעים בתמונה כדי לבחור לאן נוסעים`:'נוגעים בתמונה כדי לבחור לאן נוסעים';
  }
  // the list moves along with the button that was pressed
  function toPart(){const h=[...list.querySelectorAll('h3')].find(h=>h.textContent.includes('מחוץ')===land);if(h)list.scrollTop+=h.getBoundingClientRect().top-list.getBoundingClientRect().top}
  function show(){fill();draw();text()}
  function pickOne(s){sel=s;land=s.land;sfx.pick();const y=list.scrollTop;show();list.scrollTop=y;const b=list.querySelector('.on');if(b)b.scrollIntoView({block:'nearest'})}
  function open(){if(on||!G.canOpen())return;on=true;G.pause(true);sel=nav;land=(nav||G.me()).z<-8;card.hidden=false;sfx.pick();$('mapH').textContent='המפה של '+CITY.n;show();list.scrollTop=0}
  function close(){if(!on)return;on=false;card.hidden=true;G.pause(false);sfx.pick();G.showMis()}
  function go(s){nav=s;G.clearShop();G.toast('החץ הצהוב מוביל אל: '+s.n,3);G.showMis()}
  function stop(){nav=null}
  $('mapb').onclick=open;$('mapX').onclick=close;$('mini').onclick=open;
  $('mapGo').onclick=()=>{if(!sel)return;const s=sel;close();go(s)};$('mapStop').onclick=()=>{stop();close();G.toast('הנסיעה בוטלה',2)};
  $('mapTown').onclick=()=>{land=false;sfx.pick();draw();text();toPart()};$('mapLand').onclick=()=>{land=true;sfx.pick();draw();text();toPart()};
  addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyG')on?close():open();else if(e.code==='Escape'&&on)close()});
  const away=()=>!!(G.room()||F.train||F.bus||F.lu||F.boat);
  return {spots,open,close,go,stop,pick:pickOne,get on(){return on},navName:()=>nav&&!away()?nav.n:'',
    nav:()=>nav&&!away()?{x:nav.door.x,z:nav.door.z,soft:G.onFoot()}:null,
    step(){if(!nav||away())return;const A=G.me(),d=Math.hypot(nav.door.x-A.x,nav.door.z-A.z);if(d<(nav.far?30:G.onFoot()?10:19)&&(A.y||0)<8){const s=nav;nav=null;sfx.unlock();G.toast(`הגענו! ${s.n}`,3);G.showMis()}}};
}
