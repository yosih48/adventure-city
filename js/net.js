// net.js: the streets of a city as a real net: curves of different width, alleys, pedestrian streets, stairs, and the hills under them.
// Pure calculation without three.js, so it can also be checked outside the browser. A plan (plans.js) gives curves; their crossings are found here.
// t: av avenue, st street, nr narrow one-way street, al alley (no traffic, but the player may drive), pd pedestrian street, fa foot alley, sr stairs, br bridge
const STREETS={av:{w:17,sw:4.2,car:1},st:{w:12,sw:3,car:1},nr:{w:7.8,sw:1.9,car:1,one:1},br:{w:15,sw:0,car:1},al:{w:5.6,sw:0,car:1,quiet:1},pd:{w:10,sw:0},fa:{w:4.2,sw:0},sr:{w:4.6,sw:0},
  hw:{w:10.5,sw:0,car:1,one:1},cr:{w:8.4,sw:0,car:1},tr:{w:4.8,sw:0,car:1,quiet:1}};// hw one side of a motorway, cr country road, tr dirt track
// PRE: places of lots and houses and the heights, worked out before (tools: node plan.js --save), so that the game starts sooner
function buildNet(PLAN,W,RIV,PRE){
  let seed=PLAN.seed||7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
  const Z0=PLAN.z0||0;// the country lies north of the city: z from Z0 to 0
  const hyp=Math.hypot,NET={streets:[],nodes:[],edges:[],warn:[],gates:[]};
  // ---------- curves ----------
  const curve=(P,closed)=>{// Catmull-Rom through the points, about 3 long pieces
    if(P.length<3&&!closed)return line(P);const o=[],n=P.length,at=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];
    for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),L=hyp(c[0]-b[0],c[1]-b[1]),k=Math.max(1,Math.ceil(L/3)),la=Math.max(.5,hyp(b[0]-a[0],b[1]-a[1])),lc=Math.max(.5,hyp(d[0]-c[0],d[1]-c[1]));
      // tangents are scaled by the length of the piece, so uneven points make no loops
      const m1=[0,1].map(q=>L*((c[q]-b[q])/L*la+(b[q]-a[q])/la*L)/(la+L)),m2=[0,1].map(q=>L*((d[q]-c[q])/lc*L+(c[q]-b[q])/L*lc)/(lc+L));
      for(let s=0;s<k;s++){const u=s/k,u2=u*u,u3=u2*u;o.push([0,1].map(q=>(2*u3-3*u2+1)*b[q]+(u3-2*u2+u)*m1[q]+(3*u2-2*u3)*c[q]+(u3-u2)*m2[q]))}}
    o.push(closed?o[0].slice():P[n-1].slice());return o};
  const line=P=>{const o=[];for(let i=0;i<P.length-1;i++){const [a,b]=[P[i],P[i+1]],k=Math.max(1,Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/3));for(let s=0;s<k;s++)o.push([a[0]+(b[0]-a[0])*s/k,a[1]+(b[1]-a[1])*s/k])}o.push(P[P.length-1].slice());return o};
  const cumOf=p=>{const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return c};
  // the point s along a line with its direction
  const along=(p,cum,s)=>{const L=cum[cum.length-1];s=Math.max(0,Math.min(L,s));let a=0,b=cum.length-1;while(b-a>1){const m=(a+b)>>1;cum[m]<=s?a=m:b=m}const l=cum[b]-cum[a]||1,f=(s-cum[a])/l,A=p[a],B=p[b];return [A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,(B[0]-A[0])/l,(B[1]-A[1])/l]};
  NET.along=along;NET.cumOf=cumOf;
  const near1=(p,cum,x,z)=>{let bd=1e9,bs=0;for(let i=0;i<p.length-1;i++){const [ax,az]=p[i],dx=p[i+1][0]-ax,dz=p[i+1][1]-az,l=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l)),d=hyp(x-ax-dx*t,z-az-dz*t);if(d<bd){bd=d;bs=cum[i]+(cum[i+1]-cum[i])*t}}return [bd,bs]};
  // ---------- streets ----------
  for(const [t,n,P,o={}] of PLAN.streets){
    const T=STREETS[t],pts=o.k?line(P):curve(P,o.c),s={t,n,p:pts,w:o.w||T.w,sw:o.sw===undefined?T.sw:o.sw,car:T.car,one:o.one===undefined?T.one:o.one,quiet:T.quiet,m:o.m,o,i:NET.streets.length,cuts:[]};
    s.cum=cumOf(pts);s.len=s.cum[s.cum.length-1];s.bb=[Math.min(...pts.map(q=>q[0])),Math.max(...pts.map(q=>q[0])),Math.min(...pts.map(q=>q[1])),Math.max(...pts.map(q=>q[1]))];NET.streets.push(s);
  }
  // loose ends reach for a street that is close to them
  for(const s of NET.streets)if(!s.o.c)for(const e of[0,1]){const q=s.p[e?s.p.length-1:0];let b=null,bd=s.o.snap||(s.car?20:14);for(const o of NET.streets)if(o!==s&&(!s.car||o.car&&(s.quiet||!o.quiet))){const [d,u]=near1(o.p,o.cum,q[0],q[1]);if(d<bd){bd=d;b=along(o.p,o.cum,u)}}
    if(b&&bd>.01){const n=[b[0],b[1]];e?s.p.push(n):s.p.unshift(n);s.cum=cumOf(s.p);s.len=s.cum[s.cum.length-1];s.bb=[Math.min(s.bb[0],n[0]),Math.max(s.bb[1],n[0]),Math.min(s.bb[2],n[1]),Math.max(s.bb[3],n[1])]}}
  // ---------- crossings ----------
  const nodes=NET.nodes,nodeAt=(x,z)=>{let b=null,bd=5.5;for(const n of nodes){const d=hyp(n.x-x,n.z-z);if(d<bd){bd=d;b=n}}if(!b)nodes.push(b={x,z,i:nodes.length,legs:[]});return b};
  const S=NET.streets;
  for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){
    const a=S[i],b=S[j];if(a.bb[0]>b.bb[1]+1||a.bb[1]<b.bb[0]-1||a.bb[2]>b.bb[3]+1||a.bb[3]<b.bb[2]-1)continue;
    const put=(sa,sb)=>{const [x,z]=along(a.p,a.cum,sa),n=nodeAt(x,z);a.cuts.push([sa,n]);b.cuts.push([sb,n])};
    for(let p=0;p<a.p.length-1;p++){const [x1,z1]=a.p[p],[x2,z2]=a.p[p+1];for(let q=0;q<b.p.length-1;q++){const [x3,z3]=b.p[q],[x4,z4]=b.p[q+1];
      if(Math.max(x1,x2)<Math.min(x3,x4)-.01||Math.min(x1,x2)>Math.max(x3,x4)+.01||Math.max(z1,z2)<Math.min(z3,z4)-.01||Math.min(z1,z2)>Math.max(z3,z4)+.01)continue;
      const d=(x2-x1)*(z4-z3)-(z2-z1)*(x4-x3);if(Math.abs(d)<1e-9)continue;const t=((x3-x1)*(z4-z3)-(z3-z1)*(x4-x3))/d,u=((x3-x1)*(z2-z1)-(z3-z1)*(x2-x1))/d;if(t<-1e-6||t>1.000001||u<-1e-6||u>1.000001)continue;
      put(a.cum[p]+(a.cum[p+1]-a.cum[p])*t,b.cum[q]+(b.cum[q+1]-b.cum[q])*u)}}
    for(const [m,o] of[[a,b],[b,a]])if(!m.o.c)for(const e of[0,m.len]){const [x,z]=along(m.p,m.cum,e),[d,u]=near1(o.p,o.cum,x,z);if(d<.2)m===a?put(e,u):put(u,e)}// ends that touch
  }
  // ---------- edges ----------
  for(const s of S){
    let c=s.cuts.sort((a,b)=>a[0]-b[0]).filter((q,i,L)=>!i||q[1]!==L[i-1][1]||q[0]-L[i-1][0]>12);
    if(s.o.c){if(c.length<1){s.dead=1;continue}c=[...c,[c[0][0]+s.len,c[0][1]]]}
    else{if(!c.length||c[0][0]>8)c.unshift([0,nodeAt(...s.p[0])]);if(c[c.length-1][0]<s.len-8)c.push([s.len,nodeAt(...s.p[s.p.length-1])])}
    for(let i=0;i<c.length-1;i++){
      const [s0,a]=c[i],[s1,b]=c[i+1];if(s1-s0<3||a===b&&s1-s0<30)continue;const p=[[a.x,a.z]],wrap=v=>s.o.c&&v>s.len?v-s.len:v;for(let v=s0+2.6;v<s1-2;v+=2.6)p.push(along(s.p,s.cum,wrap(v)).slice(0,2));p.push([b.x,b.z]);
      const cum=cumOf(p),e={i:NET.edges.length,a,b,p,cum,len:cum[cum.length-1],s,t:s.t,w:s.w,sw:s.sw,car:s.car,one:s.one,quiet:s.quiet,n:s.n};NET.edges.push(e);
      const d0=along(p,cum,Math.min(6,e.len/2)),d1=along(p,cum,Math.max(e.len-6,e.len/2));a.legs.push({e,d:1,a:Math.atan2(d0[1]-a.z,d0[0]-a.x)});b.legs.push({e,d:-1,a:Math.atan2(d1[1]-b.z,d1[0]-b.x)});
    }
  }
  const at=NET.at=(e,s)=>along(e.p,e.cum,s);
  for(const n of nodes)n.legs.sort((p,q)=>p.a-q.a);
  // ---------- distances: how deep a point lies inside the streets ----------
  const CS=8,CN=Math.ceil((W+40)/CS),CM=Math.ceil((W-Z0+40)/CS),cells=Array.from({length:CN*CM},()=>[]),cell=(x,z)=>{const i=Math.floor((x+20)/CS),j=Math.floor((z-Z0+20)/CS);return i<0||j<0||i>=CN||j>=CM?null:cells[j*CN+i]};
  for(const e of NET.edges){const m=e.w/2+e.sw+9;for(let k=0;k<e.p.length-1;k++){const [x1,z1]=e.p[k],[x2,z2]=e.p[k+1];for(let j=Math.floor((Math.min(z1,z2)-m+20-Z0)/CS);j<=Math.floor((Math.max(z1,z2)+m+20-Z0)/CS);j++)for(let i=Math.floor((Math.min(x1,x2)-m+20)/CS);i<=Math.floor((Math.max(x1,x2)+m+20)/CS);i++)if(i>=0&&j>=0&&i<CN&&j<CM)cells[j*CN+i].push([e,x1,z1,x2-x1,z2-z1,k])}}
  const segD=(g,x,z)=>{const dx=x-g[1],dz=z-g[2],l=g[3]*g[3]+g[4]*g[4]||1,t=Math.max(0,Math.min(1,(dx*g[3]+dz*g[4])/l));return hyp(dx-g[3]*t,dz-g[4]*t)};
  const _m=new Float32Array(S.length).fill(-99);
  // f(edge) gives the half width or 0; streets that meet get round corners (k)
  const field=(x,z,f,k)=>{const L=cell(x,z);if(!L)return -9;const seen=[];for(const g of L){const h=f(g[0]);if(!h)continue;const d=h-segD(g,x,z),i=g[0].s.i;if(_m[i]===-99)seen.push(i);if(d>_m[i])_m[i]=d}
    let a=-9;for(const i of seen){const b=_m[i];_m[i]=-99;if(b<-9)continue;const h=k-Math.abs(a-b);a=Math.max(a,b)+(h>0&&a>-9?h*h/(4*k):0)}return a};
  const hCar=e=>e.car?e.w/2:0,hMain=e=>e.car&&!e.quiet?e.w/2:0,hAll=e=>e.w/2+e.sw;
  NET.carD=(x,z)=>field(x,z,hCar,7);NET.mainD=(x,z)=>field(x,z,hMain,7);NET.streetD=(x,z)=>field(x,z,hAll,5);NET.pedD=(x,z)=>field(x,z,e=>e.car?0:e.w/2,3);
  // the nearest street: {e,s,d,side}; ok(e) chooses which streets count
  NET.nearest=(x,z,ok=e=>1,far=60)=>{let b=null,bd=far;const r0=Math.ceil(far/CS);for(let r=0;r<=r0;r++){if(b&&bd<(r-1)*CS)break;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const L=cell(x+i*CS,z+j*CS);if(L)for(const g of L)if(ok(g[0])){const d=segD(g,x,z);if(d<bd){bd=d;b=g}}}}
    if(!b)return null;const e=b[0],l=g=>{const t=Math.max(0,Math.min(1,((x-b[1])*b[3]+(z-b[2])*b[4])/(b[3]*b[3]+b[4]*b[4]||1)));return e.cum[b[5]]+(e.cum[b[5]+1]-e.cum[b[5]])*t},s=l(),q=at(e,s);return {e,s,d:bd,q,side:(x-q[0])*-q[3]+(z-q[1])*q[2]>0?1:-1}};
  // ---------- how far a crossing reaches into every street ----------
  for(const n of nodes){n.cars=n.legs.filter(l=>l.e.car);n.sig=n.cars.filter(l=>!l.e.quiet);for(const l of n.legs){let t=0;const o=n.legs.filter(q=>q.e.s!==l.e.s&&q.e.car);if(o.length&&l.e.len>4)for(let s=0;s<Math.min(26,l.e.len*.46);s+=.5){const q=at(l.e,l.d>0?s:l.e.len-s);let hit=false;for(const h of[-1,-.5,0,.5,1]){const x=q[0]-q[3]*h*l.e.w/2,z=q[1]+q[2]*h*l.e.w/2;if(field(x,z,e=>e.car&&e.s!==l.e.s?e.w/2:0,7)>-.2){hit=true;break}}if(hit)t=s+.5}l.t=t}}
  // ---------- lots: sights, special places and parks ----------
  // rect: [x0,x1,z0,z1] around the middle of the model, its front looks to +z
  const RECT=PLAN.rect||{},rectOf=k=>RECT[k]||[-16.8,16.8,-12.6,18.4],lots=NET.lots=[],OW=W*2,OH=(W-Z0)*2,occ=new Uint8Array(OW*OH),oc=(x,z)=>x<2||z<Z0+2||x>=W-2||z>=W-2||z<2&&z>-26&&Z0?9:occ[Math.floor((z-Z0)*2)*OW+Math.floor(x*2)];
  const turn=(ry,x,z)=>{const c=Math.cos(ry),s=Math.sin(ry);return [x*c+z*s,-x*s+z*c]};NET.turn=turn;
  const cover=(cx,cz,ry,r,f,st=1.6)=>{const nx=Math.max(1,Math.ceil((r[1]-r[0])/st)),nz=Math.max(1,Math.ceil((r[3]-r[2])/st));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const [x,z]=turn(ry,r[0]+(r[1]-r[0])*i/nx,r[2]+(r[3]-r[2])*j/nz);if(f(cx+x,cz+z)===false)return false}return true};
  const mark=(cx,cz,ry,r,v)=>cover(cx,cz,ry,[r[0]+.35,r[1]-.35,r[2]+.35,r[3]-.35],(x,z)=>{if(x>=0&&z>=Z0&&x<W&&z<W)occ[Math.floor((z-Z0)*2)*OW+Math.floor(x*2)]=v},.4);
  const wet=(x,z,m=0)=>RIV&&Math.abs(RIV.uv(x,z)[1])<49+m;
  for(const [x0,x1,z0,z1] of PLAN.keep||[])for(let z=Math.max(0,(z0-Z0)*2|0);z<Math.min(OH,(z1-Z0)*2);z++)for(let x=Math.max(0,x0*2|0);x<Math.min(OW,x1*2);x++)occ[z*OW+x]=2;
  for(const [x0,x1,z0,z1] of PLAN.green||[])for(let z=(z0-Z0)*2|0;z<(z1-Z0)*2;z++)for(let x=x0*2|0;x<x1*2;x++)occ[z*OW+x]=4;
  const free=(cx,cz,ry,r,tol=.12,gr)=>cover(cx,cz,ry,r,(x,z)=>(oc(x,z)===0||!!gr&&oc(x,z)===4)&&!wet(x,z)&&NET.streetD(x,z)<tol);
  const RD=e=>e.car&&!e.quiet;
  // puts a lot at a street, looking at it: s along the edge, side right (1) or left (-1) of its direction
  const front=(e,s,side,r,back=0)=>{const q=at(e,s),nx=-q[3]*side,nz=q[2]*side,o=e.w/2+e.sw+r[3]+.2+back;return {cx:q[0]+nx*o,cz:q[1]+nz*o,ry:Math.atan2(-nx,-nz)}};
  const addLot=(k,cx,cz,ry,r,o={})=>{
    const L=Object.assign({k,cx,cz,ry,r},o);mark(cx,cz,ry,r,1);const [fx,fz]=turn(ry,0,1),n=NET.nearest(cx+fx*(r[3]+4),cz+fz*(r[3]+4),e=>RD(e)&&e.t!=='hw',90);
    if(n){const s=Math.max(Math.min(n.s,n.e.len-5),Math.min(5,n.e.len/2)),q=at(n.e,s),sd=(cx-q[0])*-q[3]+(cz-q[1])*q[2]>0?1:-1;L.door={x:q[0]-q[3]*sd*n.e.w*.22,z:q[1]+q[2]*sd*n.e.w*.22};L.e=n.e;L.es=s;L.side=sd;L.gap=n.d;if(!o.island&&n.d<40)mark(cx,cz,ry,[r[0]+4,r[1]-4,r[3],r[3]+n.d+3],2)}else NET.warn.push('no street at '+k);lots.push(L);return L};
  // first those with a given place. [kind,x,z,angle]: angle in degrees fixes the direction, otherwise the lot looks at the nearest street
  const later=[];
  if(PRE)PRE.lots.forEach(([k,cx,cz,ry,o])=>addLot(k,cx,cz,ry,rectOf(k),o||undefined));
  else for(const [k,x,z,a,o] of PLAN.lots){
    if(x===undefined||x===null){later.push([k,o]);continue}const r=rectOf(k);
    if(a!==undefined&&a!==null){const ry=a*Math.PI/180;let q=[x,z];if(!free(x,z,ry,r,.3,1)){let b=null;for(let d=1;d<22&&!b;d+=1)for(let i=0;i<16&&!b;i++){const X=x+Math.cos(i*Math.PI/8)*d,Z=z+Math.sin(i*Math.PI/8)*d;if(free(X,Z,ry,r,.3,1))b=[X,Z]}if(b)q=b;else NET.warn.push('no room '+k)}addLot(k,q[0],q[1],ry,r,o);continue}
    let best=null;for(const e of NET.edges)if((RD(e)||o&&o.foot&&!e.car)&&e.t!=='br'&&e.t!=='hw')for(const bk of e.t==='cr'?[0,2,4,7]:[0])for(let s=4;s<e.len-3;s+=2)for(const sd of[-1,1]){const q=front(e,s,sd,r,bk),d=hyp(q.cx-x,q.cz-z)+bk;if(d<30&&(!best||d<best.d)&&free(q.cx,q.cz,q.ry,r,.3))best={d,...q}}
    best?addLot(k,best.cx,best.cz,best.ry,r,o):NET.warn.push('no room '+k);
  }
  // then the others spread over the city
  for(const [k,o] of later){const r=rectOf(k);let best=null;for(const e of NET.edges)if(RD(e)&&e.t!=='br'&&e.t!=='hw'&&e.w>9.6)for(let s=6;s<e.len-5;s+=5)for(const sd of[-1,1]){const q=front(e,s,sd,r);if(q.cz>W-16||q.cz<8)continue;let dm=70;for(const l of lots)dm=Math.min(dm,hyp(l.cx-q.cx,l.cz-q.cz)*(l.mark?1.1:1));const v=dm+rnd()*9;if((!best||v>best.v)&&free(q.cx,q.cz,q.ry,r,.3))best={v,...q}}
    best?addLot(k,best.cx,best.cz,best.ry,r,o):NET.warn.push('no room '+k)}
  // ---------- hills ----------
  const HS=2,HN=Math.floor(W/HS)+2,HM=Math.floor((W-Z0)/HS)+2;let G=new Float32Array(HN*HM);const sm=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
  const raw=(x,z)=>{let h=0;for(const [cx,cz,rx,rz,hh,flat=0,a=0] of PLAN.hills||[]){const ca=Math.cos(a),sa=Math.sin(a),dx=x-cx,dz=z-cz,d=hyp((dx*ca+dz*sa)/rx,(-dx*sa+dz*ca)/rz);h+=hh*(1-sm(flat,1,d))}
    if(z<0)h*=sm(3,46,Math.min(x,W-x,z-Z0))*sm(-30,-78,z);else{const e=Math.min(x,z*1.1,W-x);h*=sm(4,34,e)*sm(W-14,W-62,z)}if(RIV)h*=sm(66,88,Math.abs(RIV.uv(x,z)[1]));return h};
  if(!PRE)for(let j=0;j<HM;j++)for(let i=0;i<HN;i++)G[j*HN+i]=raw(i*HS,Z0+j*HS);
  const Hg=(g,x,z)=>{if(!(x>=0&&z>=Z0&&x<=W&&z<=W))return 0;const u=x/HS,v=(z-Z0)/HS,i=Math.min(HN-2,u|0),j=Math.min(HM-2,v|0),a=u-i,b=v-j,k=j*HN+i;return (g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+HN]*(1-a)+g[k+HN+1]*a)*b};
  if(PRE){const q=typeof atob==='function'?(()=>{const s=atob(PRE.G),n=s.length,a=new Uint8Array(n);for(let i=0;i<n;i++)a[i]=s.charCodeAt(i);return a})():Uint8Array.from(Buffer.from(PRE.G,'base64')),v=new Int16Array(q.buffer);G=Float32Array.from(v,h=>h/500);for(const L of lots)L.h=Hg(G,L.cx,L.cz)}
  else if((PLAN.hills||[]).length){
    for(const L of lots){const [x,z]=turn(L.ry,0,L.r[3]+1.5);L.h=L.lift!==undefined?L.lift:raw(L.cx+x,L.cz+z)*.75+raw(L.cx,L.cz)*.25}
    const flat=(A,soft)=>{const o=A.slice();for(let j=0;j<HM;j++)for(let i=0;i<HN;i++){const x=i*HS,z=Z0+j*HS;let ws=0,hs=0,top=0;for(const L of lots){const dx=x-L.cx,dz=z-L.cz;if(dx*dx+dz*dz>3000)continue;const [lx,lz]=turn(-L.ry,dx,dz),d=hyp(Math.max(L.r[0]-lx,0,lx-L.r[1]),Math.max(L.r[2]-lz,0,lz-L.r[3])),w=1-sm(0,soft,d);if(w>0){ws+=w;hs+=w*L.h;top=Math.max(top,w)}}if(ws)o[j*HN+i]=A[j*HN+i]*(1-top)+hs/ws*top}return o};
    const blur=(A,n)=>{for(let q=0;q<n;q++){const o=A.slice();for(let j=1;j<HM-1;j++)for(let i=1;i<HN-1;i++){const k=j*HN+i;o[k]=(A[k]*4+(A[k-1]+A[k+1]+A[k-HN]+A[k+HN])*2+A[k-HN-1]+A[k-HN+1]+A[k+HN-1]+A[k+HN+1])/16}A=o}return A};
    G=blur(flat(G,18),3);
    // streets are level from one side to the other: they take the height of their middle line
    for(let q=0;q<2;q++){const B=G.slice();for(let j=0;j<HM;j++)for(let i=0;i<HN;i++){const x=i*HS,z=Z0+j*HS,L=cell(x,z);if(!L)continue;let ws=0,hs=0,top=0;const best=new Map();for(const g of L){const d=segD(g,x,z),h=g[0].w/2+g[0].sw+3;if(d<h+2){const b=best.get(g[0].s);if(!b||d<b[0])best.set(g[0].s,[d,g,h])}}
      for(const [d,g,h] of best.values()){const w=1-sm(h-3,h+2,d),t=Math.max(0,Math.min(1,((x-g[1])*g[3]+(z-g[2])*g[4])/(g[3]*g[3]+g[4]*g[4]||1)));const v=w*(1.02-d/(h+2)*.9);if(w>0){ws+=v;hs+=v*Hg(B,g[1]+g[3]*t,g[2]+g[4]*t);top=Math.max(top,w)}}
      if(ws)G[j*HN+i]=B[j*HN+i]*(1-top)+hs/ws*top}G=blur(G,2)}
    const F=flat(G,5);for(let j=0;j<HM;j++)for(let i=0;i<HN;i++){const k=j*HN+i;if(NET.streetD(i*HS,Z0+j*HS)<-1.5)G[k]=F[k]}
    for(let j=0;j<HM;j++)for(let i=0;i<HN;i++){const x=i*HS,z=Z0+j*HS,k=j*HN+i;if(x<3||z<Z0+3||z<3&&z>-28||x>W-3||z>W-10||wet(x,z,8))G[k]=0}
    {const lim=new Float32Array(HN*HM),fix=new Uint8Array(HN*HM);for(let j=0;j<HM;j++)for(let i=0;i<HN;i++){const x=i*HS,z=Z0+j*HS,k=j*HN+i;lim[k]=(NET.carD(x,z)>-3?.13:.3)*HS;fix[k]=x<3||z<Z0+3||z<3&&z>-28||x>W-3||z>W-10||wet(x,z,8)?1:0}
      const pads=lots.map(L=>{const c=[];cover(L.cx,L.cz,L.ry,L.r,(x,z)=>{const k=Math.round((z-Z0)/HS)*HN+Math.round(x/HS);if(k>=0&&k<HN*HM&&!c.includes(k))c.push(k)},2);return c});
      for(let q=0;q<90;q++){for(const st of[1,HN])for(let k=(q&1?0:HN*HM-1-st);q&1?k<HN*HM-st:k>=0;k+=q&1?1:-1){const d=G[k+st]-G[k],m=Math.min(lim[k],lim[k+st]);if(d>m||d<-m){const e=(Math.abs(d)-m)*Math.sign(d);if(fix[k])fix[k+st]||(G[k+st]-=e);else if(fix[k+st])G[k]+=e;else{G[k]+=e/2;G[k+st]-=e/2}}}
        if(q%6===5||q===89)for(const c of pads){let h=0;for(const k of c)h+=G[k];h/=c.length;for(const k of c)G[k]=h}}}
    for(const L of lots)L.h=Hg(G,L.cx,L.cz);
  }
  NET.HS=HS;NET.HN=HN;NET.HM=HM;NET.Z0=Z0;NET.G=G;NET.H=(x,z)=>Hg(G,x,z);
  // ---------- houses along the streets ----------
  const M=PLAN.mods,houses=NET.houses=[];NET.H0=(x,z)=>Hg(G,x,z);
  const setOf=e=>{const m=e.s.m;if(m===null||m===undefined&&(e.t==='hw'||e.t==='cr'||e.t==='tr'))return null;return PLAN.sets[m||({al:'o',fa:'o',sr:'o'}[e.t]||'m')]};
  const order=NET.edges.filter(e=>e.t!=='br').sort((a,b)=>(b.s.o.first|0)-(a.s.o.first|0)||b.w-a.w);
  if(PRE)for(const [k,x,z,ry,y,fx,fz] of PRE.houses){const m=M[k];houses.push({k,x,z,ry,w:m.w,d:m.d,h:m.h,y,fx,fz});mark(x,z,ry,[-m.w/2,m.w/2,-m.d/2,m.d/2],3)}
  else for(const e of order)for(const sd of[1,-1]){
    const set=setOf(e);if(!set||e.s.o.ring&&sd<0)continue;const off=e.w/2+e.sw+.12;let s=1,last=null;
    while(s<e.len-3){
      let ok=null;const start=Math.floor(rnd()*set.length);
      for(let q=0;q<set.length&&!ok;q++){const k=set[(start+q)%set.length],m=M[k];if(k===last&&set.length>1&&rnd()<.8)continue;if(s+m.w>e.len-.5)continue;const A=at(e,s),B=at(e,s+m.w),p=[A[0]-A[3]*sd*off,A[1]+A[2]*sd*off],r=[B[0]-B[3]*sd*off,B[1]+B[2]*sd*off];
        const L=hyp(r[0]-p[0],r[1]-p[1]);if(L<m.w*.72||L>m.w*1.4)continue;const ux=(r[0]-p[0])/L,uz=(r[1]-p[1])/L,nx=-uz*sd,nz=ux*sd,ry=Math.atan2(-nx,-nz),mx=(p[0]+r[0])/2,mz=(p[1]+r[1])/2,cx=mx+nx*m.d/2,cz=mz+nz*m.d/2;
        if(free(cx,cz,ry,[-m.w/2+.55,m.w/2-.55,-m.d/2,m.d/2-.7],.35)){// a street that bends away leaves the corner of the house a little in front of the pavement
          ok={k,x:cx,z:cz,ry,w:m.w,d:m.d,h:m.h,e,s:s+m.w/2,sd}}}
      if(!ok){s+=.8;continue}
      mark(ok.x,ok.z,ok.ry,[-ok.w/2,ok.w/2,-ok.d/2,ok.d/2],3);const fx=ok.x+turn(ok.ry,0,ok.d/2)[0],fz=ok.z+turn(ok.ry,0,ok.d/2)[1];ok.y=Hg(G,fx,fz);ok.fx=fx;ok.fz=fz;houses.push(ok);last=ok.k;s+=ok.w+(PLAN.gap?PLAN.gap*rnd():.06);
    }
  }
  const fields=NET.fields=[];
  if(PRE)for(const f of PRE.fields||[]){fields.push(f);mark(f[0],f[1],f[2],[-12.4,12.4,-9.4,9.4],6)}
  else if(Z0)for(let q=0;q<3400&&fields.length<92;q++){const x=14+rnd()*(W-28),z=Z0+14+rnd()*(-Z0-46),n=NET.nearest(x,z,e=>e.car,60);if(!n)continue;const ry=-Math.atan2(n.q[3],n.q[2]);if(!free(x,z,ry,[-13,13,-10,10],-1.2))continue;
    let hi=-9,lo=99;for(const [a,b] of[[-12,-9],[12,-9],[12,9],[-12,9],[0,0]]){const p=turn(ry,a,b),h=Hg(G,x+p[0],z+p[1]);hi=Math.max(hi,h);lo=Math.min(lo,h)}if(hi-lo>4.2)continue;
    // neighbours like to grow the same
    const near=fields.find(f=>hyp(f[0]-x,f[1]-z)<34);fields.push([x,z,ry,near&&rnd()<.55?near[3]:Math.floor(rnd()*3)]);mark(x,z,ry,[-12.4,12.4,-9.4,9.4],6)}
  NET.occ=occ;NET.oc=oc;NET.free=free;NET.mark=mark;NET.cover=cover;NET.wet=wet;
  // ---------- lanes and the ways through the crossings ----------
  const LS=NET.LS=PLAN.left?-1:1,offOf=e=>LS*(e.t==='hw'?2.5:e.one?0:e.w>16?4.1:e.w>14?3.6:e.w/4+.05);// left: one drives on the left there
  const shift=(e,d,o,s0,s1)=>{const p=[],n=Math.max(1,Math.ceil((s1-s0)/3));for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,q=at(e,d>0?s:e.len-s);p.push([q[0]-q[3]*d*o,q[1]+q[2]*d*o])}return p};
  const mkPath=(p,x)=>Object.assign({p,cum:cumOf(p)},x),lanes=NET.lanes=[];
  for(const e of NET.edges){e.lane={};if(!e.car||e.quiet)continue;for(const d of e.one?[1]:[1,-1]){
    const A=d>0?e.a:e.b,B=d>0?e.b:e.a,la=A.legs.find(l=>l.e===e&&l.d===d),lb=B.legs.find(l=>l.e===e&&l.d===-d),big=n=>n.cars.filter(l=>!l.e.quiet).length>2,ta=la.t+(big(A)?1.6:.3),tb=lb.t+(big(B)?4.2:.3);let s0=Math.min(ta,e.len*.44),s1=e.len-Math.min(tb,e.len*.44);
    const o=offOf(e),l=mkPath(shift(e,d,o,s0,s1),{e,d,off:o,from:A,to:B,i:lanes.length,out:[],lane:1,cars:[]});l.len=l.cum[l.cum.length-1];e.lane[d]=l;lanes.push(l)}}
  const ends=l=>{const n=l.p.length,a=l.p[n-2],b=l.p[n-1],q=l.p[0],r=l.p[1],u=(s,t)=>{const h=hyp(t[0]-s[0],t[1]-s[1])||1;return [(t[0]-s[0])/h,(t[1]-s[1])/h]};return {end:b,de:u(a,b),start:q,ds:u(q,r)}};
  for(const n of nodes){
    n.ways=[];const inn=lanes.filter(l=>l.to===n),out=lanes.filter(l=>l.from===n);
    for(const i of inn){const A=ends(i);let c=out.filter(o=>o.e!==i.e);// no sharp turns back if there is anything else
      const cosT=o=>{const B=ends(o);return A.de[0]*B.ds[0]+A.de[1]*B.ds[1]};const soft=c.filter(o=>cosT(o)>-.82);if(soft.length)c=soft;if(!c.length)c=out.filter(o=>o.e===i.e);
      for(const o of c){const B=ends(o),D=hyp(B.start[0]-A.end[0],B.start[1]-A.end[1]),k=D*(cosT(o)>.9?.34:.4)+(o.e===i.e?5:0),p=[],m=Math.max(3,Math.ceil(D/1.3)),P1=[A.end[0]+A.de[0]*k,A.end[1]+A.de[1]*k],P2=[B.start[0]-B.ds[0]*k,B.start[1]-B.ds[1]*k];
        for(let q=0;q<=m;q++){const t=q/m,u=1-t;p.push([0,1].map(v=>u*u*u*A.end[v]+3*u*u*t*P1[v]+3*u*t*t*P2[v]+t*t*t*B.start[v]))}
        const w=mkPath(p,{node:n,from:i,to:o,i:n.ways.length,turn:A.de[0]*B.ds[1]-A.de[1]*B.ds[0],dot:cosT(o),cars:[]});w.len=w.cum[w.cum.length-1];i.out.push(w);n.ways.push(w)}
      if(!i.out.length)NET.warn.push('dead end '+i.e.n);}
    const W2=n.ways;for(const a of W2){a.hits=new Set();for(const b of W2){if(a===b||a.from===b.from)continue;if(a.to===b.to){a.hits.add(b.i);continue}let d=1e9;for(const p of a.p)for(const q of b.p)d=Math.min(d,(p[0]-q[0])**2+(p[1]-q[1])**2);if(d<7.8)a.hits.add(b.i)}}
  }
  // only streets from where one can go everywhere belong to the traffic
  {const g=lanes.map(l=>l.out.map(w=>w.to.i)),r=lanes.map(()=>[]);g.forEach((o,i)=>o.forEach(j=>r[j].push(i)));const reach=(G2,s)=>{const v=new Uint8Array(lanes.length),q=[s];v[s]=1;while(q.length)for(const j of G2[q.pop()])if(!v[j]){v[j]=1;q.push(j)}return v};
    let best=null,bn=-1;for(let t=0;t<6&&lanes.length;t++){const s=Math.floor(t*lanes.length/6),a=reach(g,s),b=reach(r,s);let n=0;for(let i=0;i<a.length;i++)n+=a[i]&b[i];if(n>bn){bn=n;best=a.map((v,i)=>v&b[i])}}
    lanes.forEach((l,i)=>{l.ok=!!best[i];if(!l.ok)NET.warn.push('off the net: '+l.e.n+' '+l.p[0].map(Math.round))})}
  // ---------- traffic lights at the big crossings ----------
  NET.lit=[];{const c=nodes.filter(n=>{const L=n.cars.filter(l=>!l.e.quiet);return n.z>0&&L.length>=3&&L.length<=5&&L.every(l=>l.e.len>26&&!l.e.s.o.ring)&&L.filter(l=>l.e.w>=11.5).length>=3&&!(PLAN.dark||[]).some(q=>hyp(q[0]-n.x,q[1]-n.z)<q[2])});c.sort((a,b)=>b.cars.reduce((s,l)=>s+l.e.w,0)-a.cars.reduce((s,l)=>s+l.e.w,0));
    for(const n of c)if(NET.lit.length<16&&NET.lit.every(m=>hyp(m.x-n.x,m.z-n.z)>52))NET.lit.push(n)}
  // a closed way over lanes that passes the given places (the bus and tram lines): one long line of points
  NET.route=pts=>{const ok=l=>l.ok,near=(x,z,dx,dz)=>lanes.filter(ok).reduce((b,l)=>{const q=along(l.p,l.cum,l.len/2),d=Math.min(hyp(q[0]-x,q[1]-z),hyp(l.p[0][0]-x,l.p[0][1]-z)+6)+(q[2]*dx+q[3]*dz<0?60:0);return !b||d<b[0]?[d,l]:b},null)[1];
    const go=(A,B)=>{const D=new Map([[A.i,0]]),from=new Map(),Q=[A];while(Q.length){Q.sort((a,b)=>D.get(a.i)-D.get(b.i));const l=Q.shift();if(l===B&&from.has(l.i))break;for(const w of l.out){const o=w.to;if(!o.ok)continue;const c=D.get(l.i)+o.len+w.len+(Math.abs(w.turn)>.5?14:0)+(o.e.one?60:0)+(o.e.w<10?90:0)+(w.dot<-.3?80:0);if(!D.has(o.i)||c<D.get(o.i)){D.set(o.i,c);from.set(o.i,w);if(!Q.includes(o))Q.push(o)}}}
      const w=[];let l=B;while(l!==A){const q=from.get(l.i);if(!q)return null;w.unshift(q);l=q.from}return w};
    const L=pts.map((q,i)=>{const a=pts[(i+pts.length-1)%pts.length],b=pts[(i+1)%pts.length];return near(q[0],q[1],b[0]-a[0],b[1]-a[1])}),W2=[];for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length];if(a===b)continue;const w=go(a,b);if(!w){NET.warn.push('no way for a line');return null}W2.push(...w)}
    // cut loops off that go there and back
    const p=[],seg=[];for(const w of W2){const l=w.from;seg.push({l,w,s0:0});for(const q of l.p)p.push(q);for(const q of w.p.slice(1,-1))p.push(q)}p.push(p[0]);const cum=cumOf(p);let i=0;for(const g of seg){g.s0=cum[i];i+=g.l.p.length+g.w.p.length-2}return {p,cum,len:cum[cum.length-1],seg}};
  // ---------- pavements: closed ways round every block, for people who walk ----------
  const loops=NET.loops=[],used=new Set();
  for(const e0 of NET.edges)for(const d0 of[1,-1]){
    if(used.has(e0.i*2+(d0>0?1:0)))continue;const H=[];let e=e0,d=d0,g=0;
    while(g++<400){const k=e.i*2+(d>0?1:0);if(used.has(k))break;used.add(k);H.push([e,d]);const n=d>0?e.b:e.a,i=n.legs.findIndex(l=>l.e===e&&l.d===-d),l=n.legs[(i-1+n.legs.length)%n.legs.length];e=l.e;d=l.d}
    {let far=0,all=0;for(const [e] of H){all+=e.len;if(e.t==='hw'||e.t==='cr'||e.t==='tr')far+=e.len}if(far<all*.45)loops.push(H)}}
  // the way of a loop, a from the kerb (streets) or from the wall (others)
  NET.walkPath=(H,a)=>{const p=[];for(const [e,d] of H){const o=e.sw?e.w/2+Math.min(e.sw-.35,a):e.t==='br'?8.6:e.t==='cr'||e.t==='hw'?e.w/2+a:Math.max(.4,e.w/2-a*.8);for(let s=1.5;s<e.len-1;s+=2.4){const q=at(e,d>0?s:e.len-s),x=q[0]-q[3]*d*o,z=q[1]+q[2]*d*o;if(NET.carD(x,z)>(e.quiet?e.w/2-o+.3:-.25))continue;if(x<1.5||z<1.5&&z>-26||z<Z0+2||x>W-1.5||z>W-1.5)continue;p.push([x,z])}}return p};
  return NET;
}
if(typeof module!=='undefined')module.exports={buildNet,STREETS};
