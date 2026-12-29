// ground.js: the ground of the city: asphalt, kerbs, pavements, lanes and yards that follow the hills, the lines on the road, stairs, and what stands along the streets
const SOILC={road:'#717d8a',kerb:'#f7f2e6',pave:'#e2dac8',grass:'#82cc66',yard:'#ece5d6'},FIELDC='#b08a5c',TRACKC='#cfae7e';
const PEDCOL=CITY.pedcol||'#e6dfcf',ALLEYCOL=CITY.alleycol||'#b8aea0';
const inWall=(()=>{const P=PLAN.wall;if(!P)return ()=>false;return (x,z)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)k=!k}return k}})();
const hPed=e=>!e.car?e.w/2:0;
function buildGround(){
  // values at the corners of a net of 2 x 2: how deep inside the road (A), roads with traffic (M), all streets (T), streets for people (P), dry land (V)
  const n=NET.HN,NZ=NET.HM,S=NET.HS,F=[0,1,2,3,4,5].map(()=>new Float32Array(n*NZ)),Hh=NET.G;
  for(let j=0;j<NZ;j++)for(let i=0;i<n;i++){const x=i*S,z=Z0+j*S,k=j*n+i;F[5][k]=z<-20?fieldD(x,z):-9;F[0][k]=NET.carD(x,z);F[1][k]=NET.mainD(x,z);F[2][k]=NET.streetD(x,z);F[3][k]=NET.pedD(x,z);F[4][k]=RIVER?Math.abs(RIVER.uv(x,z)[1])-46.3:9}
  if(REAL)RF={F,n,NZ};
  const CH=32,group=new THREE.Group(),paint={};let nCol=0;const colOf=(c,q)=>{const k=c+(q||'');if(!paint[k]){const o=new THREE.Color(paintOf(c));paint[k]=[o.r,o.g,o.b,SURF[c]||0,nCol++]}return paint[k]};
  for(let cj=0;cj<NZ-1;cj+=CH)for(let ci=0;ci<n-1;ci+=CH){
    const p=[],nn=[],co=[],su=[],ix=[],seen=new Map();
    const vert=(x,z,y,c,dark,nx,ny,nz)=>{p.push(x,y,z);nn.push(nx,ny,nz);co.push(c[0]*dark,c[1]*dark,c[2]*dark);su.push(c[3]);return p.length/3-1};
    // v: [x,z,h,A,M,T,P,V]
    const put=(poly,col,y,edge)=>{const c=colOf(col),id=poly.map(v=>{const dk=edge?.74+.26*Math.min(1,Math.max(0,v[3])/1.5):1,key=(Math.round(v[0]*100)*150000+Math.round((v[1]-Z0)*100))*16+c[4];let q=seen.get(key);if(q===undefined){const gx=(NET.H(v[0]+1,v[1])-NET.H(v[0]-1,v[1]))/2,gz=(NET.H(v[0],v[1]+1)-NET.H(v[0],v[1]-1))/2,l=1/Math.hypot(gx,1,gz);q=vert(v[0],v[1],v[2]+(y.call?y(v):y),c,dk,-gx*l,l,-gz*l);seen.set(key,q)}return q});for(let k=1;k<id.length-1;k++)ix.push(id[0],id[k+1],id[k])};
    const split=(poly,f)=>{// f(v)>0 inside; returns inside, outside and the two points on the line
      const a=[],b=[],cut=[];for(let k=0;k<poly.length;k++){const v=poly[k],w=poly[(k+1)%poly.length],fv=f(v),fw=f(w);(fv>0?a:b).push(v);if(fv>0!==fw>0){const t=fv/(fv-fw),m=v.map((q,i)=>q+(w[i]-q)*t);a.push(m);b.push(m);cut.push(m)}}return [a.length>2?a:null,b.length>2?b:null,cut]};
    const wall=(a,b,y0,y1,col,A)=>{// upright strip, looking to the lower side
      let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz);if(l<.02)return;let nx=dz/l,nz=-dx/l;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(A(mx+nx*.3,mz+nz*.3)<A(mx-nx*.3,mz-nz*.3)){nx=-nx;nz=-nz;[a,b]=[b,a]}
      const c=colOf(col),i=vert(a[0],a[1],a[2]+y0,c,.8,nx,0,nz);vert(b[0],b[1],b[2]+y0,c,.8,nx,0,nz);vert(b[0],b[1],b[2]+y1,c,1,nx,0,nz);vert(a[0],a[1],a[2]+y1,c,1,nx,0,nz);ix.push(i,i+2,i+1,i,i+3,i+2)};
    const dry=(poly)=>{// everything that is not under the asphalt
      const [t,o]=split(poly,v=>v[5]);
      if(t){const [q,r]=split(t,v=>v[6]);if(q)put(q,PEDCOL,.26);if(r){const [k,s]=split(r,v=>v[3]+.36);if(k)put(k,SOILC.kerb,.27);if(s)put(s,SOILC.pave,.26)}}
      if(o&&o[0][1]<0){// open country: the grass begins softly beside the asphalt; ploughed earth under the crops
        const [f,m]=split(o,v=>v[8]),y=v=>landH(v[0],v[1],Math.min(-.001,v[3]));if(f)put(f,FIELDC,v=>y(v)-.03);if(m){let x=0,z=0;for(const v of m){x+=v[0];z+=v[1]}x/=m.length;z/=m.length;const l=NET.oc(x,z);l===1?put(m,SOILC.grass,-.9):put(m,l===3?SOILC.yard:SOILC.grass,y)}return}
      if(o){let x=0,z=0;for(const v of o){x+=v[0];z+=v[1]}x/=o.length;z/=o.length;put(o,yardAt(x,z)?SOILC.yard:SOILC.grass,NET.oc(x,z)===1?-.9:.27)}// under a lot, which brings its own ground, it lies lower
    };
    // open ground that is flat needs no small squares: 4 x 4 of them become one
    const done=new Uint8Array(CH*CH),plain=(i,j,K)=>{if(i+K>=n||j+K>=NZ)return -1;const z0=Z0+j*S;if((i+K)*S>=W||z0+K*S>=W||z0<0&&z0+K*S>-27)return -1;let kind=-1;const h=(a,b)=>Hh[(j+b)*n+i+a],h0=h(0,0),h1=h(K,0),h2=h(0,K),h3=h(K,K);
      for(let b=0;b<=K;b++)for(let a=0;a<=K;a++){const k=(j+b)*n+i+a;if(F[0][k]>-2.4||F[2][k]>-1.8||F[3][k]>-1.2||F[4][k]<3||F[5][k]>-1.6)return -1;const u=a/K,v=b/K,q=u+v<=1?h0+(h1-h0)*u+(h2-h0)*v:h3+(h2-h3)*(1-u)+(h1-h3)*(1-v);if(Math.abs(q-Hh[k])>.025)return -1;
        const x=(i+a)*S,z=z0+b*S,o=NET.oc(x,z),t=o===1?1:yardAt(x,z)?3:2;if(kind<0)kind=t;else if(kind!==t)return -1}return kind};
    for(const K of[8,4,2])for(let j=cj;j+K<=cj+CH;j+=K)for(let i=ci;i+K<=ci+CH;i+=K){if(done[(j-cj)*CH+i-ci])continue;const t=plain(i,j,K);if(t<0)continue;const v=(a,b)=>{const k=(j+b)*n+i+a;return [(i+a)*S,Z0+(j+b)*S,Hh[k],-9]};
      // cut along the same diagonal that was measured
      const y=t===1?-.9:.27,c=t===3?SOILC.yard:SOILC.grass;put([v(0,0),v(K,0),v(0,K)],c,y);put([v(K,0),v(K,K),v(0,K)],c,y);for(let b=0;b<K;b++)for(let a=0;a<K;a++)done[(j-cj+b)*CH+i-ci+a]=1}
    for(let j=cj;j<Math.min(NZ-1,cj+CH);j++)for(let i=ci;i<Math.min(n-1,ci+CH);i++){
      if(done[(j-cj)*CH+i-ci])continue;
      const x=i*S,z=Z0+j*S;if(x>=W||z>=W)continue;const V=(a,b)=>{const k=(j+b)*n+i+a;return [Math.min(W,x+a*S),Math.min(W,z+b*S),Hh[k],F[0][k],F[1][k],F[2][k],F[3][k],F[4][k],F[5][k]]},cell=[V(0,0),V(1,0),V(1,1),V(0,1)];
      const road=q=>{const [m,al]=split(q,v=>v[4]);if(m)put(m,SOILC.road,0,1);if(al)put(al,q[0][1]<0?TRACKC:ALLEYCOL,.01,q[0][1]>=0)};
      let land=cell,wet=null;if(RIVER)[land,wet]=split(cell,v=>v[7]);
      if(wet){const [r]=split(wet,v=>v[3]);if(r)road(r)}
      if(!land)continue;const [r,o,cut]=split(land,v=>v[3]);if(r)road(r);if(o)dry(o);
      if(cut.length===2&&(z>=0||cut[0][5]>.5&&cut[1][5]>.5))wall(cut[0],cut[1],0,.27,SOILC.kerb,NET.carD);
    }
    if(!ix.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(co,3));g.setAttribute('aSurf',new THREE.Float32BufferAttribute(su,1));g.setIndex(ix);
    const m=new THREE.Mesh(g,REAL?LANDMAT:MAT);m.receiveShadow=true;m.renderOrder=2;group.add(m);
  }
  group.userData.flat=true;scene.add(group);
}
// yards between the houses are paved in dense quarters
const yardAt=(x,z)=>z<0?NET.oc(x,z)===3:inWall(x,z)||CITYID==='newyork'&&x<RIVER.at(z,0)[0]&&NET.oc(x,z)!==4||NET.oc(x,z)===3&&CITYID!=='adventure';

// ---------- a flat strip that follows the hills ----------
function strip(g,x1,z1,x2,z2,w,col,y=.03){
  const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz);if(l<.05)return;const k=Math.max(1,Math.ceil(l/2)),nx=-dz/l*w/2,nz=dx/l*w/2,c=_c.set(paintOf(col)),s=SURF[col]||(col==='#ffd23f'?7:0);
  for(let i=0;i<k;i++){const a=i/k,b=(i+1)/k,q=[[x1+dx*a+nx,z1+dz*a+nz],[x1+dx*b+nx,z1+dz*b+nz],[x1+dx*b-nx,z1+dz*b-nz],[x1+dx*a-nx,z1+dz*a-nz]].map(([x,z])=>[x,H(x,z)+y,z]);
    for(const v of[0,1,2,0,2,3]){g.p.push(...q[v]);g.n.push(0,1,0);g.c.push(c.r,c.g,c.b);g.s.push(s)}}
}
const MANHOLES=[];
function buildLines(){
  const g=new GB(),Rd=CITY.road||{line:'#ffd23f'};
  const along=(e,s,o)=>{const q=NET.at(e,s);return [q[0]-q[3]*o,q[1]+q[2]*o]};
  const run=(e,s0,s1,o,w,col)=>{for(let s=s0;s<s1-.05;s+=3){const a=along(e,s,o),b=along(e,Math.min(s1,s+3),o);strip(g,a[0],a[1],b[0],b[1],w,col)}};
  const zebra=(x,z,dx,dz,w)=>{for(let o=-w/2+.9;o<w/2-.5;o+=1.75)strip(g,x-dz*o-dx*1.1,z+dx*o-dz*1.1,x-dz*o+dx*1.1,z+dx*o+dz*1.1,.85,'#f1f1f1',.035)};
  for(const e of NET.edges){
    if(!e.car||e.quiet)continue;const la=e.a.legs.find(l=>l.e===e&&l.d===1),lb=e.b.legs.find(l=>l.e===e&&l.d===-1),bigA=e.a.sig&&e.a.sig.length>2,bigB=e.b.sig&&e.b.sig.length>2,s0=la.t+(bigA?4.4:0),s1=e.len-lb.t-(bigB?4.4:0);
    if(e.t==='hw'){for(const o of[-1,1])run(e,Math.max(0,la.t-2),e.len-Math.max(0,lb.t-2),o*(e.w/2-.55),.2,'#ffffff');for(let s=la.t+2;s<e.len-lb.t-4;s+=9)run(e,s,s+4,0,.2,'#ffffff');continue}
    if(e.p[0][1]<0&&e.t==='cr')for(const o of[-1,1])if(s1-s0>5&&!e.one)run(e,s0,s1,o*(e.w/2-.4),.13,'#f1f1f1');
    if(s1-s0>5&&!e.one&&e.w>=8){if(Rd.solid&&e.w>10)for(const o of[-.24,.24])run(e,s0,s1,o,.17,Rd.line);else for(let s=s0+.6;s<s1-2;s+=4.6)run(e,s,Math.min(s1,s+2.4),0,e.w<10?.16:.24,Rd.line)}
    if(s1-s0>5&&e.w>=11)for(const o of[-1,1])run(e,s0,s1,o*(e.w/2-.6),.14,'#f1f1f1');
    if(e.t!=='br'&&e.p[0][1]>0)for(let k=0;k<e.len/75;k++){const s=s0+srnd()*(s1-s0),[x,z]=along(e,s,(srnd()<.5?-1:1)*e.w*.13);MANHOLES.push([x,z]);const h=H(x,z);g.put(U.cylc,'#5b6672',x,h+.03,z,0,1.1,.02,1.1);g.put(U.cylc,'#66727f',x,h+.04,z,0,.8,.02,.8)}
  }
  // crossings for people: at the big crossings, and where a street for people meets the traffic
  for(const n of NET.nodes){
    if(n.z<0)continue;const L=n.sig||[];if(L.length>2)for(const l of L)if(l.e.w>=9&&l.e.len>l.t+9){const s=l.t+2.1,q=NET.at(l.e,l.d>0?s:l.e.len-s);zebra(q[0],q[1],q[2],q[3],l.e.w);
      if(n.lit){const s2=l.t+4,q2=NET.at(l.e,l.d>0?s2:l.e.len-s2),dx=q2[2]*l.d,dz=q2[3]*l.d,w=l.e.one?l.e.w:l.e.w/2;/* the lane that comes in lies on the left of the way out */const o=l.e.one?0:-w/2*NET.LS,x=q2[0]-dz*o,z=q2[1]+dx*o;strip(g,x-dz*(-w/2+.4),z+dx*(-w/2+.4),x-dz*(w/2-.4),z+dx*(w/2-.4),.42,'#f1f1f1',.035)}}
    if(L.length===2&&n.legs.some(l=>!l.e.car)){const l=L[0],q=NET.at(l.e,l.d>0?.1:l.e.len-.1);zebra(q[0],q[1],q[2],q[3],l.e.w)}
  }
  if(CITY.tram)for(const l of LINES)if(l.rt)for(let i=0;i<l.rt.p.length-1;i++){const a=l.rt.p[i],b=l.rt.p[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,nz=(b[0]-a[0])/d;for(const o of[-.72,.72])strip(g,a[0]+nx*o,a[1]+nz*o,b[0]+nx*o,b[1]+nz*o,.13,'#4a4d52',.034)}
  const m=g.mesh(MAT,false,true);m.renderOrder=3;m.userData.flat=true;scene.add(m);
}
// ---------- stairs, bollards and everything that stands along the streets ----------
const LAMPN=[];
function buildStreets(){
  const g=new GB(),stone=CITY.stone||'#c9c2b4';
  const taken=(x,z,r)=>{const b=blockAt(x,z);if(b)return true;return DOORS.some(d=>{const a=x-d.x,b=z-d.z;if(a*a+b*b<(r+1.5)**2)return true;if(d.nx===undefined||a*a+b*b>36)return false;return a*d.nx+b*d.nz>0&&Math.abs(-a*d.nz+b*d.nx)<r+.9})/* the way to a door stays free */||wallsAt(x,z).some(c=>_in(c,x,z,r))};
  for(const e of NET.edges)if(e.t==='sr'){
    // every step is a block of stone; on flat ground it is just a paved lane
    const st=.85,n=Math.floor((e.len-2)/st);for(let i=0;i<n;i++){const s=1+(i+.5)*st,q=NET.at(e,s),a=NET.at(e,s-st/2),b=NET.at(e,s+st/2),h=Math.max(H(a[0],a[1]),H(b[0],b[1])),lo=Math.min(H(a[0],a[1]),H(b[0],b[1]));if(h-lo<.03||NET.carD(q[0],q[1])>-.5)continue;g.box(q[0],lo-.4,q[1],st+.06,h-lo+.68,e.w-.3,i%2?stone:'#e2dac8',-Math.atan2(q[3],q[2]))}
    for(const o of[-1,1])for(let s=3;s<e.len-4;s+=3){const a=NET.at(e,s),b=NET.at(e,Math.min(e.len-3,s+3)),x1=a[0]-a[3]*o*(e.w/2-.2),z1=a[1]+a[2]*o*(e.w/2-.2),x2=b[0]-b[3]*o*(e.w/2-.2),z2=b[1]+b[2]*o*(e.w/2-.2),h1=H(x1,z1)+1.25,h2=H(x2,z2)+1.25,l=Math.hypot(x2-x1,z2-z1,h2-h1);if(NET.carD(x1,z1)>-1.5||NET.carD(x2,z2)>-1.5||o<0&&e.w<6)continue;
      g.put(U.box,CITY.rail||'#4a5a52',(x1+x2)/2,(h1+h2)/2,(z1+z2)/2,-Math.atan2(z2-z1,x2-x1),l,.09,.09,0,Math.asin((h2-h1)/l));g.box(x1,H(x1,z1)+.2,z1,.09,1.1,.09,CITY.rail||'#4a5a52')}
    for(let s=8;s<e.len-6;s+=17){const q=NET.at(e,s),x=q[0]-q[3]*(e.w/2-.35),z=q[1]+q[2]*(e.w/2-.35);if(!taken(x,z,.3))lamp(x,z,q[3],-q[2])}
  }
  // posts keep the cars out of the streets for people
  for(const n of NET.nodes)if(n.cars.length)for(const l of n.legs)if(!l.e.car){let s=0;while(s<20&&s<l.e.len-1){const q=NET.at(l.e,l.d>0?s:l.e.len-s);if(NET.carD(q[0],q[1])<-1.1)break;s+=.5}const q=NET.at(l.e,l.d>0?s:l.e.len-s),k=Math.floor(l.e.w/1.9);for(let i=0;i<=k;i++){const o=(i/k-.5)*(l.e.w-1.1);prop('bollard',q[0]-q[3]*o,.26,q[1]+q[2]*o)}}
  const near=(e,s,m)=>s<(e.a.legs.find(l=>l.e===e).t||0)+m||s>e.len-(e.b.legs.find(l=>l.e===e&&l.d===-1).t||0)-m;
  const side=(e,s,sd,o)=>{const q=NET.at(e,s),x=q[0]-q[3]*sd*o,z=q[1]+q[2]*sd*o;return [x,z,q[3]*sd,-q[2]*sd]};// and the direction towards the street
  const FUR=CITY.blk?['st_bench','st_kiosk','st_extra','st_stand','st_bench','st_metro']:['bench','flowerbed','hydrant','bench'];let f=Math.floor(srnd()*9);
  for(const e of NET.edges){
    if(e.t==='br'||e.t==='sr'||e.t==='hw'||e.t==='cr'||e.t==='tr')continue;const curb=e.w/2;
    if(e.car&&!e.quiet){
      const av=e.t==='av';
      for(const sd of[1,-1]){
        for(let s=(sd>0?6:15);s<e.len-4;s+=e.w>10?25:21){if(near(e,s,3.5))continue;const [x,z,ox,oz]=side(e,s,sd,curb+(e.sw<2.2?.42:.7));if(!taken(x,z,.4)&&NET.carD(x,z)<-.25)lamp(x,z,ox,oz)}
        if(e.sw<2.5)continue;let k=0;
        for(let s=(sd>0?10:8);s<e.len-7;s+=av?7.6:12.5){k++;if(near(e,s,6))continue;const [x,z,ox,oz]=side(e,s,sd,curb+(av?1.25:.95));if(taken(x,z,1)||NET.carD(x,z)<-e.sw)continue;const ry=Math.atan2(ox,oz);
          if(av?k%4!==3:k%5<2)tree(g,x,z,av?.8:.62,.26,av?0:undefined);else if(av||k%5===3){const t=FUR[f++%FUR.length],[X,Z]=side(e,s,sd,curb+(t==='st_metro'?1.9:1.5));if(!taken(X,Z,1.5))prop(t,X,.26,Z,ry+(t.endsWith('bench')?Math.PI:0))}}
      }
    }else if(e.t==='pd'){// life in the middle of the street and before the houses
      let k=0;const wide=e.w>=8;for(let s=7;s<e.len-6;s+=wide?6.4:9){k++;const q=NET.at(e,s);if(NET.carD(q[0],q[1])>-3)continue;const a=-Math.atan2(q[3],q[2]),sd=k%2?1:-1,put=(t,o,ry,c)=>{const x=q[0]-q[3]*o,z=q[1]+q[2]*o;if(!taken(x,z,t==='cafe'?1.5:1))prop(t,x,.26,z,ry,1,c||[])};
        if(!wide){k%3===1?lamp(q[0]-q[3]*sd*(e.w/2-.4),q[1]+q[2]*sd*(e.w/2-.4),q[3]*sd,-q[2]*sd):k%3===2?put('stall',sd*(e.w/2-1.1),a+(sd>0?Math.PI:0),[pick([...SHIRT])]):put('planter',sd*(e.w/2-.75),a);continue}
        const m=k%6;if(m===1||m===4)lamp(q[0]-q[3]*sd*.6,q[1]+q[2]*sd*.6,q[2],q[3]);if(m===0)put('stall',0,a+Math.PI/2,[spick(SHIRT)]);if(m===2)tree(g,q[0],q[1+0],.62,.26,0);if(m===3)put('planter',0,a);if(m===5)put('bench',0,a);
        if(k%2)put('cafe',sd*(e.w/2-1.75),srnd()*6,[spick(SHIRT),spick(ACCENT)])}
    }else{// lanes: a lamp here and there, an arch, flowers
      for(let s=9,k=0;s<e.len-7;s+=15,k++){const q=NET.at(e,s);if(NET.carD(q[0],q[1])>(e.quiet?9:-2))continue;const sd=k%2?1:-1,x=q[0]-q[3]*sd*(e.w/2-.35),z=q[1]+q[2]*sd*(e.w/2-.35);
        if(!e.quiet&&k%3===1&&e.w<4.6&&(e.s.m||'o')!=='v'){prop('archway',q[0],.26,q[1],Math.atan2(q[2],q[3]),1,[spick(TOWER)])}else if(!taken(x,z,.3))lamp(x,z,q[3]*sd,-q[2]*sd)}
    }
  }
  if(g.p.length){const m=g.mesh(MAT,true,true);m.userData.flat=true;scene.add(m)}
}
// trees in the yards and on the green hills
function plantYards(){
  const g=new GB();let n=0;for(let q=0;q<5200&&n<620;q++){const x=3+srnd()*(W-6),z=3+srnd()*(W-20),k=NET.oc(x,z);if(k!==0&&k!==4||NET.streetD(x,z)>-1.9||RIVER&&RIVER.has(x,z,7)||inWall(x,z)&&srnd()<.8)continue;
    let ok=true;for(let a=0;a<8&&ok;a++){const c=NET.oc(x+Math.cos(a*.785)*2.3,z+Math.sin(a*.785)*2.3);if(c!==0&&c!==4)ok=false}if(!ok||(k===0&&srnd()<.35))continue;tree(g,x,z,sr(.75,1.15),.27);NET.mark(x,z,0,[-1.6,1.6,-1.6,1.6],5);n++}
}
