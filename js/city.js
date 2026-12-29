// city.js: the chosen city: its colours, its people, and the files that belong only to it
var LM_NEAR=null,LM_FAR=null,LM_MOVE=null,UB_NEAR=null,UB_FAR=null,UB_MOVE=null,LT_NEAR=null,LT_FAR=null,LP_NEAR=null;// models of the chosen city: its sights, and its streets and bridges
const CITYID=START9.city;
const CITY=CITIES[CITYID];
Object.assign(CITY,{paris:{pedcol:'#c9c2b4',alleycol:'#a9b0b8',dockAt:[171*PK,-1],awn:['#a8323a','#2f6b4f','#27406b','#c8862f','#7b3f5e']},budapest:{pedcol:'#e6dfcf',alleycol:'#b8aea0',dockAt:[222*PK,1],awn:['#a8323a','#2f6b4f','#27406b','#c8862f']},newyork:{pedcol:'#a9b0b8',alleycol:'#b8aea0',dockAt:[225*PK,-1],awn:['#c8323c','#2f7a4f','#27406b','#e09a2b','#6b3f8c']},jerusalem:{pedcol:'#f0e2c4',alleycol:'#e6dfcf',stone:'#e6dfcf',awn:['#2f86c8','#e23b4a','#3f9a5b','#ff9430']},london:{pedcol:'#c9c2b4',alleycol:'#a9b0b8',dockAt:[187*PK,-1],awn:['#23262d','#a8323a','#2f6b4f','#27406b','#7b3f5e','#c8862f']},rome:{pedcol:'#e6dfcf',alleycol:'#c9c2b4',stone:'#e6dfcf',dockAt:[205*PK,1],awn:['#b5542f','#2f8f57','#d8323c','#e0a030','#4f7a5a']}}[CITYID]||{pedcol:'#f0e2c4',awn:['#e9576b','#3a9bd6','#3fae7a','#f0a030','#8a5cc2']});
if(CITY.bridges)for(const b of CITY.bridges)b.u=PLANS[CITYID].bridges[b.k];
var NETPRE=null;document.write('<script src="js/n_'+CITYID+'.js"><\/script>');
var ST_NEAR=null,ST_FAR=null;for(const k of['near','far'])document.write('<script src="js/s_'+(CITY.c||'ad')+'_'+k+'.js"><\/script>');
// who drives and walks there: local vehicles (local_traffic.py) mixed with common ones, local people (local_people.py), and how they say hello
const LOCALS={
  paris:{cars:['duckcar','bike','bubble','scooter','duckcar','breadvan','bike','wagon'],folk:['beret','painter','chic','chef'],hi:['בונז׳ור!','סאלו!','או־לה־לה!']},
  newyork:{cars:['schoolbus','firetruck','foodtruck','boxtruck','van','wagon'],folk:['suit','tourist','jogger','builder'],hi:['היי!','הלו!','וואו, ניו יורק!']},
  budapest:{cars:['trabi','trolley','trabi','sidecar','mailvan','wagon','trabi','bubble'],folk:['folk','csikos','bather','neni'],hi:['סיה!','סרבוס!','יוֹ נאפוט!']},
  jerusalem:{cars:['greenbus','whitetaxi','sherut','escooter','fruitpickup','greenbus','whitetaxi','wagon'],folk:['kippa','blackhat','scarf','vendor','visitor'],hi:['שלום!','אהלן!','בוקר טוב!']}
,
  london:{cars:['blackcab','redbus','mini','blackcab','royalmail','wagon','mini','bubble'],folk:['guardsman','bobby','gent','punk'],hi:['הלו!','גוד מורנינג!','צ׳ירס!']},
  rome:{cars:['cinquecento','vespa','ape','cinquecento','romebus','vespa','wagon','bubble'],folk:['gladiator','pizzaiolo','swissguard','diva'],hi:['צ׳או!','בונג׳ורנו!','מאמא מיה!']}
}[CITYID]||null;
const goToCity=id=>START9.again(id);
if(CITY.c)for(const f of['t_'+CITY.c+'_near','t_'+CITY.c+'_far','w_'+CITY.c])document.write('<script src="js/'+f+'.js"><\/script>');
if(CITY.c)for(const k of['near','far','move'])document.write('<script src="js/c_'+CITY.c+'_'+k+'.js"><\/script>'+(k!=='move'||CITY.tram?'<script src="js/u_'+CITY.c+'_'+k+'.js"><\/script>':''));
// colours of the asphalt and the pavements, and the pattern of the stones
if(CITY.paint)Object.assign(REPAINT,CITY.paint);SEAU.uPave.value=CITY.pave||0;
// big flat walls: only a little of the baked shading
const softSights=()=>{for(const D of[LM_NEAR,LM_FAR])if(D)D.shade=.2;for(const D of[UB_NEAR,UB_FAR,ST_NEAR,ST_FAR,KT_NEAR,KT_FAR])if(D)D.shade=.34;if(CITY.c)PLACES_NEAR.shade=PLACES_FAR.shade=.4};
