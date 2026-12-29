// passport.js: the passport of the player. Every city has a page with things to do there; a page that is full gets a golden stamp
function makePassport(G){
  const {$,S,sfx,tell,burst}=G,has=(o,c)=>(S[o]||[]).includes(c)||o==='been'&&(c===CITYID||!!(S.marks||{})[c]&&S.marks[c].length>0||!!((S.cm||{})[c]||[]).length);
  const goals=c=>{const C=CITIES[c],m=((S.marks||{})[c]||[]).filter(k=>sightsOf(C).includes(k)).length,all=sightsOf(C).length,mis=C.missions||[],done=((S.cm||{})[c]||[]).filter(t=>mis.includes(t)).length,pat=[0,1,2].filter(k=>(S.pat||{})[c+k]).length;
    return [{n:'ביקור בעיר',v:has('been',c)?1:0,of:1},...(all?[{n:'סמלים וגלויות',v:m,of:all}]:[]),{n:'משימות מיוחדות',v:done,of:mis.length},{n:'טיול '+(LANDS[c].to||'לכפר'),v:has('land',c)?1:0,of:1},{n:'ליטוף חיות בחווה',v:pat,of:3},{n:'רכיבה '+LANDS[c].ride,v:has('rode',c)?1:0,of:1},{n:'טיסה בכדור פורח',v:has('flew',c)?1:0,of:1}]};
  const full=c=>goals(c).every(g=>g.v>=g.of),part=c=>{const g=goals(c);return g.reduce((a,q)=>a+Math.min(1,q.v/q.of),0)/g.length};
  // new stamps are told while playing
  let t=2;function step(dt){
    if((t-=dt)>0||G.busy())return;t=1.5;S.been=S.been||[];if(!S.been.includes(CITYID)){S.been.push(CITYID);G.save()}
    const old=(S.pg=S.pg||{})[CITYID],now=goals(CITYID).map(g=>g.v>=g.of?1:0);if(!old||old.length!==now.length){S.pg[CITYID]=now;return}
    const k=now.findIndex((v,i)=>v&&!old[i]);if(k<0)return;S.pg[CITYID]=now;const A=G.me();sfx.unlock();
    if(now.every(v=>v)&&!has('gold',CITYID)){(S.gold=S.gold||[]).push(CITYID);G.addCoins(100);burst(A.x,(A.y||0)+3,A.z,150);tell(`כל הדף של ${CITIES[CITYID].n} מלא! חותמת זהב! +100`,4)}
    else{G.addCoins(5);burst(A.x,(A.y||0)+3,A.z,60);tell(`חותמת חדשה בדרכון: ${goals(CITYID)[k].n}! +5`,3)}G.save();
  }
  // ---------- the book ----------
  const L=$('passL'),ids=Object.keys(CITIES),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  function stamp(c,i,big){const s=el('div','stamp'+(has('gold',c)?' gold':'')+(has('been',c)?'':' none')+(big?' big9':'')),p=el('i');p.style.backgroundPosition=`${i/(ids.length-1)*100}% 0`;s.append(p,el('b','',CITIES[c].n));return s}
  function book(){
    L.textContent='';L.className='pbook';const n=ids.filter(c=>has('gold',c)).length;$('passP').textContent=n===ids.length?'כל הדפים מלאים! אתם אלופי העולם!':`חותמות זהב: ${n} מתוך ${ids.length} · נוגעים בעיר כדי לפתוח את הדף שלה`;
    ids.forEach((c,i)=>{const b=el('button','pcity');b.append(stamp(c,i));const w=el('span','pbar'),f=el('u');f.style.width=Math.round(part(c)*100)+'%';w.append(f);b.append(w);b.onclick=()=>{sfx.pick();page(c,i)};L.append(b)});
    const b=el('button','pcity'),s=el('div','stamp'),im=el('i');s.style.borderColor='#8a5cc2';const last=album()[album().length-1];im.style.background=last?`url(${last.i}) center/cover`:'#efe6cb';s.append(im,el('b','','האלבום שלי'));b.append(s,el('span','',album().length?album().length+' תמונות':'עוד ריק'));b.onclick=()=>{sfx.pick();pics()};L.append(b);
  }
  // ---------- the album ----------
  const KEY='kidcity_album';let shots=null;const album=()=>{if(!shots)try{shots=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){shots=[]}return shots},keep=()=>{for(;;)try{localStorage.setItem(KEY,JSON.stringify(shots));return true}catch(e){if(shots.length<2)return false;shots.shift()}};
  function shoot(){const v=G.canvas(),cv=document.createElement('canvas');cv.width=360;cv.height=240;G.draw();const h=Math.min(v.height,v.width/1.5),w=h*1.5;cv.getContext('2d').drawImage(v,(v.width-w)/2,(v.height-h)/2,w,h,0,0,360,240);const a=album();a.push({c:CITYID,w:G.where(),i:cv.toDataURL('image/jpeg',.72)});while(a.length>12)a.shift();keep();
    const f=$('flash9');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');setTimeout(()=>f.classList.remove('go'),600);G.click();G.toast('התמונה באלבום שבדרכון!');return a.length}
  function pics(){
    L.textContent='';L.className='';$('passP').textContent=album().length?'האלבום שלי':'עוד אין תמונות. לוחצים על "צילום" בזמן המשחק';const g=el('div','album');album().slice().reverse().forEach(q=>{const d=el('div','shot'),m=el('img');m.src=q.i;m.alt=q.w;const x=el('button','','✕');x.setAttribute('aria-label','מחיקת התמונה');x.onclick=()=>{if(x.dataset.sure){album().splice(album().indexOf(q),1);keep();sfx.pop();pics()}else{x.dataset.sure=1;x.textContent='?';setTimeout(()=>{x.textContent='✕';delete x.dataset.sure},2500)}};d.append(m,el('span','',q.w),x);g.append(d)});
    const row=el('div','prow'),back=el('button','','לכל הדפים');back.onclick=()=>{sfx.pick();book()};row.append(back);L.append(g,row);L.scrollTop=0;
  }
  function page(c,i){
    L.textContent='';L.className='ppage';$('passP').textContent=full(c)?'הדף מלא. כל הכבוד!':'מה עוד אפשר לעשות כאן?';const h=el('div','phead');h.append(stamp(c,i,true));const ul=el('div','pgoals');for(const g of goals(c)){const r=el('div',g.v>=g.of?'ok':'');r.append(el('em','',g.v>=g.of?'✓':''),el('span','',g.n),el('b','',g.of>1?`${Math.min(g.v,g.of)} מתוך ${g.of}`:''));ul.append(r)}h.append(ul);L.append(h);
    const C=CITIES[c],all=C.map?[...Object.values(C.marks),...(C.bridges||[]),C.harbor]:[],v=(S.marks||{})[c]||[];
    if(all.length){L.append(el('h3','','הגלויות שלי'));const g=el('div','cards9');for(const m of all){const ok=v.includes(m.k),b=el('button',ok?'':'none',ok?m.n:'?');b.disabled=!ok;b.onclick=()=>{fact.textContent=m.n+': '+m.t;fact.hidden=false;fact.scrollIntoView({block:'nearest'});G.say(m.n+'. '+m.t,true)};g.append(b)}const fact=el('p','fact','');fact.hidden=true;L.append(g,fact)}
    const row=el('div','prow'),back=el('button','','לכל הדפים');back.onclick=()=>{sfx.pick();book()};row.append(back);if(c!==CITYID){const go=el('button','go9',`נוסעים אל ${C.n}`);go.onclick=()=>{sfx.pick();G.save();go.textContent='נוסעים לשם...';setTimeout(()=>goToCity(c),60)};row.append(go)}L.append(row);L.scrollTop=0;
  }
  $('pass').onclick=()=>{if(!G.canOpen())return;G.pause(true);$('passS').hidden=false;sfx.pick();book()};$('passX').onclick=()=>{$('passS').hidden=true;G.pause(false);sfx.pick()};
  $('snap').onclick=()=>{if(G.canShoot())shoot()};
  return {step,shoot,album,pics,goals,full,part,open:()=>$('pass').click(),book,page};
}
