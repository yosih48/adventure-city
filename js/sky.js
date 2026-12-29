// sky.js: sky dome with sun and crescent moon, stars, and soft glow pools for lamps and headlights
function makeSkyDome(){
  const mat=new THREE.ShaderMaterial({
    uniforms:{
      top:{value:new THREE.Color('#58aef5')},hor:{value:new THREE.Color('#cfeeff')},
      sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color('#fff2c4')},
      moonDir:{value:new THREE.Vector3(1,.1,0)},moonCut:{value:new THREE.Vector3(1,.1,0)},
      sunA:{value:1},moonA:{value:0},warm:{value:0}
    },
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:[
      'uniform vec3 top,hor,sunDir,sunCol,moonDir,moonCut;uniform float sunA,moonA,warm;varying vec3 vD;',
      'void main(){',
      ' vec3 d=normalize(vD);float t=pow(max(d.y,0.0),0.55);vec3 c=mix(hor,top,t);',
      ' float s=dot(d,sunDir);',
      ' c+=sunCol*(smoothstep(0.9986,0.9991,s)*1.3+pow(max(s,0.0),24.0)*0.3)*sunA;',
      ' float g=pow(max(s,0.0),3.0);c=mix(c,vec3(1.0,0.56,0.28),warm*g*0.85*(1.0-t*0.6));c=mix(c,vec3(1.0,0.86,0.55),warm*pow(max(s,0.0),40.0));',
      ' float m=dot(d,moonDir);',
      ' float cres=smoothstep(0.99834,0.99881,m)*(1.0-smoothstep(0.99834,0.99881,dot(d,moonCut)));',
      ' c+=vec3(0.5,0.6,1.0)*pow(max(m,0.0),90.0)*0.3*moonA;',
      ' c=mix(c,vec3(1.0,0.95,0.75),cres*moonA);',
      ' gl_FragColor=vec4(c,1.0);',
      '}'].join('\n'),
    side:THREE.BackSide,depthWrite:false
  });
  const m=new THREE.Mesh(new THREE.SphereGeometry(1100,32,16),mat);
  m.renderOrder=5;m.frustumCulled=false;m.userData.flat=true;scene.add(m);// after everything solid
  return m;
}
function makeStars(){
  const n=900,p=new Float32Array(n*3);
  for(let i=0;i<n;i++){
    const th=Math.random()*Math.PI*2,y=.08+Math.random()*.92,r=Math.sqrt(1-y*y);
    p[i*3]=Math.cos(th)*r*1000;p[i*3+1]=y*1000;p[i*3+2]=Math.sin(th)*r*1000;
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:'#ffffff',size:2.2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));
  m.renderOrder=-1;m.frustumCulled=false;m.visible=false;m.userData.flat=true;scene.add(m);
  return m;
}
const GLOWTEX=(()=>{
  const c=document.createElement('canvas');c.width=c.height=128;
  const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
})();
const glowMat=c=>new THREE.MeshBasicMaterial({map:GLOWTEX,color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
function makeLampPools(list){
  const geo=new THREE.PlaneGeometry(13,13);geo.rotateX(-Math.PI/2);
  const m=new THREE.InstancedMesh(geo,glowMat('#ffcf7a'),list.length),o=new THREE.Object3D();m.userData.lay=true;
  list.forEach(([x,z,ox,oz],i)=>{o.position.set(x+ox*1.6,SW+.05,z+oz*1.6);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  m.frustumCulled=false;m.renderOrder=1;m.visible=false;scene.add(m);
  return m;
}
// headlight glow on the road: a soft additive patch that starts at the front bumper
const BEAMMAT=glowMat('#fff1c4');
function beamGeo(front,len,wid){const g=new THREE.PlaneGeometry(len,wid);g.rotateX(-Math.PI/2);g.translate(front+len/2,.07,0);return g}
function makeBeam(front,len,wid){const m=new THREE.Mesh(beamGeo(front,len,wid),BEAMMAT);m.renderOrder=1;m.visible=false;return m}
function makeBeams(n,front,len,wid){
  const m=new THREE.InstancedMesh(beamGeo(front,len,wid),BEAMMAT,n);m.userData.lay=true;
  m.frustumCulled=false;m.renderOrder=1;m.visible=false;scene.add(m);
  return m;
}
