// weather.js: rain with puddles and umbrellas, a rainbow, and snow with snowmen
const WX={now:'sun',step:0,left:80,cloud:0,rain:0,snow:0,white:0,pud:0,bow:0,bowT:0};
let WXPLAN=[['sun',80],['rain',45],['sun',95],['snow',70]],WXNAMES={auto:'מזג אוויר',sun:'רק שמש',rain:'גשם',snow:'שלג'};
const SNOWU={value:0};
// snow lies on everything that looks up: a little on the roads, a lot on roofs, trees and grass
function snowy(m,road){
  const old=m.onBeforeCompile;
  m.onBeforeCompile=(s,r)=>{
    if(old)old(s,r);s.uniforms.uSnow=SNOWU;
    s.vertexShader='uniform float uSnow;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vColor=mix(vColor,vec3(.94,.97,1.),uSnow*smoothstep(.2,.68,normal.y)*${road?'(position.y<.06?.5:.93)':'.9'});`);
  };
  m.customProgramCacheKey=()=>'snow'+(road?1:0)+(m===TINTMAT?'t':m===TINTFAR?'f':m===TINTFADE?'x':m===TRAFFICMAT?'c':'');m.needsUpdate=true;
}
snowy(MAT,true);snowy(TINTMAT,false);snowy(TINTFAR,false);if(TINTFADE)snowy(TINTFADE,false);snowy(TRAFFICMAT,false);
let rainM,flakeM,bowM,snowmanM,brollyM,heroBrolly;const PUDS=[],PUDM=[],SNOWMEN=[];
const PUDMAT=new THREE.MeshBasicMaterial({color:'#9fc4e6',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),PUDRAIN={value:0};
PUDMAT.onBeforeCompile=s=>{
  Object.assign(s.uniforms,SKYU,{uR:PUDRAIN,uCam:SEAU.uCam});
  s.vertexShader='varying vec3 vQ;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvQ=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vQ;uniform float uR;uniform vec3 uCam;\n'+SKYGLSL+s.fragmentShader.replace('#include <encodings_fragment>',`
    vec2 c=vQ.xz*1.25,i=floor(c),f=fract(c)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),a=fract(sTime*1.3+h),d=length(f-vec2(h-.5,fract(h*7.)-.5)*.4),w=sin((d-a*.5)*42.)*smoothstep(.09,.0,abs(d-a*.5))*(1.-a)*uR*.3*step(.45,h);
    vec3 V=normalize(vQ-uCam),N=normalize(vec3(w*f.x*3.,1.,w*f.y*3.));float k=.35+.6*pow(1.-abs(V.y),3.);
    gl_FragColor.rgb=mix(vec3(.05,.07,.1),skyIn(reflect(V,N)),k);
    #include <encodings_fragment>`)};
function buildWeather(){
  const n=TOUCH?700:1300,f=TOUCH?600:1200,B=[46,24,46];
  const wrap=`vec3 wrap(vec3 p){vec3 b=vec3(46.,24.,46.);return mod(p-cam+b*.5,b)-b*.5+cam;}`;
  const p=new Float32Array(n*6),e=new Float32Array(n*2);
  for(let i=0;i<n;i++){const q=B.map(b=>Math.random()*b);p.set(q,i*6);p.set(q,i*6+3);e[i*2+1]=1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('end',new THREE.BufferAttribute(e,1));
  const U1={t:{value:0},cam:{value:new THREE.Vector3()},a:{value:0}};
  rainM=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:U1,transparent:true,depthWrite:false,
    vertexShader:`uniform float t;uniform vec3 cam;attribute float end;varying float vE;${wrap}
      void main(){vec3 q=wrap(position+vec3(t*3.,-t*27.,0.));float d=length(q.xz-cam.xz);q+=end*vec3(-.12,1.05,0.);vE=end;gl_Position=d<2.6?vec4(0.,0.,9.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader:'uniform float a;varying float vE;void main(){gl_FragColor=vec4(.86,.94,1.,a*(1.-vE*.8));}'}));
  const s=new Float32Array(f*3),r=new Float32Array(f);for(let i=0;i<f;i++){s.set(B.map(b=>Math.random()*b),i*3);r[i]=Math.random()}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(s,3));h.setAttribute('rnd',new THREE.BufferAttribute(r,1));
  const U2={t:{value:0},cam:{value:new THREE.Vector3()},a:{value:0},px:{value:1}};
  flakeM=new THREE.Points(h,new THREE.ShaderMaterial({uniforms:U2,transparent:true,depthWrite:false,
    vertexShader:`uniform float t,px;uniform vec3 cam;attribute float rnd;${wrap}
      void main(){vec3 q=wrap(position+vec3(sin(t*.8+rnd*40.)*1.2,-t*(2.2+rnd*1.6),cos(t*.7+rnd*30.)*1.2));float d=length(q.xz-cam.xz);vec4 v=viewMatrix*vec4(q,1.);gl_Position=d<2.6?vec4(0.,0.,9.,1.):projectionMatrix*v;gl_PointSize=px*(.1+rnd*.1)/max(.5,-v.z);}`,
    fragmentShader:'uniform float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(1.,1.,1.,a*smoothstep(.5,.3,d));}'}));
  for(const m of[rainM,flakeM]){m.userData.flat=true;m.frustumCulled=false;m.visible=false;m.renderOrder=3;scene.add(m)}
  bowM=new THREE.Mesh(moveGeo('rainbow'),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,fog:false,side:THREE.DoubleSide}));
  bowM.scale.set(29,24,1);bowM.frustumCulled=false;bowM.visible=false;scene.add(bowM);
  // puddles on the roads
  'abc'.split('').forEach((k,i)=>{const m=moveMany('puddle_'+k,32,PUDMAT);m.castShadow=false;m.visible=false;m.renderOrder=1;PUDM.push(m);
    for(let j=0;j<32;j++){let e;do e=pick(NET.edges);while(!e.car||e.quiet||e.t==='br'||e.len<20);const u=NET.at(e,rnd(6,e.len-6)),o=rnd(.15,.34)*e.w*(Math.random()<.5?-1:1),s=rnd(.9,1.7),q=u[0]-u[3]*o,c=u[1]+u[2]*o;PUDS.push({x:q,z:c,r:1.25*s,s,ry:rnd(0,6),m:i,i:j,cd:0})}});
  // snowmen on lawns, hidden until enough snow has fallen
  for(const b of blocks)if((b.type==='park'||b.type==='home'||b.type==='pond')&&SNOWMEN.length<30)for(let k=0;k<(b.type==='park'?3:1);k++)
    for(let q=0;q<40;q++){const [x,z]=lotAt(b,rnd(b.r[0]+2,b.r[1]-2),rnd(b.r[2]+2,b.r[3]-2));if(footBlocked(x,z,.3,1.2)||DOORS.some(d=>(d.x-x)**2+(d.z-z)**2<16))continue;SNOWMEN.push({x,z,s:rnd(.85,1.15),ry:rnd(-.8,.8)+(k%2?Math.PI:0)});break}
  SNOWMEN.push({x:PIERX-8,z:W+12,s:1.1,ry:0});
  snowmanM=moveMany('snowman',SNOWMEN.length,new THREE.MeshLambertMaterial({vertexColors:true}));snowmanM.visible=false;
  brollyM=moveMany('brolly',220,new THREE.MeshLambertMaterial({vertexColors:true}));for(let i=0;i<220;i++)brollyM.setColorAt(i,_wc.set('#ffffff'));brollyM.visible=false;brollyM.count=0;
}
const _wo=new THREE.Object3D(),_wc=new THREE.Color();let _whiteWas=-1;
function setWeather(k){if(WX.now==='rain'&&k==='sun')WX.bowT=38;WX.now=k}
function stepWeather(dt,mode,time,cam,inside,night,sun,hor){
  if(mode==='auto'){WX.left-=dt;if(WX.left<=0){WX.step=(WX.step+1)%WXPLAN.length;WX.left=WXPLAN[WX.step][1];setWeather(WXPLAN[WX.step][0])}}
  else if(mode!==WX.now)setWeather(mode);
  const to=(k,v,sp)=>{const d=v-WX[k];WX[k]+=Math.sign(d)*Math.min(Math.abs(d),dt*sp)},rain=WX.now==='rain',snow=WX.now==='snow';
  to('cloud',rain?.85:snow?.55:0,.22);to('rain',rain&&WX.cloud>.4?1:0,.3);to('snow',snow&&WX.cloud>.2?1:0,.3);
  to('white',snow&&WX.snow>.5?1:0,snow?.075:.06);to('pud',WX.rain>.4?1:0,WX.rain>.4?.09:.03);
  WX.bowT-=dt;to('bow',WX.bowT>0&&WX.rain<.3&&!rain&&!snow?1:0,.3);
  SNOWU.value=inside?0:WX.white;
  for(const [m,k] of[[rainM,'rain'],[flakeM,'snow']]){m.visible=!inside&&WX[k]>.02;if(m.visible){const u=m.material.uniforms;u.t.value=time;u.cam.value.copy(cam.position);u.a.value=WX[k]*(k==='rain'?.8:.95)*(1-night*.35);if(u.px)u.px.value=innerHeight*1.1*Math.min(devicePixelRatio||1,2)}}
  bowM.visible=!inside&&WX.bow>.01&&night<.6;
  if(bowM.visible){const l=Math.hypot(sun.x,sun.z)||1;bowM.material.opacity=WX.bow*.62*(1-night);bowM.position.set(cam.position.x-sun.x/l*400,-30,cam.position.z-sun.z/l*400);bowM.rotation.y=Math.atan2(sun.x,sun.z)}
  PUDRAIN.value=WX.rain;PUDMAT.opacity=Math.min(1,WX.pud*1.5)*.86;PUDMAT.color.copy(hor).lerp(_wc.set('#4f86c0'),.42);
  const pv=!inside&&WX.pud>.02;
  for(const m of PUDM)m.visible=pv;
  if(pv&&Math.abs(WX.pud-(WX._p||0))>.01){WX._p=WX.pud;for(const q of PUDS){_wo.position.set(q.x,.05,q.z);_wo.rotation.set(0,q.ry,0);_wo.scale.setScalar(q.s*(.25+.75*WX.pud));_wo.updateMatrix();PUDM[q.m].setMatrixAt(q.i,_wo.matrix)}for(const m of PUDM)m.instanceMatrix.needsUpdate=true}
  const wh=Math.max(0,Math.min(1,(WX.white-.35)/.5));snowmanM.visible=!inside&&wh>0;
  if(snowmanM.visible&&Math.abs(wh-_whiteWas)>.004){_whiteWas=wh;SNOWMEN.forEach((q,i)=>{_wo.position.set(q.x,q.z>W?0:.3,q.z);_wo.rotation.set(0,q.ry,0);_wo.scale.setScalar(q.s*Math.max(.01,wh));_wo.updateMatrix();snowmanM.setMatrixAt(i,_wo.matrix)});snowmanM.instanceMatrix.needsUpdate=true}
}
// an umbrella for everybody in the street
let _bn=0;
const brollyStart=()=>{_bn=0};
function brollyAt(x,y,z,col){if(_bn>=220)return;_wo.position.set(x,y,z);_wo.rotation.set(0,0,0);_wo.scale.setScalar(Math.min(1,WX.rain*1.6));_wo.updateMatrix();brollyM.setMatrixAt(_bn,_wo.matrix);brollyM.setColorAt(_bn++,col)}
function brollyEnd(){brollyM.count=_bn;brollyM.visible=_bn>0;if(_bn){brollyM.instanceMatrix.needsUpdate=true;brollyM.instanceColor.needsUpdate=true}}
