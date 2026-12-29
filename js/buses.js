// buses.js: two bus (or tram) lines. Buses are part of the traffic (updCar in game.js drives them); here are the lines over the streets, their stops and the drawing
const LINES=[{n:'קו 1',col:'#f04545',deep:'#c92f2f',buses:2},{n:'קו 2',col:'#2f86f0',deep:'#1f66c4',buses:2}];
const BUSSTOPS=[],BUSES=[];
if(CITY.lines)LINES.splice(0,9,...CITY.lines);for(const l of LINES)l.buses=2;
LINES.forEach((l,i)=>{l.rt=NET.route(PLAN.lines[i])});for(let i=LINES.length-1;i>=0;i--)if(!LINES[i].rt)LINES.splice(i,1);
const BUSSEAT=CITY.tram?1.88:2.82;// how high one sits: on the open deck of the bus, or in the tram
const lineLen=l=>l.rt.len;
// the place s units along a line: point, direction, which piece of the way
function linePos(l,s){
  const R=l.rt,L=R.len;s=((s%L)+L)%L;const [x,z,dx,dz]=NET.along(R.p,R.cum,s);let k=R.seg.length-1;while(k>0&&R.seg[k].s0>s)k--;return {x,z,dx,dz,a:Math.atan2(dz,dx),k,s,ls:s-R.seg[k].s0};
}
{
  LINES.forEach((l,li)=>{l.stops=[];const R=l.rt;let last=-60;R.seg.forEach((g,k)=>{
    const e=g.l.e,s=g.l.len-13;if(e.sw<2.3||g.l.len<34||e.t==='br'||g.s0+s-last<88||g.s0+s>R.len-40&&l.stops.length&&R.len-g.s0-s+l.stops[0].gs<70)return;
    const [x,z,dx,dz]=NET.along(g.l.p,g.l.cum,s),rx=-dz*NET.LS,rz=dx*NET.LS,o=e.w/2-Math.abs(g.l.off)+2.05,px=x+rx*o,pz=z+rz*o;if(NET.carD(px,pz)>-1.4||BUSSTOPS.some(q=>Math.hypot(q.px-px,q.pz-pz)<16))return;
    last=g.s0+s;const st={line:li,gs:last,k,x,z,px,pz,rx,rz,ry:Math.atan2(-rx,-rz),a:Math.atan2(dz,dx)};
    let b=null,bd=34;for(const q of blocks)if(q.name){const d=Math.hypot(q.door.x-x,q.door.z-z);if(d<bd){bd=d;b=q}}
    st.name=b?b.name:z>W-16?CITY.beach:e.n;st.i=BUSSTOPS.length;l.stops.push(st);BUSSTOPS.push(st);
  })});
}
const stopNear=(x,z,r)=>BUSSTOPS.some(s=>(s.px-x)**2+(s.pz-z)**2<r*r);
CITYBUS.p.busstop.t=['#f04545'];
function placeStops(){for(const s of BUSSTOPS)prop('busstop',s.px,.27,s.pz,s.ry,1,[LINES[s.line].col])}
const busGeo=(k,l)=>{const pal=palOf(CITYBUS);pal[CITYBUS.pal.indexOf('#f04545')]=new THREE.Color(l.col);pal[CITYBUS.pal.indexOf('#c92f2f')]=new THREE.Color(l.deep);return oldVeh(k,CITYBUS,CITYBUS.p[k].body,pal)};
// seats on the upper deck: [forward, right]; the first two are for the player and the pet
const SEATS=[[2.2,.62],[2.2,-.62],[.9,-.62],[-.4,-.62],[-1.7,-.62]];
function makeBuses(){
  LINES.forEach((l,li)=>{
    const TR=CITY.tram&&UB_MOVE,tp=TR&&palOf(TR),geo=TR?{bus:oldVeh('tram',TR,TR.p.tram.body,tp),'bus.lights':unpack(TR,TR.p.tram.glow,tp)}:Object.fromEntries(['bus','bus.lights','axle_f','axle_b'].map(k=>[k,busGeo(k,l)]));
    for(let i=0;i<l.buses;i++){
      const g=new THREE.Group(),body=new THREE.Mesh(geo.bus,VMAT);body.castShadow=body.receiveShadow=true;g.add(body,new THREE.Mesh(geo['bus.lights'],LIGHTMAT));
      const ax=TR?[]:['axle_f','axle_b'].map(k=>{const m=new THREE.Mesh(geo[k],VMAT);m.position.fromArray(CITYBUS.p[k].body.o);g.add(m);return m});
      const board=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(busBoard(l.b||l.n)),transparent:true}));TR?board.position.set(4.52,3.4,0):board.position.set(3.81,2.52,0);board.rotation.y=Math.PI/2;g.add(board);
      const folk=SEATS.slice(2).filter(()=>Math.random()<.75).map(([f,r],j)=>{const q=makePerson(...KIDS[(i*3+j+li*2)%KIDS.length]);q.g.position.set(f,BUSSEAT-.32,r);if(q.sit)q.sit();q.g.traverse(o=>{o.castShadow=false});g.add(q.g);return q});
      scene.add(g);const c={bus:l,li,g,ax,folk,kind:null,sp:11.5,cur:0,lock:null,wait:0,stuck:0,hold:0,last:null,r:.55,roll:0};setBus(c,linePos(l,(l.stops[0]?l.stops[0].gs:0)-50+i*lineLen(l)/l.buses));BUSES.push(c);
    }
  });
  return BUSES;
}
function busBoard(t){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='800 50px Rubik, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd84a';x.fillText(t,128,36);return c}
// puts a car or bus on a lane, and takes it off
function putOn(c,path,s){if(c.path){const i=c.path.cars.indexOf(c);if(i>=0)c.path.cars.splice(i,1)}c.path=path;c.s=s;if(path)path.cars.push(c)}
function setBus(c,p){if(c.lock)leaveJunction(c);const g=c.bus.rt.seg[p.k];c.k=p.k;putOn(c,g.l,Math.min(p.ls,g.l.len-9));c.way=g.w;c.wait=0;c.off=0;const [x,z,dx,dz]=NET.along(g.l.p,g.l.cum,c.s);c.x=x;c.z=z;c.rot=-Math.atan2(dz,dx)}
// where a bus is on its line, and how far it still has to go to a stop
const busAt=c=>c.bus.rt.seg[c.k].s0+(c.path===c.bus.rt.seg[c.k].l?c.s:c.path&&c.path.node?c.bus.rt.seg[c.k].l.len+c.s:c.bus.rt.seg[c.k].l.len);
function busGap(c,st){const L=lineLen(c.bus);return ((st.gs-busAt(c))%L+L)%L}
// somebody waits: the next bus of the line hurries, and one that is far out of sight starts nearer by
function callBus(st,cars,me){
  const l=LINES[st.line],B=BUSES.filter(c=>c.bus===l&&c.at!==st).sort((a,b)=>busGap(a,st)-busGap(b,st)),c=B[0];if(!c)return;c.rush=.5;
  if(busGap(c,st)<130||Math.hypot(c.x-me.x,c.z-me.z)<90)return;
  for(const back of[62,80,100,50,120,140,70,110]){const p=linePos(l,st.gs-back),g=l.rt.seg[p.k];if(p.ls>g.l.len-9||p.ls<5||cars.some(o=>o!==c&&Math.hypot(o.x-p.x,o.z-p.z)<13))continue;setBus(c,p);c.cur=9;c.hold=0;c.at=c.last=null;return}
}
function drawBuses(cam,time){
  for(const c of BUSES){
    if(c.away){c.g.visible=false;continue}const q=(c.x-cam.x)**2+(c.z-cam.z)**2;c.g.visible=q<62500;if(!c.g.visible)continue;c.g.position.set(c.x,Math.sin(time*7+c.x)*.012*(c.cur>1?1:0),c.z);lean(c.g,c.x,c.z,-c.rot);for(const a of c.ax)a.rotation.z=c.roll;
    c.folk.forEach((f,i)=>{f.g.visible=q<6400;f.arm.rotation.x=c.hold>0?-2.15+Math.sin(time*8+i)*.35:0});
  }
}
// turns something that stands on the road so that it follows the slope; a is its direction
function lean(o,x,z,a,k=1){const [gx,gz]=slopeAt(x,z),c=Math.cos(a),s=Math.sin(a);o.rotation.set(-Math.atan(-gx*s+gz*c)*k,-a,Math.atan(gx*c+gz*s)*k,'YXZ')}
