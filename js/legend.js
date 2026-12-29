// legend.js: what every button and key does. Touching a line reads it aloud, for children who do not read yet
// made on the first screen; when the game is there, it gives its own sounds, voice and pause
function makeLegend(G){
  if(makeLegend.use)return makeLegend.use(G);const {$}=G,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
  // [picture of the button, its name, key, what it does]
  const PARTS=[
    ['drive','נהיגה ורכיבה',[
      ['▲','קדימה','W','נוסעים קדימה. באופניים מדוושים'],['▼','אחורה','S','בולמים, ואחר כך נוסעים אחורה'],['◀ ▶','פנייה','A D','פונים שמאלה וימינה'],
      ['*mouse','עכבר','','לוחצים על התמונה וגוררים כדי להסתכל מסביב'],['horn','צופר','רווח','צופרים. בניידת ובכבאית מפעילים סירנה, ובאופניים מצלצלים'],
      ['garage','מוסך','','בוחרים רכב: מכונית, אופניים, קטנוע ועוד. מטבעות פותחים רכבים חדשים'],['walk','לרדת','E','יורדים מהרכב והולכים ברגל. לוחצים שוב כדי לחזור לרכב'],['camera','מצלמה','C','מחליפים מבט: מאחור, מתוך הרכב, מרחוק ומלמעלה'],['▲','במסוק','W','לוחצים כדי להמריא ולטוס. עוזבים, והמסוק נוחת לבד']]],
    ['walk','הולכים ברגל',[
      ['▲','הליכה','W','הולכים קדימה, לכיוון שאליו מסתכלים'],['◀ ▶','פנייה','A D','מסתובבים שמאלה וימינה'],['run','ריצה','Shift','מחזיקים כדי לרוץ'],['jump','קפיצה','רווח','קופצים'],
      ['*ring','עיגול צהוב','','עומדים בתוכו כדי להיכנס לבית, לעלות על אוטובוס או על מתקן'],['*F','להשתמש','F','יושבים, קונים, ומשתמשים בדברים שבבית'],['who','דמות','','מחליפים דמות'],
      ['*pet','חיית מחמד','P','פותחים את התפריט של החיה. 1 ליטוף, 2 אוכל, 3 כדור, 4 טריק'],['drive','לרכב','E','הרכב מגיע אליכם, וחוזרים לנסוע']]],
    ['map','הכפתורים למעלה',[
      ['map','מפה','G','בוחרים אתר או מקום, והחץ הצהוב מוביל לשם'],['skip','משימה','','מחליפים את המשימה במשימה אחרת'],['city','ערים','','נוסעים לעיר אחרת בעולם'],['home','הבית שלי','','עוברים אל הבית שלכם, ושם אפשר לעצב אותו'],
      ['bag','קניות','B','רואים מה קנינו, ומוצאים את הדרך לכל חנות'],['photo','צילום','O','מצלמים תמונה לאלבום'],['passport','דרכון','','חותמות, גלויות ואלבום התמונות'],['help','מקרא','L','פותחים את הדף הזה'],['*more','עוד','','מראים או מסתירים את שאר הכפתורים']]],
    ['level','הכפתורים שב"עוד"',[
      ['sky','יום ולילה','N','בוחרים יום, לילה, או שניהם לפי התור'],['weather','מזג אוויר','M','שמש, גשם או שלג'],['season','חגים','H','בוחרים עונה או חג, והעיר מתקשטת'],['level','רמה','','קל: הרכב נוסע לבד אחרי החץ. רגיל. מהיר: לנהגים מנוסים'],['sound','קול','','כל הקולות, בלי דיבור, או שקט'],['music','מוזיקה','','מדליקים ומכבים את המוזיקה']]],
    ['coin','מה רואים על המסך',[
      ['*arrow','החץ הצהוב','','מראה לאן לנסוע או ללכת'],['*mis','תיבת המשימה','','כאן כתוב מה עושים עכשיו. נוגעים בה כדי לשמוע שוב'],['coin','מטבעות','','אוספים בדרך ומקבלים על משימות. קונים איתם בחנויות'],['*mini','המפה הקטנה','','לוחצים עליה כדי לפתוח את המפה הגדולה']]]];
  const card=$('legS'),tabs=$('legT'),list=$('legL');let on=false,at=0,held=false;
  const PIC={'*mouse':'lmouse','*ring':'lring','*arrow':'larrow','*more':'lmore','*mis':'lmis','*mini':'lmini','*pet':'lpet','*F':'lkey'};
  function show(i){
    at=i;tabs.textContent='';PARTS.forEach((p,k)=>{const b=el('button',k===i?'on':'',p[1]);b.onclick=()=>{G.sfx.pick();show(k)};tabs.append(b)});
    list.textContent='';list.scrollTop=0;for(const [pic,name,key,text] of PARTS[i][2]){
      const b=el('button','lrow'),p=el('i','lpic');if(PIC[pic]){p.classList.add(PIC[pic]);if(pic==='*pet'){if(typeof PETPICS==='undefined'){p.className='lpic lkey';p.textContent='P'}else{const k=PETPICS.n.indexOf('dog');p.style.background=`url(${PETPICS.src}) ${k%7*100/6}% ${Math.floor(k/7)*100}%/700% 200%`}}if(pic==='*F')p.textContent='F'}else if(/[▲▼◀]/.test(pic)){p.classList.add('lkey');p.textContent=pic}else p.dataset.i=pic;
      const w=el('span','ltxt');const h=el('b','',name);if(key)for(const k of key.split(' '))h.append(el('kbd','',k));w.append(h,el('small','',text));b.append(p,w);b.onclick=()=>{list.querySelectorAll('.lrow').forEach(q=>q.classList.remove('on'));b.classList.add('on');G.say(name+'. '+text,true)};list.append(b)}
  }
  // it opens over the first screen too; there the game is waiting anyway
  function open(){if(on)return;held=G.canOpen();if(!held&&!G.first())return;on=true;if(held)G.pause(true);card.hidden=false;$('legX').textContent=held?'חזרה למשחק':'הבנתי!';G.sfx.pick();show(G.onFoot()?1:0)}
  function close(){if(!on)return;on=false;card.hidden=true;G.hush();if(held){G.pause(false);G.showMis()}G.sfx.pick()}
  $('leg').onclick=open;$('leg0').onclick=open;$('legX').onclick=close;
  addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyL')on?close():open();else if(e.code==='Escape'&&on)close()});
  const me={open,close,show,parts:PARTS,get on(){return on}};makeLegend.use=g=>{G=g;return me};return me;
}
