// voice.js: reads missions and hints aloud in Hebrew, with the voice of the device
function makeVoice(G){
  const {$,S,toast}=G,X=window.speechSynthesis;let last='',lastT=-9,warned=false;
  if(S.voice===undefined)S.voice=true;
  const list=()=>{try{return X?X.getVoices():[]}catch(e){return []}};
  // the nicest Hebrew voice there is; some phones call the language iw
  const pickVoice=()=>{const v=list().filter(v=>/^(he|iw)([-_]|$)/i.test(v.lang)),r=v=>(/natural|neural|online|enhanced|premium/i.test(v.name)?4:0)+(/google|carmit|hila/i.test(v.name)?2:0);return v.sort((a,b)=>r(b)-r(a))[0]};
  // an empty list may mean that the device only shows its voices later, so then we just try
  const can=()=>!!X&&(!list().length||!!pickVoice());
  const clean=t=>String(t).replace(/[\u2600-\u27bf\u2b00-\u2bff\ufe0f]|[\ud800-\udbff][\udc00-\udfff]/g,' ').replace(/\+\d+/g,' ').replace(/ט"ו|ט״ו/g,'טו').replace(/["״]/g,'').replace(/־/g,' ').replace(/\s*·\s*/g,'. ').replace(/([!?.])\s*\./g,'$1').replace(/\s+/g,' ').trim();
  function say(t,again){
    t=clean(t);const now=performance.now()/1000;if(!t||!S.voice||G.muted()||!can())return false;
    if(!again&&t===last&&now-lastT<6)return false;last=t;lastT=now;
    try{X.cancel();const u=new SpeechSynthesisUtterance(t),v=pickVoice();u.lang=v?v.lang:'he-IL';if(v)u.voice=v;u.rate=.95;u.pitch=1.12;u.volume=1;X.speak(u);return true}catch(e){return false}
  }
  const hush=()=>{try{X&&X.cancel()}catch(e){}};
  const note=()=>{const el=$('voiceNote');if(el)el.hidden=!(list().length&&!pickVoice()||!X)};
  note();if(X){try{X.addEventListener('voiceschanged',note)}catch(e){}}
  addEventListener('pagehide',hush);document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
  return {say,hush,can,clean,get last(){return last},warn(){if(!can()&&!warned){warned=true;toast('אין במכשיר הזה קול בעברית',3);return true}return false}};
}
