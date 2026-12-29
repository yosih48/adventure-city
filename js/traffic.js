// traffic.js: the cars in the streets. One instanced mesh per kind and distance; the shader paints them and rolls the wheels
const CARKINDS=['bubble','wagon','taxi','van','jeep','pickup'];
const CARPAINT=['#ff9ec4','#7ec4f5','#8fdc8a','#ff9f6b','#b69cf0','#5fd0c5','#ffd98a','#f27d7d'];
let RAUTO0;const TRAFFICMAT=new THREE.MeshLambertMaterial({vertexColors:true});
TRAFFICMAT.onBeforeCompile=s=>{
  s.vertexShader='attribute float aTint;attribute vec3 aWheel;attribute vec3 iA;attribute vec3 iB;attribute float iRoll;\n'+s.vertexShader
    .replace('#include <color_vertex>','#include <color_vertex>\nif(aTint>1.5&&aTint<2.5)vColor*=iB;else if(aTint>.5&&aTint<1.5)vColor*=iA;')
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      if(aWheel.z>.5){float c=cos(iRoll),s=sin(iRoll);vec2 q=transformed.xy-aWheel.xy;transformed.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+aWheel.xy;}`)
    // lamps (aTint 4) always shine in their own colour
    .replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\nif(aTint>3.5){vLightFront=vec3(0.);vIndirectFront=vec3(3.14159*1.6);}');
};
if(REAL)RAUTO0=TRAFFICMAT.onBeforeCompile;lookShiny(TRAFFICMAT,.02);
const _traffic={};
const LONGCARS=new Set(['firetruck','schoolbus','boxtruck','trolley','greenbus','fruitpickup','redbus','romebus']),SLIMCARS=new Set(['bike','scooter','escooter','vespa']);
// the model files of a kind: the common ones, or those of the city
const carKit=k=>REAL&&k in RC_NEAR.p?[RC_NEAR,RC_FAR]:LT_NEAR&&k in LT_NEAR.p?[LT_NEAR,LT_FAR]:[TRAFFIC_NEAR,TRAFFIC_FAR];
function buildTraffic(cars){
  cars.forEach((c,i)=>{
    const mix=CITY.taxi?i>>1:i;
    c.kind=i%12===5?'patrol':CITY.taxi&&i%2?'taxi':LOCALS?LOCALS.cars[mix%LOCALS.cars.length]:CARKINDS[i%CARKINDS.length];c.roll=0;c.r=carKit(c.kind)[0].p[c.kind].axles[2];
    // long vehicles keep more room; bicycles and scooters are slower and stay near the kerb
    if(LONGCARS.has(c.kind)){c.big=.6;c.sp=Math.min(c.sp,11.5)}if(SLIMCARS.has(c.kind)){c.slim=1;c.side=.9;c.sp=rnd(8,9.5)}
    const a=REAL?new THREE.Color(RAUTO.PAINT[(i*7+Math.floor(i/5))%16]):new THREE.Color(CARPAINT[(i*3+Math.floor(i/6))%CARPAINT.length]);if(REAL&&c.kind==='taxi')a.set('#eaae12');c.paint=a;c.shade=a.clone().lerp(new THREE.Color('#1d3557'),.28);
  });
  for(const k of new Set(cars.map(c=>c.kind))){
    const n=cars.filter(c=>c.kind===k).length;
    _traffic[k]=carKit(k).map((D,far)=>{
      const q=D.p[k],g=propGeo(D,q,palOf(D)),[xf,xb,r]=q.axles,N=g.attributes.position.count,w=new Float32Array(N*3);
      g.userData.limb.forEach((l,i)=>{if(l)w.set([l===1?xf:xb,r,1],i*3)});
      g.setAttribute('aWheel',new THREE.BufferAttribute(w,3));
      for(const [a,s] of[['iA',3],['iB',3],['iRoll',1]])g.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(n*s),s));
      const m=new THREE.InstancedMesh(g,TRAFFICMAT,n);m.frustumCulled=false;m.castShadow=m.receiveShadow=!far;m.userData.lay=true;scene.add(m);return m;
    });
  }
}
const _tq=new THREE.Quaternion(),_tp=new THREE.Vector3(),_ts=new THREE.Vector3(1,1,1),_tm=new THREE.Matrix4(),_ty=new THREE.Vector3(0,1,0);
function drawTraffic(cars,cam,time=0){
  for(const k in _traffic)for(const m of _traffic[k])m.count=0;
  cam.getWorldDirection(_tp);const fx=_tp.x,fz=_tp.z,p=cam.position;
  for(const c of cars){
    if(c.bus)continue;const dx=c.x-p.x,dz=c.z-p.z,d=dx*dx+dz*dz;if(d>900&&dx*fx+dz*fz<-6)continue;
    const m=_traffic[c.kind][d<NEAR*NEAR?0:1],n=m.count++,a=m.geometry.attributes;
    m.setMatrixAt(n,_tm.compose(_tp.set(c.x,0,c.z),_tq.setFromAxisAngle(_ty,c.rot+(c.slim?Math.sin(time*2.2+c.sp*9)*.035*Math.min(1,c.cur/4):0)),_ts));
    c.paint.toArray(a.iA.array,n*3);c.shade.toArray(a.iB.array,n*3);a.iRoll.array[n]=c.roll;
  }
  for(const k in _traffic)for(const m of _traffic[k]){
    m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;for(const a of['iA','iB','iRoll'])m.geometry.attributes[a].needsUpdate=true;
  }
}
