// look.js: how everything is lit and shaded. Loaded right after three.js, before any material is made
// ---------- light is added up in linear space and brought back with a film curve ----------
if(window.THREE){
  const SC=THREE.ShaderChunk,SL=THREE.ShaderLib,cut=(k,...w)=>{for(const x of w)SL[k].fragmentShader=SL[k].fragmentShader.replace(`#include <${x}>`,'')};
  SC.color_fragment+='\ndiffuseColor.rgb*=diffuseColor.rgb;';
  SC.emissivemap_fragment+='\ntotalEmissiveRadiance*=totalEmissiveRadiance;';
  SC.tonemapping_pars_fragment=SC.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 c){
    c*=toneMappingExposure;c=(c*(2.35*c+.03))/(c*(2.2*c+.62)+.13);
    float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,1.04);// a little more colour
    c*=mix(vec3(.94,.98,1.07),vec3(1.03,1.0,.96),smoothstep(.0,.55,l));// cool shadows, warm light
    return clamp(c,0.,1.);}`);
  // things without light (signs, markers, rooms, glows) keep exactly the colour they were painted with
  cut('basic','tonemapping_fragment');cut('points','tonemapping_fragment');cut('sprite','tonemapping_fragment','encodings_fragment');
}
// ---------- what shiny things reflect: a simple sky, horizon and ground ----------
const SKYU={sTop:{value:new THREE.Color('#58aef5')},sHor:{value:new THREE.Color('#cfeeff')},sGnd:{value:new THREE.Color('#6d7f6a')},sSun:{value:new THREE.Vector3(0,1,0)},sSunC:{value:new THREE.Color('#ffffff')},sTime:{value:0},sWet:{value:0},sTex:{value:null}};
const SKYGLSL=`uniform vec3 sTop,sHor,sGnd,sSun,sSunC;uniform float sTime,sWet;uniform sampler2D sTex;
  vec3 skyIn(vec3 r){vec3 c=r.y>0.?mix(sHor,sTop,pow(r.y,.6)):mix(sHor*.75,sGnd,min(1.,-r.y*5.));c*=c;return c+sSunC*pow(max(0.,dot(r,sSun)),220.)*3.;}
`;
{
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='rgb(128,128,128)';x.fillRect(0,0,512,512);
  const t=SKYU.sTex.value=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
  // three grey pictures from Blender become one: red grass, green asphalt, blue soft spots
  Promise.all(['grass','asphalt','noise'].map(k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=LOOKPICS[k]}))).then(im=>{
    const d=im.map(i=>{x.drawImage(i,0,0);return x.getImageData(0,0,512,512).data}),o=x.createImageData(512,512);
    for(let i=0;i<o.data.length;i+=4){o.data[i]=d[0][i];o.data[i+1]=d[1][i];o.data[i+2]=d[2][i];o.data[i+3]=255}x.putImageData(o,0,0);t.needsUpdate=true}).catch(()=>{});
}
// kinds of surface, by the colour of the model: 1 grass, 2 asphalt, 3 stone, 4 sand, 5 glass, 6 water, 7 road paint
const SURF={'#82cc66':1,'#7cc36b':1,'#86d06a':1,'#5d9a4c':1,'#77ad55':1,'#94b85f':1,'#717d8a':2,'#5f6b78':2,'#e2dac8':3,'#f7f2e6':3,'#c9c2b4':3,'#e6dfcf':3,'#ece5d6':3,'#f0e2c4':3,'#a9b0b8':3,'#8fb8e8':3,'#7aa5dc':3,'#b8aea0':3,
  '#f6dfa4':4,'#d3b377':4,'#f0dca8':4,'#eddcae':4,'#ecd08c':4,'#bfe8ff':5,'#a9dcf7':5,'#bfe6ff':5,'#45c4ea':6,'#3a93d4':6,'#8fe3f2':6,'#59c8ee':6,'#f1f1f1':7,
  '#4fae5b':8,'#74c96b':8,'#2f8f57':8,'#ffb3cf':8,'#ffd0e0':8,'#2f7d32':8};// 8 leaves
// richer greens and calmer stone than the flat colours of the models
const REPAINT={'#ff5d73':'#f4434a','#e23b56':'#cc2a35','#82cc66':'#6fa651','#7cc36b':'#6c9e50','#86d06a':'#6fa651','#717d8a':'#767b83','#e2dac8':'#cdbfa6','#f7f2e6':'#e2d8c4','#e6dfcf':'#d6cab2','#c9c2b4':'#bdb3a2','#4fae5b':'#4f9a45','#74c96b':'#78ae50','#2f8f57':'#357d48','#2f7d32':'#437b36','#5d9a4c':'#5f8f50','#77ad55':'#659452','#94b85f':'#6d9853','#f6dfa4':'#ecd3a0','#f0dca8':'#e6d09f'};
const paintOf=h=>REPAINT[h]||h;
// the season colours the leaves (each tree its own way) and the lawns; seasons.js sets it
const SEAU={uSeaA:{value:new THREE.Color('#ffffff')},uSeaB:{value:new THREE.Color('#ffffff')},uSeaC:{value:new THREE.Color('#ffffff')},uSeaK:{value:0},uGrass:{value:new THREE.Vector3(1,1,1)},uPave:{value:0},uCam:{value:new THREE.Vector3()}};// uCam: three.js does not give simple materials the place of the camera
// adds world-space ground detail, walls that are not perfectly even, and glass and water that mirror the sky
function lookGround(m,tinted,far){
  m.onBeforeCompile=chain(m.onBeforeCompile,s=>{
    Object.assign(s.uniforms,SKYU,SEAU);
    s.vertexShader='attribute float aSurf;varying float vSurf;varying float vSea;varying vec3 vWp;varying vec3 vWn;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wpL=vec4(transformed,1.);vec3 wnL=normal;
      #ifdef USE_INSTANCING
      wpL=instanceMatrix*wpL;wnL=mat3(instanceMatrix)*wnL;
      #endif
      vWp=(modelMatrix*wpL).xyz;vWn=mat3(modelMatrix)*wnL;vSurf=${tinted?'(aTint>3.5&&aSurf>4.5&&aSurf<5.5)?5.*(1.-iC.w):aSurf':'aSurf'};vSea=-1.;${tinted?`
      #ifdef USE_INSTANCING
      if(aTint>.5&&aTint<2.5)vSea=fract(sin(dot(instanceMatrix[3].xz,vec2(12.99,78.23)))*4375.85);
      #endif`:''}`);
    s.fragmentShader='varying float vSurf;varying float vSea;varying vec3 vWp;varying vec3 vWn;uniform vec3 uSeaA,uSeaB,uSeaC,uGrass;uniform float uSeaK,uPave;uniform vec3 uCam;\n'+SKYGLSL+s.fragmentShader.replace('#include <color_fragment>',`
      {
        float up=smoothstep(.45,.8,vWn.y);
        if(vSurf>7.5){${far?'':'vec2 q=vWp.xy+vWp.zz*vec2(.7,.31);vec3 t=texture2D(sTex,q*.42).rgb;diffuseColor.rgb*=mix(vec3(.62,.7,.66),vec3(1.24,1.2,1.05),t.r)*(.9+.22*t.b);'}}
        else if(vSurf>.5&&vSurf<4.5&&up>0.||vSurf>6.5){
          vec3 t=${far?'vec3(.5)':'texture2D(sTex,vWp.xz*(vSurf<1.5?.27:vSurf<2.5?.42:vSurf<3.5?.36:.13)).rgb'};float big=texture2D(sTex,vWp.xz*.0115).b;vec3 k;
          if(vSurf<1.5){float n=t.r;k=mix(vec3(.46,.56,.5),vec3(1.12,1.16,1.),n)*mix(vec3(.8,.92,.95),vec3(1.1,1.03,.88),big)*uGrass;}
          else if(vSurf<2.5){k=vec3(.72+.5*t.g)*(.86+.28*big);
            ${far?'':`if((vWp.z>-16.?uPave:0.)>.5){float near=1.-smoothstep(12.,44.,length(vWp-uCam));if(near>.01){vec2 s;// cobbles: straight rows, or the fans of Paris
              if((vWp.z>-16.?uPave:0.)<1.5){s=vWp.xz*vec2(2.3,1.75);s.x+=.5*mod(floor(s.y),2.);}
              else{vec2 p=vWp.xz*.72;p.x+=.5*mod(floor(p.y),2.);vec2 c=vec2(fract(p.x)-.5,fract(p.y)+.12);s=vec2(atan(c.x,c.y)*4.6,length(c)*4.4);}
              vec2 f=abs(fract(s)-.5);float j=1.-smoothstep(.38,.5,max(f.x,f.y)),h=fract(sin(dot(floor(s),vec2(12.9,78.2)))*4375.5);k*=mix(1.,(.72+.31*j)*(.88+.24*h),near);}}`}}// darker along the kerb and where the wheels run
          else if(vSurf<3.5)k=vec3(.86+.16*t.g+.14*(t.b-.5))*(.9+.2*big);
          else if(vSurf<4.5)k=(.9+.24*(t.b-.5))*(.93+.07*sin(vWp.x*2.1+sin(vWp.z*1.3)*1.6+t.b*5.))*mix(vec3(.93,.92,.95),vec3(1.05,1.04,1.),big);
          else k=vec3(.72+.42*t.g);
          diffuseColor.rgb*=mix(vec3(1.),k,vSurf>6.5?1.:up);
        }${far?'':'else if(vSurf<.5&&up<.4)diffuseColor.rgb*=.93+.14*texture2D(sTex,vec2(vWp.x+vWp.z,vWp.y)*.06).b;'}
      }
      vec3 leafK=diffuseColor.rgb;
      #include <color_fragment>
      if(vSurf>7.5&&vSea>=0.&&vSea<uSeaK){float r=vSea/max(uSeaK,.01);vec3 t=r<.36?uSeaA:r<.7?uSeaB:uSeaC;float l=dot(vColor,vec3(.33,.5,.17))/.5;t=leafK*t*min(l,1.35);
        diffuseColor.rgb=mix(diffuseColor.rgb,t*t,1.-smoothstep(.78,.9,min(vColor.r,min(vColor.g,vColor.b))));}`)
      .replace('#include <tonemapping_fragment>',`
      if(vSurf>4.5&&vSurf<6.5){
        vec3 V=normalize(vWp-uCam),N=normalize(vWn);
        if(vSurf>5.5&&N.y>.5){// two layers of ripples that drift over each other
          float cf=min(1.,30./length(vWp-uCam)),a=texture2D(sTex,vWp.xz*.021+vec2(sTime*.006,sTime*.003)).b,b=texture2D(sTex,vWp.zx*.057-vec2(sTime*.009,-sTime*.005)).b,c=texture2D(sTex,vWp.xz*.17+vec2(-sTime*.02,sTime*.017)).b;
          N=normalize(N+vec3((a-.5)*.5+(c-.5)*.34*cf+sin(vWp.x*1.9+sTime*1.6)*.02*cf,0.,(b-.5)*.5+(c-.5)*.3*cf+sin(vWp.z*2.2+sTime*1.3)*.02*cf));gl_FragColor.rgb*=.82+.36*a;}
        else N=normalize(N+vec3(sin(vWp.y*2.1+vWp.x*.7),0.,cos(vWp.y*1.7+vWp.z*.6))*.02);
        float f=.3+.6*pow(1.-abs(dot(V,N)),3.);gl_FragColor.rgb=mix(gl_FragColor.rgb,skyIn(reflect(V,N))*.95,vSurf<5.5?f*smoothstep(4.5,5.,vSurf):.1+.62*pow(1.-abs(dot(V,N)),2.6));
      }
      if(sWet>.01&&(vSurf>1.5&&vSurf<3.5||vSurf>6.5&&vSurf<7.5)&&vWn.y>.7){vec3 V=normalize(vWp-uCam);float g=texture2D(sTex,vWp.xz*.03).b,f=(.05+.55*pow(1.-abs(V.y),3.))*mix(.55,1.,smoothstep(.25,.75,g))*.8*sWet;gl_FragColor.rgb=mix(gl_FragColor.rgb*(1.-.3*sWet),skyIn(reflect(V,vec3(0.,1.,0.))),f);}
      #include <tonemapping_fragment>`);
  });
}
// polished paint: a clear coat that mirrors the sky at the edges, and windows that mirror it more
function lookShiny(m,k){
  m.onBeforeCompile=chain(m.onBeforeCompile,s=>{
    Object.assign(s.uniforms,SKYU);
    s.vertexShader='varying vec3 vWp2;varying vec3 vWn2;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wpL=vec4(transformed,1.);vec3 wnL=objectNormal;
      #ifdef USE_INSTANCING
      wpL=instanceMatrix*wpL;wnL=mat3(instanceMatrix)*wnL;
      #endif
      vWp2=(modelMatrix*wpL).xyz;vWn2=mat3(modelMatrix)*wnL;`);
    s.fragmentShader='varying vec3 vWp2;varying vec3 vWn2;\n'+SKYGLSL+s.fragmentShader.replace('#include <color_fragment>','float glassy=step(.9,vColor.b)*step(.75,vColor.g)*step(vColor.r,.82);\n#include <color_fragment>').replace('#include <tonemapping_fragment>',`
      {vec3 V=normalize(vWp2-cameraPosition),N=normalize(vWn2);float f=mix(${k.toFixed(3)}+.34*pow(1.-abs(dot(V,N)),3.5),.45+.45*pow(1.-abs(dot(V,N)),2.),glassy);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,skyIn(reflect(V,N)),f);}
      #include <tonemapping_fragment>`);
  });
}
const chain=(a,b)=>(s,r)=>{if(a)a(s,r);b(s,r)};

// ---------- soft shade on the ground under houses, trees, cars and people ----------
const SHADETEX=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createImageData(64,64);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){const f=v=>{const q=Math.abs(v-31.5)/31.5;return q<.62?1:Math.max(0,1-(q-.62)/.38)},a=f(i)*f(j);d.data[(j*64+i)*4+3]=255*a*a*(3-2*a)}
  x.putImageData(d,0,0);return new THREE.CanvasTexture(c)})();
const shadeMat=o=>new THREE.MeshBasicMaterial({map:SHADETEX,color:'#0d1a33',transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const SHADEGEO=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
let shadeM,shadeMove,_sn=0;const _sq=new THREE.Quaternion(),_sv=new THREE.Vector3(),_ss=new THREE.Vector3(),_sm=new THREE.Matrix4(),_sy=new THREE.Vector3(0,1,0);
function buildShades(scene){
  const L=[],R={lamp:1.1,tlight:1.3,bench:0,mailbox:.9,hydrant:1,palm:1.6,flowerbed:0,fence:0,buoy:0,rocks:4};
  for(const t in PROPS)for(const o of PROPS[t]){
    const s=o.s,y=o.y0;let w=0,d=0;
    if(HOUSESIZE[t]){w=HOUSESIZE[t][0]*s+2.6;d=HOUSESIZE[t][1]*s+2.6}else if(t.startsWith('rh_')){const q=PLAN.mods[t.slice(3)];w=q.w+2.4;d=q.d+2.6}else if(t==='tw_base')w=d=30;else if(t.startsWith('tree'))w=d=3.6*s;else if(t==='pine')w=d=3.4*s;else if(t==='bench'||t==='planter'){w=3;d=1.5}else if(t==='cafe')w=d=3.4;else if(t==='stall'){w=3.8;d=2.6}else if(t==='fence'){w=3.9;d=.8}else if(t.startsWith('parasol'))w=d=0;else w=d=(R[t]||0)*s;
    if(!w)continue;L.push([o.x,Math.max(.27,Math.min(y,.33))+.035,o.z,w,d,o.ry]);
  }
  shadeM=new THREE.InstancedMesh(SHADEGEO,shadeMat(.55),L.length);shadeM.userData.lay=true;L.forEach(([x,y,z,w,d,ry],i)=>shadeM.setMatrixAt(i,_sm.compose(_sv.set(x,y,z),_sq.setFromAxisAngle(_sy,ry),_ss.set(w,1,d))));
  shadeMove=new THREE.InstancedMesh(SHADEGEO,shadeMat(.6),260);shadeMove.userData.lay=true;
  for(const m of[shadeM,shadeMove]){m.frustumCulled=false;m.renderOrder=0;scene.add(m)}
}
const shadeStart=()=>{_sn=0};
function shadeAt(x,y,z,w,d,rot){if(_sn>=260)return;shadeMove.setMatrixAt(_sn++,_sm.compose(_sv.set(x,y+.045,z),_sq.setFromAxisAngle(_sy,rot),_ss.set(w,1,d)))}
function shadeEnd(){shadeMove.count=_sn;shadeMove.visible=_sn>0;shadeMove.instanceMatrix.needsUpdate=true}

// ---------- clouds from Blender, far behind the hills ----------
let cloudM=null;const CLOUDCOL=new THREE.Color();
function buildClouds(scene){
  const im=new Image(),t=new THREE.Texture(im);im.onload=()=>{t.needsUpdate=true};im.src=LOOKPICS.clouds;t.generateMipmaps=true;
  const n=34,p=[],u=[],ix=[],q=k=>{const v=Math.sin(k*91.7)*43758.5;return v-Math.floor(v)};
  for(let i=0;i<n;i++){
    const a=i/n*6.283+q(i)*.22,r=820+q(i+50)*110,el=.055+Math.pow(q(i+99),1.6)*.42,w=(150+q(i+7)*170)*(el<.14?1.1:.95),h=w*.5,k=Math.floor(q(i+23)*4),fl=q(i+61)<.5,
      cx=Math.cos(a)*r,cz=Math.sin(a)*r,y=r*el,tx=-Math.sin(a)*w/2,tz=Math.cos(a)*w/2,u0=(k%2)*.5+.004,u1=u0+.492,v1=1-(k>>1)*.5-.006,v0=v1-.488,b=p.length/3;
    p.push(cx-tx,y,cz-tz,cx+tx,y,cz+tz,cx+tx*.96,y+h,cz+tz*.96,cx-tx*.96,y+h,cz-tz*.96);u.push(fl?u1:u0,v0,fl?u0:u1,v0,fl?u0:u1,v1,fl?u1:u0,v1);ix.push(b,b+1,b+2,b,b+2,b+3);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);
  cloudM=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide}));cloudM.userData.flat=true;cloudM.renderOrder=-1;cloudM.frustumCulled=false;scene.add(cloudM);
}
// ---------- halos around lamps at night ----------
let haloM=null;
function buildHalos(scene,list){
  const p=[];const o=(CITY.lampOut||0)*.707;for(const [x,z,ox,oz] of list)p.push(x+ox*o,SW+5.05+H(x,z),z+oz*o);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  haloM=new THREE.Points(g,new THREE.PointsMaterial({map:GLOWTEX,color:'#ffcf8a',size:6.5,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));haloM.frustumCulled=false;haloM.visible=false;haloM.userData.flat=true;scene.add(haloM);
}
// ---------- real tufts of grass around the camera ----------
const TUFTN=TOUCHDEV()?700:1500,TUFTR=30;let tuftM=null,LAWN=null,_tx=1e9,_tz=1e9;const TUFTU={value:0};
function TOUCHDEV(){return matchMedia('(hover:none),(pointer:coarse)').matches}
function buildTufts(scene){
  // lawns are the inside of the house blocks, away from walls, paths and pavements
  const paths=blocks.filter(b=>b.path).map(b=>[...b.path,b.type==='mark'?5:2.6]);
  LAWN=(x,z)=>{if(paths.some(([a,b,c,d,w])=>{const l=(c-a)**2+(d-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l));return (x-a-(c-a)*t)**2+(z-b-(d-b)*t)**2<w*w}))return false;if(NET.streetD(x,z)>-.5||z>W-4||RIVER&&RIVER.has(x,z,4))return false;const b=blockAt(x,z);if(b?!(b.type==='home'||b.type==='park'||b.type==='pond'):yardAt(x,z))return false;
    if(wallsAt(x,z).some(c=>_in(c,x,z,.25)))return false;return !DOORS.some(d=>(d.x-x)**2+(d.z-z)**2<4)};
  const names=['tuft_a','tuft_b','tuft_c','tuft_d'],pal=palOf(TUFTS),mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  mat.onBeforeCompile=s=>{s.uniforms.uT=TUFTU;s.uniforms.uSnow=typeof SNOWU!=='undefined'?SNOWU:{value:0};
    s.vertexShader='uniform float uT,uSnow;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 root=instanceMatrix[3].xyz;float hh=position.y;vColor*=mix(.55,1.12,clamp(hh*2.6,0.,1.));vColor=mix(vColor,vec3(.94,.97,1.),uSnow*.85);
      transformed.x+=(sin(uT*1.9+root.x*.5+root.z*.3)*.16+sin(uT*3.7+root.z)*.05)*hh;`)};
  tuftM=names.map((k,i)=>{const m=new THREE.InstancedMesh(unpack(TUFTS,TUFTS.p[k],pal),mat,i<2?TUFTN/2:TUFTN/9|0);m.frustumCulled=false;m.count=0;m.receiveShadow=true;scene.add(m);return m});
}
const _h2=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
// the grass around the camera is laid anew when the camera has moved, a few rows in every frame, so that the picture never halts
let _tj=null;const _tm9=[];
function updateTufts(cam,show){
  for(const m of tuftM)m.visible=show;if(!show)return;
  const p=cam.position,st=.62;
  if(!_tj){if((p.x-_tx)**2+(p.z-_tz)**2<9)return;const far=(p.x-_tx)**2+(p.z-_tz)**2>900;_tx=p.x;_tz=p.z;_tj={x:p.x,z:p.z,j:Math.floor((p.z-TUFTR)/st),n:tuftM.map(()=>0),far}}
  const J=_tj,i0=Math.floor((J.x-TUFTR)/st),i1=Math.ceil((J.x+TUFTR)/st),j1=Math.ceil((J.z+TUFTR)/st),t0=performance.now();
  tuftM.forEach((m,k)=>{if(!_tm9[k])_tm9[k]=new Float32Array(m.instanceMatrix.array.length)});
  for(;J.j<=j1;J.j++){
    if(!J.far&&performance.now()-t0>1.3)return;const j=J.j;
    for(let i=i0;i<=i1;i++){
      const r=_h2(i,j),x=(i+_h2(i+9,j))*st,z=(j+_h2(i,j+9))*st,d=Math.hypot(x-J.x,z-J.z);if(d>TUFTR||r>.95-d/TUFTR*.55||!LAWN(x,z))continue;
      const k=_h2(i+31,j+7),q=k<.46?0:k<.93?1:k<.967?2:3;if(J.n[q]*16>=_tm9[q].length)continue;const s=(.8+_h2(j,i)*.75)*(1-Math.max(0,d/TUFTR-.6)*2);if(s<.1)continue;
      _sm.compose(_sv.set(x,.3+(z<0?landH(x,z)-.27:0),z),_sq.setFromAxisAngle(_sy,r*50),_ss.set(s,s,s)).toArray(_tm9[q],J.n[q]*16);_tm9[q][J.n[q]*16+13]+=window.HILL(x,z);J.n[q]++;
    }
  }
  tuftM.forEach((m,k)=>{m.instanceMatrix.array.set(_tm9[k].subarray(0,J.n[k]*16));m.count=J.n[k];m.instanceMatrix.needsUpdate=true});_tj=null;
}
