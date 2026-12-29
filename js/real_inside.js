// real_inside.js: the rooms in the realistic look. Every room (rr_<name>.js) is loaded when somebody comes near its door. Its light was worked out in Blender; here are floors, walls, reflections and the view from the windows.
const RR={d:{},w:{}};
if(REAL){
  RR.got=(id,D)=>{RR.d[id]=D;const w=RR.w[id]||[];RR.w[id]=[];for(const f of w)f()};
  RR.load=(id,f)=>{if(!RRMETA[id])return f&&f();if(RR.d[id])return f&&f();if(RR.w[id]){if(f)RR.w[id].push(f);return}RR.w[id]=f?[f]:[];const s=document.createElement('script');s.src='js/rr_'+id+'.js';s.onerror=()=>{delete RR.w[id]};document.head.append(s)};
  // floor, its colour, wall, its colour, colour of the panels. floors: 0 oak in herringbone, 1 boards, 2 stone tiles, 3 chequered, 4 carpet; walls: 0 plaster, 1 brick, 2 dressed stone, 3 white tiles
  const C=CITY.c||'ad',WALL={js:[2,'#e6d6b4'],ln:[1,'#c49a78'],ny:[1,'#b0705a']}[C]||[0,'#efe4cf'],
    ST={pizza:[2,'#b98a68',...(C==='js'?WALL:C==='ny'||C==='ln'?WALL:[0,'#ecd0a0']),'#5f7a58'],school:[1,'#c39a6a',0,'#e9e4d2','#8fae9c'],vet:[2,'#cdd2cc',0,'#e6efe9','#7fa79e'],library:[0,'#a87a50',0,'#d8cdb4','#4e5f4c'],ice:[3,'#e6dcd6',3,'#f3e9e6','#d9a3ac'],zoo:[2,'#8f9da6',0,'#4a6c80','#2f4a5c'],fire:[2,'#a9adb0',1,'#a87868','#8a3a34'],bakery:[2,'#c9a47a',...(WALL[0]?WALL:[0,'#f0dcb4']),'#8a6644'],
      grandma:[1,'#a8764a',0,'#ecd9c8','#b98a84'],home:[0,'#c09468',0,'#ece6d8','#ece6d8'],pool:[2,'#c4d6da',3,'#e4f0f2','#5f8fb0'],cinema:[4,'#3a3340',0,'#5a3a44','#3a2430'],toys:[1,'#cda878',0,'#f0e2b8','#6f9ab4'],market:[2,'#c6c8c6',0,'#eceee6','#eceee6'],paint:[2,'#a8a8a4',...(WALL[0]?WALL:[0,'#eee8da']),'#eee8da'],pharm:[2,'#dfe3df',0,'#f0f4f0','#8fb8a6'],flowers:[2,'#a89a88',...(WALL[0]?WALL:[0,'#e4e6d2']),'#e4e6d2'],clothes:[0,'#b48c60',0,'#ece4e0','#ece4e0'],police:[2,'#b4bac0',0,'#e4e8ec','#5a7090'],mine:[1,'#c09468',0,'#ffffff','#ffffff']};
  const Ly=n=>Math.max(0,RLAYERS.indexOf(n))+'.';
  const MAT9=(fl,wl)=>{const m=new THREE.MeshBasicMaterial({vertexColors:true});m.alphaToCoverage=true;
    m.onBeforeCompile=s=>{
      s.uniforms.rNight=RAUTO.night;
      s.vertexShader='attribute float aL,aK;varying float vL,vK;varying vec3 vO,vN,vF,vCc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=aL<.5?.78:aL-1.;vK=aK;vO=position;{mat3 m9=mat3(modelMatrix);vN=m9*normal;vec4 w9=modelMatrix*vec4(position,1.);vO=w9.xyz-vec3('+RX+'.,0.,'+RZ+'.);vF=w9.xyz-cameraPosition;}');
      s.fragmentShader=s.fragmentShader.replace('void main() {',`precision highp sampler2DArray;uniform sampler2DArray rA,rN;uniform float rNight;varying float vL,vK;varying vec3 vO,vN,vF;
      vec3 lampsUp(vec3 p,vec3 d,float k){if(d.y<.02)return vec3(0.);vec3 q=p+d*(5.5-p.y)/d.y;vec2 c=vec2(clamp(floor(q.x/6.+.5),-1.,1.)*6.,q.z<-1.25?-4.:1.5);float r=length(q.xz-c);return vec3(1.,.90,.74)*(smoothstep(.22+k*2.5,.10,r)*(5./(1.+k*24.)));}
      vec3 seen(vec3 d,float seed){float el=d.y/max(.05,length(d.xz))+.17,az=atan(d.x,-d.z)*2.6+seed;vec3 c=rSky(normalize(vec3(d.x,max(d.y,.02)+.05,d.z)));
        for(int i=0;i<2;i++){float f=i<1?7.:3.6,x=az*f*1.7+float(i)*3.7,b=floor(x),h=(i<1?.05:.0)+.15*rh1(vec2(b,3.+float(i)));if(el<h){vec2 w=vec2(fract(x)*4.,(h-el)*(i<1?34.:20.));vec2 g=abs(fract(w)-.5);float wi=step(g.x,.22)*step(g.y,.30)*step(1.,w.y),on=step(.45,rh1(floor(w)+b*7.));vec3 wall=mix(vec3(${C==='js'?'.56,.46,.32':C==='ny'||C==='ln'?'.38,.20,.13':'.58,.44,.28'}),vec3(.45,.40,.34),rh1(vec2(b,9.)));c=mix(wall*(rAmb(vec3(0.,.2,1.))+rSunC*.16),mix(vec3(.05,.07,.09)*(rAmb(vec3(0.,1.,0.))+.1),vec3(1.7,1.1,.45)*on,rNight),wi);}}
        float t=.02+.05*vn(vec2(az*9.,1.))+.03*vn(vec2(az*31.,4.));if(el<t-.03)c=vec3(.045,.085,.028)*(rAmb(vec3(0.,1.,0.))*1.2+rSunC*.18)*(.6+.8*vn(vec2(az*60.,el*90.)));if(el<-.16)c=vec3(.30,.28,.25)*(rAmb(vec3(0.,1.,0.))+rSunC*.2)*.5;return c;}
      void main() {`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      {int k=int(vK+.5);vec3 b=diffuseColor.rgb,N=normalize(vN),an=abs(N),V=normalize(vF),ox=dFdx(vO),oy=dFdy(vO);vec2 uv,dx,dy;if(an.y>an.x&&an.y>an.z){uv=vO.xz;dx=ox.xz;dy=oy.xz;}else if(an.x>an.z){uv=vO.zy;dx=ox.zy;dy=oy.zy;}else{uv=vO.xy;dx=ox.xy;dy=oy.xy;}
        float l=${Ly('plaster')},s=.35,bu=0.,ro=.6,sp=.04,me=0.,mean=.66;vec3 em=vec3(0.);float al=1.;
        if(k==7){${[`l=${Ly('parquet')};s=.42;bu=.5;ro=.16;mean=.24;`,`l=${Ly('plankf')};s=.40;bu=.5;ro=.18;mean=.11;`,`l=${Ly('floort')};s=.34;bu=.7;ro=.14;mean=.19;`,`l=${Ly('check')};s=.30;bu=.4;ro=.10;mean=.165;`,`l=${Ly('wool')};s=1.2;bu=1.;ro=.9;mean=.4;`][fl]}}
        else if(k==8){${[`bu=.35;ro=.8;`,`l=${Ly('brick')};s=.42;bu=1.1;ro=.8;mean=.25;`,`l=${Ly(JERU?'jstone':'marble')};s=.36;bu=1.;ro=.85;mean=${JERU?'.27':'.6'};`,`l=${Ly('wtile')};s=.55;bu=.8;ro=.12;mean=.52;`][wl]}}
        else if(k==10){l=${Ly('wtile')};s=.8;bu=.8;ro=.12;mean=.52;}else if(k==9){bu=.12;ro=.42;}else if(k==15){bu=.2;ro=.9;}
        else if(k==1){l=${Ly('plankf')};s=1.1;bu=.35;ro=.34;mean=.11;if(an.y<.7){uv=uv.yx;dx=dx.yx;dy=dy.yx;}}
        else if(k==2){l=${Ly('linen')};s=2.6;bu=.7;ro=.95;mean=.32;}else if(k==20){l=${Ly('wool')};s=1.6;bu=1.;ro=.97;mean=.4;}else if(k==11){l=${Ly('linen')};s=.5;bu=.25;ro=.38;mean=.32;}
        else if(k==16){l=${Ly('wool')};s=2.2;bu=.9;ro=.9;mean=.4;}else if(k==17){bu=.9;s=1.7;ro=.6;}else if(k==21){l=${Ly('marble')};s=.7;bu=.4;ro=.35;mean=.6;}else if(k==18||k==14){s=2.;bu=.4;ro=.40;}
        else if(k==3){ro=.26;me=.85;}else if(k==19){ro=.10;}else if(k==0)ro=.45;
        vec3 t=textureGrad(rA,vec3(uv*s,l),dx*s,dy*s).rgb,n=textureGrad(rN,vec3(uv*s,l),dx*s,dy*s).xyz;n.xy=n.xy*2.-1.;float far=length(vF),fk=1.-smoothstep(9.,26.,far);
        if(k==7||k==8||k==10||k==1)b*=mix(vec3(1.),mix(vec3(dot(t,vec3(.3,.59,.11))),t,k==8&&${wl}==1?.35:.55)/mean,k==8&&${wl}==0?.22:1.);else if(k!=3&&k!=19&&k!=4&&k!=5&&k!=6&&k!=12&&k!=13)b*=mix(1.,dot(t,vec3(.3,.59,.11))/mean,k==15||k==9||k==0?.12:.6);
        if(k==17)b*=mix(vec3(.72,.55,.40),vec3(1.12),smoothstep(-.3,.7,N.y+.4*(n.z-.5)));if(k==16)b*=.8+.35*vn(vO.xy*46.+vO.z*37.);if(k==18)b*=.82+.3*vn(vO.xz*37.+vO.y*31.);
        vec3 N2=N;if(bu>0.){vec3 T=an.y>.7?vec3(1.,0.,0.):normalize(vec3(-N.z,0.,N.x)*(an.x>an.z?-sign(N.x):sign(N.z))),B=an.y>.7?vec3(0.,0.,1.):vec3(0.,1.,0.);N2=normalize(N+(T*n.x+B*n.y)*bu*fk);}
        float vl=max(vL,.001),L=pow(vl,1.28)*1.06*(1.+.55*dot(N2-N,normalize(vec3(.25,.75,.55)))+(bu>.3?(n.z-.5)*.25*fk:0.));vec3 wa=mix(vec3(1.,.86,.70),vec3(1.,.95,.88),clamp(L*.8,0.,1.))*1.32,R=reflect(V,N2);
        vec3 room=mix(vec3(.30,.26,.21),vec3(.78,.72,.64),smoothstep(-.4,.7,R.y))*(.35+.65*min(1.,vl*1.4));float f=pow(clamp(1.+dot(V,N2),0.,1.),5.);
        vec3 c=b*L*wa*(1.-me);float gl=1.-ro;vec3 re=room*mix(1.,.6,ro)+lampsUp(vO,R,ro*ro);
        c+=re*(sp+(1.-sp)*f*gl)*gl*gl*(1.-me)*min(1.,vl*2.)*1.5+re*b*me*1.25;
        if(k==14)c+=b*vec3(.5,.7,.1)*L*.35*max(0.,.6-abs(dot(V,N)));
        if(k==4){float fr=.05+.7*f;c=re*(.25+fr);al=.03+fr*.7;if(b.r<.5*b.b||b.g>1.6*b.r||b.r>1.6*b.b){c+=b*L*.9;al=.8;}}
        if(k==5)c=b*(2.4+1.2*rNight);if(k==12)c=b*1.55+re*.05;
        if(k==13){float w=vn(vO.xz*2.4+rP.y*.6+vO.y)*.5+vn(vO.xz*4.6-rP.y*.5+vO.yx*2.)*.5;float ca=pow(1.-abs(w*2.-1.),6.);c=an.y>.7?b*(.5+.9*ca)*L*2.+re*(.06+.6*f):mix(vec3(.004,.05,.11),vec3(.05,.34,.48),clamp((vO.y-.9)/3.,0.,1.))*(.8+.5*ca);}
        if(k==6)c=seen(V,vO.x*.02+vO.z*.03)*.62*(1.-f*.4)+re*(.04+.4*f);
        diffuseColor=vec4(c,al);}`)};
    const k9='room'+fl+wl;m.customProgramCacheKey=()=>k9;return m};
  const mats={};RR.mat=id=>{const s=ST[id]||ST.home,k=s[0]+'_'+s[2];return mats[k]||(mats[k]=MAT9(s[0],s[2]))};
  const raw=t=>{const s=atob(t),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a.buffer};
  RR.geo=(id,wall)=>{const D=RR.d[id],s=ST[id]||ST.home,p=new Int16Array(raw(D.p)),n=new Int8Array(raw(D.n)),c=new Uint8Array(raw(D.c)),l=new Uint8Array(raw(D.l)),N=c.length,g=new THREE.BufferGeometry(),pos=new Float32Array(N*3),col=new Float32Array(N*3),aL=new Float32Array(N),aK=new Float32Array(N);
    const own={FL:s[1],WL:wall||s[3],DA:s[4]},pal=RRPAL.map(([k,h])=>new THREE.Color(own[k]||h).toArray());for(let i=0;i<N*3;i++)pos[i]=p[i]/2500;for(let i=0;i<N;i++){const q=pal[c[i]];col[i*3]=q[0];col[i*3+1]=q[1];col[i*3+2]=q[2];aK[i]=RRPAL[c[i]][2];aL[i]=1+(l[i]/255)**2*2}
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3,true));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aL',new THREE.BufferAttribute(aL,1));g.setAttribute('aK',new THREE.BufferAttribute(aK,1));g.setIndex(new THREE.BufferAttribute(D.b?new Uint32Array(raw(D.i)):new Uint16Array(raw(D.i)),1));delete RR.d[id].p;return g};
  RR.scene=(id,wall)=>{const key=id+(wall||'');if(_rooms[key])return _rooms[key];const q=RRMETA[id],D=RR.d[id];if(!D.g)D.g=RR.geo(id);let g=D.g;
    if(wall){const w=new THREE.Color(wall).lerp(new THREE.Color('#efe6d6'),.45),k=g.attributes.aK.array,c=g.attributes.color.clone();for(let i=0;i<k.length;i++)if(k[i]===8||k[i]===9)c.setXYZ(i,w.r,w.g,w.b);const o=g;g=new THREE.BufferGeometry();for(const a in o.attributes)g.setAttribute(a,o.attributes[a]);g.setAttribute('color',c);g.setIndex(o.index)}
    const grp=new THREE.Group(),host=makePerson(ROOMINFO[id][1]),ring=new THREE.Mesh(_ringG,RINGMAT),shade=new THREE.Mesh(new THREE.CircleGeometry(.5,18).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.3,depthWrite:false})),hs=shade.clone();
    host.g.position.set(q.host[0],0,q.host[1]);host.g.rotation.y=-Math.PI/2;hs.position.set(q.host[0],.05,q.host[1]);const spot=id==='toys'?[.7,2.6]:q.spot;ring.position.set(spot[0],.1,spot[1]);const m=new THREE.Mesh(g,RR.mat(id));m.userData.flat=true;
    grp.add(m,host.g,ring,shade,hs);grp.position.set(RX,0,RZ);grp.visible=false;scene.add(grp);return _rooms[key]={id,grp,host,ring,shade,walls:q.walls,hostAt:q.host,spot,tramp:q.spot}};
  // the room of the home, which the child furnishes, gets the same floor, walls and light
  RR.home=(g,k,D)=>{const c=g.attributes.color,p=g.attributes.position.array,n=c.count,aK=new Float32Array(n),aL=new Float32Array(n),pc=g.userData.pal,nn=g.attributes.normal.array;for(let i=0;i<n;i++){const h=D.pal[pc[i]],q=new THREE.Color(h),u={};q.getHSL(u);aK[i]=k==='shell'?(h==='#fdeec1'?8:h==='#e0b884'||h==='#d6ab74'?7:0):u.h>.04&&u.h<.12&&u.s>.2&&u.s<.8&&u.l<.72?1:u.l>.93?19:u.s<.12&&u.l<.85&&u.l>.5?3:p[i*3+1]<.1?20:2;
      const x=p[i*3],y=p[i*3+1],z=p[i*3+2];let L=k==='shell'?.62+.16*nn[i*3+1]:.60+.30*Math.max(0,nn[i*3+1])+.10*nn[i*3+2];if(k==='shell')L*=.72+.28*Math.min(1,Math.min(10-Math.abs(x),7.5-Math.abs(z)+(z>7?9:0),y<2.8?y+.8:9)/1.3);else L*=.62+.38*Math.min(1,y/.9);aL[i]=1+L;const e=new THREE.Color(c.getX(i),c.getY(i),c.getZ(i));if(k!=='shell'){e.getHSL(u);e.setHSL(u.h,u.s*.72,u.l*.92)}}
    g.setAttribute('aK',new THREE.BufferAttribute(aK,1));g.setAttribute('aL',new THREE.BufferAttribute(aL,1));return g};
}
