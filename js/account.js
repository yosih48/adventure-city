// account.js: a player's name and password, and the progress that goes along to every device.
// Without a name everything works as before. The progress is always kept in this browser first (kidcity3d), and sent after it.
//   kidcity_user            who plays here: {name, token, rev (the last progress seen from the server), seq, dirty}
//   kidcity3d@<name>        progress that waits here for a player who is out ('' is the guest); the album has the same kind of names
const ACC=(()=>{
  const URL9='https://city.yossih.dev/api/',A='kidcity3d',B='kidcity_album',U='kidcity_user';
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}catch(e){return false}};
  const read=k=>{try{const v=JSON.parse(get(k));return v&&typeof v==='object'?v:null}catch(e){return null}},keyOf=n=>n.toLowerCase();
  let user=read(U),G=null,gen=0,timer=0,busy=false,last=0,state='',frozen=false;if(user&&!user.name)user=null;
  const keepUser=()=>put(U,user?JSON.stringify(user):null);
  async function call(what,body,ms=12000,leaving){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
    try{const r=await fetch(URL9+what,{method:'POST',body:JSON.stringify(body||{}),keepalive:!!leaving,signal:c.signal,credentials:'omit',cache:'no-store'}),d=await r.json();d.status=r.status;return d}
    catch(e){return {status:0,error:'net'}}finally{clearTimeout(t)}
  }
  // ---------- the progress ----------
  // the same player played on two devices without a connection: what was collected there and here is put together, the rest stays as it is here
  const LISTS=['been','gold','land','rode','flew','sail','lifts','rides','fish','clo'],MINE=['wear','home','bag','busst','stars','stops'];
  function merge(a,b,top=true){
    for(const k in b){if(k==='__proto__')continue;const x=a[k],y=b[k];
      if(x===undefined||x===null)a[k]=y;else if(top&&MINE.includes(k))continue;
      else if(top&&(k==='coins'||k==='done')){a[k]=Math.max(+x||0,+y||0)}
      else if(top&&LISTS.includes(k)||!top&&Array.isArray(x)&&(merge.at==='marks'||merge.at==='cm')){if(Array.isArray(x)&&Array.isArray(y))for(const v of y)if(!x.includes(v))x.push(v)}
      else if(typeof x==='object'&&typeof y==='object'&&y&&!Array.isArray(x)&&!Array.isArray(y)){if(top)merge.at=k;merge(x,y,false)}}
    return a;
  }
  const running=()=>!G||!G.fresh;// the game itself is there, or on its way; before that only the first screen
  function take(d){// newer progress from another device
    if(!d.save)return;
    if(running()||user.dirty){merge(G.S,d.save);user.rev=d.rev;user.dirty=1;keepUser();G.save();G.setCoins();return}
    put(A,JSON.stringify(d.save));user.rev=d.rev;keepUser();G.fresh(d.save);
  }
  function tell(s){state=s;if(G)row()}
  function out(){user.token='';keepUser();tell('login')}
  async function send(leaving){
    clearTimeout(timer);timer=0;if(!user||!user.token||frozen||!user.dirty||busy&&!leaving)return;const save=read(A);if(!save)return;
    const me=user.name,g=gen;if(!leaving){busy=true;tell('wait')}last=Date.now();user.seq=(user.seq|0)+1;keepUser();
    const r=await call('save',{token:user.token,rev:user.rev|0,seq:user.seq,save},12000,leaving);if(!leaving)busy=false;if(!user||user.name!==me||frozen)return r;
    if(r.status===200){user.rev=Math.max(user.rev|0,r.rev);if(g===gen)user.dirty=0;keepUser();tell('ok');if(user.dirty)plan(9000)}
    else if(r.status===409&&r.save){take(r);plan(1200)}
    else if(r.status===401)out();
    else{tell(r.status===413?'big':'off');plan(r.status===413?6e5:3e4)}
    return r;
  }
  const plan=ms=>{if(!timer)timer=setTimeout(()=>{timer=0;send()},ms)};
  function touch(){if(!user||frozen)return;gen++;if(!user.dirty){user.dirty=1;keepUser()}if(user.token&&!busy)plan(Math.max(4000,12000-(Date.now()-last)))}
  async function first(){
    if(!user){const h=await call('health',{},8000);if(h.ok)show9();return}
    show9();if(!user.token)return tell('login');if(user.dirty)return send();
    tell('wait');const me=user.name,r=await call('load',{token:user.token,rev:user.rev|0});if(!user||user.name!==me||frozen)return;
    if(r.status===200){tell('ok');if('save'in r)take(r)}else if(r.status===401)out();else tell('off');
  }
  addEventListener('pagehide',()=>send(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)send(true)});addEventListener('online',()=>{if(user&&user.token)user.dirty?send():tell('ok')});
  // another tab changed who plays: this one may not write its progress over the other player's
  const same=()=>{const u=read(U);return (u&&u.name||'')===(user&&user.name||'')};
  addEventListener('storage',e=>{if(e.key!==U||frozen)return;if(!same()){frozen=true;location.reload()}else if(user){const u=read(U);if(u)user=u}});

  // ---------- who sits at this device ----------
  function stand(keep){// the one who leaves: the progress waits here only if it has not been sent, or belongs to the guest
    const n=user?keyOf(user.name):'';put(A+'@'+n,keep?JSON.stringify({rev:user?user.rev|0:0,save:read(A)||{}}):null);const a=get(B);put(B,null);put(B+'@'+n,a);put(A,'{}');
  }
  function sit(n,save){const k=B+'@'+n,a=get(k);put(k,null);put(B,a);put(A,JSON.stringify(save||{}));put(A+'@'+n,null)}
  function go(save){const c=save&&save.city;if(c&&CITIES[c]){put('kidcity_city',c);try{location.hash=c}catch(e){}}location.reload()}
  function enter(r,then){
    frozen=true;const n=keyOf(r.name);let w=null;
    if(user&&keyOf(user.name)===n){if(user.dirty)w={rev:user.rev|0,save:read(A)}}else{stand(!user||!!user.dirty);w=read(A+'@'+n)}
    let save=r.save,dirty=0;if(w&&w.save&&Object.keys(w.save).length){save=!save||w.rev===r.rev?w.save:merge(w.save,save);dirty=1}
    if(user&&keyOf(user.name)===n)put(A,JSON.stringify(save||{}));else sit(n,save);
    user={name:r.name,token:r.token,rev:r.rev,seq:0,dirty};keepUser();then?then(()=>go(save)):go(save);
  }
  async function leave(){
    if(user.dirty&&user.token){clearTimeout(timer);timer=0;for(let i=0;busy&&i<40;i++)await new Promise(r=>setTimeout(r,100));await send()}
    frozen=true;if(user.token)await call('logout',{token:user.token},4000);guest(!!user.dirty);
  }
  function guest(keep){stand(keep);if(!keep&&guest.wipe)put(B+'@'+keyOf(user.name),null);user=null;keepUser();const w=read(A+'@');sit('',w&&w.save);go(w&&w.save)}

  // ---------- the screen ----------
  const ERR={net:'אין חיבור לאינטרנט כרגע. אפשר לשחק, ולנסות שוב אחר כך.',wrong:'השם או הסיסמה לא נכונים. מנסים שוב?',taken:'השם הזה כבר תפוס. אולי להוסיף לו מספר או חיה?',name:'השם צריך 2 עד 20 אותיות או מספרים, בלי סימנים מיוחדים ובלי מספר טלפון.',password:'הסיסמה צריכה לפחות 4 אותיות או מספרים.',wait:'יותר מדי ניסיונות. מחכים כמה דקות ומנסים שוב.',full:'אין כרגע מקום לשחקנים חדשים.',code:'הקוד או השם לא נכונים. מנסים שוב?'};
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  let S9=null,shown=false;const show9=()=>{shown=true;row()};
  function row(){
    const b=G.$('accB');b.hidden=!shown;if(!shown)return;b.textContent='';const w=el('span'),k=el('button','',!user?'כניסה או הרשמה':user.token?'המשתמש שלי':'להיכנס שוב');k.type='button';k.id='accGo';
    w.append(el('b','',user?`שלום, ${user.name}!`:'רוצים לשמור את ההתקדמות?'),el('small','',!user?'נכנסים עם שם וסיסמה, וממשיכים מכל מחשב או טלפון':{ok:'ההתקדמות שמורה',wait:'שומרים...',off:'אין חיבור. שמרנו במכשיר הזה, ונשלח כשהחיבור יחזור',big:'ההתקדמות נשמרת רק במכשיר הזה',login:'צריך להיכנס שוב כדי לשמור'}[state]||''));
    k.onclick=()=>{G.sfx.pick();open(user&&user.token?'mine':'in')};b.append(w,k);
  }
  function field(label,name,type,auto,more){const l=el('label'),i=el('input');l.append(el('span','',label));i.name=name;i.type=type;i.autocomplete=auto;i.required=true;Object.assign(i,more||{});i.setAttribute('autocapitalize','off');i.spellcheck=false;l.append(i);return l}
  const secret=(label,auto)=>{const l=field(label,'pass','password',auto,{maxLength:100,minLength:auto==='new-password'?4:1}),i=l.querySelector('input'),e=el('button','aeye','להראות');e.type='button';e.onclick=()=>{const v=i.type==='password';i.type=v?'text':'password';e.textContent=v?'להסתיר':'להראות'};l.append(e);return l};
  const val=(f,n)=>f.elements[n].value;
  function form(title,parts,button,run,err){
    const f=el('form'),m=el('p','aerr'),b=el('button','big',button);m.setAttribute('role','alert');f.noValidate=true;b.type='submit';f.append(el('h2','',title),...parts,m,b);
    f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;const no=[...f.querySelectorAll('input[required]')].find(i=>!i.value.trim());if(no){m.textContent='צריך למלא את כל השורות.';no.focus();return}
      m.textContent='';b.disabled=true;b.textContent='רגע...';const r=await run(f);if(r&&r.status!==200){m.textContent=(err||{})[r.error]||ERR[r.error]||'משהו השתבש. מנסים שוב עוד מעט.';b.disabled=false;b.textContent=button}};return f;
  }
  const link=(t,fn)=>{const b=el('button','alink',t);b.type='button';b.onclick=()=>{G.sfx.pick();fn()};return b};
  const progress=()=>G.S.coins>0||G.S.done>0||(G.S.gold||[]).length>0;
  function open(what){
    if(!S9){S9=G.$('accS');for(const k of['keydown','keyup','keypress'])S9.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Escape'&&!S9.dataset.stay)close()});S9.addEventListener('pointerdown',e=>{if(e.target===S9&&!S9.dataset.stay&&!S9.querySelector('input'))close()})}
    const c=S9.firstElementChild;c.textContent='';c.scrollTop=0;S9.hidden=false;delete S9.dataset.stay;const name=(auto)=>field('שם במשחק','name','text',auto||'username',{maxLength:30,value:user&&!user.token?user.name:''});
    if(what==='in'){
      c.append(tabs(0),form('שמחים שחזרתם!',[name(),secret('סיסמה','current-password')],'נכנסים',async f=>{const r=await call('login',{name:val(f,'name'),pass:val(f,'pass')},20000);if(r.status===200)enter(r);return r}),link('שכחתי את הסיסמה',()=>open('lost')));
      if(user)c.append(link('לשחק בלי שם',()=>{frozen=true;guest(!!user.dirty)}));
    }else if(what==='new'){
      const t=el('label','atake'),i=el('input');i.type='checkbox';i.checked=true;i.name='take';t.append(i,el('span','',`לקחת איתי את מה שכבר אספתי כאן (${G.S.coins|0} מטבעות)`));const p=progress()&&!user;
      c.append(tabs(1),form('שחקן חדש',[name(),el('p','anote','בוחרים כינוי, לא את השם המלא. לא צריך מייל ולא טלפון.'),secret('סיסמה','new-password'),el('p','anote','לפחות 4 אותיות או מספרים. לא סיסמה שמשתמשים בה במקום אחר.'),...(p?[t]:[])],'נרשמים',async f=>{
        const r=await call('register',{name:val(f,'name'),pass:val(f,'pass')},20000);if(r.status!==200)return r;
        if(!user&&(!p||i.checked)){user={name:r.name,token:r.token,rev:r.rev,seq:0,dirty:1};keepUser();G.save();send();code(r.code,close)}
        else enter(r,next=>code(r.code,next));return r}));
    }else if(what==='lost'){
      c.append(form('שכחתם את הסיסמה?',[el('p','anote','כשנרשמתם קיבלתם קוד של 8 ספרות. כותבים אותו כאן, ובוחרים סיסמה חדשה.'),name(),field('קוד השחזור','code','text','off',{inputMode:'numeric',maxLength:12,dir:'ltr'}),secret('סיסמה חדשה','new-password')],'שומרים סיסמה חדשה',async f=>{
        const r=await call('recover',{name:val(f,'name'),code:val(f,'code'),pass:val(f,'pass')},20000);if(r.status===200)enter(r,next=>code(r.code,next));return r},{wrong:ERR.code}),el('p','anote','אין קוד? מבקשים עזרה ממי ששלח לכם את המשחק.'),link('חזרה',()=>open('in')));
    }else if(what==='mine'){
      const b=el('button','big','יוצאים, ומישהו אחר נכנס'),m=el('p','aerr');m.setAttribute('role','alert');b.type='button';b.onclick=()=>{if(!navigator.onLine){m.textContent='אין חיבור לאינטרנט כרגע. אפשר לצאת כשהחיבור יחזור.';return}b.disabled=true;b.textContent='שומרים ויוצאים...';leave()};
      c.append(el('h2','',`שלום, ${user.name}!`),el('p','','ההתקדמות נשמרת לבד. במחשב או בטלפון אחר נכנסים עם אותו שם ואותה סיסמה, וממשיכים מאותו מקום.'),el('p','anote','אלבום התמונות נשאר רק במכשיר הזה.'),m,b,link('למחוק את המשתמש',()=>open('del')));
    }else if(what==='del'){
      c.append(form('למחוק את המשתמש?',[el('p','',`כל מה ש${user.name} אסף יימחק לתמיד, מכל המכשירים. אי אפשר להחזיר.`),secret('הסיסמה, כדי לאשר','current-password')],'מוחקים לתמיד',async f=>{const r=await call('remove',{token:user.token,pass:val(f,'pass')},20000);if(r.status===200){frozen=true;guest.wipe=true;guest(false)}return r},{wrong:'הסיסמה לא נכונה.'}),link('לא, חוזרים',()=>open('mine')));
    }
    c.append(xx());if(matchMedia('(pointer:fine)').matches){const i=[...c.querySelectorAll('input')].find(q=>!q.value&&q.type!=='checkbox');if(i)i.focus()}
  }
  const xx=()=>{const x=el('button','ax','✕');x.type='button';x.setAttribute('aria-label','סגירה');x.onclick=()=>{G.sfx.pick();close()};return x};
  function tabs(i){const t=el('div','atabs');['יש לי משתמש','משתמש חדש'].forEach((n,k)=>{const b=el('button',k===i?'on':'',n);b.type='button';b.onclick=()=>{G.sfx.pick();open(k?'new':'in')};t.append(b)});return t}
  // the code is shown once, so this page closes only with its button
  function code(q,next){const c=S9.firstElementChild,b=el('button','big','שמרנו את הקוד, ממשיכים');S9.dataset.stay=1;b.type='button';b.onclick=()=>{b.disabled=true;delete S9.dataset.stay;next()};c.textContent='';
    c.append(el('h2','',`ברוכים הבאים, ${user.name}!`),el('p','','זה קוד השחזור שלכם. אם תשכחו את הסיסמה, רק הוא יעזור. כותבים אותו על דף או מצלמים:'),el('div','acode',q.slice(0,4)+' '+q.slice(4)),b);b.focus()}
  function close(){if(!S9)return;S9.hidden=true;S9.firstElementChild.textContent='';row()}
  return {attach(g){const more=!!G;G=g;row();if(!more)first()},touch,ok:()=>!frozen&&same(),get name(){return user?user.name:null},get dirty(){return !!(user&&user.dirty)},get rev(){return user?user.rev:0},get state(){return state},merge};
})();
