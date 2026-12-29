// start.js: the first screen. The city, the way of driving and the look are all chosen here, while nothing heavy is loaded yet.
// The button then loads everything once, for exactly these choices, and the drive begins by itself.
// Loaded before it: cities.js (the names), voice.js, legend.js, account.js. The game itself waits in <template id="parts">.
const START9=(()=>{
  const $=id=>document.getElementById(id),A='kidcity3d',GO='kidcity_go',wait=ms=>new Promise(r=>setTimeout(r,ms));
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},read=k=>{try{const v=JSON.parse(get(k));return v&&typeof v==='object'?v:null}catch(e){return null}};
  // the progress, as far as this screen needs it; the game reads it anew
  const S=read(A)||(o=>o?{coins:o.coins|0,veh:o.veh||'car'}:{})(read('kidcity')),save=()=>{if(!ACC.ok())return;put(A,JSON.stringify(S));ACC.touch()};
  let ac=null,loading=false,part=0;
  const audio=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch(e){}};
  const sfx={pick(){audio();if(!ac)return;[523,659,784].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.14)})}};
  const voice=makeVoice({$,S,toast(){},muted:()=>false});

  // ---------- the three choices ----------
  // the city: first the name in the address, then the last one that was chosen
  let city=[(location.hash||'').slice(1),get('kidcity_city')].find(c=>Object.prototype.hasOwnProperty.call(CITIES,c))||'adventure';
  // the realistic look needs WebGL 2; on a phone it comes only when it was chosen
  const can=(()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();return true}catch(e){return false}})();
  let real=can&&(v=>v==='1'||v!=='0'&&!matchMedia('(hover:none),(pointer:coarse)').matches)(get('kidcity_real'));
  const level=()=>[0,1,2].includes(S.level)?S.level:1;
  function setCity(id){city=id;put('kidcity_city',id);try{history.replaceState(null,'',location.pathname+location.search+'#'+id)}catch(e){try{location.hash=id}catch(q){}}}
  // the pictures of all cities, here and on the sheet inside the game
  function tiles(L,S,at,pick){
    const ids=Object.keys(CITIES);L.textContent='';ids.forEach((k,i)=>{
      const c=CITIES[k],b=document.createElement('button'),p=document.createElement('i'),n=document.createElement('b'),t=document.createElement('span'),all=sightsOf(c),v=((S.marks||{})[k]||[]).filter(q=>all.includes(q)).length;
      p.style.backgroundPosition=`${i/(ids.length-1)*100}% 0`;n.textContent=c.n;t.textContent=c.map&&v?`${v} מתוך ${all.length} סמלים`:c.t;b.append(p,n,t);b.dataset.c=k;b.classList.toggle('on',k===at);b.setAttribute('aria-pressed',k===at);b.onclick=()=>pick(k,n);L.append(b)});
  }
  const mark=(q,on)=>document.querySelectorAll(q).forEach((b,i)=>{const v=on(b,i);b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)});
  function show(){
    mark('#cityG button',b=>b.dataset.c===city);mark('#lvlG button',(b,i)=>i===level());mark('#lookG button',b=>b.dataset.v===(real?'1':'0'));
    const u=`real/start_${CITIES[city].c||'ad'}_${real?1:0}.jpg`,m=new Image();show.u=u;m.onload=()=>{if(show.u===u)$('back').style.backgroundImage=`url(${u})`};m.src=u;
  }
  function fill(){tiles($('cityG'),S,city,k=>{sfx.pick();setCity(k);show()});show()}
  document.querySelectorAll('#lvlG button').forEach((b,i)=>b.onclick=()=>{sfx.pick();S.level=i;save();show()});
  document.querySelectorAll('#lookG button').forEach(b=>{const v=b.dataset.v==='1';if(v&&!can){b.disabled=true;b.querySelector('span').textContent='לא עובד במכשיר הזה'}b.onclick=()=>{sfx.pick();real=v;put('kidcity_real',v?'1':'0');show()}});

  // ---------- loading, once ----------
  const list=root=>[...root.querySelectorAll('script')].map(s=>({src:s.getAttribute('src'),text:s.textContent,free:s.hasAttribute('async')}));
  const bar=v=>{part=Math.max(part,v);$('loadB').style.setProperty('--p',part);$('loadB').setAttribute('aria-valuenow',Math.round(part*100))};
  const tell=t=>{$('loadT').textContent=t};
  // moves the bar and lets the browser draw it before the next long piece of work. to, sec: how far it goes on by itself meanwhile
  const step=(v,t,to,sec)=>{const u=$('loadB').firstChild;u.style.transition='';bar(v);if(t)tell(t);if(to)setTimeout(()=>{u.style.transition=`transform ${sec}s cubic-bezier(.1,.6,.4,1)`;bar(to)},0);return Promise.race([new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,0)))),wait(250)])};
  function fail(t){tell(t);$('loadR').hidden=false}
  const ahead=u=>{const l=document.createElement('link');l.rel='preload';l.as='script';l.href=u;document.head.append(l)};
  const one=(p,n=0)=>new Promise((ok,no)=>{const s=document.createElement('script');s.async=false;if(!p.src){s.textContent=p.text;document.body.append(s);return ok()}
    s.onload=ok;s.onerror=()=>{s.remove();n<2?wait(900*(n+1)).then(()=>one(p,n+1)).then(ok,no):no(new Error('missing '+p.src))};s.src=p.src+(n?(p.src.includes('?')?'&':'?')+'again='+n:'');document.body.append(s);if(p.free)ok()});
  async function load(){
    // the files run one after another, just as the page itself would run them; what a file writes comes right after it
    const L=list($('parts').content),plain=document.write;let fresh=[],n=0;for(const p of L)if(p.src)ahead(p.src);
    document.write=h=>{const t=document.createElement('template');t.innerHTML=h;for(const p of list(t.content)){if(p.src)ahead(p.src);fresh.push(p)}};
    try{while(L.length){await one(L.shift());L.unshift(...fresh);fresh=[];n++;bar(.6*n/(n+L.length))}}
    catch(e){console.error(e);fail('הטעינה נעצרה. בודקים שיש אינטרנט, ומנסים שוב')}
    finally{document.write=plain}
  }
  function go(straight){
    if(loading)return;loading=true;audio();if(S.level!==level()){S.level=level();save()}
    const t=`נוסעים אל ${CITIES[city].n}!`;$('loadN').textContent=t;$('pickW').hidden=true;$('loadW').hidden=false;$('start').querySelector('.card').scrollTop=0;if(straight!==true)voice.say(t,true);// speaking right at the touch also opens the voice on phones
    step(.02,'אורזים את הרכב...').then(load);
  }
  // the page anew without the questions: another city from inside the game, or a picture that got lost
  function again(id){if(id)setCity(id);try{sessionStorage.setItem(GO,'1')}catch(e){}location.reload()}
  const begin=()=>{$('start').hidden=true;$('back').classList.add('gone');setTimeout(()=>{$('back').hidden=true},700)};
  $('go').onclick=go;$('loadR').onclick=()=>again();

  // while the choices are made, the files that every city needs already come in, quietly
  async function early(){
    const n=navigator.connection;if(n&&(n.saveData||/2g|3g/.test(n.effectiveType||'')))return;
    const L=[...list($('parts').content).map(p=>p.src).filter(Boolean),...(real?REALPARTS.map(f=>`js/${f}.js`):[])],pull=async()=>{while(L.length&&!loading){const u=L.shift();try{const r=await fetch(u,{priority:'low',...(/^https?:/.test(u)?{mode:'no-cors'}:{})});if(r.type!=='opaque')await r.arrayBuffer()}catch(e){return}}};
    for(let i=0;i<3;i++)pull();
  }
  const REALPARTS=['real_trees','real_people','real_cars','real_rooms'];// what the realistic look needs in every city

  function open(){
    fill();$('go').disabled=false;
    makeLegend({$,sfx,say:voice.say,hush:voice.hush,showMis(){},onFoot:()=>false,first:()=>!loading,canOpen:()=>false,pause(){}});
    // news of the same player from another device: only this screen changes
    ACC.attach({$,S,save,sfx,setCoins(){fill()},fresh(d){for(const k in S)delete S[k];Object.assign(S,d);fill()}});
    let now=null;try{now=sessionStorage.getItem(GO);sessionStorage.removeItem(GO)}catch(e){}
    if(now)go(true);else if(document.readyState==='complete')setTimeout(early,500);else addEventListener('load',()=>setTimeout(early,500));
  }
  return {S,open,go,again,tiles,step,tell,fail,begin,REALPARTS,get city(){return city},get real(){return real},get ac(){return ac},get loading(){return loading}};
})();
START9.open();
