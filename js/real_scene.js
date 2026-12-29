// real_scene.js: what stands in the realistic country: pictures, trees, grass, far hills, sky, and the last pass over the picture.
let REALREADY=Promise.resolve(),RQ={shadow:3072,grass:1,ao:1,scale:1},RF=null;
const LANDMAT=REAL?RU.dress(new THREE.MeshLambertMaterial({vertexColors:true}),'land'):null;
const RTREETYPE={c_tree1:({ln:'oak',ny:'oak',bp:'oak'})[CITY.c]||(CITY.c?'cypress':'oak'),c_tree2:JERU?'palm':CITY.c==='rm'?'pine':CITY.c==='bp'?'cypress':'oak',cr_apple:'olive',cr_orange:'orange',cr_melon:'melon',cr_olive:'olive',tree_a:'oak',tree_b:'oak',tree_c:'oak',pine:'pine',cr_vines:'vine',cr_wheat:'wheat',c_hay:'bale'};
const realTakes=t=>REAL&&t in RTREETYPE;
const RS={trees:[],imp:{},grass:[],ready:false,frame:0};
if(REAL){
  const pics={},LEAFC=JERU?'leaf_js_c.jpg':'leaf_c.jpg',LEAFD=JERU?'leaf_js_d.png':'leaf_d.png';const show=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{pics[n]=i;ok()};i.onerror=()=>no(new Error('picture '+n));i.src='real/'+n}),
    get=n=>fetch('real/'+n).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(b=>{pics[n]=b}).catch(()=>show(n));
  const LOADING=Promise.all([...RLAYERS.flatMap(k=>[k+'_c.jpg',k+'_n.jpg']),LEAFC,LEAFD,'shops.jpg'].map(get));
  RS.pics=pics;
  let giveReady;REALREADY=new Promise(r=>giveReady=r);
  // pictures go straight to the graphics card: one stack for the colours, one for the bumps
  RS.start=renderer=>{
    const gl=renderer.getContext(),pr=renderer.properties,aniso=renderer.extensions.get('EXT_texture_filter_anisotropic'),mx=aniso?Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):0;RS.gl=gl;RS.R=renderer;
    const own=(tex,target,g)=>{const p=pr.get(tex);p.__webglTexture=g;p.__webglInit=true;p.__version=0;tex.version=0;tex.isOwn=1};
    const stack=(tex,suf,fmt)=>{const g=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,g);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,11,fmt,1024,1024,RLAYERS.length);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
      RLAYERS.forEach((k,i)=>{gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,pics[k+suf])});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      for(const [a,b] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,b);if(mx)gl.texParameterf(gl.TEXTURE_2D_ARRAY,aniso.TEXTURE_MAX_ANISOTROPY_EXT,mx);own(tex,0,g)};
    const flat=(tex,n,w=2048,h=2048,fmt=gl.RGBA8)=>{const g=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texStorage2D(gl.TEXTURE_2D,9,fmt,w,h);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pics[n]);gl.generateMipmap(gl.TEXTURE_2D);
      for(const [a,b] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);if(mx)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);own(tex,0,g)};
    LOADING.then(()=>{stack(RU.rA.value,'_c.jpg',gl.SRGB8_ALPHA8);stack(RU.rN.value,'_n.jpg',gl.RGBA8);flat(RU.rLeafC.value,LEAFC);flat(RU.rLeafD.value,LEAFD);flat(RU.rShop.value,'shops.jpg',2048,2048);renderer.state.reset();RS.ready=true;for(const k in pics){if(pics[k].close)pics[k].close();delete pics[k]}giveReady()}).catch(e=>{// without the pictures the drawn look is shown
      console.error(e);try{localStorage.setItem('kidcity_real','0')}catch(q){}START9.again()});
  };

  // ---------- maps of the country: distances to roads and fields, heights, where grass grows, shade of the trees ----------
  const dataTex=(shared,a,w,h)=>{const t=shared;t.image={data:a,width:w,height:h};t.isDataTexture=true;t.format=THREE.RGBAFormat;t.type=THREE.FloatType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.generateMipmaps=false;t.flipY=false;t.unpackAlignment=1;t.needsUpdate=true};
  const CROWN={palm:2.4,orange:1.6,cypress:1.5,pine:4,olive:2.1,oak:3.1};
  function buildMaps(){
    const {F,n,NZ}=RF,A=new Float32Array(n*NZ*4),B=new Float32Array(n*NZ*4);
    const cl=v=>Math.max(-30,Math.min(30,v)),fl=NET.fields.map(f=>[f[0],f[1],f[3]]);
    for(let j=0;j<NZ;j++)for(let i=0;i<n;i++){const k=j*n+i,x=i*2,z=Z0+j*2,q=k*4;A[q]=cl(F[0][k]);A[q+1]=cl(F[1][k]);A[q+2]=cl(F[5][k]);A[q+3]=cl(F[2][k]);B[q]=NET.G?NET.G[k]:H(x,z);
      let kind=0,den=0;if(F[5][k]>-5){let b=1e9;for(const f of fl){const d=(f[0]-x)**2+(f[1]-z)**2;if(d<b){b=d;kind=f[2]+1}}}
      if(z<-25){const o=NET.oc(Math.min(W,x),z);den=o===1||o===3?0:1;if(F[2][k]>-.2)den=0;if(F[5][k]>-.6)den*=JERU?[.45,.55,.08][kind-1]||0:kind===1?.34:kind===2?.55:0}
      // lawns between the houses of the city
      else if(x>2&&x<W-2&&z>3&&z<W-4&&F[2][k]<-.9&&!(RIVER&&RIVER.has(x,z,5))){const b=blockAt(x,z);den=(b?b.type==='home'||b.type==='park'||b.type==='pond':!yardAt(x,z))&&!wallsAt(x,z).some(c=>_in(c,x,z,.7))?.75:0}
      B[q+1]=kind;B[q+2]=den}
    for(const t in PROPS){const c=CROWN[RTREETYPE[t]];if(c)for(const o of PROPS[t]){const r=c*o.s+1.2,i0=Math.floor((o.x-r)/2),i1=Math.ceil((o.x+r)/2),j0=Math.floor((o.z-Z0-r)/2),j1=Math.ceil((o.z-Z0+r)/2);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(i>=0&&j>=0&&i<n&&j<NZ){const d=Math.hypot(i*2-o.x,j*2+Z0-o.z);B[(j*n+i)*4+3]=Math.min(1,B[(j*n+i)*4+3]+Math.max(0,1-d/r))}}}
    dataTex(RU.rMap.value,A,n,NZ);dataTex(RU.rHt.value,B,n,NZ);RS.B=B;
  }

  // ---------- trees ----------
  const bytes=(()=>{let b=null;return ()=>{if(b)return b;const s=atob(RTREEDATA),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return b=a.buffer}})();
  function treeGeo(k){
    const h=RTREES[k],b=bytes(),v=h.v;let o=h.at;const P=new Int16Array(b,o,v*3);o+=v*6+(v%2?2:0);const N=new Int8Array(b,o,v*4);o+=v*4;const U=new Int16Array(b,o,v*2);o+=v*4;const D=new Uint8Array(b,o,v*4);o+=v*4;const I=new Uint16Array(b,o,h.i);
    return {p:Float32Array.from(P,q=>q/h.s),n:Float32Array.from({length:v*3},(_,i)=>N[(i/3|0)*4+i%3]/127),u:Float32Array.from(U,q=>q/1024),d:Float32Array.from(D,(q,i)=>i%4===2?q/100:q/255),i:Uint16Array.from(I)};
  }
  const toGeo=(L)=>{// joins raw meshes, each with a shift
    const g=new THREE.BufferGeometry(),n=L.reduce((a,m)=>a+m.p.length/3,0),p=new Float32Array(n*3),nn=new Float32Array(n*3),u=new Float32Array(n*2),d=new Float32Array(n*4),ix=[];let o=0;
    for(const m of L){const s=m.shift||[0,0,0];for(let i=0;i<m.p.length;i++)p[o*3+i]=m.p[i]+s[i%3];nn.set(m.n,o*3);u.set(m.u,o*2);d.set(m.d,o*4);for(const i of m.i)ix.push(i+o);o+=m.p.length/3}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('aD',new THREE.BufferAttribute(d,4));g.setIndex(ix);return g};
  // boxes and cards for the crops. kind 4 straw, 5 a wall of leaves
  const raw=()=>({p:[],n:[],u:[],d:[],i:[]});
  const boxOf=(m,x,y,z,w,h,d,kind)=>{const F=[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];for(const f of F){const a=f[1]?[1,0,0]:f[0]?[0,0,1]:[1,0,0],b=f[1]?[0,0,1]:[0,1,0],o=m.p.length/3;for(const [s,t] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const q=[0,1,2].map(i=>f[i]*[w,h,d][i]/2+a[i]*s*[w,h,d][i]/2+b[i]*t*[w,h,d][i]/2);m.p.push(q[0]+x,q[1]+y+h/2,q[2]+z);m.n.push(...f);m.u.push(0,0);m.d.push(f[1]?1:.35+.6*(t>0),.12*(f[1]||t>0?1:0),kind,.5)}const c=a[1]*b[2]-a[2]*b[1],e=a[2]*b[0]-a[0]*b[2],g=a[0]*b[1]-a[1]*b[0],w9=c*f[0]+e*f[1]+g*f[2];w9>0?m.i.push(o,o+1,o+2,o,o+2,o+3):m.i.push(o,o+2,o+1,o,o+3,o+2)}return m};
  const cardOf=(m,x,y,z,s,a,cell,ao0,ao1,sway,lean=0)=>{const o=m.p.length/3,c=Math.cos(a)*s/2,d=Math.sin(a)*s/2,cx=cell%4/4,cy=(cell>>2)/4,e=.004;for(const [q,t] of[[-1,0],[1,0],[1,1],[-1,1]]){m.p.push(x+c*q-d*lean*t,y+s*t,z+d*q+c*lean*t);m.n.push(-d/s*.6,.8,c/s*.6);m.u.push(cx+(q>0?.25-e:e),cy+(t?e:.25-e));m.d.push(t?ao1:ao0,t*sway,2,_h2(x*7,z*9))}m.i.push(o,o+1,o+2,o,o+2,o+3)};
  const wheatGeo=n=>{const m=raw();boxOf(m,0,0,0,6,.62,4.62,4);for(let i=0;i<n;i++){const e=i%4===0,x=e&&i%8===0?(i%16?2.95:-2.95):(_h2(i,1)-.5)*5.9,z=e&&i%8?(i%16<8?2.27:-2.27):(_h2(i,2)-.5)*4.5;cardOf(m,x,-.02+_h2(i,3)*.08,z,1.12+_h2(i,5)*.16,_h2(i,4)*6.28,10,.45,1.05,.55,(_h2(i,6)-.5)*.3)}return toGeo([m])};
  const baleGeo=n=>{const m=raw(),R=.92,L=.72;for(let i=0;i<=n;i++){const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a);for(const z of[-L,L]){m.p.push(c*R,R+s*R-.04,z);m.n.push(c,s,z*.12);m.u.push(0,0);m.d.push(.55+.45*Math.min(1,(s+1)*.8),0,4,.5)}if(i<n){const o=i*2;m.i.push(o,o+2,o+1,o+1,o+2,o+3)}}
    for(const z of[-L,L]){const o=m.p.length/3;m.p.push(0,R-.04,z*.97);m.n.push(0,0,Math.sign(z));m.u.push(0,0);m.d.push(.8,0,6,.5);for(let i=0;i<=n;i++){const a=i/n*6.2832,s=Math.sin(a);m.p.push(Math.cos(a)*R,R+s*R-.04,z);m.n.push(0,0,Math.sign(z));m.u.push(0,0);m.d.push(.5+.5*Math.min(1,(s+1)*.8),0,6,.5);if(i<n)z>0?m.i.push(o,o+1+i,o+2+i):m.i.push(o,o+2+i,o+1+i)}}return toGeo([m])};
  const vineGeo=l=>{const v=treeGeo('vine'+l);return toGeo([{...v,shift:[0,0,-1.15]},{...v,shift:[0,0,1.15]}])};
  const hedgeGeo=()=>{const m=raw();for(const z of[-1.15,1.15])boxOf(m,0,.55,z,6,1.35,.8,5);return toGeo([m])};

  const TREEV=`attribute vec4 aD;attribute vec3 iV;varying float vFd;varying vec4 vD;varying vec2 vTU;varying float vHue;varying vec3 vTw,vTo;uniform float uCast;\n`;
  const windV=`vec3 rt=instanceMatrix[3].xyz;float w=aD.y,t=rP.y;transformed.x+=(sin(t*1.3+rt.x*.13+rt.z*.09)*.5+sin(t*2.9+rt.z*.3+position.y*.8)*.22)*w*.17+sin(t*5.3+position.x*5.+position.y*3.)*.012*w;transformed.z+=(sin(t*1.1+rt.z*.17)*.4+sin(t*3.7+position.x*2.)*.15)*w*.13;`;
  RS.castU={value:0};
  const leafMat=(o={})=>{
    const m=new THREE.MeshStandardMaterial({roughness:.8,side:THREE.DoubleSide,alphaToCoverage:true,...o});m.defines.REAL_LEAF='';
    m.onBeforeCompile=s=>{s.uniforms.uCast=RS.castU;
      s.vertexShader=TREEV+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD;vTU=uv;vHue=iV.x;vFd=iV.z;'+windV).replace('#include <project_vertex>','#include <project_vertex>\nvTo=position*length(instanceMatrix[0].xyz);vTw=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;').replace('#include <common>','attribute vec2 uv9;\n#include <common>'.replace('attribute vec2 uv9;\n',''));
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>',`#include <clipping_planes_pars_fragment>
        precision highp sampler2DArray;uniform sampler2DArray rA,rN;uniform sampler2D rLeafC,rLeafD;varying vec4 vD;varying vec2 vTU;varying float vHue;varying vec3 vTw,vTo;float gAl=1.;${RU.FADE}`).replace('#include <clipping_planes_fragment>','rFade();')
        .replace('#include <normal_fragment_maps>',`
        {float kd=vD.z;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec3 N=normalize(vNormal);
        if(kd>1.5&&kd<2.5){vec3 c=texture2D(rLeafC,vTU).rgb,d=texture2D(rLeafD,vTU).xyz;vec2 z=vTU*2048.;float lod=max(0.,.5*log2(max(dot(dFdx(z),dFdx(z)),dot(dFdy(z),dFdy(z)))));float a=d.x*(1.+lod*.28);gAl=clamp((a-.42)/max(fwidth(a),.02)+.5,0.,1.);if(gAl<.04)discard;
          c*=c;c*=mix(vec3(.84,.95,.9),vec3(1.22,1.06,.82),fract(vHue*7.3+vD.w*.37))*mix(.82,1.14,vD.w);diffuseColor.rgb=c*1.12;rAO=vD.x*vD.x;rTr=.35+.65*vD.x;N=normalize(N+(viewMatrix*vec4(d.y*2.-1.,0.,d.z*2.-1.,0.)).xyz*.42);roughnessFactor=.8;}
        else if(kd>7.5){float st=sin(vTU.x*31.4+vn(vTo.xz*14.)*2.6)*.5+.5;diffuseColor.rgb=mix(vec3(.035,.085,.022),vec3(.16,.24,.075),smoothstep(.35,.7,st));rAO=vD.x;roughnessFactor=.42;}
        else if(kd<1.5){float l=kd<.5?${RLAYERS.indexOf('barkp')}.:${RLAYERS.indexOf('barko')}.;vec3 c=texture(rA,vec3(vTU,l)).rgb,n=texture(rN,vec3(vTU,l)).xyz;diffuseColor.rgb=mix(vec3(dot(c,vec3(.33))),c,.75)*1.25;rAO=vD.x*(.4+.6*n.z);vec2 q=n.xy*2.-1.,dx=dFdx(vTU),dy=dFdy(vTU);vec3 r1=cross(py,N),r2=cross(N,px),T=r1*dx.x+r2*dy.x,B=r1*dx.y+r2*dy.y;N=normalize(N+(T*q.x+B*q.y)*inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12))*1.3);roughnessFactor=.92;}
        else if(kd<4.5||kd>5.5&&kd<6.5){vec2 q=kd>5.5?vTo.xy:vTo.xz+vTo.yy*vec2(.3,.9);float l=${RLAYERS.indexOf('straw')}.;vec3 c=texture(rA,vec3(q*.34,l)).rgb,n=texture(rN,vec3(q*.34,l)).xyz;if(kd>5.5){float r=length(vTo.xy-vec2(0.,.88))*13.+atan(vTo.y-.88,vTo.x)*1.;c*=.72+.4*abs(sin(r));}c=mix(c,vec3(.30,.225,.10),smoothstep(12.,60.,length(vTw-rCamW))*.75);diffuseColor.rgb=c*vec3(1.55,1.4,1.12)*mix(.78,1.12,vn(vTw.xz*.35));rAO=vD.x*(.4+.7*n.z);N=normalize(N+(viewMatrix*vec4(n.x*2.-1.,0.,n.y*2.-1.,0.)).xyz*.6);roughnessFactor=.85;}
        else if(kd>6.5){vec3 nn=abs(normalize(cross(dFdx(vTo),dFdy(vTo))));vec2 q=nn.y>max(nn.x,nn.z)?vTo.xz:nn.x>nn.z?vTo.zy:vTo.xy;vec2 dx=dFdx(q)*.4,dy=dFdy(q)*.4;q*=.4;vec3 c=texture(rA,vec3(q,${RLAYERS.indexOf('mrock')}.)).rgb,n=texture(rN,vec3(q,${RLAYERS.indexOf('mrock')}.)).xyz;diffuseColor.rgb=mix(c,vec3(dot(c,vec3(.33))),.4)*1.7*vec3(1.05,1.,.9);rAO=vD.x*(.45+.6*n.z);vec2 t=n.xy*2.-1.;vec3 r1=cross(py,N),r2=cross(N,px),T=r1*dx.x+r2*dy.x,B=r1*dx.y+r2*dy.y;N=normalize(N+(T*t.x+B*t.y)*inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12))*1.2);roughnessFactor=.9;}
        else{vec2 q=fract((vTo.xy+vTo.zz)*.62);vec3 c=texture2D(rLeafC,(q*.76+.12+vec2(0.,2.))*.25).rgb;float l=dot(c,vec3(.33));diffuseColor.rgb=c*c*1.05;rAO=vD.x*clamp(l*2.2,.35,1.);rTr=.4;N=normalize(N+vec3(vn(vTo.xy*7.)-.5,vn(vTo.yx*7.+4.)-.5,0.)*.9);}
        if(rWx.y>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.76,.84),rWx.y*smoothstep(.0,.7,inverseTransformDirection(N,viewMatrix).y)*smoothstep(.35,.9,vD.x)*.85);
        normal=N;}`).replace('#include <tonemapping_fragment>','gl_FragColor.a=gAl;\n#include <tonemapping_fragment>');
    };
    m.customProgramCacheKey=()=>'realleaf';return m;
  };
  // the shadow of a tree in the near picture: its leaves with holes; in the wide picture it is left to the flat trees below
  const leafDepth=()=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});m.onBeforeCompile=s=>{
    s.vertexShader=TREEV+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD;vTU=uv;vFd=iV.z;'+windV).replace('#include <project_vertex>','#include <project_vertex>\nif(projectionMatrix[0][0]<.012)gl_Position=vec4(9.,9.,9.,1.);').replace('#include <common>','#include <common>'+(/attribute vec2 uv/.test('')?'':''));
    s.fragmentShader=s.fragmentShader.replace('void main() {',RU.FADE+'uniform sampler2D rLeafD;varying vec4 vD;varying vec2 vTU;void main() {rFade();if(vD.z>1.5&&vD.z<2.5&&texture2D(rLeafD,vTU).x<.42)discard;')};m.customProgramCacheKey=()=>'realleafd';return m};

  // ---------- far trees: flat pictures of the detailed ones, taken from eight sides when the game starts ----------
  const IMP=JERU?['cypress','pine','olive','oak','palm','orange']:['cypress','pine','olive','oak'],ISIZE={palm:[3.7,9.4],orange:[2.1,4],cypress:[1.9,11.2],pine:[6,12.4],olive:[2.9,5.2],oak:[4.3,8.4]};
  function bakeTrees(renderer,geos){
    const N=8,C=256,mk=()=>{const t=new THREE.WebGLRenderTarget(C*N,C*IMP.length,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});t.texture.anisotropy=4;return t},A=mk(),B=mk(),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,60);
    const mat=k=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{rLeafC:RU.rLeafC,rLeafD:RU.rLeafD,rA:RU.rA},vertexShader:'attribute vec4 aD;varying vec4 vD;varying vec2 vU;varying vec3 vN;void main(){vD=aD;vU=uv;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`precision highp sampler2DArray;uniform sampler2DArray rA;uniform sampler2D rLeafC,rLeafD;varying vec4 vD;varying vec2 vU;varying vec3 vN;void main(){vec3 c;if(vD.z>1.5){if(texture2D(rLeafD,vU).x<.4)discard;c=texture2D(rLeafC,vU).rgb;c*=c;c*=mix(.82,1.14,vD.w)*1.12;}else c=texture(rA,vec3(vU,vD.z<.5?${RLAYERS.indexOf('barkp')}.:${RLAYERS.indexOf('barko')}.)).rgb*1.2;${k?'gl_FragColor=vec4(normalize(vN)*.5+.5,1.);':'gl_FragColor=vec4(sqrt(c*(.25+.75*vD.x*vD.x)),1.);'}}`});
    const tone=renderer.toneMapping,col=new THREE.Color();renderer.getClearColor(col);const al=renderer.getClearAlpha(),ac=renderer.autoClear;renderer.autoClear=false;renderer.shadowMap.enabled=false;
    [A,B].forEach((t,k)=>{renderer.setRenderTarget(t);renderer.setClearColor(k?'#80ff80':'#39431f',0);t.viewport.set(0,0,t.width,t.height);renderer.clear();const M=mat(k);IMP.forEach((n,r)=>{const m=new THREE.Mesh(geos[n],M);sc.add(m);const [w,h]=ISIZE[n];cam.left=-w;cam.right=w;cam.bottom=-.35;cam.top=h;cam.updateProjectionMatrix();
      for(let i=0;i<N;i++){const a=i/N*Math.PI*2;cam.position.set(Math.sin(a)*20,0,Math.cos(a)*20);cam.lookAt(0,0,0);cam.updateMatrixWorld();t.viewport.set(i*C,r*C,C,C);t.scissor.set(i*C+2,r*C+2,C-4,C-4);t.scissorTest=true;renderer.setRenderTarget(t);renderer.clearDepth();renderer.render(sc,cam)}sc.remove(m)});t.scissorTest=false;t.viewport.set(0,0,t.width,t.height)});
    renderer.setRenderTarget(null);renderer.setClearColor(col,al);renderer.autoClear=ac;renderer.shadowMap.enabled=true;renderer.toneMapping=tone;return [A.texture,B.texture];
  }
  const IMPV=`attribute vec4 iP;attribute vec4 iQ;varying float vFd;varying vec2 vU;varying float vHue,vRot;varying vec3 vRt;uniform vec4 uIS[${IMP.length}];
`;
  const impPos=light=>`int sp=int(iQ.x+.5);vec2 sz=uIS[sp].xy*iP.w;vec3 fw=${light?'normalize(vec3(viewMatrix[0][2],0.,viewMatrix[2][2])+vec3(1e-4,0.,0.))':'normalize(vec3(rCamW.x-iP.x,0.,rCamW.z-iP.z)+vec3(1e-4,0.,0.))'};vec3 rt=vec3(fw.z,0.,-fw.x);float az=atan(fw.x,fw.z)-iQ.y;float vi=mod(floor(az/6.28318*8.+.5),8.);vU=vec2((vi+.5+position.x*.5)/8.,(iQ.x+position.y)/${IMP.length}.);vHue=iQ.z;vRot=iQ.y;vRt=iP.xyz;vec3 ip=iP.xyz+rt*position.x*sz.x+vec3(0.,(position.y*(sz.y+.35*iP.w)-.35*iP.w),0.);`;
  function impMesh(list,tex,shadow){
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);
    const n=list.length,P=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),Q=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);list.forEach((o,i)=>{P.setXYZW(i,o.x,o.y,o.z,o.s);Q.setXYZW(i,o.sp,o.ry,o.hue,0)});g.setAttribute('iP',P);g.setAttribute('iQ',Q);g.instanceCount=n;
    const US={value:IMP.map(k=>new THREE.Vector4(ISIZE[k][0],ISIZE[k][1],0,0))};
    if(shadow){// only throws shadows, turned towards the sun, and only into the wide picture
      const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false}));m.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=vec4(0.);gl_Position=vec4(9.,9.,9.,1.);')};m.material.customProgramCacheKey=()=>'realnone';
      const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});d.onBeforeCompile=s=>{s.uniforms.uIS=US;s.uniforms.tI={value:tex[0]};s.vertexShader=IMPV+s.vertexShader.replace('#include <project_vertex>',impPos(1)+'vec4 mvPosition=viewMatrix*vec4(ip,1.);gl_Position=projectionMatrix*mvPosition;if(projectionMatrix[0][0]>.012)gl_Position=vec4(9.,9.,9.,1.);');s.fragmentShader=s.fragmentShader.replace('void main() {','uniform sampler2D tI;varying vec2 vU;void main() {if(texture2D(tI,vU).a<.45)discard;')};d.customProgramCacheKey=()=>'realimpd';
      m.customDepthMaterial=d;m.castShadow=true;m.frustumCulled=false;m.userData.flat=true;return m}
    const mat=new THREE.MeshStandardMaterial({roughness:.8,alphaToCoverage:true,side:THREE.DoubleSide});mat.defines.REAL_LEAF='';mat.onBeforeCompile=s=>{s.uniforms.uIS=US;s.uniforms.tI={value:tex[0]};s.uniforms.tJ={value:tex[1]};
      s.vertexShader=IMPV+s.vertexShader.replace('#include <begin_vertex>',impPos(0)+'vFd=iQ.w;vec3 transformed=ip;');
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\nuniform sampler2D tI,tJ;varying vec2 vU;varying float vHue,vRot;varying vec3 vRt;float gAl=1.;'+RU.FADE).replace('#include <clipping_planes_fragment>','rFade();')
        .replace('#include <normal_fragment_maps>',`{vec4 c=texture2D(tI,vU);vec2 z=vU*vec2(2048.,${IMP.length*256}.);float lod=max(0.,.5*log2(max(dot(dFdx(z),dFdx(z)),dot(dFdy(z),dFdy(z)))));float a=c.a*(1.+lod*.2);gAl=clamp((a-.45)/max(fwidth(a),.05)+.5,0.,1.);if(gAl<.05)discard;c.rgb/=max(c.a,.3);diffuseColor.rgb=c.rgb*c.rgb*mix(vec3(.84,.95,.9),vec3(1.22,1.06,.82),vHue);
          vec3 n=texture2D(tJ,vU).xyz*2.-1.;float cr=cos(vRot),sr=sin(vRot);n=vec3(n.x*cr+n.z*sr,n.y,-n.x*sr+n.z*cr);normal=normalize((viewMatrix*vec4(n+vec3(0.,.001,0.),0.)).xyz);rAO=.9;rTr=.8;if(rWx.y>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.76,.84),rWx.y*smoothstep(.0,.8,n.y)*.8);}`).replace('#include <tonemapping_fragment>','gl_FragColor.a=gAl;\n#include <tonemapping_fragment>')};
    mat.customProgramCacheKey=()=>'realimp';const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.receiveShadow=true;m.userData.flat=true;m.renderOrder=1;m.userData.list=list;return m;
  }
  // stones: a ball pushed in and out, cut flat here and there
  const rockGeo=(d,seed)=>{const g=new THREE.IcosahedronGeometry(1,d),P=g.attributes.position,m=raw(),map=new Map(),v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();const k=[v.x,v.y,v.z].map(q=>q.toFixed(3)).join();let o=map.get(k);if(o===undefined){o=m.p.length/3;map.set(k,o);let r=.74+.42*hn(v.x*1.7+seed*9,v.z*1.7+v.y*2.1+4)+.16*hn(v.x*5+seed,v.y*5+v.z*4);for(let c=0;c<5;c++){const a=_h2(c,seed)*6.28,b=_h2(seed,c+4)*1.8-.7,w=Math.cos(a)*Math.cos(b)*v.x+Math.sin(b)*v.y+Math.sin(a)*Math.cos(b)*v.z,L=.62+.2*_h2(c+9,seed);if(w*r>L)r=L/w}m.p.push(v.x*r,v.y*r*.68+.18,v.z*r*.86);m.n.push(0,1,0);m.u.push(0,0);m.d.push(.35+.65*Math.min(1,Math.max(0,v.y*.8+.75)),0,7,.5)}m.i.push(o)}
    const t=toGeo([m]);t.computeVertexNormals();return t};
  // the bright toy colours of a model become colours of paint, wood and cloth
  RS.calm=g=>{const o=g.clone(),a=o.attributes.color=g.attributes.color.clone(),s=o.attributes.aSurf&&(o.attributes.aSurf=g.attributes.aSurf.clone()),c=new THREE.Color(),q={};for(let i=0;i<a.count;i++){c.setRGB(a.getX(i),a.getY(i),a.getZ(i));c.getHSL(q);if(s&&s.getX(i)===0&&q.h>.03&&q.h<.12&&q.s>.25&&q.s<.75&&q.l<.6)s.setX(i,11);c.setHSL(q.h,q.s*.5,Math.min(.86,q.l*(q.l>.7?.97:.80)));a.setXYZ(i,c.r,c.g,c.b)}return o};
  // round toy trees that are part of a bigger model (at the lake, by the church) make room for real ones
  RS.extra={};
  RS.folk=[];const FACES=['#f1c27d','#e8b9a0','#ffdbac','#e0ac69','#c68642','#f2b98c'];
  RS.prune=(D,type,g,near)=>{
    const sight=D===LM_NEAR||D===LM_FAR||D.sight;if(!sight&&D!==KT_NEAR&&D!==KT_FAR||(D.sight?/^(br_|masada|strings)/:/^(cr_|an_|c_tree|k1|masada|strings)/).test(type))return;const P=g.attributes.position,S=g.attributes.aSurf,ix=g.index.array,n=P.count,par=Int32Array.from({length:n},(_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i},at=new Map(),fc=FACES.map(h=>new THREE.Color(paintOf(h))),col=g.attributes.color,skinP=i=>{const r=col.getX(i),q=col.getY(i),b=col.getZ(i);return fc.some(c=>Math.abs(q/r-c.g/c.r)<.012&&Math.abs(b/r-c.b/c.r)<.012&&r>.3)};
    for(let i=0;i<n;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>v.toFixed(2)).join()+(S.getX(i)===8);const o=at.get(k);if(o===undefined)at.set(k,i);else par[find(i)]=find(o)}
    for(let i=0;i<ix.length;i+=3){par[find(ix[i])]=find(ix[i+1]);par[find(ix[i+1])]=find(ix[i+2])}
    const C=new Map();for(let i=0;i<n;i++){const r=find(i);let c=C.get(r);if(!c)C.set(r,c={lo:[9e9,9e9,9e9],hi:[-9e9,-9e9,-9e9],leaf:0,n:0,face:0});c.n++;if(sight&&skinP&&skinP(i))c.face++;if(S.getX(i)===8)c.leaf++;[P.getX(i),P.getY(i),P.getZ(i)].forEach((v,k)=>{c.lo[k]=Math.min(c.lo[k],v);c.hi[k]=Math.max(c.hi[k],v)})}
    const all=[...C.values()],T=[];for(const c of all){const w=Math.max(c.hi[0]-c.lo[0],c.hi[2]-c.lo[2]),h=c.hi[1]-c.lo[1];if(c.leaf>c.n*.9&&h>1.05&&w<7&&c.hi[1]>1.9){c.cut=1;const x=(c.lo[0]+c.hi[0])/2,z=(c.lo[2]+c.hi[2])/2,o=T.find(t=>Math.hypot(t.x-x,t.z-z)<1.6);if(o){o.h=Math.max(o.h,c.hi[1]);o.w=Math.max(o.w,w)}else T.push({x,z,h:c.hi[1],w})}}
    // little toy people in front of the sights: real ones take their places
    if(sight){const heads=all.filter(c=>c.face>c.n*.8&&c.hi[1]-c.lo[1]<.9&&c.hi[0]-c.lo[0]<1&&c.lo[1]>.5&&c.hi[1]<4&&!c.cut),P9=[];for(const h of heads){const x=(h.lo[0]+h.hi[0])/2,z=(h.lo[2]+h.hi[2])/2;if(P9.some(p=>Math.hypot(p[0]-x,p[1]-z)<.7))continue;P9.push([x,z]);for(const c of all){const w=Math.max(c.hi[0]-c.lo[0],c.hi[2]-c.lo[2]);if(w<1.5&&c.hi[1]-c.lo[1]<2.6&&Math.hypot((c.lo[0]+c.hi[0])/2-x,(c.lo[2]+c.hi[2])/2-z)<.62)c.cut=1}}if(near&&P9.length)RS.folk.push([type,P9])}
    if(!T.length&&!all.some(c=>c.cut))return;for(const c of all)if(!c.cut){const w=Math.max(c.hi[0]-c.lo[0],c.hi[2]-c.lo[2]),x=(c.lo[0]+c.hi[0])/2,z=(c.lo[2]+c.hi[2])/2;if(w<.95&&T.some(t=>Math.hypot(t.x-x,t.z-z)<.7&&c.lo[1]<1.2&&c.hi[1]>.8&&c.hi[1]<t.h))c.cut=1}
    const keep=[];for(let i=0;i<ix.length;i+=3)if(!C.get(find(ix[i])).cut)keep.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(keep);if(near)RS.extra[type]=T};
  const SMALL={bush:170,rock:190,stone:80};
  const NEAR0=()=>34*RQ.grass+6,NEAR1=92;
  function buildTrees(){
    const G={},own={},list=[];for(const k of IMP)G[k]=[toGeo([treeGeo(k+0)]),toGeo([treeGeo(k+1)])];
    G.vine=[vineGeo(0),vineGeo(1),hedgeGeo()];G.wheat=[wheatGeo(230),wheatGeo(70),wheatGeo(0)];G.bale=[baleGeo(30),baleGeo(16),baleGeo(10)];if(JERU)G.melon=[toGeo([treeGeo('melon0')]),toGeo([treeGeo('melon1')]),toGeo([treeGeo('melon1')])];RS.geos=G;
    G.bush=[toGeo([treeGeo('bush0')]),toGeo([treeGeo('bush1')])];G.rock=[rockGeo(3,3),rockGeo(1,3)];G.stone=[rockGeo(2,7),rockGeo(1,7)];
    // bushes and stones: along the fences, under the trees, on the slopes. They are small, and one drives through them
    const put=(k,x,z,s,y=0)=>{const e=new THREE.Matrix4().compose(new THREE.Vector3(x,H(x,z)+.24+y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),_h2(x,z+3)*6.28),new THREE.Vector3(s,s*(.8+.4*_h2(z,x)),s)).elements;(own[k]=own[k]||[]).push({x,z,s,ry:0,m:e})};
    const ok=(x,z,m)=>x>4&&x<W-4&&z>Z0+4&&z<-28&&NET.oc(x,z)===0&&NET.streetD(x,z)<-m&&fieldD(x,z)<-.9&&!landWet(x,z,2)&&!(PAD&&Math.hypot(x-PAD.x,z-PAD.z)<10);
    for(let q=0;q<9000;q++){const x=_h2(q,41)*W,z=Z0+_h2(q,43)*(-Z0-28),c=hn(x*.045,z*.045+7),near=fieldD(x,z)>-3.4,k=_h2(q,47),hi=H(x,z);
      if(ok(x,z,1.5)&&(near?k<.34:c>.6?k<.4:k<.035))put('bush',x,z,.75+.85*_h2(q,51));else if(ok(x,z,.9)&&(c<.33?k<.16:k<.035)||hi>9&&k<.12&&ok(x,z,1))put(k*50%1<.35?'rock':'stone',x,z,k*50%1<.35?.35+.6*_h2(q,53)**2:.1+.2*_h2(q,53),-.05)}
    for(const t in PROPS)if(t in RTREETYPE){const k=RTREETYPE[t];for(const o of PROPS[t])(own[k]=own[k]||[]).push(o)}
    for(const t in RS.extra)for(const o of PROPS[t]||[])for(const q of RS.extra[t]){const slim=q.h>q.w*2.1,k=slim?'cypress':'oak',s=Math.max(.5,Math.min(1.1,q.h/(slim?9.6:6.8)*1.25)),v=new THREE.Vector3(q.x,0,q.z).applyMatrix4(new THREE.Matrix4().fromArray(o.m));(own[k]=own[k]||[]).push({x:v.x,z:v.z,s,ry:0,m:new THREE.Matrix4().compose(v.setY(v.y+.05),new THREE.Quaternion(),new THREE.Vector3(s,s,s)).elements})}
    const mat=leafMat(),dep=leafDepth();
    for(const k in own){const L=own[k],sets=G[k].map((g,l)=>{const n=L.length,m=new THREE.InstancedMesh(g,mat,Math.min(n,l===0?420:l===1?1400:n));m.userData.flat=true;m.frustumCulled=false;m.count=0;m.receiveShadow=true;m.castShadow=l<(k==='bush'||k==='stone'?1:2)&&k!=='wheat';m.customDepthMaterial=dep;g.setAttribute('iV',new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3),3));scene.add(m);return m});
      RS.trees.push({k,sets,items:L.map((o,i)=>{const h=_h2(o.x,o.z),town=k==='oak'&&o.z>-20?.74:1,e=o.m.slice?o.m.slice():Array.from(o.m);const q=IMP.includes(k)?{cypress:[.82,1.25],pine:[.82,1.1],olive:[.82,1.05],oak:[.8,1.15],palm:[.8,1.15],orange:[.9,1.1]}[k]:null,s=(q?q[0]+(q[1]-q[0])*h:1)*town;if(q)for(let c=0;c<12;c++)e[c]*=s;if(q)e[13]-=.08;return {x:e[12],y:e[13],z:e[14],m:e,h,s:o.s*s,ry:o.ry,r:q?5:3.6}})})}
    RS.impList=[];for(const T of RS.trees)if(IMP.includes(T.k))for(const o of T.items)RS.impList.push(o.imp={x:o.x,y:o.y,z:o.z,s:o.s,sp:IMP.indexOf(T.k),ry:o.ry,hue:o.h});
  }
  const _ld=new THREE.Vector3(),_ll={x:1e9,z:0,dx:0,dz:0};
  // which trees are drawn in detail, which are lighter, and which are flat pictures.
  // Around the border between two of them both are drawn, each with its share of the points, so that no tree changes its shape at once
  function pickTrees(cam){
    cam.getWorldDirection(_ld);const p=cam.position,L=_ll;if((p.x-L.x)**2+(p.z-L.z)**2<1.4&&Math.abs(_ld.x-L.dx)+Math.abs(_ld.z-L.dz)<.03)return;L.x=p.x;L.z=p.z;L.dx=_ld.x;L.dz=_ld.z;
    const fl=Math.hypot(_ld.x,_ld.z)||1,fx=_ld.x/fl,fz=_ld.z/fl,half=fl<.55?9:Math.atan(Math.tan(cam.fov*Math.PI/360)*Math.max(cam.aspect,.8)/Math.max(.6,fl))+.14,n0=NEAR0(),P=RS.imp.main.geometry.attributes.iP,Q=RS.imp.main.geometry.attributes.iQ;let ni=0;
    for(const T of RS.trees){const c=T.sets.map(()=>0),tree=T.sets.length===2;
      for(const o of T.items){const dx=o.x-p.x,dz=o.z-p.z,d=Math.sqrt(dx*dx+dz*dz);if(d>(SMALL[T.k]||(tree?900:430)))continue;
        if(d>40&&half<4){const a=Math.abs(Math.atan2(dx*fz-dz*fx,dx*fx+dz*fz));if(a>half+Math.min(1.2,o.r/d))continue}
        const b0=n0*(tree?1:.62),b1=tree?NEAR1:NEAR1*.8,w0=b0*.26,w1=11,small=SMALL[T.k];
        let l=d<b0?0:d<b1?1:2,k=0,f=0;if(l===0&&d>b0-w0){k=1;f=(b0-d)/w0}else if(l===1&&d>b1-w1&&!small){k=1;f=(b1-d)/w1}
        const put=(l,f)=>{if(l<2&&c[l]>=T.sets[l].instanceMatrix.count){if(f>0)return 0;l++}if(l===1&&c[1]>=T.sets[1].instanceMatrix.count)l=2;
          if(l===2&&small){l=1;if(c[1]>=T.sets[1].instanceMatrix.count)return 0}if(l===2&&tree){const q=o.imp;P.setXYZW(ni,q.x,q.y,q.z,q.s);Q.setXYZW(ni++,q.sp,q.ry,q.hue,f);return 1}
          const m=T.sets[l],i=c[l]++,v=m.geometry.attributes.iV.array;m.instanceMatrix.array.set(o.m,i*16);v[i*3]=o.h;v[i*3+1]=o.h*6;v[i*3+2]=f;return 1};
        if(k){f=Math.max(.02,Math.min(.98,f));put(l+1,put(l,f)?-f:0)}else put(l,small&&d>small*.82?Math.max(.02,(small-d)/small/.18):0)}
      T.sets.forEach((m,l)=>{m.count=c[l];m.visible=c[l]>0;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iV.needsUpdate=true})}
    for(const q of RS.hillTrees){const dx=q.x-p.x,dz=q.z-p.z;if(half<4&&Math.abs(Math.atan2(dx*fz-dz*fx,dx*fx+dz*fz))>half+.05)continue;P.setXYZW(ni,q.x,q.y,q.z,q.s);Q.setXYZW(ni++,q.sp,q.ry,q.hue,0)}
    P.needsUpdate=Q.needsUpdate=true;RS.imp.main.geometry.instanceCount=ni;
  }

  // ---------- grass: a carpet that walks with the camera; the card finds the height and the kind of the ground by itself ----------
  function grassMesh(count,L,r0,r1,hgt,cards,seed){
    const g=new THREE.InstancedBufferGeometry(),p=[],b=[],ix=[],R=k=>_h2(k+seed,seed*3);
    if(!cards)for(let q=0;q<9;q++){// a bunch of nine blades
      const a=R(q)*6.283,rr=Math.sqrt(R(q+20))*.2,x=Math.cos(a)*rr,z=Math.sin(a)*rr,w=.007+.009*R(q+30),h=.55+.6*R(q+40),f=R(q+50)*6.283,bend=.14+.36*R(q+60),o=p.length/3,c=Math.cos(f),s=Math.sin(f);
      for(let i=0;i<=3;i++){const t=i/3,ww=w*(1-t*t*.92),off=bend*t*t*h;if(i<3)for(const sd of[-1,1]){p.push(x+c*off-s*ww*sd,t*h*(1-.12*t),z+s*off+c*ww*sd);b.push(c,s,t,R(q+70))}else{p.push(x+c*off,t*h*.9,z+s*off);b.push(c,s,1,R(q+70))}}
      for(let i=0;i<2;i++){const k=o+i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}ix.push(o+4,o+5,o+6)}
    else for(let q=0;q<2;q++){const a=q*1.57+.4,c=Math.cos(a)*.62,s=Math.sin(a)*.62,o=p.length/3;for(const [u,t] of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(c*u,t*1.18,s*u);b.push(u*.5+.5,1-t,t,q)}ix.push(o,o+1,o+2,o,o+2,o+3)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(p.length).fill(.577),3));g.setAttribute('aB',new THREE.Float32BufferAttribute(b,4));g.setIndex(ix);
    const I=new Float32Array(count*4),side=Math.ceil(Math.sqrt(count));const mixd=Uint32Array.from({length:count},(_,i)=>i);for(let i=count-1;i>0;i--){const j=Math.floor(_h2(i,seed+3)*(i+1)),t=mixd[i];mixd[i]=mixd[j];mixd[j]=t}// in mixed order: fewer of them still cover all the ground
    for(let i=0;i<count;i++){const c=mixd[i];I[i*4]=((c%side)+_h2(i,seed))/side;I[i*4+1]=(Math.floor(c/side)+_h2(i,seed+7))/side;I[i*4+2]=_h2(i,seed+13);I[i*4+3]=_h2(i,seed+19)}g.setAttribute('iB',new THREE.InstancedBufferAttribute(I,4));g.instanceCount=count;
    const m=new THREE.MeshStandardMaterial({roughness:.75,side:THREE.DoubleSide,alphaToCoverage:!!cards});m.defines.REAL_LEAF='';if(cards)m.defines.GCARD='';
    m.onBeforeCompile=s=>{s.uniforms.gP={value:new THREE.Vector4(L,r0,r1,hgt)};s.uniforms.gF=RS.fwd;
      s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
        attribute vec4 aB,iB;uniform vec4 gP,gF;uniform sampler2D rMap,rHt;varying vec3 vG;varying vec2 vGU;varying vec3 vGp;`)
        .replace('#include <beginnormal_vertex>',`vec2 bs=iB.xy*gP.x,cc=rCamW.xz,gp=bs+floor((cc-bs)/gP.x+.5)*gP.x;vec2 to=gp-cc;float gd=length(to),gs=0.;vec4 M=vec4(0.),Q=vec4(0.);vec3 objectNormal=vec3(0.,1.,0.);bool gin=gd<gP.z&&gd>gP.y*.6&&!(gd>5.&&dot(to/gd,gF.xy)<gF.z)&&gp.x>1.&&gp.x<${W}.-1.&&gp.y>${Z0}.+1.;
          if(gin){vec2 mu=(gp-vec2(0.,${Z0}.))/2.+.5;M=textureLod(rMap,mu/vec2(textureSize(rMap,0)),0.);Q=textureLod(rHt,mu/vec2(textureSize(rHt,0)),0.);}
          if(gin&&Q.z>iB.z*.7){float n9=vn(gp*.16)*.6+vn(gp*.43)*.4,hm=mix(.45,1.15,n9);float on=step(iB.z,Q.z*mix(.7,1.,n9))*(1.-smoothstep(gP.z*.72,gP.z,gd+iB.w*gP.z*.2))*smoothstep(gP.y*.72,gP.y+.01,gd+iB.w*gP.y*.2);
          float ed=-max(M.x,M.w)+(iB.w-.5)*.5;on*=smoothstep(.12,.5,ed);hm*=mix(.5,1.,smoothstep(.3,2.2,ed));hm*=1.-.45*clamp(Q.w,0.,1.);
          gs=gP.w*hm*(.7+.6*iB.w)*on;objectNormal=normalize(vec3((aB.x)*.35,1.,(aB.y)*.35));}`)
        .replace('#include <begin_vertex>',`vec3 transformed=vec3(0.,-900.,0.);vGp=vec3(0.);vG=vec3(0.);
          #ifdef GCARD
          vGU=vec2(0.);
          #endif
          if(gs>=.02){float ga=iB.w*40.,cg=cos(ga),sg=sin(ga);vec3 lp=position;lp.xz=mat2(cg,sg,-sg,cg)*lp.xz;float t9=rP.y,wv=(sin(t9*1.5+gp.x*.21+gp.y*.16)*.5+sin(t9*2.7+gp.x*.6)*.25+vn(gp*.12+t9*.55)*1.3-.6);
          transformed=vec3(gp.x,Q.x+.27*clamp(-M.x/1.4,0.,1.)-.02,gp.y)+lp*vec3(mix(1.,gs/max(gP.w,.01),.6),1.,mix(1.,gs/max(gP.w,.01),.6))*vec3(1.,gs,1.);transformed.xz+=vec2(.9,.4)*wv*aB.z*aB.z*gs*.32;
          vGp=vec3(gp.x,aB.z,gp.y);vec3 gm=rMeadow(gp);
          #ifdef GCARD
          float k9=fract(iB.z*37.+iB.w*11.),fl=smoothstep(.52,.72,fb(gp*.03+9.));float ce=k9<.52?13.:k9<.8?14.:k9<.8+.13*fl?(vn(gp*.02+4.)>.5?11.:15.):13.;vGU=(vec2(mod(ce,4.),floor(ce/4.))+vec2(mix(.01,.99,aB.x),mix(.012,.99,aB.y)))*.25;vG=gm;
          #else
          vG=gm*mix(.55,1.75,aB.z)*mix(vec3(.8,.92,.8),vec3(1.3,1.14,.86),aB.w*.6+iB.z*.4);
          #endif
          }`);
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>','#include <clipping_planes_pars_fragment>\nuniform sampler2D rLeafC,rLeafD;varying vec3 vG,vGp;varying vec2 vGU;float gAl=1.;')
        .replace('#include <normal_fragment_maps>',`normal=normalize(vNormal);
          #ifdef GCARD
          {vec3 c=texture2D(rLeafC,vGU).rgb,d=texture2D(rLeafD,vGU).xyz;vec2 z=vGU*2048.;float lod=max(0.,.5*log2(max(dot(dFdx(z),dFdx(z)),dot(dFdy(z),dFdy(z)))));float a=d.x*(1.+lod*.4);gAl=clamp((a-.4)/max(fwidth(a),.03)+.5,0.,1.);if(gAl<.05)discard;c*=c;float l=dot(c,vec3(.3,.59,.11)),green=step(c.r,c.g*1.35)*step(c.b,c.g*.9);diffuseColor.rgb=mix(c*1.25,vG*clamp(l/.11,.3,2.3)*1.15,green*.75);}
          #else
          diffuseColor.rgb=vG;
          #endif
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.76,.84),rWx.y*smoothstep(.15,.8,vGp.y)*.8);rAO=mix(.28,1.,smoothstep(0.,.75,vGp.y));rTr=.6*rAO;roughnessFactor=1.;`).replace('#include <tonemapping_fragment>','gl_FragColor.a=gAl;\n#include <tonemapping_fragment>')};
    m.customProgramCacheKey=()=>'realgrass'+!!cards;const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.userData.flat=true;o.renderOrder=1;scene.add(o);RS.grass.push(o);return o;
  }
  RS.fwd={value:new THREE.Vector4(1,0,-1,0)};

  // ---------- hills to the horizon ----------
  const hn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let f=x-i,g=z-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (_h2(i,j)*(1-f)+_h2(i+1,j)*f)*(1-g)+(_h2(i,j+1)*(1-f)+_h2(i+1,j+1)*f)*g};
  const sst=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
  function buildHills(){
    const NU=300,NR=44,p=[],ix=[],su=[],co=[],per=2*(W+(W-Z0)),pt=u=>{let s=u*per;const D=W-Z0;if(s<W)return [s,Z0,0,-1];s-=W;if(s<D)return [W,Z0+s,1,0];s-=D;if(s<W)return [W-s,W,0,1];s-=W;return [0,W-s,-1,0]};
    const at=(u,r)=>{const [x,z,nx,nz]=pt(u%1),cx=W/2,cz=(Z0+W)/2;let dx=x-cx,dz=z-cz;const l=Math.hypot(dx,dz);dx/=l;dz/=l;const k=sst(0,1,r/300);let ox=nx*(1-k)+dx*k,oz=nz*(1-k)+dz*k;return [x+ox*r,z+oz*r]};
    const ht=(x,z,r)=>{let h=.18;const city=sst(-60,10,z),d=Math.max(0,r-city*230);const a=hn(x*.0042+3,z*.0042),b=hn(x*.0011+8,z*.0011+2),c=hn(x*.011,z*.011),q=1-Math.abs(2*hn(x*.0019+5,z*.0019+9)-1);h+=sst(0,260,d)*(5+34*a+7*c)+sst(180,900,d)*(24+95*b*b)+sst(800,2400,d)*(50+210*b*b+90*q*q*(3-2*q)*b);
      const south=sst(W-120,W+160,z);h=h*(1-south)-14*south;if(city>0&&d<=0)h-=.6*city;
      if(RIVER&&z<20){const v=Math.abs(RIVER.uv(x,Math.max(z,Z0))[1]),g=sst(48,130,v)*(z<-700?1:1);h=h*g+(-8)*(1-g)}return h};
    const rad=k=>k<1?0:3300*Math.pow(k/(NR-1),2.35)+k*1.6;
    for(let j=0;j<NR;j++)for(let i=0;i<=NU;i++){const r=rad(j),[x,z]=at(i/NU,r);p.push(x,j?ht(x,z,r):.12,z)}
    for(let j=0;j<NR-1;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+NU+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.array[1+3*(NU+1)*20]<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(ix);g.computeVertexNormals()}
    const m=new THREE.MeshStandardMaterial({roughness:.95});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=transformed;');
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>',`#include <clipping_planes_pars_fragment>
        precision highp sampler2DArray;uniform sampler2DArray rA,rN;varying vec3 vWp;`).replace('#include <normal_fragment_maps>',`{
        vec2 p=vWp.xz;float d=length(vWp-rCamW),slope=normalize(inverseTransformDirection(normal,viewMatrix)).y;
        // a patchwork of fields, each with its own direction of rows
        vec2 w=p+vec2(fb(p*.006),fb(p*.006+9.))*70.;vec2 c=floor(w/vec2(92.,70.)),f=fract(w/vec2(92.,70.));float id=rh1(c+3.),id2=rh1(c*1.7+11.);vec2 e=min(f,1.-f)*vec2(92.,70.);float edge=min(e.x,e.y);
        vec3 col=rMeadow(p);float an=id2*3.14,row=dot(p,vec2(cos(an),sin(an)));float fade=1.-smoothstep(150.,650.,d);
        if(id<.2)col=mix(vec3(.30,.225,.085),vec3(.36,.28,.11),vn(p*.08));else if(id<.36)col=mix(vec3(.17,.115,.07),vec3(.22,.155,.095),vn(p*.1));else if(id<.62)col=mix(mix(vec3(.13,.12,.05),vec3(.035,.065,.016),smoothstep(-.1,.35,sin(row*2.4))),vec3(.075,.085,.028),1.-fade);
        else if(id<.8){vec2 q=fract(vec2(row,dot(p,vec2(-sin(an),cos(an))))/6.)-.5;float t=1.-smoothstep(.12,.24,dot(q,q)*2.);col=mix(vec3(.17,.145,.07),mix(vec3(.17,.145,.07),vec3(.075,.09,.045),t),fade);col=mix(col,vec3(.125,.12,.06),(1.-fade));}
        col=mix(vec3(.02,.034,.012),col,smoothstep(1.2,4.5,edge+vn(p*.2)*3.));
        float wood=smoothstep(.5,.6,fb(p*.0065+20.)+smoothstep(.93,.75,slope)*.3+smoothstep(140.,330.,vWp.y)*.25);float b1=vn(p*.21),b2=vn(p*.5);vec3 wc=mix(vec3(.018,.034,.011),vec3(.055,.075,.022),b1*.6+b2*.4);col=mix(col,wc,wood);
        float rk=smoothstep(.74,.6,slope+vn(p*.05)*.1);col=mix(col,vec3(.24,.215,.18)*(.6+.6*vn(p*.09)),rk);
        vec3 t9=texture(rA,vec3(p*.09,${RLAYERS.indexOf('moss')}.)).rgb;col*=mix(1.,.35+1.0*dot(t9,vec3(.33))/.075,.5*(1.-smoothstep(60.,420.,d)));
        diffuseColor.rgb=col;normal=normalize(normal+(viewMatrix*vec4(vn(p*.21+.7)-vn(p*.21-.7),0.,vn(p*.21+vec2(-.7,.7))-vn(p*.21+vec2(.7,-.7)),0.)).xyz*wood*.5*(1.-smoothstep(200.,1100.,d)));rAO=mix(1.,.55+.45*b1,wood);if(rWx.y>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.76,.84),rWx.y*.85*(1.-.45*wood));}`)};m.customProgramCacheKey=()=>'realhill';
    const o=new THREE.Mesh(g,m);o.userData.flat=true;o.receiveShadow=true;o.renderOrder=2;o.frustumCulled=false;scene.add(o);
    // trees on the nearer hills: rows of cypresses on the ridges, pines and oaks in groups
    const L=RS.hillTrees=[],P=g.attributes.position,V=(j,i)=>{const k=j*(NU+1)+i;return [P.getX(k),P.getY(k),P.getZ(k)]};for(let q=0;q<9000&&L.length<1700;q++){const j=1+Math.floor(_h2(q,1)**1.5*25),i=Math.floor(_h2(q,2)*NU),a=_h2(q,3),b=_h2(q,4),A=V(j,i),B=V(j,i+1),C=V(j+1,i),D=V(j+1,i+1),l=[0,1,2].map(k=>(A[k]*(1-a)+B[k]*a)*(1-b)+(C[k]*(1-a)+D[k]*a)*b);if(l[2]>-10&&(l[0]>-160&&l[0]<W+160)||l[2]>W-60||l[1]<0)continue;
      const f=hn(l[0]*.012+40,l[2]*.012),k=_h2(q,5);if(f<.42&&k>.12)continue;L.push({x:l[0],y:l[1]-.4,z:l[2],s:.85+.6*_h2(q,6),sp:hn(l[0]*.01,l[2]*.01+60)>.56?0:k<.5?3:k<.75?1:0,ry:k*6,hue:_h2(q,7)})}
  }

  // ---------- the sky ----------
  function buildSky(){
    const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...Object.fromEntries(['rSunD','rSunC','rZen','rHor','rGnd','rGlow','rFogC','rP','rCamW','rWx'].map(k=>[k,RU[k]])),uCl:RS.cl={value:new THREE.Vector4(.5,0,1,0)}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:RU.GLSL+`varying vec3 vD;uniform vec4 uCl;
      float f5(vec2 p){float a=0.,k=.5;for(int i=0;i<6;i++){a+=k*vn(p);p=p*2.07+vec2(3.1,1.7);k*=.5;}return a;}
      void main(){vec3 d=normalize(vD);vec3 c=rSky(d);float s=max(dot(d,rSunD),0.);
        c+=rSunC*(smoothstep(.99955,.9998,s)*26.+pow(s,900.)*1.6+pow(s,160.)*.22)*uCl.z;
        if(d.y>.005){vec2 p=d.xz/(d.y+.13)*1.05,o=vec2(rP.y*.0035,rP.y*.0012);p*=.8;float b=f5(p*1.15+o),w=f5(p*2.9+o*2.+b*1.3);float cv=uCl.x,x=b*.74+w*.34;float dn=smoothstep(cv,cv+.2,x);
          vec2 sd=normalize(rSunD.xz+1e-4)*.16;float b2=f5((p+sd)*1.15+o)*.74+f5((p+sd)*2.9+o*2.+b*1.3)*.34;float li=clamp(.62+(x-b2)*3.4,0.,1.);float thick=smoothstep(cv+.05,cv+.42,x);
          vec3 shade=mix(rHor,rZen,.35)*.62+rGlow*.05,lit=rSunC*.36+rHor*.4;vec3 cc=mix(shade,lit,li*(1.-.5*thick));cc+=rSunC*pow(s,14.)*.5*(1.-thick);
          float ci=f5(vec2(p.x*.55+p.y*.2,p.y*2.6)+o*3.);c=mix(c,lit*.95,smoothstep(.55,.95,ci)*.2*smoothstep(.05,.4,d.y));c=mix(c,cc,dn*smoothstep(.0,.14,d.y)*.96);}
        c=mix(c,mix(rFogC,rHor,.5)+rGlow*pow(s,6.)*.12,smoothstep(.1,-.02,d.y)*.8);gl_FragColor=vec4(c,1.);}`});
    const o=new THREE.Mesh(new THREE.SphereGeometry(3000,48,24),m);o.frustumCulled=false;o.renderOrder=5;o.userData.flat=true;scene.add(o);RS.sky=o;
  }

  // ---------- light through the day ----------
  const C3=(...a)=>new THREE.Vector3(...a),KEY=[// height of the sun: sun, zenith, horizon, glow
    [-.25,C3(.10,.14,.30),C3(.006,.011,.035),C3(.022,.034,.075),C3(0,0,0)],[-.06,C3(.16,.14,.22),C3(.035,.05,.13),C3(.30,.17,.14),C3(.5,.17,.04)],[.05,C3(1.9,.85,.34),C3(.10,.15,.33),C3(.78,.46,.27),C3(1.5,.62,.18)],[.2,C3(4.1,2.55,1.28),C3(.115,.215,.50),C3(.70,.60,.47),C3(1.15,.68,.28)],[.45,C3(4.7,3.75,2.55),C3(.085,.21,.56),C3(.54,.62,.66),C3(.62,.46,.27)],[1,C3(4.9,4.35,3.45),C3(.07,.19,.55),C3(.46,.60,.72),C3(.32,.28,.2)]];
  RS.time=(o)=>{const {sunDir,lightDir,night,WX,room,sun,sun2,hemi,camera,T}=o,e=sunDir.y;let i=0;while(i<KEY.length-2&&e>KEY[i+1][0])i++;const a=KEY[i],b=KEY[i+1],t=Math.max(0,Math.min(1,(e-a[0])/(b[0]-a[0]))),cl=WX.cloud*.85;
    RU.rSunC.value.lerpVectors(a[1],b[1],t).multiplyScalar(1-.8*cl);RU.rZen.value.lerpVectors(a[2],b[2],t);RU.rHor.value.lerpVectors(a[3],b[3],t);RU.rGlow.value.lerpVectors(a[4],b[4],t).multiplyScalar(1-.9*cl);
    const gy=(RU.rHor.value.x+RU.rHor.value.y+RU.rHor.value.z)/3;RU.rZen.value.lerp(_t3.set(gy*.62,gy*.68,gy*.76),cl);RU.rHor.value.lerp(_t3.set(gy*.92,gy*.96,gy),cl);
    RU.rSunD.value.copy(e>=0?sunDir:lightDir);const ly=lightDir.y,s=RU.rSunC.value,h=RU.rHor.value,z=RU.rZen.value;RU.rGnd.value.set((s.x*ly*.5+h.x)*.115,(s.y*ly*.5+h.y)*.115,(s.z*ly*.5+h.z)*.058);
    RU.rFogC.value.copy(h).multiplyScalar(.62).addScaledVector(z,.42);RU.rP.value.set(.00082+.0016*cl+.0004*night,T,room?1:0);RU.rCamW.value.copy(camera.position);RU.rWx.value.set(room?0:Math.max(0,Math.min(1,WX.pud||0)),room?0:Math.max(0,Math.min(1,WX.white||0)),0);
    sun.color.setRGB(s.x,s.y,s.z);sun.intensity=room?.42:1;sun2.color.setRGB(0,0,0);sun2.intensity=0;hemi.intensity=room?.5:0;RS.cl.value.x=.56-.34*cl;RS.cl.value.z=(e>-.05?1:0)*(1-cl);RAUTO.night.value=night;LIGHTMAT.color.setScalar(1.1+3.2*night);RS.exp=(1.05+1.85*night)*(room?1.2:1);RS.night=night;RS.room=room};
  const _t3=new THREE.Vector3();

  // ---------- the last pass: contact shade, glow, colours of a film ----------
  RS.post=(()=>{let rt=null,ao=null,ab=null,bl=[],W9=0,H9=0;const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);q.frustumCulled=false;sc.add(q);
    const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 vU;'+f,depthTest:false,depthWrite:false,blending:THREE.NoBlending}),U=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]));
    const DZ='uniform sampler2D tD;uniform vec4 uN;float lz(vec2 u){float z=texture2D(tD,u).x*2.-1.;return 2.*uN.x*uN.y/(uN.y+uN.x-z*(uN.y-uN.x));}';
    const mAO=mk(U({tD:null,uN:new THREE.Vector4(),uS:new THREE.Vector4()}),DZ+`uniform vec4 uS;
      vec3 vp(vec2 u){float z=lz(u);return vec3((u*2.-1.)*uN.zw*z,z);}
      void main(){vec3 P=vp(vU);if(P.z>160.){gl_FragColor=vec4(1.);return;}vec2 e=uS.xy;vec3 a=vp(vU+vec2(e.x,0.))-P,b=P-vp(vU-vec2(e.x,0.)),c=vp(vU+vec2(0.,e.y))-P,d=P-vp(vU-vec2(0.,e.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 N=normalize(cross(dx,dy));if(dot(N,P)>0.)N=-N;
        float r=clamp(.75/P.z,.004,.13),an=(mod(floor(gl_FragCoord.x),4.)+4.*mod(floor(gl_FragCoord.y),4.))/16.*6.283,o=0.;
        for(int i=0;i<10;i++){float k=(float(i)+.6)/10.,t=an+float(i)*2.399;vec2 s=vec2(cos(t)*uN.w/uN.z,sin(t))*r*k;vec3 v=vp(vU+s)-P;float l=length(v)+1e-4;o+=max(0.,dot(v/l,N)-.13-.02*P.z*.05)*(1.-smoothstep(.7,1.6,l));}
        gl_FragColor=vec4(clamp(1.-o*.21,0.,1.),0.,0.,1.);}`);
    const mBl=mk(U({tA:null,tD:null,uN:new THREE.Vector4(),uS:new THREE.Vector4()}),DZ+`uniform sampler2D tA;uniform vec4 uS;void main(){float z=lz(vU),a=0.,w=0.;for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){ivec2 q=clamp(ivec2(vU*vec2(textureSize(tA,0)))+ivec2(i,j),ivec2(0),textureSize(tA,0)-1);vec2 u=(vec2(q)+.5)/vec2(textureSize(tA,0));float k=1./(.05+abs(lz(u)-z)/z);a+=texelFetch(tA,q,0).x*k;w+=k;}gl_FragColor=vec4(a/w,0.,0.,1.);}`);
    const mD=mk(U({tA:null,uS:new THREE.Vector4()}),`uniform sampler2D tA;uniform vec4 uS;vec3 g(vec2 o){vec3 c=min(texture2D(tA,vU+o*uS.xy).rgb,vec3(uS.w));return max(c-uS.z,0.);}void main(){gl_FragColor=vec4((g(vec2(-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.)))*.17+g(vec2(0.))*.32,1.);}`);
    const mU=mk(U({tA:null,tB:null,uS:new THREE.Vector4()}),`uniform sampler2D tA,tB;uniform vec4 uS;void main(){vec3 c=vec3(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)c+=texture2D(tA,vU+vec2(i,j)*uS.xy).rgb*(2.-abs(float(i)))*(2.-abs(float(j)))/16.;gl_FragColor=vec4(c*uS.z+texture2D(tB,vU).rgb,1.);}`);
    const mF=mk(U({tA:null,tB:null,tO:null,tD:null,uN:new THREE.Vector4(),uS:new THREE.Vector4(),uE:new THREE.Vector4(),uM:new THREE.Vector4(),uG:new THREE.Vector3()}),DZ+`uniform sampler2D tA,tB,tO;uniform vec4 uS,uE,uM;uniform vec3 uG;
      vec3 film(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
      void main(){vec2 u=vU;vec3 c=texture2D(tA,u).rgb;float z=lz(u);
        if(uE.y>.001){vec2 dr=(u-uM.xy);float k=uE.y*smoothstep(.12,.62,length(dr*vec2(1.25,1.)))*smoothstep(4.,11.,z)*(1.-smoothstep(900.,2500.,z));if(k>.002){vec3 s=c;for(int i=1;i<7;i++)s+=min(texture2D(tA,u-dr*k*float(i)/6.).rgb,vec3(6.));c=s/7.;}}
        else{vec3 n=texture2D(tA,u+vec2(0.,uS.y)).rgb+texture2D(tA,u-vec2(0.,uS.y)).rgb+texture2D(tA,u+vec2(uS.x,0.)).rgb+texture2D(tA,u-vec2(uS.x,0.)).rgb;c=max(c+(c-n*.25)*.18*step(max(c.r,max(c.g,c.b)),2.5),c*.5);}
        c*=mix(vec3(1.),mix(vec3(.10,.085,.075),vec3(1.),texture2D(tO,u).x),uE.z);
        c=mix(c,texture2D(tB,u).rgb,.075);c+=uG*texture2D(tB,u).rgb*.02;c*=uE.x;c=film(c*1.18);float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,1.17);c*=mix(vec3(.95,.985,1.05),vec3(1.035,1.,.95),smoothstep(0.,.6,l));
        vec2 v=vU-.5;c*=1.-dot(v,v)*.42;c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`);
    const size=(w,h)=>{for(const t of[rt,ao,ab,...bl])if(t){if(t.depthTexture)t.depthTexture.dispose();t.dispose()}W9=w;H9=h;const o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};rt=new THREE.WebGLMultisampleRenderTarget(w,h,o);rt.samples=RQ.msaa||4;rt.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);const s={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};ao=new THREE.WebGLRenderTarget(w>>1,h>>1,s);ab=new THREE.WebGLRenderTarget(w>>1,h>>1,s);bl=[2,4,8,16,32].map(k=>new THREE.WebGLRenderTarget(Math.max(2,w/k|0),Math.max(2,h/k|0),{...o,depthBuffer:false}));bl.push(...[16,8,4,2].map(k=>new THREE.WebGLRenderTarget(Math.max(2,w/k|0),Math.max(2,h/k|0),{...o,depthBuffer:false})))};
    const _z=new THREE.Vector2();
    return (draw,renderer,scene,cam3,speed)=>{renderer.getDrawingBufferSize(_z);if(_z.x!==W9||_z.y!==H9)size(_z.x,_z.y);
      const pass=(m,t)=>{q.material=m;renderer.setRenderTarget(t);draw(sc,cam)},sh=renderer.shadowMap.needsUpdate;renderer.setRenderTarget(rt);draw(scene,cam3);renderer.setRenderTarget(null);
      const t=Math.tan(cam3.fov*Math.PI/360),N=[cam3.near,cam3.far,t*cam3.aspect,t],au=renderer.shadowMap.enabled;
      if(RQ.ao){mAO.uniforms.tD.value=rt.depthTexture;mAO.uniforms.uN.value.set(...N);mAO.uniforms.uS.value.set(1/W9,1/H9,0,0);pass(mAO,ao);mBl.uniforms.tA.value=ao.texture;mBl.uniforms.tD.value=rt.depthTexture;mBl.uniforms.uN.value.set(...N);mBl.uniforms.uS.value.set(2/W9,2/H9,0,0);pass(mBl,ab)}
      let src=rt.texture,sw=W9,shh=H9;for(let i=0;i<5;i++){mD.uniforms.tA.value=src;mD.uniforms.uS.value.set(1/sw,1/shh,0,i?1e4:24);pass(mD,bl[i]);src=bl[i].texture;sw=bl[i].width;shh=bl[i].height}
      for(let i=0;i<4;i++){mU.uniforms.tA.value=src;mU.uniforms.tB.value=bl[3-i].texture;mU.uniforms.uS.value.set(1/sw,1/shh,.85,0);pass(mU,bl[5+i]);src=bl[5+i].texture;sw=bl[5+i].width;shh=bl[5+i].height}
      const f=mF.uniforms;f.tA.value=rt.texture;f.tB.value=src;f.tO.value=ab.texture;f.tD.value=rt.depthTexture;f.uN.value.set(...N);f.uS.value.set(1/W9,1/H9,0,0);f.uE.value.set(RS.exp*.29*3.0,speed,RQ.ao&&!RS.room?.85:RQ.ao?.6:0,0);f.uM.value.set(.5,.56,0,0);pass(mF,null)};
  })();

  // earth under the earth: no light comes through the fine seams between road and grass
  function buildUnder(){const s=4,nx=Math.floor(W/s)+1,nz=Math.floor((-Z0-24)/s)+1,p=[],n=[],c=[],su=[],ix=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=Math.min(W,i*s),z=Z0+j*s;let low=.13;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(NET.oc(Math.max(0,Math.min(W,x+a*4)),Math.max(Z0,z+b*4))===1)low=1.15;if(landWet(x,z,5))low=9;p.push(x,H(x,z)-low,z);n.push(0,1,0);c.push(.5,.5,.5);su.push(1);if(i&&j){const k=j*nx+i;ix.push(k-nx-1,k-1,k-nx,k-nx,k-1,k)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('aSurf',new THREE.Float32BufferAttribute(su,1));g.setIndex(ix);const m=new THREE.Mesh(g,LANDMAT);m.receiveShadow=true;m.renderOrder=3;m.userData.flat=true;scene.add(m)}

  // ---------- all together ----------
  RS.build=()=>{buildUnder();buildMaps();scene.traverse(o=>{if(o.isSprite&&o.material.map){o.material.fog=false;o.material.color.setScalar(1.5)}});buildTrees();buildHills();
    grassMesh(13000,30,0,14.5,.4,false,1);grassMesh(15000,76,9,38,.62,true,2);grassMesh(15000,230,30,115,.95,true,3);buildSky()};
  // needs the pictures: called when they are on the graphics card
  RS.finish=renderer=>{const g={};for(const k of IMP)g[k]=RS.geos[k][0];const tex=bakeTrees(renderer,g);RS.imp.tex=tex;const all=[...RS.impList,...RS.hillTrees];RS.imp.main=impMesh(all,tex,false);RS.imp.cast=impMesh(all.filter(o=>o.x>-160&&o.x<W+160&&o.z>Z0-160&&o.z<W),tex,true);scene.add(RS.imp.main,RS.imp.cast);_ll.x=1e9};
  RS.far={x:1e9,z:0,d:new THREE.Vector3()};
  RS.step=(camera,sun2,lightDir,at,h,visible)=>{if(!RS.imp.main)return;
    const vis=visible&&!RS.room,land=true;for(const m of RS.grass)m.visible=vis&&land&&RQ.grass>0;RS.sky.visible=vis;RS.imp.main.visible=vis;RS.sky.position.copy(camera.position);
    camera.getWorldDirection(_ld);const l=Math.hypot(_ld.x,_ld.z)||1,ha=Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.max(1,camera.aspect)/Math.max(.55,l))+.1;RS.fwd.value.set(_ld.x/l,_ld.z/l,l<.55?-2:Math.cos(Math.min(3.1,ha)),0);
    if(vis)pickTrees(camera);
    // the wide shadow picture is drawn anew only when the player has moved on or the sun has
    const F=RS.far,moved=(F.x-at.x)**2+(F.z-at.z)**2>1600||F.d.distanceToSquared(lightDir)>.00012;sun2.shadow.autoUpdate=false;if(moved||RS.frame++<3){F.x=at.x;F.z=at.z;F.d.copy(lightDir);sun2.position.copy(lightDir).multiplyScalar(420).add(_t3.set(at.x,h,at.z));sun2.target.position.set(at.x,h,at.z);sun2.updateMatrixWorld();sun2.target.updateMatrixWorld();sun2.shadow.needsUpdate=true}};
}
