// country.js: the land north of the city: what is where and what it is called, crops, fences, trees, animals, the motorway and the missions of the farm
// ---------- names and sights of every country ----------
// marks: walls as in cities.js, seen from the middle of the lot, front to +z
const LANDS=(()=>{
  const two=(x,z,...r)=>[[x,z,...r],[-x,z,...r]],ring15=[];for(let k=0;k<15;k++)if(![2,3,8,12].includes(k)){const a=k*.41888;ring15.push([Math.sin(a)*9.6,Math.cos(a)*9.6,1.15,9])}
  for(let k=0;k<4;k++){const a=Math.PI+(k-1.5)*.82;for(const s of[-1,1])ring15.push([5*Math.sin(a)+s*1.35*Math.cos(a),5*Math.cos(a)-s*1.35*Math.sin(a),.95,9])}
  return {
  adventure:{r:'ארץ החוות',to:'אל ארץ החוות',v:'כפר התותים',farm:'חוות השמש',church:'בית העירייה',lake:'אגם הפיות',crops:['tulips','sunflower','berry'],walls:['#ffe3a3','#bfe3ff','#ffd0dc','#d8f3c8','#ffffff'],item:['ארגזי דבש','מביאים את הדבש לחווה!','אוספים דבש','איזה דבש מתוק!'],an:['פרה','חזרזיר','כבשה'],snd:['מוּוּ!','אוֹינק!','מֶהה!'],
    K1:{k:'k1',n:'תחנות הרוח',h:20,t:'תחנות רוח טוחנות קמח בכוח הרוח.',w:[[-10,-6,4,9],[9,-8,4.4,9],[0,-14,3.2,9]]},K2:{k:'k2',n:'הכדורים הפורחים',h:26,t:'כדור פורח עולה כי אוויר חם קל יותר מאוויר קר.',w:[[-10,10,3.6,5],[-9,-3,1.1,2.5],[12,8,1,2.5]]}},
  budapest:{r:'הערבה ההונגרית',to:'אל הערבה ההונגרית',v:'הולוקו',farm:'חוות הסוסים',church:'כנסיית הכפר',lake:'אגם בלטון',crops:['sunflower','paprika','corn'],walls:['#fdf8ec','#fff3d6','#f7ecd8','#ffffff'],item:['שרשראות פפריקה','מביאים את הפפריקה לחווה!','אוספים פפריקה','יהיה גולאש טעים!'],an:['סוס','שור אפור','אווז'],snd:['היי־הא!','מוּוּ!','גה גה!'],
    K1:{k:'k1',n:'טירת אגר',h:22,t:'בטירת אגר הגנו פעם מעט אנשים אמיצים על כל העיר. לידה עומד מגדל דק שנקרא מינרט.',lift:[4.6,13,14.9,1.3,10,-3],w:[...two(9.2,9,11.6,1.8,9),...two(15,-2,1.8,22,9),[0,-13,30,1.8,9],...two(15,9,2.7,9),...two(15,-13,2.7,9),[0,9,7,4.4,9]]},
    K2:{k:'k2',n:'גשר תשע הקשתות',h:9,t:'בערבה של הונגריה, שנקראת פוסטה, רוכבים על סוסים. לגשר הלבן יש תשע קשתות.',w:[[0,4,35.4,4.6,4.6],[-5,-11,17,7,9],[11,-9,1.3,1.3]]}},
  paris:{r:'הכפר הצרפתי',to:'אל הכפר הצרפתי',v:'ז׳יברני',farm:'חוות הגבינות',church:'כנסיית הכפר',lake:'אגם אנסי',crops:['lavender','vines','wheat'],walls:['#eadcc0','#e3cfa8','#f0e6d0','#d8c7a4'],item:['גבינות','מביאים את הגבינות לחווה!','אוספים גבינות','בון אפטיט!'],an:['פרה','כבשה','אווז'],snd:['מוּוּ!','מֶהה!','גה גה!'],
    K1:{k:'k1',n:'טירת שמבור',h:24,t:'בטירת שמבור יש יותר מארבע מאות חדרים, וגרם מדרגות מיוחד ששני אנשים עולים בו בלי להיפגש.',w:[[0,-7,27,9,9],[0,-5.5,9,13,9],...two(14,-3,3,9),...two(14,-11.6,2.6,9),...two(4.8,1.4,1.8,9),[0,11,2.5,1]]},
    K2:{k:'k2',n:'מון סן מישל',h:32,t:'מון סן מישל הוא אי עם כפר ומנזר למעלה. כשהים עולה, המים מקיפים אותו מכל הצדדים.',w:[[0,-1,12.8,9]]}},
  jerusalem:{r:'הגליל והעמק',to:'אל הגליל והעמק',v:'ראש פינה',farm:'הקיבוץ',church:'בית הכנסת',lake:'הכינרת',crops:['orange','olive','melon'],walls:['#fdf6e6','#f3e6c8','#ffffff','#f0dfba'],item:['ארגזי תפוזים','מביאים את התפוזים לקיבוץ!','אוספים תפוזים','מיץ תפוזים לכולם!'],an:['עז','גמל','כבשה'],snd:['מֶהה!','הממפף!','מֶהה!'],
    K1:{k:'k1',n:'הגנים הבהאיים',h:22,t:'הגנים הבהאיים בחיפה יורדים מההר כמו מדרגות ענק, ובאמצע נוצצת כיפה מזהב.',w:[[0,0,35,29.5,9]]},
    K2:{k:'k2',n:'אמת המים בקיסריה',h:9,t:'לפני אלפיים שנה בנו כאן תעלה על קשתות, שהביאה מים מההרים עד העיר קיסריה.',w:[[-17.1,-4.7,.9,3.4,9],...[0,1,2,3,4,5].map(k=>[-12.5+5*k,-4.7,1.6,3.4,9]),[17.1,-4.7,.9,3.4,9],...[0,1,2,3,4].map(k=>[-12+5*k,7,.7,5])]}},
  newyork:{r:'כפרי ניו יורק',to:'אל כפרי ניו יורק',v:'עיירת התפוחים',farm:'חוות הדלועים',church:'הכנסייה הלבנה',lake:'אגם ג׳ורג׳',crops:['pumpkin','corn','apple'],walls:['#ffffff','#f3efe2','#cfe0ea','#f6e3b8','#d9e6cf'],item:['ארגזי תפוחים','מביאים את התפוחים לחווה!','אוספים תפוחים','יהיה פאי תפוחים!'],an:['פרה','סוס','תרנגול הודו'],snd:['מוּוּ!','היי־הא!','גלו גלו!'],
    K1:{k:'k1',n:'מפלי הניאגרה',h:15,t:'במפלי הניאגרה נופלים המון מים בכל שנייה. בסירה מקבלים מעיל גשם כחול, כי כולם נרטבים!',w:[[0,3.4,33,25.4,3],...two(16.8,-9.5,3,17,9),[0,-13,33,9,9]]},
    K2:{k:'k2',n:'הגשר המקורה',h:10,t:'לגשרים ישנים מעץ בנו גג, כדי שהגשם והשלג לא יקלקלו אותם.',w:[[2,3,18,5.2,9],[-7,-10,9.4,7,9]]}},
  london:{r:'הכפר האנגלי',to:'אל הכפר האנגלי',v:'קאסל קום',farm:'חוות הכבשים',church:'כנסיית הכפר',lake:'אגם וינדרמיר',crops:['rape','berry','wheat'],walls:['#e6cf9f','#dcc08a','#efdcb4','#d8c49a'],item:['סלסלות תותים','מביאים את התותים לחווה!','אוספים תותים','תותים עם שמנת!'],an:['כבשה','פרה','סוס'],snd:['מֶהה!','מוּוּ!','היי־הא!'],
    K1:{k:'k1',n:'סטונהנג׳',h:8,t:'את האבנים הענקיות של סטונהנג׳ העמידו לפני ארבעת אלפים וחמש מאות שנה. עד היום לא יודעים בדיוק איך!',w:ring15},
    K2:{k:'k2',n:'טירת וינדזור',h:21,t:'טירת וינדזור היא הטירה הגדולה בעולם שעדיין גרים בה. המלך בא לכאן בסופי שבוע.',lift:[2.6,14,13.2,4.3,0,-4],w:[...two(9.6,8,10.8,3,9),...two(15,-3.5,3,23,9),[0,-15,30,3,9],...two(15,8,2.4,9),...two(15,-15,2.4,9),[0,8.4,10,3.6,9],...two(3.6,12.4,.4,2)]}},
  rome:{r:'טוסקנה',to:'אל טוסקנה',v:'מונטפולצ׳אנו',farm:'חוות הזיתים',church:'הכנסייה עם הפעמון',lake:'אגם קומו',crops:['vines','olive','wheat'],walls:['#efc98c','#e3b06a','#f0d8a8','#dca468','#e9bf90'],item:['סלסלות ענבים','מביאים את הענבים לחווה!','אוספים ענבים','ענבים מתוקים!'],an:['חמור','כבשה','עז'],snd:['אִי־אָה!','מֶהה!','מֶהה!'],
    K1:{k:'k1',n:'מגדל פיזה',h:25,t:'מגדל פיזה נטוי, כי האדמה מתחתיו רכה. כולם מצטלמים כאילו הם מחזיקים אותו.',lift:[9.4,10.6,19.1,3.15,11.3,4],w:[[9.4,4,4.2,9],[-6,-8,9.4,18.4,9],[-6,-11,20,6.4,9],[2.6,13,.45,1.6]]},
    K2:{k:'k2',n:'סן ג׳ימיניאנו',h:28,t:'בסן ג׳ימיניאנו כל משפחה עשירה רצתה מגדל גבוה יותר מהשכנים. לכן יש שם המון מגדלים.',lift:[5,15,27.5,1.25,3.4,-1],w:[[0,-2,13,9],[0,13.6,3.6,4.6,2.6]]}}};
})();
for(const c in LANDS)LANDS[c].ride={jerusalem:'על גמל',rome:'על חמור'}[c]||'על סוס';
for(const c in LANDS){const m=CITIES[c].marks||(CITIES[c].marks={});m.K1=LANDS[c].K1;m.K2=LANDS[c].K2;CITIES[c].missions=[...(CITIES[c].missions||[]),'goods','herd','reap']}
const LAND=LANDS[CITYID];
var KT_NEAR=null,KT_FAR=null;for(const k of['near','far'])document.write('<script src="js/k_'+(CITY.c||'ad')+'_'+k+'.js"><\/script>');
const Z0=PLANS[CITYID].z0,HX=PLANS[CITYID].country.hx;// the northern edge of the world; where the motorway leaves the city
const inLand=z=>z<-24;// open country: there is no pavement, and vehicles may drive over the grass
const KTR={c_farm:27,c_church:17,c_gas:18,c_lake:23,k1:27,k2:27,c_via:8,c_ramp:8,c_gantry:8,c_fence:3.4,c_guard:3.4,c_tree1:4,c_tree2:4,c_pad:8};
let PAD=null;// where the balloon starts
// walls of the lots
const LANDWALLS=(()=>{const two=(x,z,...r)=>[[x,z,...r],[-x,z,...r]],c=CITY.c||'ad';return {
  c_farm:[...(c==='js'?[[-9.5,-13.2,13.6,.4,9],[-9.5,-5,13,1,1],[3,-11,2.4,9],[12.6,-10.4,9.4,6.6,9]]:[[-9,-7,11.2,13.2,9],[12.4,-8,8.2,6.8,9],...(c==='ny'||c==='ad'?[[-1.2,-9.5,1.8,9],[2.6,-11,1.8,9]]:c==='ln'?[[-.6,-10.5,1.9,9],[3.4,-10.5,1.9,9]]:c==='bp'?[[1.4,-11,1.8,4],[4.2,-12,1.8,4],[3,3,1,1.1]]:c==='rm'?[[.4,-11,4.2,4.2,9]]:[[.8,-11,2.3,9]])]),
    [12.2,3,11.6,.3,1.1],[12.2,14.6,11.6,.3,1.1],[6.4,8.8,.3,11.6,1.1],[18,8.8,.3,11.6,1.1],[-11.4,16.2,14.4,.3,1.1],[11.4,16.2,14.4,.3,1.1],[-7.5,6.5,1.3,2],[-14.6,4,2,1.7]],
  c_church:c==='js'?[[0,-2,12.2,15.2,9]]:[[0,-4,9.4,13.2,9],c==='rm'?[6.6,-6,3.6,3.6,9]:[0,4.4,4.6,4.6,9]],
  c_gas:[[4.5,-5,13.2,6.2,9],[-9,5,.4,5],[3,5,.4,5],[-6.2,5,1.7,4.6,2.4],[.2,5,1.7,4.6,2.4],[12.4,11,.3,7],[-13,-3,.45,1.4]],
  c_lake:[[9.4,11.4,2.6,2.6,.9],[0,-1.2,23,9,3],[0,-2.7,19,13.4,3],[3.5,-1.2,6.4,17.6,3],[-7.4,-1,4,14.4,3],[-3,8,2.1,7.5,.35,1]]}})();
// what grows in the fields: one of it, and its price
const CROPNAMES={tulips:['צבעוני',1],sunflower:['חמנייה',2],berry:['תות',2],paprika:['פפריקה',2],corn:['קלח תירס',2],lavender:['לבנדר',2],vines:['אשכול ענבים',3],wheat:['אלומת חיטה',1],orange:['תפוז',2],olive:['זיתים',2],melon:['אבטיח',3],pumpkin:['דלעת',3],apple:['תפוח',2],rape:['פרח צהוב',1]};
const byLand=k=>blocks.find(b=>b.L&&b.L.k===k);

// ---------- the railway climbs over the motorway ----------
const RAILUP=5.6,[RAMPL,RAMPR]=(()=>{const st=[7.5+(CITY.station||3)*(WORLD-15)/7],L=[HX-2],R=[WORLD-HX-2];for(const x of st)x<HX?L.push(HX-x-13):R.push(x-HX-13);return [Math.min(130,...L)-20,Math.min(130,...R)-20]})();
const railY=x=>{const d=Math.abs(x-HX)-20,r=x<HX?RAMPL:RAMPR;if(d<=0)return RAILUP;if(d>=r)return 0;const t=d/r;return RAILUP*(1-t*t*(3-2*t))};

// ---------- the ground there ----------
// height of the grass beside the roads: it rises softly from the asphalt; under the railway it lies low
const landH=(x,z,A)=>{if(A===undefined)A=NET.carD(x,z);if(A>=0)return 0;const g=Math.min(1,-A/1.4);return g*(z>-21?-.05:-.05+.32*Math.min(1,(-21-z)/4))};
const landWet=(x,z,m=0)=>!!RIVER&&RIVER.col&&z<0&&Math.abs(RIVER.uv(x,z)[1])<46+m;
// where something on wheels cannot go in the open country
const landSolid=(x,z,r)=>x<r+2||x>W-r-2||z<Z0+r+2||landWet(x,z,r+.8)||wallsAt(x,z).some(c=>c.h>.95&&!c.step&&_in(c,x,z,r*.72));
const landWalk=(x,z)=>x>2&&x<W-2&&z>Z0+2&&(z<-23||z<1.5&&NET.carD(x,z)>-1.6);// also through the gate under the railway
const fieldD=(()=>{const L=NET=>NET.fields.map(f=>[f[0],f[1],Math.cos(f[2]),Math.sin(f[2]),f[3]]);let F=null;return (x,z)=>{F=F||L(NET);let d=-9;for(const f of F){const a=x-f[0],b=z-f[1];if(a*a+b*b>260)continue;const u=a*f[2]-b*f[3],v=a*f[3]+b*f[2];d=Math.max(d,Math.min(12.3-Math.abs(u),9.4-Math.abs(v)))}return d}})();

// ---------- everything that stands there ----------
const LANDTREES=['orange','olive','apple'],HERDS=[];
function boardText(t,w,h,fg='#ffffff',sub){// words on a board, without a background
  const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w);const g=cv.getContext('2d');g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;let s=cv.height*(sub?.44:.62);g.font=`800 ${s}px Rubik, Arial, sans-serif`;const tw=g.measureText(t).width;if(tw>480)s*=480/tw;g.font=`800 ${s}px Rubik, Arial, sans-serif`;
  g.fillText(t,256,cv.height*(sub?.33:.52));if(sub){g.font=`700 ${cv.height*.27}px Rubik, Arial, sans-serif`;g.fillText(sub,256,cv.height*.76)}
  const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.renderOrder=4;return m;
}
function placeCountry(){
  const free=(x,z,m)=>NET.oc(x,z)===0&&NET.streetD(x,z)<-m&&!landWet(x,z,m+2);
  // fields
  {const f=byLand('c_farm');if(f){const [x,z]=lotAt(f,3.7,6.6);prop('stall',x,.27,z,f.ry,1,['#ff9430'])}}
  for(const [cx,cz,ry,kind] of NET.fields){
    const crop=LAND.crops[kind],at=(x,z)=>{const q=NET.turn(ry,x,z);return [cx+q[0],cz+q[1]]};
    if(LANDTREES.includes(crop)){for(let i=0;i<5;i++)for(let j=0;j<4;j++){const [x,z]=at(-9.6+4.8*i+sr(-.4,.4),-6.6+4.4*j+sr(-.4,.4));prop('cr_'+crop,x,.2,z,srnd()*6.28,sr(.9,1.12))}}
    else for(let i=0;i<4;i++)for(let j=0;j<4;j++){const [x,z]=at(-9+6*i,-6.9+4.6*j);prop('cr_'+crop,x,.25,z,ry)}
    if(!LANDTREES.includes(crop)&&srnd()<.3){const [x,z]=at(sr(-6,6),sr(-4,4));prop('c_scare',x,.3,z,ry+srnd()*6)}
    const n=NET.nearest(cx,cz,e=>e.car,70),sd=n&&((n.q[0]-cx)*Math.sin(ry)+(n.q[1]-cz)*Math.cos(ry))<0?-1:1;
    if(srnd()<.62)for(const k of[-1.5,-.5,.5,1.5]){if(!LANDTREES.includes(crop)&&Math.abs(k)<1||k===.5&&srnd()<.7)continue;const [x,z]=at(k*6,sd*10.6);if(NET.streetD(x,z)<-1.2&&NET.oc(x,z)!==1)prop('c_fence',x,.24,z,ry)}
    if(crop==='wheat'||crop==='corn')for(let k=0;k<2;k++){const [x,z]=at(sr(-11,11),-sd*sr(11.4,13));if(free(x,z,1.5))prop('c_hay',x,.27,z,srnd()*3)}
  }
  // the landing place of the balloon: level ground near the first roundabout, not far from a road
  {const ring=NET.streets.find(s=>s.o.ring&&s.p[0][1]<0&&s.n==='כיכר השדות'),c=ring.p.reduce((a,p)=>[a[0]+p[0]/ring.p.length,a[1]+p[1]/ring.p.length],[0,0]);let b=null;
    for(let r=36;r<190&&!b;r+=6)for(let k=0;k<20&&!b;k++){const x=c[0]+Math.cos(k*.314)*r,z=c[1]+Math.sin(k*.314)*r,n=NET.nearest(x,z,e=>e.t==='cr',34);if(!n||n.d<14||!free(x,z,8))continue;let ok=true;for(let a=0;a<12&&ok;a++)for(const q of[4,8.6])if(!free(x+Math.cos(a*.524)*q,z+Math.sin(a*.524)*q,1.5)||Math.abs(H(x+Math.cos(a*.524)*q,z+Math.sin(a*.524)*q)-H(x,z))>.9)ok=false;if(ok)b=[x,z,n]}
    if(b){PAD={x:b[0],z:b[1],a:Math.atan2(b[2].q[1]-b[1],b[2].q[0]-b[0])};prop('c_pad',PAD.x,.2,PAD.z);NET.mark(PAD.x,PAD.z,0,[-8,8,-8,8],7)}}
  // trees along the roads
  for(const e of NET.edges)if(e.t==='cr'&&!e.s.o.ring){let k=0;for(let s=9;s<e.len-9;s+=11){k++;const sd=k%2?1:-1,q=NET.at(e,s),o=e.w/2+2.7,x=q[0]-q[3]*sd*o,z=q[1]+q[2]*sd*o;if(free(x,z,1.9)&&srnd()<.8)prop('c_tree1',x,.2,z,srnd()*6,sr(.8,1.1))}}
  // the motorway: rails at its sides, boards over it
  const gate=(e,s,t,sub)=>{const q=NET.at(e,s);prop('c_gantry',q[0],0,q[1],Math.atan2(-q[2],-q[3]));const m=boardText(t,8,2,'#ffffff',sub);m.position.set(q[0]-q[2]*.42,6.9,q[1]-q[3]*.42);m.rotation.y=Math.atan2(-q[2],-q[3]);scene.add(m)};
  for(const e of NET.edges)if(e.t==='hw'){
    const north=e.p[e.p.length-1][1]<e.p[0][1];if(e.len>70)gate(e,north?e.len*.42:e.len*.4,north?LAND.r:CITY.n,(north?LAND.v+' · ':'')+e.n);
    for(let s=north?18:34;s<e.len-14;s+=38){const q=NET.at(e,s),o=(e.w/2+1.5)*NET.LS,x=q[0]-q[3]*o,z=q[1]+q[2]*o;if(z<-22&&NET.carD(x,z)<-1&&NET.oc(x,z)!==1)lamp(x,z,q[3]*NET.LS,-q[2]*NET.LS)}
    for(const sd of[1,-1])for(let s=4;s<e.len-3;s+=6){const q=NET.at(e,s),o=e.w/2+.75,x=q[0]-q[3]*sd*o,z=q[1]+q[2]*sd*o;if(NET.carD(x,z)>-.6||z>-1.5||[-1,1].some(k=>NET.carD(x+q[2]*k*2.8,z+q[3]*k*2.8)>-.45))continue;prop('c_guard',x,0,z,-Math.atan2(q[3],q[2])+(sd>0?0:Math.PI))}
  }
  // the names of the roads at the roundabouts
  for(const e of NET.edges)if(e.t==='cr'&&!e.s.o.ring)for(const [n,d] of[[e.a,1],[e.b,-1]]){const r=n.legs.find(l=>l.e.s.o.ring);if(!r)continue;const s=13,q=NET.at(e,d>0?s:e.len-s),o=(e.w/2+1.9)*NET.LS*d,x=q[0]-q[3]*o,z=q[1]+q[2]*o,a=Math.atan2(-q[2]*d,-q[3]*d);if(e.len<30||NET.carD(x,z)>-1)continue;
    prop('c_sign',x,.2,z,a);const fg=CITYID==='jerusalem'?'#ffffff':'#1d3557';[[e.n,2.9],[/כפר|מושבה|ראשי/.test(e.n)?LAND.v:LAND.r,2.15]].forEach(([t,y])=>{const m=boardText(t,2.7,.56,fg);m.position.set(x+Math.sin(a)*.2,y+.2,z+Math.cos(a)*.2);m.rotation.y=a;scene.add(m)})}
  // herds on the meadows, and the animals of the farms in their pens
  let hn=0;for(let q=0;q<900&&hn<(TOUCH?9:15);q++){const x=sr(20,W-20),z=sr(Z0+20,-44);if(![0,1,2,3,4,5,6,7].every(k=>free(x+Math.cos(k*.785)*8,z+Math.sin(k*.785)*8,1.5))||!free(x,z,2)||HERDS.some(h=>Math.hypot(h.x-x,h.z-z)<46))continue;const k=hn++%3,H9={x,z,r:7.5};HERDS.push(H9);H9.k=k;H9.n=k===2&&/אווז|הודו/.test(LAND.an[2])?6:4;NET.mark(x,z,0,[-7,7,-7,7],7)}
  for(const b of blocks)if(b.type==='farm'){const [x,z]=lotAt(b,12.2,8.8);HERDS.push({x,z,r:4.2,k:(hn++)%3,n:4,pen:1})}
  // woods and single trees
  let n=0;for(let q=0;q<4200&&n<(TOUCH?200:330);q++){const x=sr(5,W-5),z=sr(Z0+4,-29);if(!free(x,z,2.6)||![0,1,2,3].every(k=>NET.oc(x+Math.cos(k*1.57)*2.2,z+Math.sin(k*1.57)*2.2)===0))continue;const h=H(x,z),edge=Math.min(x,W-x,z-Z0);if(srnd()>(h>5||edge<26?.95:.4))continue;n++;const s=sr(.8,1.25);srnd()<.42?prop('c_tree1',x,.2,z,srnd()*6,s):srnd()<.6?prop('c_tree2',x,.2,z,srnd()*6,s):prop('tree_a',x,.2,z,srnd()*6,s,spick(LEAVES));NET.mark(x,z,0,[-1.8,1.8,-1.8,1.8],5)}
  // the edge of the world: a fence, and woods behind it
  for(const x of[2.2,W-2.2])for(let z=Z0+5;z<-26;z+=6)if(!landWet(x,z,4))prop('c_fence',x,.2,z,Math.PI/2);
  for(let x=5;x<W-3;x+=6)if(!landWet(x,Z0+2.2,4))prop('c_fence',x,.2,Z0+2.2,0);
  for(let q=0;q<300;q++){const sd=q%3,o=sr(5,64),t=srnd(),x=sd===0?-o:sd===1?W+o:-50+t*(W+100),z=sd===2?Z0-o:Z0-40+t*(-Z0+10);if(RIVER&&RIVER.col&&Math.abs(RIVER.uv(x,z)[1])<56)continue;prop(srnd()<.5?'c_tree1':'c_tree2',x,-.05,z,srnd()*6,sr(1,1.7),[],true,0)}
}

// ---------- the animals ----------
function makeLand(G){
  const {S,P,F,sfx,tone,burst,floatText,tell,toast}=G,pal=palOf(KT_NEAR),geo={},geoOf=k=>geo[k]||(geo[k]=unpack(KT_NEAR,KT_NEAR.p[k].body,pal)),list=[[],[],[]];
  for(const h of HERDS)for(let i=0;i<h.n;i++){const a=i*2.4,r=h.r*.62*Math.sqrt((i+.5)/h.n);list[h.k].push({h,x:h.x+Math.cos(a)*r,z:h.z+Math.sin(a)*r,a:Math.random()*6.3,v:0,t:Math.random()*5,s:.9+Math.random()*.22,ph:Math.random()*6,run:0,hop:0,cd:0})}
  const M3=list.map((L,k)=>{const m=new THREE.InstancedMesh(geoOf('an_'+k),MAT,Math.max(1,L.length));m.frustumCulled=false;m.castShadow=true;m.count=0;scene.add(m);return m}),o=new THREE.Object3D();
  const cry=k=>{const w=LAND.snd[k];if(/מוּוּ/.test(w)){tone(150,.5,'sawtooth',.05,.75)}else if(/מֶהה/.test(w)){for(let i=0;i<4;i++)tone(420+(i%2)*40,.09,'sawtooth',.035,.92,i*.09)}else if(/גה|גלו/.test(w))sfx.quack();else if(/אוֹינק/.test(w)){tone(300,.1,'sawtooth',.05,.5);tone(280,.12,'sawtooth',.05,.5,.16)}else if(/אָה/.test(w)){tone(620,.22,'sawtooth',.04,1.4);tone(300,.3,'sawtooth',.045,.7,.26)}else if(/הא/.test(w)){tone(900,.4,'sawtooth',.035,.45)}else tone(180,.4,'sawtooth',.04,.8)};
  let was=null,cryT=0,near=[];
  // ---------- flying in a balloon over the country ----------
  const mesh=k=>{const m=new THREE.Mesh(geoOf(k),MAT);m.castShadow=true;return m},_a=new THREE.Vector3(),flyer=PAD?mesh('c_flyer'):null,label=(t,x,y,z)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(labelCanvas(t,'#ffffff','#1d3557')),transparent:true}));s.scale.set(9,2.25,1);s.position.set(x,y,z);scene.add(s);return s};
  let route=null,fly=null;
  if(PAD){flyer.position.set(PAD.x,.32,PAD.z);scene.add(flyer);const tag=label('כדור פורח',PAD.x,18.4,PAD.z);
    const c=['K1','c_lake','K2','c_farm'].map(k=>byLand(k)).filter(Boolean),mid=c.reduce((a,b)=>[a[0]+b.cx/c.length,a[1]+b.cz/c.length],[0,0]),v=NET.edges.find(e=>e.t==='pd'&&e.p[0][1]<0),P9=[[PAD.x,PAD.z],...[v?NET.at(v,v.len/2):null].filter(Boolean),...c.map(b=>{const l=Math.hypot(mid[0]-b.cx,mid[1]-b.cz)||1;return [b.cx+(mid[0]-b.cx)/l*24,b.cz+(mid[1]-b.cz)/l*24]})];
    // round the country in the order of the clock
    const rest=P9.slice(1).sort((p,q)=>{const f=r=>((Math.atan2(r[1]-mid[1],r[0]-mid[0])-Math.atan2(PAD.z-mid[1],PAD.x-mid[0]))%6.2832+6.2832)%6.2832;return f(p)-f(q)});
    route=new THREE.CatmullRomCurve3([P9[0],...rest].map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal');const len=route.getLength(),ease=t=>t*t*(3-2*t);
    const FLY={
      text:()=>[fly.end?'נוחתים בעדינות...':`טסים מעל ${LAND.r}!`,'קדימה = מהר יותר · חצים כדי להסתכל מסביב'],pet(o){o.x=F.x-.5;o.z=F.z+.5;o.y=F.y;o.a=F.a},step(){},
      cam(mode,dt,snap,pos,look){const a=fly.look,d=mode===2?30:17,k=snap||fly.t<.05?1:1-Math.exp(-dt*3);_a.set(F.x-Math.cos(a)*d,F.y+(mode===2?13:7.5),F.z-Math.sin(a)*d);pos.lerp(_a,k);_a.set(F.x+Math.cos(a)*14,F.y+(mode===2?-2:1.5),F.z+Math.sin(a)*14);k===1?look.copy(_a):look.lerp(_a,1-Math.exp(-dt*5))}};
    G.door({x:PAD.x+Math.cos(PAD.a)*2.5,z:PAD.z+Math.sin(PAD.a)*2.5,f:1,y:.42,act(){if(F.lu||fly)return;fly={t:0,s:0,v:0,h:0,said:{},look:PAD.a};F.mount=null;F.lu={k:'fly',ext:FLY,t:0};F.v=0;F.vy=0;F.ground=true;sfx.jingle();tell('ממריאים! מתחת רואים את כל הכפר',3);G.showMis()}});
    fly=null;
    var stepFly9=(dt,K)=>{
      tag.visible=!fly;if(!fly){flyer.position.set(PAD.x,.32+Math.sin(G.time()*1.1)*.05,PAD.z);return}if(!F.lu||F.lu.ext!==FLY){fly=null;return}
      const f=fly;f.t+=dt;const left=len-f.s,want=f.t<4?0:f.end?0:K.u?24:12.5;f.v+=(Math.min(want,Math.max(1.2,left*.5))*(f.t<4||f.end?0:1)-f.v)*Math.min(1,dt*1.2);f.s=Math.min(len,f.s+f.v*dt);if(!f.end&&f.t>5&&len-f.s<1.5){f.end=true;f.t2=0}
      const top=31+Math.sin(f.t*.35)*2.5;if(f.end){f.t2+=dt;f.h=(1-ease(Math.min(1,f.t2/5)))*(f.h0=f.h0||f.h);}else f.h+=(top-f.h)*Math.min(1,dt*.42);
      const p=route.getPointAt(Math.min(1,f.s/len)%1),q=route.getTangentAt(Math.min(.9999,f.s/len));f.a=Math.atan2(q.z,q.x);const st=(K.r?1:0)-(K.l?1:0);f.turn=(f.turn||0)+st*dt*1.3;if(!st)f.turn*=1-Math.min(1,dt*.35);const g=f.a+f.turn,d=((g-f.look)%6.2832+9.4248)%6.2832-Math.PI;f.look+=d*Math.min(1,dt*1.5);
      flyer.position.set(p.x,.32+f.h,p.z);flyer.rotation.set(Math.sin(f.t*.7)*.02,f.t*.03,Math.sin(f.t*.9)*.025);F.x=p.x;F.z=p.z;F.y=f.h+.42;F.a=f.look;F.v=0;
      for(const b of blocks)if(b.cz<0&&!f.said[b.i]&&f.h>18&&Math.hypot(b.cx-p.x,b.cz-p.z)<44&&(b.mark||b.type!=='gas')){f.said[b.i]=1;const s=b.mark&&CITY.map&&SIGHTS.find(s=>s.k===b.mark.k);if(!(s&&G.visit(s))&&b.mark)tell(b.name+'!',2.4);else if(!b.mark)toast(b.name+'!',1.8);break}
      if(f.end&&f.t2>5){const v=S.flew=S.flew||[],x=PAD.x+Math.cos(PAD.a)*4,z=PAD.z+Math.sin(PAD.a)*4;fly=null;Object.assign(F,{lu:null,x,z,v:0,vy:0,ground:true,a:PAD.a});F.y=footH(x,z,.6);G.landed();sfx.win();burst(x,3,z,90);if(!v.includes(CITYID)){v.push(CITYID);G.addCoins(15);tell('איזו טיסה! +15',3)}else tell('נחתנו! איזה כיף');G.showMis();G.save()}
    };
  }
  // ---------- riding: the animal waits in the yard of the farm ----------
  // ---------- picking what grows: walk through a field, and sell it at the stall of the farm ----------
  const farm9=byLand('c_farm'),picked=new Map();let basketTag=null;const basket=()=>(S.bask=S.bask||{n:0,v:0});
  if(farm9){const [x,z]=lotAt(farm9,3.7,6.6),[dx,dz]=lotAt(farm9,3.7,9.0);basketTag=label('קונים מכם יבול',x,5,z);basketTag.scale.set(8,2,1);
    G.door({x:dx,z:dz,f:1,y:.36,act(){const b=basket();G.wait(2.5);if(!b.n){tell('קודם קוטפים בשדות! הולכים ברגל בין השורות',2.6);return}const n=b.n,v=b.v;b.n=b.v=0;G.addCoins(v);sfx.unlock();burst(F.x,3,F.z,70);tell(`מכרנו ${n} דברים מהשדה! +${v}`,3);G.showMis();G.save()}})}
  function stepPick(onFoot,room){
    if(!onFoot||room||F.lu||F.z>-24||F.y>2)return;for(const f of NET.fields){const a=F.x-f[0],b=F.z-f[1];if(a*a+b*b>260)continue;const c=Math.cos(f[2]),s=Math.sin(f[2]),u=a*c-b*s,v=a*s+b*c;if(Math.abs(u)>12||Math.abs(v)>9.2)return;const i=Math.floor((u+12)/3),j=Math.floor((v+9.2)/3.1),k=f[0]+'_'+i+'_'+j,t=G.time();if((picked.get(k)||-999)>t-150)return;picked.set(k,t);
      const q=basket(),[n,v9]=CROPNAMES[LAND.crops[f[3]]];if(q.n>=20){if(!q.told||q.told<t-8){q.told=t;toast('הסל מלא! מוכרים בחווה',2.2)}return}q.n++;q.v+=v9;sfx.pop();floatText(n+'!',F.x,F.y+3.2,F.z,.9);burst(F.x,F.y+1,F.z,6);G.showMis();return}
  }
  // ---------- fishing from the landing stage of the lake ----------
  const pondL=byLand('c_lake'),FISH=['דג זהב','קרפיון','דג פסים','שפמנון','אמנון'];let fish=null;
  if(pondL){const rod=mesh('c_rod'),bob=mesh('c_bob'),fm=moveMesh('fish'),[ex,ez]=lotAt(pondL,-3,4.85),[bx,bz]=lotAt(pondL,-2.6,-.6),dir=Math.atan2(bz-ez,bx-ex);for(const m of[rod,bob,fm]){m.visible=false;scene.add(m)}fm.scale.setScalar(1.5);const [la,lb]=lotAt(pondL,-3,8),ftag=label('דיג',la,4.4,lb);ftag.scale.set(5,1.25,1);bob.scale.setScalar(1.9);
    const FX={text:()=>[fish.st==='bite'?'עכשיו! לוחצים קדימה!':fish.st==='got'?'תפסנו!':'דגים בשקט...','כשהמצוף קופץ לוחצים קדימה · אחורה כדי לסיים'],pet(o){o.x=F.x-Math.cos(dir)*1.4;o.z=F.z-Math.sin(dir)*1.4;o.y=F.y;o.a=dir},step(){},
      cam(mode,dt,snap,pos,look){const k=snap||fish.t<.05?1:1-Math.exp(-dt*4);_a.set(ex-Math.cos(dir)*5.2+Math.sin(dir)*2.4,3.7,ez-Math.sin(dir)*5.2-Math.cos(dir)*2.4);pos.lerp(_a,k);_a.set(bx,.6,bz);k===1?look.copy(_a):look.lerp(_a,k)}};
    G.door({x:ex,z:ez,f:1,y:.7,act(){if(F.lu)return;F.mount=null;fish={t:0,st:'wait',w:2,arm:false,n:0};F.lu={k:'fish',ext:FX,t:0};F.v=0;F.vy=0;F.ground=true;sfx.pick();tell('כשהמצוף קופץ, לוחצים קדימה!',2.6);G.showMis()}});
    var stepFish9=(dt,K)=>{
      ftag.visible=!fish;if(!fish)return;if(!F.lu||F.lu.ext!==FX){fish=null;rod.visible=bob.visible=fm.visible=false;return}const f=fish,t=G.time();f.t+=dt;f.w-=dt;if(!K.u&&!K.d)f.arm=true;
      F.x=ex;F.z=ez;F.y=.62;F.a=dir;F.v=0;rod.visible=bob.visible=true;rod.position.set(ex+Math.cos(dir)*.5-Math.sin(dir)*.35,1.75,ez+Math.sin(dir)*.5+Math.cos(dir)*.35);rod.rotation.set(0,-dir,f.st==='bite'?-.12+Math.sin(t*30)*.04:f.st==='got'?.35:0);bob.position.set(bx,.2+(f.st==='bite'?-.12+Math.sin(t*22)*.14:Math.sin(t*2)*.03),bz);
      if(f.arm&&K.d){Object.assign(F,{lu:null,ground:true,a:dir+Math.PI});const [x,z]=lotAt(pondL,-3,8.6);F.x=x;F.z=z;F.y=footH(x,z,.8);G.landed();G.showMis();return}
      if(f.st==='wait'&&f.w<0){f.st='bite';f.w=1.9;sfx.splash();G.splash(bx,bz,10,.1);floatText('!',bx,2.2,bz,1.6);f.arm=false;f.arm=!K.u;G.showMis()}
      else if(f.st==='bite'){if(f.arm&&K.u){f.st='got';f.w=1.7;f.n++;const i=Math.floor(Math.random()*FISH.length),v=S.fish=S.fish||[],nu=!v.includes(i);if(nu)v.push(i);G.addCoins(nu?4:2);sfx.win();burst(ex,3,ez,40);G.splash(bx,bz,16,.1);tell(nu?`דג חדש: ${FISH[i]}! +4`:`${FISH[i]}! +2`,2.2);F.wave=1.4;G.showMis()}else if(f.w<0){f.st='wait';f.w=1.6+Math.random()*2.6;toast('ברח! מנסים שוב');G.showMis()}}
      else if(f.st==='got'){const u=1-Math.max(0,f.w)/1.7;fm.visible=true;fm.position.set(bx+(ex-bx)*u*.8,.3+Math.sin(u*Math.PI)*3.4,bz+(ez-bz)*u*.8);fm.rotation.set(0,-dir+Math.PI,2-u*4);if(f.w<0){fm.visible=false;f.st='wait';f.w=1.5+Math.random()*2.5;G.showMis()}}
    };
  }
  const barn=byLand('c_farm'),steed=new THREE.Group(),legs=[0,1,2,3].map(i=>{const l=mesh('c_leg'),w=CITYID==='jerusalem'?[.7,1.42]:CITYID==='rome'?[.55,1.22]:[.68,1.3];l.position.set(i<2?w[0]:-w[0],w[1],i%2?.24:-.24);steed.add(l);return l}),trunk=mesh('c_mount'),SH={jerusalem:2.62,rome:1.75}[CITYID]||1.88;steed.add(trunk);scene.add(steed);let ph9=0,tag9=null,home9=null;
  if(barn){const [x,z]=lotAt(barn,-1.5,8.6),[dx,dz]=lotAt(barn,.6,10.6);home9={x,z,a:Math.atan2(Math.cos(barn.ry),Math.sin(barn.ry))+.5};tag9=label('רוכבים '+LAND.ride,x,5.2,z);
    G.door({x:dx,z:dz,f:1,y:.36,act(){if(F.mount){F.mount=null;sfx.pick();toast('יורדים. תודה, חבר!');G.wait(2.5);G.showMis();return}F.mount={h:SH};F.a=home9.a;F.v=0;G.wait(4);cry9();sfx.jingle();tell(`רוכבים ${LAND.ride}! רווח כדי לקפוץ מעל גדרות`,3.2);const v=S.rode=S.rode||[];if(!v.includes(CITYID)){v.push(CITYID);G.addCoins(5);G.save()}G.showMis()}})}else steed.visible=false;
  const cry9=()=>CITYID==='rome'?(tone(620,.22,'sawtooth',.04,1.4),tone(300,.3,'sawtooth',.045,.7,.26)):CITYID==='jerusalem'?tone(180,.5,'sawtooth',.045,.8):(tone(950,.5,'sawtooth',.035,.42));
  function stepSteed(dt,onFoot,room){
    if(!home9)return;if(F.mount&&(!onFoot||room||F.lu||F.train||F.bus||F.boat))F.mount=null;const m=F.mount;tag9.visible=!m;
    if(m){const v=Math.abs(F.v);ph9+=F.v*dt*(v>15?.62:.85);steed.position.set(F.x,F.y+Math.abs(Math.sin(ph9))*.1*Math.min(1,v/8),F.z);steed.rotation.set(0,-F.a,F.ground?Math.sin(ph9*2)*.035*Math.min(1,v/12):.16,'YXZ');m.y=Math.abs(Math.sin(ph9))*.1*Math.min(1,v/8)}else{ph9*=.9;steed.position.set(home9.x,.27,home9.z);steed.rotation.set(0,-home9.a,0)}
    const amp=m?Math.min(.75,Math.abs(F.v)/16):0;legs.forEach((l,i)=>{l.rotation.z=m&&!F.ground?(i<2?.7:-.7):Math.sin(ph9*2+(i===0||i===3?0:Math.PI)+(i<2?0:.5))*amp});
  }
  // ---------- the petrol station: a stop under the roof fills the tank and washes the car ----------
  const pump=byLand('c_gas');let fuelT=0,fuelCD=0;
  function stepGas(dt,onFoot){
    fuelCD-=dt;if(!pump||onFoot||fuelCD>0||Math.abs(P.v)>3||P.y>1){fuelT=0;return}const [x,z]=lotIn(pump,P.x,P.z);if(Math.abs(x+3)>9.5||Math.abs(z-5)>5.2){fuelT=0;return}
    if(!fuelT)toast('ממלאים דלק ושוטפים את הרכב...',2.4);fuelT+=dt;if(Math.random()<dt*16)G.addPuff(P.x+rnd(-2,2),rnd(.6,2.4),P.z+rnd(-1.6,1.6),rnd(.25,.5),1,true);if(Math.random()<dt*3)tone(500+fuelT*160,.08,'sine',.03);
    if(fuelT>2.6){fuelT=0;fuelCD=75;S.gasN=(S.gasN||0)+1;G.turbo(40);sfx.unlock();burst(P.x,3,P.z,60);G.addCoins(2);tell('הרכב נקי ומלא דלק! עכשיו הוא מהיר יותר',3)}
  }
  return {
    geoOf,kinds:list,zone:()=>was,flying:()=>fly,pad:()=>PAD,steed,home:()=>home9,
    step(dt,T,cam,A,onFoot,room){
      if(PAD)stepFly9(dt,G.K);if(pondL)stepFish9(dt,G.K);stepSteed(dt,onFoot,room);stepGas(dt,onFoot);stepPick(onFoot,room);if(flyer)flyer.visible=!room&&(cam.z<230||!!fly);
      const z=inLand(A.z);if(!room&&A.z<-34&&was===false){was=true;tell(`ברוכים הבאים ${LAND.to}!`,3);const v=S.land=S.land||[];if(!v.includes(CITYID)){v.push(CITYID);G.addCoins(10);burst(A.x,(A.y||0)+3,A.z,90)}G.showMis()}else if(A.z>4&&was===true){was=false;toast('חוזרים '+CITY.in+'!');G.showMis()}if(was===null)was=z;
      const far=cam.z>60||room;list.forEach((L,k)=>{const m=M3[k];let n=0;m.visible=!far;if(far)return;for(const q of L){
        const dx=q.x-cam.x,dz=q.z-cam.z,d2=dx*dx+dz*dz;if(d2>19600||dx*G.look().x+dz*G.look().z<-14)continue;
        if(d2<9000&&dt){// they graze, walk a little, and trot out of the way
          q.t-=dt;q.cd-=dt;const ax=q.x-A.x,az=q.z-A.z,d=Math.hypot(ax,az),sp=onFoot?Math.abs(F.v):Math.abs(P.v);
          if(d<(onFoot?2.6:7)&&(!onFoot||sp>8)&&(A.y||0)<3){q.run=1.1;q.a=Math.atan2(az,ax)+(q.ph>3?.5:-.5)}
          else if(onFoot&&d<2.7&&q.cd<0){q.cd=9;q.hop=.5;q.v=0;q.t=3;q.a=Math.atan2(-az,-ax);cry(k);floatText(LAND.snd[k],q.x,3.2,q.z,1.6);F.wave=1.1;const v=S.pat=S.pat||{};v[CITYID+k]=(v[CITYID+k]||0)+1;if(v[CITYID+k]===1){G.addCoins(2);toast(`ליטפתם ${LAND.an[k]}! +2`)}}
          else if(q.t<0){q.t=2+Math.random()*5;q.go=Math.random()<.5;q.a+=(Math.random()-.5)*2.4;if(Math.hypot(q.x-q.h.x,q.z-q.h.z)>q.h.r*.72)q.a=Math.atan2(q.h.z-q.z,q.h.x-q.x)}
          q.run-=dt;const want=q.run>0?6.5:q.go?.8:0;q.v+=(want-q.v)*Math.min(1,dt*4);q.ph+=q.v*dt*3;const nx=q.x+Math.cos(q.a)*q.v*dt,nz=q.z+Math.sin(q.a)*q.v*dt,lim=q.h.pen?q.h.r:q.run>0?q.h.r+9:q.h.r+1;
          if(Math.hypot(nx-q.h.x,nz-q.h.z)<lim&&NET.carD(nx,nz)<-1&&!wallsAt(nx,nz).some(c=>_in(c,nx,nz,.7))){q.x=nx;q.z=nz}else{q.a+=dt*4;q.v*=.9}
          if(cryT<T&&d<26&&Math.random()<dt*.1){cryT=T+7;cry(k);floatText(LAND.snd[k],q.x,3,q.z,1.4)}q.hop=Math.max(0,q.hop-dt);
        }
        o.position.set(q.x,landH(q.x,q.z)+Math.abs(Math.sin(q.ph*2))*.07*Math.min(1,q.v)+Math.sin(q.hop/.5*Math.PI)*.5,q.z);o.rotation.set(0,-q.a,Math.sin(q.ph*2)*.03*Math.min(1,q.v));o.scale.setScalar(q.s);o.updateMatrix();m.setMatrixAt(n++,o.matrix)}
        m.count=n;m.instanceMatrix.needsUpdate=true});
    }};
}
// places beside the country roads, far from each other
function landSpots(n,sep){const E=NET.edges.filter(e=>e.t==='cr'&&!e.s.o.ring&&e.len>26),r=[];for(let k=0;r.length<n&&k<600;k++){const e=pick(E),s=rnd(10,e.len-10),q=NET.at(e,s),o=(Math.random()<.5?-1:1)*(e.w/2-.6),p={x:q[0]-q[3]*o,z:q[1]+q[2]*o};if(!r.some(a=>Math.hypot(a.x-p.x,a.z-p.z)<(k<400?sep:12)))r.push(p)}return r}
