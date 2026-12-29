// real.js: the realistic look (Tuscany, the country north of Rome): photographed ground, light from the sky, two shadow pictures, haze, trees, grass.
// Loaded after country.js and before world.js, so that every material made later is already of the new kind.
const REAL=!!window.THREE&&START9.real;// chosen on the first screen
const RU={};let RLAYERS=['grass','moss','litter','soil','track','cliff','rock','mrock','barkp','barko','asphalt','plaster','tiles','stone','planks','marble','straw','jstone','ashlar','kotel','paving','shutter','cotton','denim','wool','linen','brick','slate','parquet','plankf','floort','check','wtile'];
// kinds of surface beside those of look.js: 9 plaster, 10 roof tiles, 11 wood, 12 rough stone, 13 rock, 14 smooth stone, 16 metal, 17 straw
const RSURF={};if(CITYID!=='jerusalem')RLAYERS=RLAYERS.filter(k=>!['jstone','kotel','paving','shutter'].includes(k));
if(REAL){
  const add=(n,...h)=>{for(const c of h)RSURF[c]=n};
  add(10,'#b8573a','#c4694a','#c9764a','#c0583a','#d98a62','#c98a4a','#e08a2f','#c98f5e','#d08a6a');
  add(11,'#a86f45','#7a4a2a','#7a4a2b','#6b4f34','#8a5a30','#b5762e','#6b4a34','#6a5a44','#5a4a38','#7a5a3f','#a87d4f','#7a5a42','#9a6233','#5a4a38');
  add(12,'#b8a98c','#cfc2a8','#c9b48c','#d8bf92','#dcb482','#e2c08e','#cfa878','#c49a68','#dcc9a0','#d9b98a','#e4c99c','#d8bd90','#c3a472','#a89c8c','#ddd2ba','#b89c6e','#a79f90','#d2b98c','#cbb98f','#dcc7a0');
  add(9,'#efc98c','#e3b06a','#f2d9b0','#e6cfa2','#ead7a4','#f3e2c2','#f3dba6','#e3b9a0','#f0d8a8','#dca468','#e9bf90','#ecd3a0','#e6d3ae','#f3dfc0','#fff3e6','#fff3dc');
  add(29,'#bfe8ff');add(14,'#fbf7ee','#fbf6ea','#ece4da','#f4efe4','#ece5d6','#e2dac8','#f7f2e6','#d9cdb8','#c9c2b4','#d9d2c2');
  add(17,'#e8c25a','#d3a840','#c79c3f','#f0d071','#e2bd55');
  add(1,'#a9bf68','#9db65c');add(16,'#8b949d','#c3ccd4','#b9c4c0','#2f3b4c');
  add(8,'#4f8a5b','#3f7f3c','#5da24a','#3f7a45','#79b84f','#8fa679','#7d9669','#4a8a48','#4f7a5a','#5a6f50','#6fbf4a','#8fbf62');
}
// Jerusalem is stone: 18 rough dressed blocks, 19 smooth stone, 20 the great blocks of the old walls, 21 slats of metal, 22 paving, 23 awnings, 24 flat roofs, 25 iron, 26 gold, 27 glazed tiles, 28 shop windows, 29 windows, 30 sun panels
const RH_CODES={'#f2d9b0':18,'#e3b9a0':23,'#e6d5b0':19,'#cbb487':18,'#bfe8ff':29,'#cfe8f3':28,'#5a4634':11,'#2a2d34':25,'#9fb0ae':21,'#d8d4ca':24,'#16233c':30,'#b8573b':10,'#3f7088':11,'#4a6a52':11,'#6d5a45':11,'#8a8f94':25,'#4f8a5c':8,'#b9d3dc':5},JERU=CITYID==='jerusalem';
if(REAL&&JERU){const add=(n,...h)=>{for(const c of h)RSURF[c]=n};
  add(18,'#f2d9b0','#e3b9a0','#ead9b4','#dfc897','#e2cfa4','#efd9a6','#dfc9a8','#e9e0cc','#ecccaa','#f0d8b8','#e9d6b2','#ecd8ad','#e6dcc0','#efdcb0','#f0d6a0','#f3d3a4','#e6dab6','#e4cf9f','#e9d8a6','#f0e2c0','#cdb582','#c9b38a','#b9a87f','#cdb888','#e3d2a6','#ead7a4','#f3dba6','#f3e2c2');
  add(19,'#f3e8cf','#f1e6cc','#dfe3cf','#fbf7ee','#f4efe4','#f7f0dc','#e2dac8','#d9cdb8');add(26,'#e9b94a','#f2b632');add(27,'#1f55c4','#4fb3cf','#2f7fc0','#2f55b8');add(8,'#7f9a5c','#8fa06c','#a3b27e','#8fae6a','#7f9a3f')}
// only houses, sights and things of the landscape get these surfaces, not people and cars
// 40 paint, 41 glass, 42 rubber, 43 rims, 44 shiny black, 45 dull black, 46 chrome, 47 head lamps, 48 tail lamps, 49 seats, 50 skin, 51 cloth, 53 plates, 56 dark glass, 60 light
const CAR_CODES={'#7f98a3':41,'#28343c':56,'#1d1e20':42,'#b4b8bd':43,'#aeb6bd':43,'#121315':44,'#26282b':45,'#d5d9dd':46,'#dfe8ee':47,'#a3121a':48,'#e8871e':48,'#2b2d31':49,'#474b52':49,'#d9a27c':50,'#33241a':51,'#5b7a94':51,'#c9c4b8':51,'#2f3b4c':51,'#f2c832':53,'#eef0f0':53,'#8a5f38':51,'#7a4a35':51,'#fffbe8':60,'#ff2a22':60,'#2a62ff':48,'#ff2a2a':48,'#e07a22':51};
// what the walls of sights and bridges are of, told from their colour: brick, dressed stone, metal
const _guess={},guessSurf=h=>{if(_guess[h]!==undefined)return _guess[h];const c=new THREE.Color(),q={};c.setStyle?c.set(h):0;const n=parseInt(h.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1)),H9=mx===mn?0:mx===r?((g-b)/(mx-mn)+6)%6/6:mx===g?((b-r)/(mx-mn)+2)/6:((r-g)/(mx-mn)+4)/6;
  return _guess[h]=(H9<.06||H9>.97)&&s>.25&&s<.62&&l>.28&&l<.62?31:H9>.04&&H9<.18&&s<.75&&l>.58||s<.12&&l>.62?19:s<.25&&l>.3&&l<=.62?14:H9>.22&&H9<.36&&s>.2&&s<.6&&l<.55?8:0};
// models that were packed tightly (pack_sight.py): inflates the bytes and turns them back into points, normals, colours and corners
function inflate(S,size){
  const out=new Uint8Array(size),LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  let ip=0,op=0,hold=0,n=0,last=0;const bits=k=>{while(n<k){hold|=S[ip++]<<n;n+=8}const v=hold&(1<<k)-1;hold>>>=k;n-=k;return v};
  // a table that tells code and length from the next 15 bits
  const table=L=>{const c=new Uint16Array(16),nx=new Uint16Array(16),T=new Uint16Array(32768);for(const l of L)c[l]++;c[0]=0;for(let i=1,k=0;i<16;i++){k=k+c[i-1]<<1;nx[i]=k}for(let s=0;s<L.length;s++){const l=L[s];if(!l)continue;let k=nx[l]++,r=0;for(let i=0;i<l;i++){r=r<<1|k&1;k>>=1}for(let i=r;i<32768;i+=1<<l)T[i]=s<<4|l}return T};
  let FL=null,FD=null;const get=T=>{while(n<15){hold|=(S[ip++]||0)<<n;n+=8}const e=T[hold&32767];hold>>>=e&15;n-=e&15;return e>>4};
  while(!last){last=bits(1);const t=bits(2);if(t===0){hold=0;ip-=n>>3;n=0;const l=S[ip]|S[ip+1]<<8;ip+=4;out.set(S.subarray(ip,ip+l),op);op+=l;ip+=l;continue}
    let A,B;if(t===1){if(!FL){const l=new Uint8Array(288);for(let i=0;i<288;i++)l[i]=i<144?8:i<256?9:i<280?7:8;FL=table(l);FD=table(new Uint8Array(30).fill(5))}A=FL;B=FD}
    else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,l=new Uint8Array(19),q=new Uint8Array(hl+hd);[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15].slice(0,hc).forEach(i=>l[i]=bits(3));const C=table(l);for(let i=0;i<q.length;){const s=get(C);if(s<16)q[i++]=s;else{const v=s===16?q[i-1]:0;let r=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);while(r--)q[i++]=v}}A=table(q.subarray(0,hl));B=table(q.subarray(hl))}
    for(;;){const s=get(A);if(s<256)out[op++]=s;else if(s===256)break;else{const l=LB[s-257]+bits(LX[s-257]),d=get(B),f=DB[d]+bits(DX[d]);for(let i=0;i<l;i++,op++)out[op]=out[op-f]}}}
  return out}
function unpackTight(L,size,text){
  const s=atob(text),z=new Uint8Array(s.length);for(let i=0;i<z.length;i++)z[i]=s.charCodeAt(i);const B=inflate(z,size);
  const dec=([o,n,m])=>{const p=new Int16Array(n*3),N=new Int8Array(n*3),a=new Uint8Array(n),I=new (n>65535?Uint32Array:Uint16Array)(m);
    for(let k=0;k<3;k++){let v=0;for(let i=0;i<n;i++){v+=B[o+i]|B[o+n+i]<<8;p[i*3+k]=v}o+=2*n}
    for(let k=0;k<3;k++){let v=0;for(let i=0;i<n;i++){v+=B[o+i];N[i*3+k]=v}o+=n}
    const c=B.slice(o,o+n);o+=n;let v=0;for(let i=0;i<n;i++){v=v+B[o+i]&255;a[i]=v*8}o+=n;let h=0;for(let i=0;i<m;i++){const q=h-(B[o+i]|B[o+m+i]<<8);I[i]=q;if(q>=h)h=q+1}return {p,n:N,c,a,i:I}};
  for(const D of L)for(const k in D.p)for(const g of['body','glow'])if(D.p[k][g])D.p[k][g]=dec(D.p[k][g]);return L}
const surfOf=(D,h)=>D.so&&D.so[h]!==undefined?D.so[h]:D.car?CAR_CODES[h]||40:REAL&&RSURF[h]===undefined&&!SURF[h]&&(D.sight||D===LM_NEAR||D===LM_FAR||(D===UB_NEAR||D===UB_FAR))?guessSurf(h):REAL&&RSURF[h]!==undefined&&(D.sight||D===KT_NEAR||D===KT_FAR||D===LM_NEAR||D===LM_FAR||typeof ST_NEAR!=='undefined'&&(D===ST_NEAR||D===ST_FAR)||D===UB_NEAR||D===UB_FAR||typeof PLACES_NEAR!=='undefined'&&(D===PLACES_NEAR||D===PLACES_FAR))?RSURF[h]:SURF[h]||0;

if(REAL){
  const V3=(x,y,z)=>{const v=new THREE.Vector3(x,y,z);v.clone=()=>v;return v},T9=t=>{t.clone=()=>t;return t};
  // values shared by all materials: they give themselves back when three.js copies the uniforms
  const shared={rSunD:V3(.5,.6,.3),rSunC:V3(3,2.6,2),rZen:V3(.1,.25,.7),rHor:V3(.6,.7,.8),rGnd:V3(.1,.1,.06),rGlow:V3(1,.8,.5),rFogC:V3(.6,.7,.8),rP:V3(.0012,0,0)/* haze, time, inside */,rCamW:V3(0,0,0),rWx:V3(0,0,0)/* wet, snow */,
    rA:T9(new THREE.Texture()),rN:T9(new THREE.Texture()),rLeafC:T9(new THREE.Texture()),rLeafD:T9(new THREE.Texture()),rShop:T9(new THREE.Texture()),rMap:T9(new THREE.Texture()),rHt:T9(new THREE.Texture())};
  for(const k in shared)RU[k]={value:shared[k]};
  for(const k in THREE.ShaderLib){const L=THREE.ShaderLib[k];if(L.uniforms)for(const q in shared)L.uniforms[q]={value:shared[q]}}
  const SC=THREE.ShaderChunk;
  // two models change places softly: one takes the points of a fine pattern that the other leaves. above 0: seen below f, otherwise from -f on; 0 is all of it
  RU.FADE='varying float vFd;void rFade(){if(vFd!=0.&&vFd<1.){float n=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(vFd>0.?n>=vFd:n<-vFd)discard;}}\n';
  RU.GLSL=`
  uniform vec3 rSunD,rSunC,rZen,rHor,rGnd,rGlow,rFogC,rP,rCamW,rWx;
  float rh1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*31.7);}
  float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(rh1(i),rh1(i+vec2(1.,0.)),f.x),mix(rh1(i+vec2(0.,1.)),rh1(i+vec2(1.,1.)),f.x),f.y);}
  float fb(vec2 p){return vn(p)*.53+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.2;}
  vec3 rSky(vec3 d){float t=max(d.y,0.),g=max(dot(d,rSunD),0.);vec3 c=mix(rHor,rZen,1.-exp(-t*3.4));c+=rGlow*(pow(g,5.)*.16+pow(g,42.)*.35)*(1.-t*.5);return c;}
  const float rBnc=1.;
  vec3 rAmb(vec3 n){vec3 up=mix(rHor,rZen,.42+.4*n.y);vec3 e=mix(rGnd,up,smoothstep(-1.,.75,n.y));e+=rGlow*.16*max(0.,dot(n,normalize(rSunD*vec3(1.,.25,1.))));e+=rBnc*(rSunC*max(rSunD.y,0.)*vec3(.135,.118,.092)+rHor*.16)*(1.-.45*max(n.y,0.));return e;}
  vec3 rRad(vec3 r,float k){vec3 a=rSky(normalize(vec3(r.x,abs(r.y)+.02+k*.25,r.z)));vec3 g=rGnd*1.2;return mix(mix(g,a,smoothstep(-.12-k*.5,.06+k*.5,r.y)),rAmb(r),k*k);}
  // what the grass is coloured like at a place: fresh, dry or golden
  vec3 rMeadow(vec2 p){float a=fb(p*.012+3.),b=fb(p*.05);vec3 c=mix(vec3(.062,.098,.018),vec3(.105,.128,.03),b);c=mix(c,vec3(.21,.175,.066),smoothstep(.5,.74,a*.72+b*.34));return c;}
  float rCloud(vec2 p){return mix(.42,1.,smoothstep(.34,.6,fb(p*.0052+vec2(rP.y*.004,rP.y*.0017))));}
  `;
  SC.common+='\n'+RU.GLSL+'\nfloat rAO=1.,rTr=0.;\n';
  // haze: thinner higher up, golden towards the sun
  SC.fog_pars_vertex='varying vec3 vFogW;';SC.fog_vertex='vFogW=(transpose(mat3(viewMatrix))*mvPosition.xyz);';SC.fog_pars_fragment='varying vec3 vFogW;';
  SC.fog_fragment='{float d=length(vFogW);vec3 v=vFogW/max(d,.01);float hh=max(rCamW.y+vFogW.y*.5,0.),f=1.-exp(-d*rP.x*exp(-hh*.011));float g=max(dot(v,rSunD),0.);vec3 fc=mix(rFogC,rSky(normalize(vec3(v.x,max(v.y,.03),v.z))),.35)+rGlow*pow(g,6.)*.12;gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,min(f,.97)*(1.-rP.z));}';
  // the sun: a sharp shadow picture near the player and a wide one for the whole valley
  const LF=SC.lights_fragment_begin,cutA=LF.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),cutB=LF.indexOf('#if ( NUM_RECT_AREA_LIGHTS');
  SC.lights_fragment_begin=LF.slice(0,cutA)+`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  directLight.direction=directionalLights[0].direction;directLight.color=directionalLights[0].color;directLight.visible=true;
  {float sh=1.;
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
   if(receiveShadow){vec3 q=vDirectionalShadowCoord[0].xyz;float k=smoothstep(.8,.97,max(abs(q.x-.5),abs(q.y-.5))*2.),a=1.,b=1.;
    if(k<1.)a=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
    if(k>0.)b=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
    sh=mix(a,b,k);}
  #endif
  #ifdef USE_FOG
   sh*=mix(rCloud(rCamW.xz+vFogW.xz),1.,rP.z);
  #endif
  directLight.color*=sh;}
  #ifdef REAL_LEAF
   {float w=dot(geometry.normal,directLight.direction),v=max(0.,dot(-geometry.viewDir,directLight.direction));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.05,1.1,.5)*directLight.color*(max(0.,.35-w)*.36+pow(v,5.)*.32)*rTr;}
  #endif
  #ifdef REAL_SKIN
   {float w=dot(geometry.normal,directLight.direction);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.95,.30,.17)*directLight.color*smoothstep(-.4,.05,w)*smoothstep(.5,.0,w)*.38*rTr;}
  #endif
  RE_Direct( directLight, geometry, material, reflectedLight );
  #ifdef REAL_LEAF
  reflectedLight.directSpecular*=.35;
  #endif
#endif
`+LF.slice(cutB);
  SC.lights_fragment_end=`
#if defined( RE_IndirectDiffuse )
  irradiance+=PI*rAmb(inverseTransformDirection(geometry.normal,viewMatrix));
#endif
#if defined( RE_IndirectSpecular )
  radiance+=rRad(inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix),material.specularRoughness);
  #ifdef CLEARCOAT
  clearcoatRadiance+=rRad(inverseTransformDirection(reflect(-geometry.viewDir,geometry.clearcoatNormal),viewMatrix),material.clearcoatRoughness);
  #endif
#endif
`+SC.lights_fragment_end;
  SC.aomap_fragment+='\nreflectedLight.indirectDiffuse*=rAO;reflectedLight.indirectSpecular*=rAO*rAO;';
  // every simple material becomes one with real light
  const Std=THREE.MeshStandardMaterial;
  const old=(rough)=>class extends Std{constructor(p={}){const {shininess,specular,...q}=p;super({roughness:rough,metalness:0,...q})}};
  THREE.MeshLambertMaterial=old(.86);THREE.MeshPhongMaterial=old(.38);

  // ---------- surfaces ----------
  const L=n=>Math.max(0,RLAYERS.indexOf(n))+'.';
  RU.SURFGLSL=`
  precision highp sampler2DArray;uniform sampler2DArray rA,rN;uniform sampler2D rMap,rHt,rLeafC,rShop;uniform float uPave;vec3 rEm=vec3(0.);const bool JER=${JERU};
  varying vec3 vWp,vOp,vOn,vOv;varying float vSurf,vWin,vHs;
  struct Lay{vec3 a;vec3 n;};
  Lay lay(float l,vec2 uv,vec2 dx,vec2 dy){Lay r;r.a=textureGrad(rA,vec3(uv,l),dx,dy).rgb;r.n=textureGrad(rN,vec3(uv,l),dx,dy).xyz;r.n.xy=r.n.xy*2.-1.;return r;}
  Lay mixL(Lay a,Lay b,float t){Lay r;r.a=mix(a.a,b.a,t);r.n=mix(a.n,b.n,t);return r;}
  float hb(float a,float b,float t){return clamp((t*2.-1.+(b-a)*.75+.12)/.24+.0,0.,1.);}
  vec3 bumpV(vec3 N,vec2 n,vec2 dx,vec2 dy,float k){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,N),r2=cross(N,px),T=r1*dx.x+r2*dy.x,B=r1*dx.y+r2*dy.y;float i=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return normalize(N+(T*n.x+B*n.y)*i*k);}
  const mat2 R1=mat2(.8,.6,-.6,.8);
  float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
  Lay grassL(vec2 p,vec2 dx,vec2 dy){Lay a=lay(${L('grass')},p*.31,dx*.31,dy*.31),b=lay(${L('moss')},R1*p*.23,R1*dx*.23,R1*dy*.23);float m=fb(p*.09);a=mixL(a,b,smoothstep(.38,.62,m+(b.n.z-a.n.z)*.2));vec3 t=rMeadow(p);float l=lum(a.a)/.085;a.a=mix(a.a,t*clamp(l,.25,2.4),.8);return a;}
  Lay asphaltL(vec2 p,vec2 dx,vec2 dy){Lay a=lay(${L('asphalt')},p*.41,dx*.41,dy*.41),b=lay(${L('asphalt')},R1*p*.13+.3,R1*dx*.13,R1*dy*.13);a.a=a.a*(.55+.9*clamp(lum(b.a)/.045,.2,1.6)*.5)*mix(1.7,2.7,fb(p*.07))*vec3(1.06,1.,.92);vec2 c=floor(p*vec2(.13,.1)+fb(p*.05)*.8);float h=rh1(c);if(h>.86){vec2 f=abs(fract(p*vec2(.13,.1)+fb(p*.05)*.8)-.5);float e=max(f.x,f.y);a.a*=mix(.62,.5+.2*h,smoothstep(.44,.47,e))*step(e,.485)+step(.485,e);}float cr=abs(vn(p*.55+vn(p*2.)*.5)-.5);a.a*=mix(.35,1.,smoothstep(.0,.012,cr+vn(p*.21)*.03-.012));return a;}
  `;
  // the open country: everything is mixed from distances to the roads and fields, with soft and broken edges
  const LANDFN=`
  void landS(inout vec3 col,inout vec3 N,inout float ro){
    vec2 p=vWp.xz,dx=dFdx(p),dy=dFdy(p),mu=(p-vec2(0.,${Z0}.))/2.+.5;vec4 M=texture2D(rMap,mu/vec2(textureSize(rMap,0))),Q=texture2D(rHt,mu/vec2(textureSize(rHt,0)));
    float far=length(vWp-rCamW),n1=vn(p*1.7),n2=vn(p*6.3),nz=(n1-.5)*.7+(n2-.5)*.3;
    float rd=M.y+nz*.34;Lay g;float rough=.95,ao=1.,k=1.1;if(rd<.12){g=grassL(p,dx,dy);
    // under trees: leaves and needles
    float tr=clamp(Q.w,0.,1.);if(tr>.02){Lay l=lay(${L('litter')},p*.42,dx*.42,dy*.42);l.a*=vec3(.8,.72,.62);g=mixL(g,l,hb(g.n.z,l.n.z,smoothstep(.1,.9,tr)*.8));ao*=1.-.35*tr;}
    // steep places show rock
    vec3 wn=normalize(inverseTransformDirection(N,viewMatrix));float st=smoothstep(.86,.74,wn.y);if(st>.01){Lay c=lay(${L('cliff')},p*.22,dx*.22,dy*.22);g=mixL(g,c,st);}
    // fields: soil between vines and olives, stubble under the wheat
    float fd=M.z+nz*1.2;if(fd>-1.){Lay s=lay(${L('soil')},p*.36,dx*.36,dy*.36);s.a*=vec3(1.05,.92,.78);float kd=Q.y;float gr=kd<1.5?smoothstep(.42,.6,fb(p*.33)):kd<2.5?smoothstep(.36,.58,fb(p*.24))*.85:.1;s=mixL(s,g,hb(s.n.z,g.n.z,gr*.9));g=mixL(g,s,hb(g.n.z,s.n.z,smoothstep(-1.,.6,fd)));}
    // dirt tracks with two ruts, and the stony shoulder of the roads
    float tk=M.x+nz*.55;if(tk>-1.3){Lay s=lay(${L('track')},p*.4,dx*.4,dy*.4);Lay s2=lay(${L('soil')},p*.3,dx*.3,dy*.3);s=mixL(s,s2,smoothstep(.35,.65,fb(p*.5)));s.a*=vec3(1.12,1.02,.86);float t=M.y>-.2?smoothstep(-1.15,-.1,tk)*.85:smoothstep(-.75,.35,tk);if(M.y<-.6)t*=1.-.62*smoothstep(1.35,2.3,M.x+nz*.9-.25*n2);g=mixL(g,s,hb(g.n.z,s.n.z,t));}
    }
    // asphalt
    if(rd>-.4){Lay a=asphaltL(p,dx,dy);float t=smoothstep(-.12,.1,rd);a.a*=mix(.72,1.,smoothstep(0.,1.3,rd));float dust=smoothstep(1.1,.0,rd)*n1;a.a=mix(a.a,vec3(.16,.125,.085),dust*.5);g=mixL(g,a,t);rough=mix(rough,.8,t);k=mix(k,.7,t);}
    float fk=1.-smoothstep(18.,85.,far);N=bumpV(N,g.n.xy,dx,dy,k*fk);col=g.a;ao*=.72+.42*g.n.z;rAO=ao;ro=rough;
    // rain fills the low places, snow lies on everything that is flat
    if(rWx.x>.01){float on=smoothstep(-.4,.1,max(M.y,M.x)),pd=smoothstep(.5,.66,fb(p*.23)+(.5-g.n.z)*.12)*on*rWx.x;col*=mix(1.,.55,rWx.x*(.5+.5*on));ro=mix(ro,.5,rWx.x*on);ro=mix(ro,.04,pd);col*=1.-.55*pd;N=normalize(mix(N,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,pd));}
    if(rWx.y>.01){float dr=smoothstep(1.4,.2,abs(M.y-1.9))*step(0.,M.y)*.75;float w=rWx.y*smoothstep(.25,.6,fb(p*.7)*.6+.45-dr*.5+(g.n.z-.5)*.2);col=mix(col,vec3(.72,.77,.84),clamp(w,0.,1.));}
  }`;
  // first the kind of surface says which picture it needs and how large; then the picture is read once; then every kind does its own colouring.
  // (A picture read in every branch would make the graphics card's compiler very slow.)
  const PROPFN=`
  void propS(inout vec3 col,inout vec3 N,inout float ro,inout float me){
    int s=int(vSurf+.5);if(s==16&&abs(vOn.y)>.9)s=14;vec3 n=normalize(vOn),an=abs(n),ox=dFdx(vOp),oy=dFdy(vOp);vec2 uv,dx,dy,p=vWp.xz,ex=dFdx(p),ey=dFdy(p);float far=length(vWp-rCamW);
    if(an.y>an.x&&an.y>an.z){uv=vOp.xz;dx=ox.xz;dy=oy.xz;}else if(an.x>an.z){uv=vOp.zy;dx=ox.zy;dy=oy.zy;}else{uv=vOp.xy;dx=ox.xy;dy=oy.xy;}
    float fk=1.-smoothstep(30.,130.,far),base=smoothstep(1.5,0.,vOp.y+vn(vOp.xz*3.+vOp.y)*.7)*step(an.y,.6),flat1=step(.6,n.y);
    bool turf=s==1&&an.y>=.45,road=s==2&&!(p.y>-16.&&uPave>.5)||s==7,cob=s==2&&!road,pav=s==22||JER&&s==3&&flat1>.5,two=turf||road||pav;
    if(turf||road||pav||cob||s==4){uv=p;dx=ex;dy=ey;}
    if(s==10&&an.y<.985){vec3 t=normalize(vec3(n.z,0.,-n.x)),b=normalize(cross(n,t));if(b.y<0.)b=-b;uv=vec2(dot(vOp,t),dot(vOp,b));dx=vec2(dot(ox,t),dot(ox,b));dy=vec2(dot(oy,t),dot(oy,b));}
    float l=${L('plaster')},k=.3,l2=0.,k2=.2,b=1.;
    if(turf){l=${L('grass')};k=.31;l2=${L('moss')};k2=.23;}else if(road){l=l2=${L('asphalt')};k=.41;k2=.13;}else if(cob){l=${L('stone')};k=.62;uv=R1*uv;dx=R1*dx;dy=R1*dy;}else if(pav){l=l2=${L('paving')};k=.42;k2=.13;b=.9;}
    else if(s==9)b=.8;else if(s==31){l=${L('brick')};k=.42;b=1.1;}else if(s==32){vec3 t=normalize(vec3(n.z,0.,-n.x)+vec3(1e-4,0.,0.)),bb=normalize(cross(n,t));if(bb.y<0.)bb=-bb;if(an.y<.985){uv=vec2(dot(vOp,t),dot(vOp,bb));dx=vec2(dot(ox,t),dot(ox,bb));dy=vec2(dot(oy,t),dot(oy,bb));}l=${L('slate')};k=.5;b=1.1;}else if(s==10){l=${L('tiles')};k=.46;b=1.15;}else if(s==11){l=${L('planks')};k=.8;}else if(s==12||s==13){l=${L('stone')};k=.36;b=1.15;}else if(s==18){l=${L('jstone')};k=.36;b=1.2;}else if(s==19){l=${L('ashlar')};k=.45;b=.6;}else if(s==20){l=${L('kotel')};k=.2;b=1.2;}
    else if(s==14||s==3){l=${L('marble')};k=.22;b=.7;}else if(s==17){l=${L('straw')};k=.75;b=1.3;}else if(s==21){l=${L('shutter')};k=.62;b=.9;}else if(s==23){l=${L('linen')};k=1.6;b=.5;}else if(s==1||s==4){l=${L('soil')};k=.4;}else b=0.;
    Lay a=lay(l,uv*k,dx*k,dy*k),a2=a;if(two)a2=lay(l2,R1*uv*k2+.3,R1*dx*k2,R1*dy*k2);
    float la=lum(a.a),lc=lum(col),h=a.n.z,f1=fb(uv*vec2(1.3,.35)+vHs*9.);
    if(turf){a=mixL(a,a2,smoothstep(.38,.62,f1*.6+.2+(a2.n.z-h)*.2));col=mix(a.a,rMeadow(p)*clamp(lum(a.a)/.085,.25,2.4),.8);ro=.95;}
    else if(road){vec3 c=a.a*(.55+.45*clamp(lum(a2.a)/.045,.2,1.6))*mix(1.7,2.7,f1)*vec3(1.06,1.,.92);if(s==7){float w=smoothstep(.28,.5,vn(p*9.)*.5+vn(p*2.3)*.5+.12);c=mix(c,col*.72*(.7+.3*h),w);}col=c;ro=.8;}
    else if(cob){col=mix(vec3(la),a.a,.35)*.42;rAO=.5+.5*h;ro=.8;}
    else if(pav){col=mix(col,vec3(.42,.36,.26),.45)*a.a/.115*mix(.72,1.15,lum(a2.a)/.12)*.8*mix(.82,1.05,f1);ro=.82;rAO=.6+.45*h;}
    else if(s==9){col*=mix(vec3(.66),a.a,.55)/.66*mix(.76,1.1,f1);col=mix(col,vec3(.13,.1,.065),base*.55);ro=.93;rAO=.92-.3*base;}
    else if(s==10){col=a.a*mix(vec3(1.),col/.2,.22)*mix(.75,1.15,f1);ro=.84;rAO=.55+.55*h;}
    else if(s==11){col*=a.a/.15*.8;col=mix(col,vec3(lum(col)),.25);ro=.8;}
    else if(s==12||s==13){col=mix(a.a,col*a.a/.24,.45)*mix(.8,1.1,f1);col=mix(col,vec3(.075,.08,.035),base*.45);ro=.92;rAO=.5+.55*h;}
    else if(s==18||s==20){vec3 g9=a.a/(s==18?.275:.115);col=mix(vec3(lc),col,.72)*mix(vec3(lum(g9)),g9,.6)*1.12*mix(.76,1.12,f1);col*=mix(vec3(1.),vec3(.81,.79,.76),smoothstep(.5,.8,vn(uv*vec2(1.7,.16)+3.)));col=mix(col,vec3(.12,.10,.07),base*.42);ro=.94;rAO=.74+.32*h;}
    else if(s==31){vec3 g9=a.a/.262;col*=mix(vec3(lum(g9)),g9,.45)*mix(.78,1.12,f1);col=mix(col,vec3(.10,.085,.07),base*.4);ro=.92;rAO=.62+.45*h;}
    else if(s==32){col=a.a*mix(vec3(1.),col/.12,.35)*1.05*mix(.75,1.15,f1);ro=.62;rAO=.6+.45*h;}
    else if(s==33){vec3 t=normalize(vec3(n.z,0.,-n.x)+vec3(1e-4,0.,0.));float q=abs(fract(dot(vOp,t)*1.75)-.5);col*=mix(.72,1.05,f1)*(1.-.45*smoothstep(.045,.02,q)*fk);ro=.42;me=.45;rAO=.9;}
    else if(s==36){float q=vn(vOp.xy*5.+vOp.z*4.)*.5+vn(vOp.zy*13.+vOp.x*9.)*.5;col*=.72+.5*q;ro=.88;rAO=.8+.2*n.y;}
    else if(s==19){col*=mix(vec3(la),a.a,.5)/.27*mix(.86,1.06,f1);ro=.86;rAO=.75+.3*h;}
    else if(s==14||s==3){col*=a.a/.72;col=mix(col,vec3(.15,.12,.08),base*.35);ro=.66;rAO=.75+.25*h;}
    else if(s==17){col=a.a*vec3(1.5,1.35,1.05);ro=.9;rAO=.45+.6*h;}
    else if(s==21){col=mix(vec3(.55,.56,.54),vec3(.34,.38,.36),step(.6,vHs))*(.45+.9*h)*mix(.8,1.05,f1);ro=.5;me=.25;}
    else if(s==23){float st=smoothstep(.45,.5,abs(fract(vOp.x*1.15)-.5)*2.);col=mix(col*.62,mix(vec3(.62,.58,.50),col*.62,step(.62,vHs)),st)*la/.32*mix(.72,1.08,f1);ro=.92;}
    else if(s==1||s==4){col=s==4?col*a.a/.13*.8:mix(a.a*.8,rMeadow(p),.45);ro=.95;}
    else if(s==24){col=vec3(.50,.47,.41)*mix(.62,1.08,f1)*mix(1.,.8,vn(p*5.));ro=.93;}
    else if(s==25){ro=.46;me=.55;col=mix(col,vec3(.10,.055,.035),smoothstep(.6,.8,f1)*.6);}
    else if(s==26){col=vec3(1.,.66,.20)*mix(.82,1.04,f1);ro=.28;me=.74;}
    else if(s==27){vec2 q=fract(uv*2.4)-.5;float d=length(q),f=smoothstep(.36,.33,d)-smoothstep(.24,.21,d)+smoothstep(.12,.09,d);col=mix(col*.55,vec3(.72,.74,.70),f*.75);col*=1.-.5*smoothstep(.47,.49,max(abs(q.x),abs(q.y)));ro=.18;}
    else if(s==30){vec2 q=fract(uv*vec2(5.,3.2));col=vec3(.012,.018,.04)+.05*step(.94,max(q.x,q.y));ro=.12;}
    else if(s==5){col=mix(vec3(.62,.7,.78),vec3(.35,.4,.45),f1);ro=.07;me=.62;rAO=.9;}
    else if(s==6){vec2 q=p;float t=rP.y;vec2 w=vec2(vn(q*.9+t*.7)-vn(q*.9+vec2(.4,0.)+t*.7),vn(q*.9-t*.6)-vn(q*.9+vec2(0.,.4)-t*.6))*.16+vec2(vn(q*.23+t*.3)-vn(q*.23+vec2(.3,0.)+t*.3),vn(q*.27-t*.2)-vn(q*.27+vec2(0.,.3)-t*.2))*.35;w*=1.-smoothstep(20.,260.,far)*.75;N=normalize((viewMatrix*vec4(normalize(vec3(w.x,1.,w.y)),0.)).xyz);col=vec3(.012,.04,.042);ro=.05;}
    else if(s==37){float t=rP.y,w=vn(p*1.6+t*.8)*.5+vn(p*2.7-t*.6)*.5,ca=pow(1.-abs(w*2.-1.),7.);vec2 g=abs(fract(p*1.6)-.5);col=mix(vec3(.02,.30,.40),vec3(.05,.45,.52),vn(p*.3))*(1.-.22*step(.46,max(g.x,g.y))*fk)+vec3(.10,.22,.20)*ca;ro=.07;vec2 wv=vec2(vn(p*1.9+t)-vn(p*1.9+vec2(.3,0.)+t),vn(p*1.9-t)-vn(p*1.9+vec2(0.,.3)-t))*.22;N=normalize((viewMatrix*vec4(normalize(vec3(wv.x,1.,wv.y)),0.)).xyz);}
    else if(s==8){vec2 c=fract(uv*.55);vec3 t=textureLod(rLeafC,(c*.8+.1+vec2(2.,0.))*.25,clamp(log2(far*.12),0.,6.)).rgb;float lt=lum(t)/.12;col=mix(col*lt*.6,t*t*2.2,.45);ro=.8;rAO=.45+.5*min(1.,lt);}
    else if(s==16){ro=.42;me=.7;col*=.6*mix(.8,1.1,vn(uv*7.));}
    else if(s==28||s==29){// a room behind the glass, seen in true depth
      vec3 v=normalize(vOv);bool zf=an.z>an.x;float px=zf?vOp.x:vOp.z,vx=zf?v.x:v.z,vz=max(.05,abs(zf?v.z:v.x)),dep=s==28?1.7:2.6,cw=s==28?3.:2.9,t=dep/vz,c0=floor(px/cw)*cw,hx=px+vx*t,hy=vOp.y+v.y*t,fl=s==28?0.:floor((vOp.y-.6)/3.2)*3.2+.6,tp=fl+(s==28?3.1:3.),shd=1.;
      if(hx<c0||hx>c0+cw){float tt=((vx>0.?c0+cw:c0)-px)/vx;shd=.45+.4*tt/t;hx=clamp(hx,c0+.01,c0+cw-.01);hy=vOp.y+v.y*tt;}if(hy>tp){shd*=.8;hy=tp-.02;}if(hy<fl){shd*=.5;hy=fl+.02;}
      float id=rh1(vec2(floor(px/cw)+vHs*91.,fl*3.+1.)),ce=floor((vSurf-28.)*33.333+.5);if(ce<.5)ce=vHs<.5?0.:4.;vec2 q=clamp(vec2((hx-c0)/cw,1.-clamp((hy-fl)/3.,0.,1.)),.004,.996);vec3 rm;
      if(s==28){rm=textureLod(rShop,vec2((mod(ce,4.)+q.x)*.25,(floor(ce/4.)+q.y)*.25),clamp(log2(far*.09),0.,5.)).rgb;rm*=rm*1.55*shd;rEm=rm*(1.15-.68*vWin);}
      else{rm=mix(vec3(.30,.25,.19),vec3(.22,.24,.26),id)*shd*(.5+.5*vn(vec2(hx*3.,hy*2.)+id*9.));float cu=step(.42,id)*smoothstep(.36,.30,abs(fract(px/cw*2.)-.5));rm=mix(rm,vec3(.62,.58,.50)*(.7+.3*sin(px*38.)),cu*.55);rEm=rm*(.34+vWin*(.6+1.6*step(.3,id))*vec3(2.6,1.75,.85));}
      col=vec3(.03);ro=.05;me=0.;N=normalize(N+(viewMatrix*vec4(vn(uv*1.3)-.5,vn(uv*1.3+5.)-.5,0.,0.)).xyz*.02);vec3 Rw=inverseTransformDirection(reflect(normalize(-vViewPosition),N),viewMatrix);float fr=(s==28?.13:.30)+.65*pow(1.-clamp(dot(normalize(vViewPosition),N),0.,1.),3.5);vec3 sk=rRad(Rw,.12);sk=mix(sk,rAmb(Rw)*.7,smoothstep(.16,-.05,Rw.y));rEm=rEm*(1.-fr)+sk*fr*.72;rAO=.0;}
    else{ro=.62;col*=.9+.14*vn(uv*2.);}
    if(b>0.)N=bumpV(N,a.n.xy,dx,dy,b*fk);
    if(rWx.y>.01&&s!=6)col=mix(col,vec3(.74,.79,.86),rWx.y*smoothstep(.35,.75,n.y)*smoothstep(.2,.5,vn(p*1.7)*.5+.3));
    if(rWx.x>.01&&(road||pav||cob||s==3||s==14)&&n.y>.7){ro=mix(ro,.16,rWx.x);col*=1.-.35*rWx.x;}
  }`;
  // v: 'land' the ground itself, 'mat' meshes, 'tint' instances with their own colours
  // fade: for the few that are just changing their model; the pattern would make all the others slow on a weak graphics card
  RU.dress=(m,kind,fade)=>{
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,SKYU,SEAU);if(kind==='tint')s.uniforms.uWin={value:GLOW.emissive};
      s.vertexShader='attribute float aSurf;varying vec3 vWp,vOp,vOn,vOv;varying float vSurf,vWin,vHs;\n'+(fade?'attribute float iF;varying float vFd;':'')+(kind==='tint'?'uniform vec3 uWin;attribute float aTint;attribute vec3 iA;attribute vec3 iB;attribute vec4 iC;\n':'')+s.vertexShader
        .replace('#include <color_vertex>',`#include <color_vertex>
          vWin=0.;vSurf=aSurf;${fade?'vFd=iF;':''}${kind==='tint'?`
          if(aTint>3.5){vWin=iC.w*max(uWin.r,max(uWin.g,uWin.b));if(aTint<4.5)vColor=mix(vColor,uWin/max(vWin,.001),vWin);if(vWin>.4&&aSurf<27.5)vSurf=0.;}
          else if(aTint>2.5)vColor*=iC.xyz;else if(aTint>1.5){vColor*=iB;if(aSurf<.5)vSurf=9.;}else if(aTint>.5){vColor*=iA;if(aSurf<.5)vSurf=9.;}`:''}`)
        .replace('#include <project_vertex>',`#include <project_vertex>
          {vec4 w=vec4(transformed,1.);vOn=normal;vOp=position;vHs=0.;vOv=vec3(0.,0.,1.);
          #ifdef USE_INSTANCING
          w=instanceMatrix*w;vOp*=length(instanceMatrix[0].xyz);vHs=fract(sin(dot(instanceMatrix[3].xz,vec2(12.99,78.23)))*4375.85);
          #endif
          vWp=(modelMatrix*w).xyz;
          #ifdef USE_INSTANCING
          vOv=(vWp-rCamW)*mat3(instanceMatrix);
          #endif
          }`);
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\n'+(fade?RU.FADE:'')+RU.SURFGLSL+(kind==='land'?LANDFN:'')+PROPFN)
        .replace('#include <clipping_planes_fragment>',fade?'rFade();':'')
        .replace('#include <normal_fragment_maps>',`${kind==='land'?'if(vWp.z<-23.&&(vSurf<.5||vSurf<4.5))landS(diffuseColor.rgb,normal,roughnessFactor);else ':''}propS(diffuseColor.rgb,normal,roughnessFactor,metalnessFactor);
          totalEmissiveRadiance+=vSurf>27.5&&vSurf<29.5?rEm:diffuseColor.rgb*vWin*2.6;`);
    };
    m.customProgramCacheKey=()=>'real'+kind+(fade?'fade':'');return m;
  };
  // replaces the shading of look.js
  lookGround=(m,tinted)=>{RU.dress(m,tinted?'tint':'mat')};
  lookShiny=(m,k)=>{// car paint: a clear coat over the colour; dark parts stay dull, glass is glass
    m.onBeforeCompile=chain(m.onBeforeCompile,s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`
      {float gl=step(.9,vColor.b)*step(.75,vColor.g)*step(vColor.r,.82),dk=1.-smoothstep(.03,.12,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));roughnessFactor=mix(mix(.2,.75,dk),.06,gl);metalnessFactor=gl*.6;diffuseColor.rgb=mix(diffuseColor.rgb*.92,vec3(.45,.52,.6),gl);rAO=.95;}`)})};
}

if(REAL)for(const f of[...START9.REALPARTS,...(['pa','ny','bp','ln'].includes(CITY.c)?['rcl_'+CITY.c]:[]),'rs_'+(CITY.c||'ad'),'rc_'+(CITY.c||'ad')])document.write('<script src="js/'+f+'.js"><\/script>');
