// real_cast.js: people with true proportions for the realistic look: skin, cloth and hair, knees and elbows that bend.
// Loaded after walk.js; it replaces look, makePerson and makeHero of the drawn look, and gives makeWalkers its people.
const RCAST={};
if(REAL){
  let raw=null;const buf=()=>{if(raw)return raw;const s=atob(RPEOPLEDATA),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return raw=a.buffer};
  const KIN={gladiator:'jacket',pizzaiolo:'vendor',swissguard:'student',diva:'mom',chef:'vendor'},of=k=>RPEOPLE[k]?k:KIN[k]||'dad',geos={};
  const info=k=>{const [H,hip,knee,sh,el,shz,hy,hs,hx]=RPEOPLE[of(k)].m;return {H,hip,knee,sh,el,shz,hy,hs,hx,arm:{o:[0,sh,shz]},eye:hy+.01}};
  const geo=(k,l)=>{k=of(k);if(geos[k+l])return geos[k+l];const [off,n,ni]=RPEOPLE[k].l[l],b=buf(),P=new Int16Array(b,off,n*4),g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)p[i*3+c]=P[i*4+c]/12000;let o=off+n*8;
    g.setAttribute('position',new THREE.BufferAttribute(p,3));const N=new Int8Array(b,o,n*4),nn=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)nn[i*3+c]=N[i*4+c]/127;g.setAttribute('normal',new THREE.BufferAttribute(nn,3));o+=n*4;g.setAttribute('aC',new THREE.BufferAttribute(new Uint8Array(b,o,n*4),4,true));o+=n*4;g.setAttribute('aJ',new THREE.BufferAttribute(new Uint8Array(b,o,n*4),4));o+=n*4;g.setIndex(new THREE.BufferAttribute(new Uint16Array(b,o,ni),1));const q=info(k);g.userData.top=[q.hx,q.hy+q.hs*.92,0];g.userData.own='officer';return geos[k+l]=g};
  const L=n=>RLAYERS.indexOf(n)+'.';
  // the pose: every point knows its limb and how far the upper and the lower joint carry it
  const POSE=walk=>`attribute vec4 aC,aJ;uniform vec4 uP,uLeg,uArm;uniform float uZ,uT;uniform mat3 uArmR;${walk?'attribute float iPhase;attribute vec3 iShirt,iHair;':'uniform vec3 iShirt,iHair;'}
    mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
    void bend(inout vec3 p,inout vec3 n){float lb=floor(aJ.y*.5+.01),sd=mod(aJ.y,2.)>.5?1.:-1.,wu=aJ.z/255.,wl=aJ.w/255.;vec4 lg=uLeg,ar=uArm;
      ${walk?`float still=step(99.,iPhase),f=uT*6.+iPhase,rn=fract(iPhase*7.31+instanceMatrix[3].x*.37);
      if(still>.5){lg=vec4(.05,-.08,-.04,-.02);ar=vec4(.06,rn>.62?1.65:.22,.04,rn<.3?1.45:.2);}
      else{float s=sin(f),c=cos(f);lg=vec4(-.44*s+.05,-(.1+.92*max(0.,-c)),.44*s+.05,-(.1+.92*max(0.,c)));ar=vec4(-.42*s,.3+.12*s,.42*s,.3-.12*s);}`:''}
      if(lb>.5&&lb<1.5){float th=sd>0.?lg.x:lg.z,kn=sd>0.?lg.y:lg.w;mat2 K=r2(kn*wl),M=r2(th*wu);p.xy=K*(p.xy-vec2(0.,uP.y))+vec2(0.,uP.y);p.xy=M*(p.xy-vec2(0.,uP.x))+vec2(0.,uP.x);n.xy=M*(K*n.xy);}
      else if(lb>1.5){float el=sd>0.?ar.w:ar.y;mat2 K=r2(el*wl);vec2 e=vec2(-.006,uP.w);p.xy=K*(p.xy-e)+e;n.xy=K*n.xy;
        ${walk?'':'if(sd>0.){vec3 o=vec3(0.,uP.z,uZ);p=mix(p,uArmR*(p-o)+o,wu);n=normalize(mix(n,uArmR*n,wu));}else'}{mat2 M=r2((sd>0.?ar.z:ar.x)*wu);p.xy=M*(p.xy-vec2(0.,uP.z))+vec2(0.,uP.z);n.xy=M*n.xy;}}}
    `;
  const uni=q=>({uP:{value:new THREE.Vector4(q.hip,q.knee,q.sh,q.el)},uZ:{value:q.shz},uLeg:{value:new THREE.Vector4(.04,-.06,-.03,-.03)},uArm:{value:new THREE.Vector4(.05,.22,.05,.22)},uArmR:{value:new THREE.Matrix3()},uT:WALKT,iShirt:{value:new THREE.Color('#8899aa')},iHair:{value:new THREE.Color('#33241a')}});
  function castMat(u,walk){
    const m=new THREE.MeshStandardMaterial({roughness:.8});m.userData.late=4;m.defines.REAL_SKIN='';
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);if(walk){delete s.uniforms.iShirt;delete s.uniforms.iHair}
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+POSE(walk)+'varying vec3 vC,vRp,vRn;varying float vS,vA;')
        .replace('#include <beginnormal_vertex>','vec3 bp=position,objectNormal=normal;bend(bp,objectNormal);').replace('#include <begin_vertex>',`vec3 transformed=bp;vRp=position;vRn=normal;vS=aJ.x;vA=aC.a;vC=aC.rgb;float wh=step(.985,min(vC.r,min(vC.g,vC.b)));vC=pow(vC,vec3(2.2));if(vS>1.5&&vS<2.5&&wh>.5)vC=iShirt;if(vS>3.5&&vS<4.5&&wh>.5)vC=iHair;`);
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_pars_fragment>',`#include <clipping_planes_pars_fragment>
        precision highp sampler2DArray;uniform sampler2DArray rA,rN;varying vec3 vC,vRp,vRn;varying float vS,vA;`)
        .replace('#include <normal_fragment_maps>',`{int s=int(vS+.5);vec3 c=vC,an=abs(vRn),ox=dFdx(vRp),oy=dFdy(vRp);float far=length(vFogW),fk=1.-smoothstep(5.,24.,far),ro=.85;vec2 uv,dx,dy;if(an.x>an.z){uv=vRp.zy;dx=ox.zy;dy=oy.zy;}else{uv=vRp.xy;dx=ox.xy;dy=oy.xy;}
          rAO=.25+.75*vA;
          if(s==1){ro=.52;rTr=1.;c*=1.+.05*(vn(vRp.xy*90.+vRp.z*60.)-.5);}
          else if(s==4){float st=vn(vec2(atan(vRn.z,vRn.x)*26.,vRp.y*9.))*.6+vn(vec2(atan(vRn.z,vRn.x)*70.,vRp.y*14.))*.4;c*=.55+.85*st;ro=.46;normal=normalize(normal+(st-.5)*fk*.35);}
          else if(s==5){ro=.38;}else if(s==6){ro=.07;rAO=.4+.6*vA;}else if(s==9){ro=.42;}
          else{float l=s==3?${L('denim')}:s==7?${L('wool')}:s==10?${L('linen')}:${L('cotton')},k=s==3?2.6:s==7?3.2:s==8?2.2:3.;vec3 t=textureGrad(rA,vec3(uv*k,l),dx*k,dy*k).rgb,n=textureGrad(rN,vec3(uv*k,l),dx*k,dy*k).xyz;float g=dot(t,vec3(.33))/(s==3?.105:s==7?.12:s==10?.22:.27);c*=mix(1.,clamp(g,.4,1.8),.7);
            // soft creases of the cloth where the body bends
            float cr=vn(vec2(vRp.y*19.+vRp.z*9.,vRp.x*14.))-vn(vec2(vRp.y*19.+vRp.z*9.+.6,vRp.x*14.+.3));vec2 q=(n.xy*2.-1.)*fk*.9;vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px),T=r1*dx.x+r2*dy.x,B=r1*dx.y+r2*dy.y;normal=normalize(normal+(T*q.x+B*(q.y+cr*.55))*inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12)));ro=s==3?.88:.94;}
          diffuseColor.rgb=c;roughnessFactor=ro;}`)};
    m.customProgramCacheKey=()=>'cast'+!!walk;return m}
  function castDepth(u,walk){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);if(walk){delete s.uniforms.iShirt;delete s.uniforms.iHair}s.vertexShader=POSE(walk)+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,nq=vec3(0.,1.,0.);bend(transformed,nq);')};m.customProgramCacheKey=()=>'castd'+!!walk;return m}
  RCAST.TONES=['#6f879c','#a8584e','#4f6b57','#c9b48f','#7d6a8c','#d9d6cd','#3f5573','#b98448','#8b98a3','#5d4a42','#c27a78','#94a27a'];RCAST.HAIRS=['#1c1512','#2f2018','#4a2f1c','#6b4a2c','#8a6a44','#3a3331'];
  const lin=(c,h)=>{c.set(h);c.r=c.r**2.2;c.g=c.g**2.2;c.b=c.b**2.2;return c};
  // bright toy colours become colours of cloth
  const cloth=h=>{const c=new THREE.Color(h),q={};c.getHSL(q);return '#'+new THREE.Color().setHSL(q.h,Math.min(.52,q.s*.62),Math.min(.82,q.l*.88)).getHexString()};RCAST.cloth=cloth;
  look=(type,shirt,hair)=>{const q=info(type),d=RPEOPLE[of(type)].c;return {q,main:geo(type,0),shirt:shirt?cloth(shirt):d[0],hair:hair||d[1]}};
  const E3=new THREE.Euler(),M4=new THREE.Matrix4();
  function figure(){
    const u=uni(info('dad')),m=new THREE.Mesh(new THREE.BufferGeometry(),castMat(u)),f={u,m,q:info('dad'),look(...a){const l=look(...a),q=f.q=l.q;m.geometry=l.main;u.uP.value.set(q.hip,q.knee,q.sh,q.el);u.uZ.value=q.shz;lin(u.iShirt.value,l.shirt);lin(u.iHair.value,l.hair);return l}};
    m.customDepthMaterial=castDepth(u);m.castShadow=m.receiveShadow=true;return f}
  makePerson=(...first)=>{
    const g=new THREE.Group(),arm=new THREE.Group(),f=figure();g.add(f.m,arm);
    const p={g,arm,hip:.5,fig:f,look(...a){const l=f.look(...a);arm.position.fromArray(l.q.arm.o);p.hip=l.q.hip},sit(){f.u.uLeg.value.set(1.5,-1.45,1.42,-1.4);f.u.uArm.value.set(.5,.75,.5,.75);p.seat=1;f.m.position.y=.5-f.q.hip;arm.position.y=f.q.sh+f.m.position.y;return p}};
    f.m.onBeforeRender=()=>{const r=arm.rotation,up=Math.abs(r.x)>1||r.z>1;f.u.uArmR.value.setFromMatrix4(M4.makeRotationFromEuler(r));f.u.uArm.value.w=up?.35:p.seat?.75:.22};
    p.look(...first);return p};
  makeHero=()=>{
    const g=new THREE.Group(),f=figure(),armR=new THREE.Group(),piv={};g.add(f.m,armR);g.visible=false;scene.add(g);const u=f.u;
    return {g,piv,armR,eye:1.6,look(type){const l=f.look(type);armR.position.fromArray(l.q.arm.o);this.eye=l.q.eye},
      pose(ph,amp,wave,sit,time,air){
        const s=Math.sin(ph)*amp,c=Math.cos(ph),a=Math.min(1,amp),run=Math.max(0,amp-1),L=u.uLeg.value,A=u.uArm.value,st=1-sit;
        if(air)L.set(.95,-1.25,-.25,-.7);else L.set((-s*.5+.04)*st+1.5*sit,-(.06+(.1+.95*Math.max(0,-c)*(1+run*.6))*a)*st-1.45*sit,(s*.5-.03)*st+1.42*sit,-(.04+(.1+.95*Math.max(0,c)*(1+run*.6))*a)*st-1.4*sit);
        A.set(air?-.9:-s*.5+.05+.45*sit,.2+run*2.2+.12*s+.5*sit,0,wave>0?.35+Math.sin(time*10)*.25:.2+run*2.2-.12*s+.5*sit);
        E3.set(wave>0?-2.5+Math.sin(time*10)*.12:0,0,wave>0?0:air?-.9:s*.5+.05+.45*sit);u.uArmR.value.setFromMatrix4(M4.makeRotationFromEuler(E3));armR.rotation.copy(E3);
        f.m.position.y=-(f.q.hip-.5)*sit;
      },
      // on two wheels: knees and elbows bend so that feet and hands reach their places. o: points from the hip, x forward, y up
      get hip(){return f.q.hip},get arms(){return [f.q.sh-f.q.hip,(f.q.sh-f.q.el)*1.98]},ride(o){
        const q=f.q,L=u.uLeg.value,A=u.uArm.value,t=q.hip-q.knee,s=q.knee-.10,c=Math.cos(o.lean),n=Math.sin(o.lean),loc=(x,y)=>[x*c-y*n,x*n+y*c],R=reach2(...loc(...o.right),t,s,1),E=reach2(...loc(...o.left),t,s,1);L.set(R[0],R[1],E[0],E[1]);
        const [hx,hy]=loc(...o.hand),ua=q.sh-q.el,h=reach2(hx,hy-(q.sh-q.hip),ua,ua*1.02,-1);A.set(h[0]+o.steer*.10,h[1],0,o.wave?.4:h[1]);E3.set(o.wave?-2.5:0,0,o.wave?0:h[0]-o.steer*.10);u.uArmR.value.setFromMatrix4(M4.makeRotationFromEuler(E3));armR.rotation.copy(E3);f.m.position.y=0}}};
  // the people in the streets: detailed near the camera, lighter further away
  RCAST.walkers=list=>{
    const folk=list.filter(o=>!o.w.cop),own=[...(LOCALS?LOCALS.folk:[]),'student','jacket'],turn=Array.from({length:9*own.length*2},(_,i)=>i%2?own[(i>>1)%own.length]:WALKKIND[(i>>1)%7]);
    return {list,kinds:[...WALKKIND,...own,'officer','officer_f'].map((k,j)=>{
      const cop=k.startsWith('officer'),who=cop?list.filter(o=>o.w.cop===k):folk.filter((o,i)=>turn[i%turn.length]===k),n=who.length,q=info(k),u=uni(q),mat=castMat(u,1),dep=castDepth(u,1),d=RPEOPLE[of(k)].c,mine=LOCALS&&LOCALS.folk.includes(k)&&!/vendor|scarf|visitor/.test(k);
      const mk=(l,max)=>{const s=geo(k,l),g=new THREE.BufferGeometry();for(const a in s.attributes)g.setAttribute(a,s.attributes[a]);g.setIndex(s.index);g.userData=s.userData;g.setAttribute('iPhase',new THREE.InstancedBufferAttribute(new Float32Array(max),1));for(const a of['iShirt','iHair'])g.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(max*3),3));
        const m=new THREE.InstancedMesh(g,mat,max);m.customDepthMaterial=dep;m.frustumCulled=false;m.castShadow=l===0;m.receiveShadow=true;scene.add(m);return {m,g,max}};
      const F=mk(1,Math.max(1,n)),N=mk(0,Math.max(1,Math.min(n,14)));
      who.forEach((o,i)=>{o.shirt=lin(new THREE.Color(),mine||cop?d[0]:RCAST.TONES[(i*5+j*3)%12]);o.hair=lin(new THREE.Color(),mine||cop||k==='grandma'||k==='scarf'?d[1]:RCAST.HAIRS[(i*3+j)%6]);o.ph=(i*1.7+j)%6.28;o.sx=o.sz=0;o.size=.95+.1*((i*.37+j*.13)%1)});
      return {m:F.m,g:F.g,who,near:N}})}};
}
