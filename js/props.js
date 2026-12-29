// props.js: houses, flats, trees and street furniture made in Blender, drawn as instances.
// Near the camera every piece uses its detailed mesh (city_near.js, places_near.js), further away a light one (the _far files).
const CLEARED=new Set(['st_lamp','planter','cafe','stall','st_bench','st_kiosk','st_stand','st_metro','st_extra','fence','bench','flowerbed','mailbox','hydrant','tree_a','tree_b','tree_c','pine']);
const PROPS={};let NEAR=matchMedia('(hover:none),(pointer:coarse)').matches?40:50;
const SLOPED=/^(cr_(?!orange|olive|apple)|c_fence|c_guard|c_ramp)/;
function prop(type,x,y,z,ry=0,s=1,cols=[],lit=true,lift){const s1=s;
  if(lift===undefined)lift=H(x,z);
  if(CLEARED.has(type)&&stopNear(x,z,type==='bench'?4.4:4))return;// room for the bus stops
  propWalls(type,x,z,ry,s,cols);
  const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y+lift,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry),new THREE.Vector3(s,s,s));
  if(SLOPED.test(type)){// long things follow the slope
    const e=m.elements,q=type==='c_ramp'?6.7:type.startsWith('cr_')?3:2.8,c=Math.cos(ry),s=Math.sin(ry),gx=type==='c_ramp'?(railY(x+q)-railY(x-q))/q/2:(H(x+q*c,z-q*s)-H(x-q*c,z+q*s))/q/2,gz=type.startsWith('cr_')?(H(x+q*s,z+q*c)-H(x-q*s,z-q*c))/q/2:0;e[1]+=gx*s1;e[9]+=gz*s1}
  const c=[];for(let k=0;k<3;k++){const q=new THREE.Color(cols[k]||'#ffffff');c.push([q.r,q.g,q.b])}c[2].push(lit?1:0);
  (PROPS[type]||(PROPS[type]=[])).push({x,z,ry,s,y0:y,m:m.elements,c,r:(KTR[type]?KTR[type]:type.startsWith('rh_v')?8.5:type.startsWith('cr_')?3.6:ST_NEAR&&type in ST_NEAR.p?(type.startsWith('rh_')?8.5:type==='wallseg'?7:type==='fountain'?5:type==='archway'?4:2.4):LM_NEAR&&type in LM_NEAR.p?31:type.startsWith('br_')?52:type.startsWith('blk')?26:type==='skyline'?32:type==='oldwall'?19:type==='citygate'?13:type.startsWith('st_')||type==='dock'?4:type==='busstop'?5:type==='luna'?26:COASTR[type]?COASTR[type]:type in PLACES_NEAR.p||type in NATURE_NEAR.p?25:type.startsWith('tw_')?19:type.startsWith('house')?8:3)*s});
}
// walls, roofs and doors take the colours of the instance; windows and lamps light up at night with the colour set in game.js
const TINTMAT=new THREE.MeshLambertMaterial({vertexColors:true});
TINTMAT.onBeforeCompile=s=>{
  s.uniforms.uWin={value:GLOW.emissive};
  s.vertexShader='uniform vec3 uWin;attribute float aTint;attribute vec3 iA;attribute vec3 iB;attribute vec4 iC;\n'+s.vertexShader.replace('#include <color_vertex>',
    `#include <color_vertex>
    float win=0.;
    if(aTint>3.5){win=iC.w*max(uWin.r,max(uWin.g,uWin.b));if(aTint<4.5)vColor=mix(vColor,uWin/max(win,.001),win);}// 5: lit signs keep their own colours
    else if(aTint>2.5)vColor*=iC.xyz;else if(aTint>1.5)vColor*=iB;else if(aTint>.5)vColor*=iA;`)
    .replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\nvIndirectFront+=vec3(3.14159*win*2.2);');
};
const TINTFAR=TINTMAT.clone();TINTFAR.onBeforeCompile=TINTMAT.onBeforeCompile;
lookGround(TINTMAT,true);lookGround(TINTFAR,true,true);
const TINTFADE=REAL?RU.dress(new THREE.MeshLambertMaterial({vertexColors:true}),'tint',true):null;
// one geometry from the body and its windows (marked with aTint 4)
function propGeo(D,q,pal){
  const parts=[unpack(D,q.body,pal)];if(q.glow)parts.push(unpack(D,q.glow,pal));
  const ix=q.t.map(h=>D.pal.indexOf(h)),g=new THREE.BufferGeometry(),join=(f,A)=>{const n=parts.reduce((a,p)=>a+f(p).length,0),r=new A(n);let o=0;for(const p of parts){r.set(f(p),o);o+=f(p).length}return r};
  for(const a of['position','normal','color'])g.setAttribute(a,new THREE.BufferAttribute(join(p=>p.attributes[a].array,Float32Array),3));
  g.setAttribute('aSurf',new THREE.BufferAttribute(join(p=>p.attributes.aSurf.array,Float32Array),1));
  if(parts[0].userData.ao)g.userData.ao=join(p=>p.userData.ao||new Float32Array(p.attributes.position.count).fill(1),Float32Array);
  const base=parts[0].attributes.position.count,lamp=new Set([WINCOL,'#ffe27a','#fff3b0'].map(h=>D.pal.indexOf(h))),t=parts.map((p,k)=>Float32Array.from(p.userData.pal,c=>k?(REAL&&(D.sight||D===RH_NEAR||D===RH_FAR)||D===LM_NEAR||D===LM_FAR||D===UB_NEAR||D===UB_FAR||D===ST_NEAR||D===ST_FAR||D===KT_NEAR||D===KT_FAR||CITY.c&&(D===PLACES_NEAR||D===PLACES_FAR))&&!lamp.has(c)?5:4:ix.indexOf(c)+1)),idx=[...parts[0].index.array];
  if(parts[1])for(const v of parts[1].index.array)idx.push(v+base);
  g.setAttribute('aTint',new THREE.BufferAttribute(join(p=>t[parts.indexOf(p)],Float32Array),1));aoTint(g,g.attributes.aTint.array);g.setIndex(idx);g.userData.limb=parts[0].userData.limb;return g;
}
// realistic look: the shadow of a house comes and goes together with its detailed model
const FADEDEPTH=REAL?(()=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=s=>{s.vertexShader='attribute float iF;varying float vFd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFd=iF;');s.fragmentShader=s.fragmentShader.replace('void main() {',RU.FADE+'void main() {rFade();')};m.customProgramCacheKey=()=>'realpropd';return m})():null;
const _sets=[],RSD=REAL&&typeof RS_NEAR!=='undefined'?[RS_NEAR,RS_FAR]:null;// the realistic sights and bridges
const WINCOL='#bfe8ff';
function buildProps(){
  softSights();
  const pals=new Map([CITY_NEAR,CITY_FAR,PLACES_NEAR,PLACES_FAR,NATURE_NEAR,NATURE_FAR,COAST_NEAR,COAST_FAR,CITYBUS,LUNA_NEAR,LUNA_FAR,LM_NEAR,LM_FAR,UB_NEAR,UB_FAR,ST_NEAR,ST_FAR,KT_NEAR,KT_FAR,...(REAL?[RH_NEAR,RH_FAR]:[]),...(RSD||[])].filter(Boolean).map(D=>[D,palOf(D)]));
  for(const type in PROPS){
    if(realTakes(type))continue;
    const items=PROPS[type],n=items.length;
    const level=(D,near)=>{
      const q=D.p[type];if(!q)return null;
      const g=propGeo(D,q,pals.get(D));if(REAL){RS.prune(D,type,g,near,q);if(type!=='domerock'){const a=g.attributes.aSurf;for(let i=0;i<a.count;i++)if(a.getX(i)===27)a.setX(i,0)}/* glazed tiles are only on the dome, never on a flag */if(near&&/^(cafe|stall|planter|busstop|st_|bench|flowerbed|mailbox|hydrant|house_)/.test(type)){const h=RS.calm(g);g.setAttribute('color',h.attributes.color);if(!items.calm){items.calm=1;const c=new THREE.Color(),u={};for(const o of items)for(const k of[0,1]){c.setRGB(...o.c[k].slice(0,3));c.getHSL(u);c.setHSL(u.h,u.s*.55,Math.min(.84,u.l*.9));o.c[k]=[c.r,c.g,c.b]}}}{const w=JERU&&{rh_b:1,rh_c:2,rh_t:3}[type]||0,a=g.attributes.aSurf;if(w)for(let i=0;i<a.count;i++)if(a.getX(i)===28)a.setX(i,28+w*.03)}/* what is sold inside fits the sign */if(/^(kotel|oldwall|walltower|citygate|wallseg|davidtower|masada)$/.test(type)){const a=g.attributes.aSurf;for(let i=0;i<a.count;i++)if(a.getX(i)===18||a.getX(i)===19)a.setX(i,20)}}
      for(const [a,k] of[['iA',3],['iB',3],['iC',4]])g.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(n*k),k));
      const m=new THREE.InstancedMesh(g,near?TINTMAT:TINTFAR,n);m.frustumCulled=false;m.count=0;m.visible=false;m.castShadow=near&&!/^(st_|cr_(?!orange|olive|apple)|c_fence|c_guard|c_sign|c_scare|bollard|planter|cafe|flowerbed|mailbox|hydrant|fence|lamp|rail)/.test(type);m.receiveShadow=near;scene.add(m);
      if(REAL){// the same model once more, for the few that are just coming or going
        const f=new THREE.BufferGeometry();f.setIndex(g.index);for(const a in g.attributes)f.setAttribute(a,g.attributes[a]);for(const [a,k] of[['iA',3],['iB',3],['iC',4],['iF',1]])f.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(n*k),k));
        const q=m.fade=new THREE.InstancedMesh(f,TINTFADE,n);q.frustumCulled=false;q.count=0;q.visible=false;q.castShadow=m.castShadow;q.receiveShadow=near;q.customDepthMaterial=FADEDEPTH;scene.add(q)}
      return m;
    };
    const [N1,F1]=RSD&&type in RSD[0].p?RSD:REAL&&type in RH_NEAR.p?[RH_NEAR,RH_FAR]:type in KT_NEAR.p?[KT_NEAR,KT_FAR]:type in ST_NEAR.p?[ST_NEAR,ST_FAR]:LM_NEAR&&type in LM_NEAR.p?[LM_NEAR,LM_FAR]:UB_NEAR&&type in UB_NEAR.p?[UB_NEAR,UB_FAR]:type==='busstop'?[CITYBUS,CITYBUS]:type==='luna'?[LUNA_NEAR,LUNA_FAR]:type in COAST_NEAR.p?[COAST_NEAR,COAST_FAR]:type in PLACES_NEAR.p?[PLACES_NEAR,PLACES_FAR]:type in NATURE_NEAR.p?[NATURE_NEAR,NATURE_FAR]:[CITY_NEAR,CITY_FAR];
    _sets.push({items,crop:/^cr_/.test(type),land:/^(cr_|c_)/.test(type)&&items.every(o=>o.z<0),near:level(N1,true),far:level(F1,false)});
  }
}
function setNear(v){NEAR=v;_last.x=1e9}
const _pd=new THREE.Vector3(),_last={x:1e9,y:0,z:0,dx:0,dz:0,a:0};
function _add(m,o,f=0){
  if(f)m=m.fade;const n=m.count++,a=m.geometry.attributes;m.instanceMatrix.array.set(o.m,n*16);if(a.iF)a.iF.array[n]=f;
  a.iA.array.set(o.c[0],n*3);a.iB.array.set(o.c[1],n*3);a.iC.array.set(o.c[2],n*4);
}
// picks what to draw; only runs again after the camera has moved or turned a little
function updateProps(cam){
  const first=_last.a===0;
  cam.getWorldDirection(_pd);const p=cam.position,L=_last;
  if((p.x-L.x)**2+(p.y-L.y)**2+(p.z-L.z)**2<1&&Math.abs(_pd.x-L.dx)+Math.abs(_pd.z-L.dz)<.02&&L.a===cam.aspect)return;
  L.x=p.x;L.y=p.y;L.z=p.z;L.dx=_pd.x;L.dz=_pd.z;L.a=cam.aspect;
  const fl=Math.hypot(_pd.x,_pd.z),fx=_pd.x/(fl||1),fz=_pd.z/(fl||1);
  // half of the view angle plus a margin; looking steeply down shows everything around
  const half=fl<.6?Math.PI:Math.atan(Math.tan(cam.fov*Math.PI/360)*Math.max(cam.aspect,.8)/Math.max(.6,fl))+.12;
  const out=p.z<-24,BAND=NEAR*.14,other=REAL?200+130*Math.max(0,Math.min(1,(110-Math.abs(p.z+24))/90)):200;// near the border of the city both sides are seen equally far
  for(const s of _sets){
    for(const m of[s.near,s.far])if(m){m.count=0;if(m.fade)m.fade.count=0}if(s.land&&p.z>(REAL?420:230))continue;
    for(const o of s.items){
      const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);
      // from the city one does not see the small things of the country, and the other way round
      const lim=(o.z<-24!==out?other:330)+o.r*9;if(d>lim)continue;const nb=(s.crop?NEAR*.62:NEAR)+o.r,l=d<nb?s.near:s.far;if(!l)continue;
      if(d>32+o.r&&half<Math.PI&&Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)))>half+Math.asin(Math.min(1,o.r/d)))continue;
      // realistic look: around the border both models are drawn, each with its share of the points, and what is far comes out of the haze bit by bit
      if(REAL&&d<nb&&d>nb-BAND&&s.near!==s.far){const f=Math.max(.02,(nb-d)/BAND);_add(s.near,o,f);if(s.far)_add(s.far,o,-f)}
      else _add(l,o,REAL&&d>lim-45?Math.max(.02,(lim-d)/45):0);
    }
    for(const m of[s.near,s.far])if(m){
      m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;
      for(const a of['iA','iB','iC'])m.geometry.attributes[a].needsUpdate=true;
      // the graphics card has to prepare the program of the changing models before the ride, not in the middle of it
      const q=m.fade;if(q&&first&&!q.count&&q.castShadow&&s.items[0].z>0)_add(m,s.items[0],.001);
      if(q&&(q.visible=q.count>0)){q.instanceMatrix.needsUpdate=true;for(const a of['iA','iB','iC','iF'])q.geometry.attributes[a].needsUpdate=true}
    }
  }
}
