import * as T from 'three';

// Single permanent venue: all award segments reuse this architecture.
export const PODIUM_TOP=.66;
export function createCeremonyStage(screenTexture){
  const root=new T.Group();root.name='Ceremony stage';
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const metal=new T.MeshStandardMaterial({color:0x111827,metalness:.68,roughness:.32});
  const black=new T.MeshStandardMaterial({color:0x080c15,metalness:.35,roughness:.48});
  const champagne=new T.MeshStandardMaterial({color:0xb28b50,metalness:1,roughness:.32});
  const accent=new T.MeshBasicMaterial({color:0x315da5});
  const warm=new T.MeshBasicMaterial({color:0xb89560});
  const screenMat=new T.MeshBasicMaterial({map:screenTexture,side:T.DoubleSide});
  const add=(geo,mat,x=0,y=0,z=0,parent=root)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;};
  const disk=(a,b,h,y,m)=>add(new T.CylinderGeometry(a,b,h,128),m,0,y,0);
  const ring=(r,w,y,m)=>{const o=add(new T.TorusGeometry(r,w,8,160),m,0,y,0);o.rotation.x=Math.PI/2;return o;};
  // Layered circular stage. The centre plinth is physically grounded.
  disk(7.0,7.25,.12,.06,black);
  disk(6.65,6.98,.12,.18,metal);
  disk(6.28,6.62,.10,.29,black);
  ring(6.98,.014,.121,warm);ring(6.60,.016,.241,accent);ring(6.27,.012,.341,warm);
  disk(1.45,1.63,.19,.435,metal);
  disk(1.36,1.45,.10,.58,black);
  disk(1.32,1.36,.03,.645,champagne);
  ring(1.44,.012,.53,warm);
  // Soft, analytic contact shadow around the trophy foot, no expensive reflection pass.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
  const ctx=shadowCanvas.getContext('2d');const gradient=ctx.createRadialGradient(64,64,9,64,64,63);
  gradient.addColorStop(0,'rgba(0,0,0,.82)');gradient.addColorStop(.55,'rgba(0,0,0,.4)');gradient.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const shadow=add(new T.PlaneGeometry(2.3,2.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),0,PODIUM_TOP+.003,0);shadow.rotation.x=-Math.PI/2;
  // Continuous curved LED wall, UVs preserve legibility across the curve.
  function wall(w,h,y,z,curve,mat){
    const pos=[],uv=[],idx=[],N=64;
    for(let i=0;i<=N;i++){
      const u=i/N,x=(u-.5)*w,zz=z+curve*Math.pow(u*2-1,2);
      pos.push(x,y-h/2,zz,x,y+h/2,zz);uv.push(u,0,u,1);
      if(i<N){const a=i*2;idx.push(a,a+2,a+1,a+2,a+3,a+1);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    return add(geo,mat);
  }
  wall(15.4,6.0,4.05,-6.5,1.45,new T.MeshBasicMaterial({color:0x101724,side:T.DoubleSide}));
  wall(14.5,5.15,4.1,-6.43,1.4,screenMat);
  for(const y of [1.45,6.75]){
    const points=Array.from({length:49},(_,i)=>{const u=i/48;return V((u-.5)*14.8,y,-6.35+1.4*Math.pow(u*2-1,2));});
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points),80,.024,8,false),champagne);
  }
  // Side wings are architectural fins rather than random light sticks.
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const x=side*(7.65+i*.43),z=-5.3+i*.76,h=5.9-i*.4;
      const fin=add(new T.BoxGeometry(.34,h,.85),metal,x,h/2+.3,z);fin.rotation.y=side*.32;
      const strip=add(new T.BoxGeometry(.035,h*.83,.025),i%2?warm:accent,x,h/2+.3,z+.46);strip.rotation.y=side*.32;
    }
    // Low audience-free runway lights, visible in oblique camera views.
    for(let i=0;i<9;i++){
      const x=side*(2.35+i*.43),z=3.25+Math.sin(i*.30)*.6;
      add(new T.BoxGeometry(.19,.026,.065),warm,x,.36,z);
    }
  }
  // Suspended segmented crown. Avoid overhead geometry obstructing the main screen.
  for(let i=0;i<3;i++){
    const radius=5.9+i*.55;
    const arc=add(new T.TorusGeometry(radius,.048,8,100,Math.PI*1.08),i===1?accent:champagne,0,7.7+i*.17,-1.7);arc.rotation.set(Math.PI/2,0,Math.PI*.96);
  }
  // Theatrical light shafts are soft tapered meshes, not an actual volumetric solver.
  const beams=[];
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const origin=V(side*(4.0+i*1.25),7.1,-3.3+i*1.9),target=V(side*(1.0+i*.5),.34,1.8-i*.45);
    const direction=target.clone().sub(origin),length=direction.length();
    const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(0x4c75c5)},power:{value:.14}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv; uniform vec3 tint; uniform float power; void main(){float edge=pow(sin(vUv.x*3.14159265),2.);float fade=sin(vUv.y*3.14159265);gl_FragColor=vec4(tint,edge*fade*power);}'});
    // Open cone, tip at origin, base toward target.
    const cone=add(new T.CylinderGeometry(.035,.66,length,32,1,true),mat);
    cone.position.copy(origin).lerp(target,.5);cone.quaternion.setFromUnitVectors(V(0,-1,0),direction.normalize());
    beams.push({cone,mat,index:beams.length});
  }
  const stageLights=[];
  for(const side of [-1,1]){
    const light=new T.SpotLight(0x7299ec,42,25,.52,.8,1.7);light.position.set(side*6,6.8,1.2);light.target.position.set(side*2,.5,0);root.add(light,light.target);stageLights.push(light);
  }
  const themeColors={blue:[0x315da5,0x7299ec],gold:[0xb89560,0xf5cf8c],white:[0x9aa9bf,0xdfe8ff]};
  function setTheme(theme){
    const [a,b]=themeColors[theme]||themeColors.blue;
    accent.color.set(a);
    for(const {mat} of beams)mat.uniforms.tint.value.set(b);
    for(const light of stageLights)light.color.set(b);
  }
  function update(t,opening=false){
    const fade=opening?Math.min(1,.12+t/6):1;
    for(const {mat,index} of beams)mat.uniforms.power.value=(.045+.02*Math.sin(t*.65+index*.83))*fade;
    for(const light of stageLights)light.intensity=42*fade;
  }
  return {root,setTheme,update};
}

// Four exact time-addressable shots, no accumulated animation state.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const blend=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const shots=[
  {start:0,end:7,name:'舞台启幕',from:[0,7.5,25],to:[0,5.6,21],lookFrom:[0,3.6,-2],lookTo:[0,3.5,-2]},
  {start:7,end:14,name:'荣耀登场',from:[3.5,2.35,8.2],to:[1.7,2.7,6.5],lookFrom:[0,2.05,0],lookTo:[0,2.15,0]},
  {start:14,end:21,name:'方尖碑特写',from:[2.1,3.2,4.7],to:[-1.5,3.4,4.5],lookFrom:[0,2.65,0],lookTo:[0,2.65,0]},
  {start:21,end:30,name:'盛典主标题',from:[-4,4.4,17.5],to:[0,5.6,21],lookFrom:[0,3.35,-2],lookTo:[0,3.5,-2]}
];
export function openingShot(t){
  const shot=shots.find(s=>t<s.end)||shots.at(-1),u=smooth((t-shot.start)/(shot.end-shot.start));
  return {name:shot.name,position:blend(shot.from,shot.to,u),target:blend(shot.lookFrom,shot.lookTo,u),rise:smooth(t/6),rotation: t*.095};
}
export const STAGE_VIEWS={
  wide:{position:[0,5.6,21],target:[0,3.5,-2]},
  angle:{position:[10.4,6.0,18.8],target:[0,3.1,-1.5]},
  low:{position:[2.4,2.5,8.5],target:[0,2.35,0]},
  screen:{position:[0,4.2,13.7],target:[0,4.1,-5.9]}
};
