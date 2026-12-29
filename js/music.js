// music.js: a quiet tune for every city and its country, and the sounds of the world: birds, crickets, waves and the engine.
// Old folk tunes that belong to everybody, or tunes written for this game; everything is played by the browser itself
const TUNES=(()=>{
  // note:beats, bars are only for the eye; c: one chord for every bar of b beats
  const land='G4:1 B4:1 D5:1 | E5:2 D5:1 | B4:1 C5:1 D5:1 | A4:3 | G4:1 B4:1 D5:1 | G5:2 E5:1 | D5:1 C5:1 A4:1 | G4:3 | C5:1 E5:1 G5:1 | F#5:2 E5:1 | D5:1 B4:1 G4:1 | A4:3 | B4:1 D5:1 G5:1 | E5:2 C5:1 | B4:1 A4:1 F#4:1 | G4:3',landC='G C G D G C D G C D G D G C D G';
  return {
    adventure:{t:112,b:4,v:'bell',c:'C F C G C F G C Am F C G Am F G C',n:'E4:1 G4:1 C5:1 G4:1 | A4:1 C5:1 F5:2 | E5:1 C5:1 D5:1 E5:1 | D5:3 G4:1 | E4:1 G4:1 C5:1 G4:1 | A4:1 C5:1 F5:1 A5:1 | G5:1 F5:1 E5:1 D5:1 | C5:4 | C5:1 E5:1 A5:2 | G5:1 F5:1 C5:2 | E5:1 G5:1 E5:1 C5:1 | D5:4 | C5:1 E5:1 A5:2 | G5:1 F5:1 A5:2 | G5:1 F5:1 E5:1 D5:1 | C5:4'},
    paris:{t:104,b:4,v:'accordion',c:'C C C C C C C C',n:'C5:1 D5:1 E5:1 C5:1 | C5:1 D5:1 E5:1 C5:1 | E5:1 F5:1 G5:2 | E5:1 F5:1 G5:2 | G5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1 | G5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1 | C5:1 G4:1 C5:2 | C5:1 G4:1 C5:2'},
    london:{t:108,b:4,v:'flute',c:'C C G C C C G C',n:'G4:1.5 A4:.5 G4:1 F4:1 | E4:1 F4:1 G4:2 | D4:1 E4:1 F4:2 | E4:1 F4:1 G4:2 | G4:1.5 A4:.5 G4:1 F4:1 | E4:1 F4:1 G4:2 | D4:2 G4:2 | E4:1 C4:3'},
    newyork:{t:120,b:4,v:'banjo',c:'C C C G C F G C F C F C F F G C',n:'C5:1 C5:1 D5:1 E5:1 | C5:1 E5:1 D5:1 G4:1 | C5:1 C5:1 D5:1 E5:1 | C5:2 B4:2 | C5:1 C5:1 D5:1 E5:1 | F5:1 E5:1 D5:1 C5:1 | B4:1 G4:1 A4:1 B4:1 | C5:2 C5:2 | A4:1.5 B4:.5 A4:1 G4:1 | A4:1 B4:1 C5:2 | G4:1.5 A4:.5 G4:1 F4:1 | E4:2 G4:2 | A4:1.5 B4:.5 A4:1 G4:1 | A4:1 B4:1 C5:1 A4:1 | G4:1 C5:1 B4:1 D5:1 | C5:2 C5:2'},
    budapest:{t:116,b:4,v:'violin',c:'Am Am Dm E Am Dm E Am C G Dm E Am Dm E Am',n:'A4:1 C5:.5 B4:.5 A4:1 E5:1 | E5:1.5 D5:.5 C5:1 B4:1 | D5:1 F5:.5 E5:.5 D5:1 C5:1 | B4:1 C5:.5 D5:.5 E5:2 | A4:1 C5:.5 B4:.5 A4:1 E5:1 | F5:1.5 E5:.5 D5:1 C5:1 | B4:1 G#4:1 B4:1 D5:1 | C5:1 A4:1 A4:2 | E5:1 G5:.5 F5:.5 E5:1 C5:1 | D5:1 G4:1 B4:1 D5:1 | F5:1 E5:.5 D5:.5 F5:1 A5:1 | G#5:1 E5:1 E5:2 | A5:1 E5:.5 D5:.5 C5:1 E5:1 | D5:1 F5:.5 E5:.5 D5:1 B4:1 | C5:.5 D5:.5 C5:.5 B4:.5 G#4:1 B4:1 | A4:1 A4:1 A4:2'},
    jerusalem:{t:112,b:4,v:'violin',c:'D D D D Gm Gm D D Cm D Cm D Gm Cm D D',n:'D4:1 D4:1 F#4:1 D#4:.5 D4:.5 | F#4:1 F#4:1 A4:1 G4:.5 F#4:.5 | A4:1 F#4:1 G4:1 A4:1 | F#4:1 D#4:1 D4:2 | G4:1 G4:1 A#4:1 A4:.5 G4:.5 | A4:1 G4:1 A#4:1 D5:1 | A4:1 A#4:.5 A4:.5 G4:1 F#4:1 | A4:1 F#4:1 D4:2 | C5:1 C5:1 D#5:1 D5:.5 C5:.5 | D5:1 A4:1 F#4:2 | C5:1 D5:.5 C5:.5 A#4:1 G4:1 | A4:2 A4:2 | A#4:1 A4:.5 G4:.5 D5:1 A#4:1 | C5:1 A#4:.5 A4:.5 G4:1 D#4:1 | F#4:1 G4:.5 F#4:.5 D#4:1 F#4:1 | D4:1 D4:1 D4:2'},
    rome:{t:138,b:3,v:'mandolin',c:'Am Am E E E E Am Am Am A Dm Dm Am E Am Am',n:'E5:1 E5:1 E5:1 | F5:1 E5:1 D#5:1 | E5:1 D5:1 D5:1 | D5:2 B4:1 | D5:1 D5:1 D5:1 | E5:1 D5:1 C#5:1 | D5:1 C5:1 C5:1 | C5:2 A4:1 | E5:1 E5:1 E5:1 | G5:1 F5:1 E5:1 | F5:1 D5:1 D5:1 | F5:2 D5:1 | E5:1 C5:1 A4:1 | B4:1 C5:1 B4:1 | A4:1 E5:1 C5:1 | A4:3'},
    land:{t:126,b:3,v:'flute',c:landC,n:land},landjs:{t:104,b:3,v:'flute',c:'Dm Gm Dm A Dm Gm A Dm Gm C F A Dm Gm A Dm',n:'D4:1 F4:1 A4:1 | A#4:2 A4:1 | F4:1 G4:1 A4:1 | E4:3 | D4:1 F4:1 A4:1 | D5:2 A#4:1 | A4:1 G4:1 E4:1 | D4:3 | G4:1 A#4:1 D5:1 | C5:2 A#4:1 | A4:1 F4:1 A4:1 | E4:3 | F4:1 A4:1 D5:1 | A#4:2 G4:1 | F4:1 E4:1 C#4:1 | D4:3'}};
})();
function makeMusic(G){
  const {S}=G;if(S.music===undefined)S.music=true;
  const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=s=>{const m=/^([A-G])(#?)(\d)$/.exec(s);return NN[m[1]]+(m[2]?1:0)+12*(+m[3]+1)},hz=m=>440*Math.pow(2,(m-69)/12);
  const parse=T=>{let t=0;const n=T.n.replace(/\|/g,' ').trim().split(/\s+/).map(q=>{const [a,b]=q.split(':'),o={t,d:+b,m:midi(a)};t+=+b;return o});
    const c=T.c.split(' ').map((q,i)=>{const r=NN[q[0]]+(q[1]==='#'?1:0),mi=q.endsWith('m');return {t:i*T.b,r:r+36+(r<5?12:0),k:[0,mi?3:4,7].map(v=>r+48+v+(r>6?0:12))}});return {n,c,len:t,b:T.b,s:60/T.t,v:T.v}},cache={},get=k=>cache[k]||(cache[k]=parse(TUNES[k]));
  let out=null,sea=null,eng=null,cur=null,t0=0,ni=0,ci=0,round=0,restT=3,birdT=2,which='';
  const ac=()=>G.AC();
  function bus(){const A=ac();if(!A)return null;if(!out){out=A.createGain();out.gain.value=.0001;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=3600;out.connect(f).connect(A.destination)}return out}
  // the instruments: [wave, attack, how long it rings, loudness, second wave an octave higher]
  const VO={bell:['triangle',.004,1.1,.075,.35],accordion:['sawtooth',.03,.95,.038,.5],flute:['sine',.04,.95,.085,.12],banjo:['triangle',.003,.42,.1,.5],violin:['sawtooth',.05,.98,.036,.25],mandolin:['triangle',.003,.5,.09,.6]};
  function note(m,at,d,v,k=1){const A=ac(),[w,a,l,g0,h]=VO[v],len=Math.max(.14,d*l);for(const [f,g] of[[hz(m),g0],[hz(m+12),g0*h*.5]]){const o=A.createOscillator(),g1=A.createGain();o.type=w;o.frequency.value=f;if((w==='sawtooth'||w==='sine')&&d>.5){const q=A.createOscillator(),qg=A.createGain();q.frequency.value=5.2;qg.gain.value=f*.005;q.connect(qg).connect(o.frequency);q.start(at+.2);q.stop(at+len+.05)}
    g1.gain.setValueAtTime(.0001,at);g1.gain.linearRampToValueAtTime(g*k,at+a);g1.gain.exponentialRampToValueAtTime(.0004,at+len);o.connect(g1).connect(out);o.start(at);o.stop(at+len+.04)}}
  function low(m,at,d,g,w='triangle'){const A=ac(),o=A.createOscillator(),g1=A.createGain();o.type=w;o.frequency.value=hz(m);g1.gain.setValueAtTime(.0001,at);g1.gain.linearRampToValueAtTime(g,at+.012);g1.gain.exponentialRampToValueAtTime(.0004,at+d);o.connect(g1).connect(out);o.start(at);o.stop(at+d+.03)}
  function noise(){const A=ac(),b=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l+=(Math.random()*2-1-l)*.08;d[i]=l*3}const s=A.createBufferSource();s.buffer=b;s.loop=true;return s}
  function world(dt,A,night){// waves near the beach, the engine, birds by day and crickets by night
    const a=ac(),on=!G.muted()&&!G.paused();
    if(!sea){const s=noise(),f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=700;g.gain.value=0;s.connect(f).connect(g).connect(a.destination);s.start();sea=g}
    const near=G.room()?0:Math.max(0,Math.min(1,(A.z-(W-70))/95));sea.gain.setTargetAtTime(on?near*(.05+.035*Math.sin(a.currentTime*.9)):0,a.currentTime,.4);
    if(!eng){const o=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o2.type='triangle';f.type='lowpass';f.frequency.value=230;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(a.destination);o.start();o2.start();eng={o,o2,g,f}}
    const v=G.speed(),run=on&&v!==null;eng.g.gain.setTargetAtTime(run?.012+Math.min(1,v/30)*.02:0,a.currentTime,.12);if(run){const k=v/9%1,gear=Math.min(3,Math.floor(v/9)),h=42+gear*9+k*26;eng.o.frequency.setTargetAtTime(h,a.currentTime,.08);eng.o2.frequency.setTargetAtTime(h*2.01,a.currentTime,.08);eng.f.frequency.setTargetAtTime(190+v*9,a.currentTime,.1)}
    if(!on||G.room())return;const land=A.z<-24;if((birdT-=dt)<0){birdT=(land?1.4:4)+Math.random()*(land?3.6:9);const q=(f,t,d,s,g)=>{const o=a.createOscillator(),g1=a.createGain(),at=a.currentTime+t;o.type='sine';o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*s,at+d);g1.gain.setValueAtTime(.0001,at);g1.gain.linearRampToValueAtTime(g,at+d*.25);g1.gain.exponentialRampToValueAtTime(.0002,at+d);o.connect(g1).connect(a.destination);o.start(at);o.stop(at+d+.02)};
      if(night>.6){for(let i=0;i<5;i++)q(4300,i*.055,.04,1,.006)}else{const f=2300+Math.random()*1500,n=2+Math.floor(Math.random()*4),k=Math.random();for(let i=0;i<n;i++)q(f*(k<.5?1+i*.06:1-i*.05),i*(.09+k*.07),.07+k*.05,k<.4?1.35:.78,.011)}}
  }
  return {
    get on(){return S.music},toggle(){S.music=!S.music;if(S.music){cur=null;restT=.2}return S.music},
    step(dt,A,night){
      const a=ac();if(!a||a.state!=='running'||!bus())return;world(dt,A,night);
      const talk=window.speechSynthesis&&window.speechSynthesis.speaking,want=!S.music||G.muted()?0:(G.busy()?.35:talk?.28:G.room()?.55:.8)*(1-night*.3);out.gain.setTargetAtTime(Math.max(.0001,want),a.currentTime,.35);if(!S.music||G.muted())return;
      const k=A.z<-24?(CITYID==='jerusalem'?'landjs':'land'):CITYID;if(k!==which){which=k;if(cur){cur=null;restT=2.2}}
      if(!cur){if((restT-=dt)>0)return;cur=get(which);t0=a.currentTime+.15;ni=ci=0;round=0}
      const till=a.currentTime+.4;if(t0+(cur.n[Math.min(ni,cur.n.length-1)].t-2)*cur.s<a.currentTime-3){cur=null;restT=1;return}// the page was asleep
      while(cur&&ni<cur.n.length&&t0+cur.n[ni].t*cur.s<till){const q=cur.n[ni++];note(q.m,Math.max(a.currentTime,t0+q.t*cur.s),q.d*cur.s,cur.v,1-(round%2)*.12)}
      while(cur&&ci<cur.c.length&&t0+cur.c[ci].t*cur.s<till){const q=cur.c[ci++],at=Math.max(a.currentTime,t0+q.t*cur.s),w=cur.s;low(q.r,at,w*1.5,.085);if(cur.b===4){low(q.r+7-(q.r+7>50?12:0),at+w*2,w*1.4,.06);for(const i of[1,3])for(const m of q.k)low(m,at+w*i,w*.5,.017)}else for(const i of[1,2])for(const m of q.k)low(m,at+w*i,w*.55,.017)}
      if(cur&&ni>=cur.n.length&&t0+cur.len*cur.s<till){t0+=cur.len*cur.s;ni=ci=0;if(++round>=(cur.len*cur.s<19?4:2)){cur=null;restT=9+Math.random()*9}}
    }};
}
