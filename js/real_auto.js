// real_auto.js: what the vehicles of the realistic look are made of: paint with a clear coat, glass one sees through, rubber, metal, lamps.
// Loaded after models.js and traffic.js have made their materials; the models are in real_cars.js.
const RAUTO={};
if(REAL){
  // colours of real cars for the traffic: mostly white, grey and black, now and then a colour
  RAUTO.PAINT=['#f2f3f4','#aeb3b8','#2b2e33','#f2f3f4','#5c6670','#1f3a5f','#8e1f24','#d8d4c8','#3a4a3f','#c9ccd0','#6d2a2f','#2f5f86','#e8e6e0','#4a4d52','#9a6a3a','#f2f3f4'];
  // the vehicles of the garage
  for(const k in RC_VEH)VMODEL[k]=RC_VEH[k];
  const old=vehParts;
  vehParts=(id,swap={})=>{
    const key='r'+id+JSON.stringify(swap);if(_veh[key])return _veh[key];if(!RC_VEH[id])return old(id,swap);
    if(id==='taxi')swap={'#ff5d73':'#e9b213','#e23b56':'#c08f0a'};
    const D=RC_VEH[id],q=D.parts,pal=palOf(D);for(const h in swap){const i=D.pal.indexOf(h);if(i>=0)pal[i]=new THREE.Color(id==='car'?RCAST.cloth2(swap[h]):swap[h])}
    if(CITYID!=='jerusalem'){const i=D.pal.indexOf('#f2c832');if(i>=0)pal[i]=new THREE.Color('#eef0f0')}// number plates are white in Italy
    const body=unpack(D,q.body,pal);body.userData.lights=q.lights?unpack(D,q.lights,pal):new THREE.BufferGeometry();
    return _veh[key]={body,beacons:['beacon_L','beacon_R'].filter(k=>q[k]).map(k=>unpack(D,q[k],pal)),eyes:[],spins:['spin_main','spin_tail'].filter(k=>q[k]).map(k=>({geo:unpack(D,q[k],pal),at:q[k].o,main:k==='spin_main'})),
      wheels:['wheel_FL','wheel_FR','wheel_BL','wheel_BR'].filter(k=>q[k]).map((k,i)=>({geo:unpack(D,q[k],pal),at:q[k].o,front:k.includes('_F')})),seat:TWO_VEH[id]?null:D.seat}};
  RCAST.cloth2=h=>{const c=new THREE.Color(h),q={};c.getHSL(q);return '#'+new THREE.Color().setHSL(q.h,Math.min(.82,q.s*.86),Math.min(.9,q.l*.80)).getHexString()};
  // loads sit on the lower, truer roofs
  Object.entries({car:[-.35,1.47],taxi:[-.95,1.42],police:[-.95,1.42],race:[-.95,1.10],bus:[-1.4,3.02],trash:[1.0,2.98],fire:[-.9,2.64],ice:[-2.3,2.99]}).forEach(([k,c])=>{const v=VEH.find(v=>v.id===k);if(v)v.cargo=c});
  const GL=`
    {int c=int(vCs+.5);vec3 b=diffuseColor.rgb;float gA9=1.;vec3 nW=inverseTransformDirection(normal,viewMatrix),vW=normalize(vFogW),Rw=reflect(vW,nW);float nv=clamp(-dot(vW,nW),0.,1.),dirt=smoothstep(.75,.15,vCo.y)*(.35+.65*vn(vCo.xz*5.+vCo.y*7.));
      vec3 sk=rRad(Rw,.04);sk=mix(sk,rAmb(Rw)*.62,smoothstep(.20,-.02,Rw.y+.07*vn(Rw.xz*7.)-.03));// a line of houses and trees in the mirror of the paint
      if(c<40){float gl=step(.9,vColor.b)*step(.75,vColor.g)*step(vColor.r,.82),dk=1.-smoothstep(.03,.12,max(b.r,max(b.g,b.b)));roughnessFactor=mix(mix(.3,.75,dk),.06,gl);metalnessFactor=gl*.6;diffuseColor.rgb=mix(b*.92,vec3(.45,.52,.6),gl);}
      else if(c==40){diffuseColor.rgb=mix(b,vec3(.16,.135,.10),dirt*.16);roughnessFactor=.36;float f=.045+.955*pow(1.-nv,5.);totalEmissiveRadiance+=sk*f*(1.-dirt*.5);diffuseColor.rgb*=1.-f*.6;}
      else if(c==41){float f=.09+.8*pow(1.-nv,3.2);diffuseColor.rgb=vec3(.012,.016,.018);roughnessFactor=.05;totalEmissiveRadiance+=sk*f;gA9=clamp(.42+f*1.1,0.,1.);}
      else if(c==56){float f=.10+.8*pow(1.-nv,3.2);diffuseColor.rgb=vec3(.014,.018,.020);roughnessFactor=.05;totalEmissiveRadiance+=sk*f;}
      else if(c==42){diffuseColor.rgb=mix(vec3(.018),vec3(.075,.066,.052),dirt*.35);roughnessFactor=.92;}
      else if(c==43){diffuseColor.rgb=mix(b,vec3(.12,.10,.08),dirt*.35);roughnessFactor=.34;metalnessFactor=.85;}
      else if(c==44){diffuseColor.rgb=vec3(.010);roughnessFactor=.30;totalEmissiveRadiance+=sk*(.03+.5*pow(1.-nv,5.));}
      else if(c==45){diffuseColor.rgb=mix(vec3(.022),vec3(.10,.088,.07),dirt*.4);roughnessFactor=.78;}
      else if(c==46){diffuseColor.rgb=b;roughnessFactor=.13;metalnessFactor=.95;}
      else if(c==47){diffuseColor.rgb=vec3(.42,.45,.48);roughnessFactor=.10;metalnessFactor=.55;totalEmissiveRadiance+=sk*(.10+.6*pow(1.-nv,3.))+rGlow*0.;}
      else if(c==48){roughnessFactor=.16;diffuseColor.rgb=b*.8;totalEmissiveRadiance+=b*(.08+rNight*.7)+sk*(.05+.5*pow(1.-nv,4.));}
      else if(c==49){roughnessFactor=.95;}
      else if(c==60){diffuseColor.rgb=vec3(.02);totalEmissiveRadiance+=b*(1.1+rNight*6.);roughnessFactor=.4;}
      else{roughnessFactor=c==50?.55:c==53?.42:.88;}
      diffuseColor.a=gA9;}`;
  RU.auto=(m,inst)=>{m.alphaToCoverage=true;const was=inst?m.onBeforeCompile:null;m.onBeforeCompile=(s,r)=>{if(was)was(s,r);s.uniforms.rNight=RAUTO.night;
      s.vertexShader='attribute float aSurf;varying float vCs;varying vec3 vCo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCs=aSurf;vCo=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\nvarying float vCs;varying vec3 vCo;uniform float rNight;').replace('#include <normal_fragment_maps>',GL)};
    const k='auto'+(inst||0);m.customProgramCacheKey=()=>k;return m};
  for(const m of[VMAT,TRAFFICMAT,LIGHTMAT])m.userData.late=4;
  // the light of the street lamps is drawn after the ground, but before cars and people, so that it lies under their wheels and feet
  RAUTO.sort=(a,b)=>{const p=a.renderOrder+(a.material.userData.late||0),q=b.renderOrder+(b.material.userData.late||0);return a.groupOrder-b.groupOrder||p-q||a.program.id-b.program.id||a.material.id-b.material.id||a.z-b.z||a.id-b.id};
  if(CITYID!=='jerusalem')for(const D of[RC_NEAR,RC_FAR])D.pal[D.pal.indexOf('#f2c832')]='#eef0f0';
  RAUTO.night={value:0};RU.auto(VMAT);
  // the shader of the traffic keeps its paint and turning wheels, and gets the new surfaces
  TRAFFICMAT.onBeforeCompile=RAUTO0;RU.auto(TRAFFICMAT,1);
  // somebody sits at the wheel: the person one plays
  let drv=null;RAUTO.driver=(tilt,tk,who,on)=>{if(!drv){drv=makePerson(who||'boy');drv.g.traverse(o=>{o.castShadow=false})}if(drv.g.parent!==tilt)tilt.add(drv.g);drv.look(who||'boy');drv.sit();const s=tk.seat;drv.g.visible=!!s&&on;if(!s)drv.g.position.y=0;else{const q=drv.fig.q;drv.g.position.set(s[0],s[1]-.5*.93+Math.max(0,.86-(q.H-q.hip))*.8,s[2]);drv.g.scale.setScalar(.93)}};RAUTO.sits=on=>{if(drv&&drv.g.parent)drv.g.visible=on&&drv.g.position.y!==0};
}
