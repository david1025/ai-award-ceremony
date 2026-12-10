import * as T from 'three';

// AI Genesis: original, unlit metal sculpture. Units are shared with the stage.
// All armor is generated as smoothly varying elliptical cross-sections rather
// than intersecting boxes. Geometry is owned by the returned group.
export function createGenesis({gold,trim,brushed,obsidian}){
  const g=new T.Group();g.name='AI Genesis';
  const V=(x,y,z=0)=>new T.Vector3(x,y,z);
  function add(geometry,material,position=V(0,0,0),parent=g){
    const m=new T.Mesh(geometry,material);m.position.copy(position);parent.add(m);return m;
  }
  function ellipsoid(p,scale,mat=gold){
    const m=add(new T.SphereGeometry(1,40,28),mat,p);m.scale.set(...scale);return m;
  }
  function cylinder(r1,r2,h,y,mat){return add(new T.CylinderGeometry(r1,r2,h,96),mat,V(0,y,0));}
  function ring(r,thick,y,mat=trim){const m=add(new T.TorusGeometry(r,thick,12,96),mat,V(0,y,0));m.rotation.x=Math.PI/2;return m;}
  function tube(points,r,mat=trim){
    return add(new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(12,points.length*12),r,10,false),mat);
  }
  function rod(a,b,r,mat=gold){
    const delta=b.clone().sub(a);const m=add(new T.CylinderGeometry(r,r,delta.length(),12),mat,a.clone().lerp(b,.5));
    m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return m;
  }
  // Closed, smooth elliptical loft. Cross sections: height, horizontal radius,
  // depth radius, center X, center Z. No positive emissive materials are used.
  function loft(sections,mat=gold){
    const N=64,M=(sections.length-1)*8,positions=[],indices=[];
    for(let k=0;k<=M;k++){
      const f=k/M*(sections.length-1),i=Math.min(sections.length-2,Math.floor(f));
      const t=f-i,e=t*t*(3-2*t),a=sections[i],b=sections[i+1];
      const lerp=(a,b,t)=>a+(b-a)*t;
      const y=lerp(a[0],b[0],t),rx=lerp(a[1],b[1],e),rz=lerp(a[2],b[2],e),
        cx=lerp(a[3]||0,b[3]||0,e),cz=lerp(a[4]||0,b[4]||0,e);
      for(let n=0;n<N;n++){const angle=2*Math.PI*n/N;positions.push(cx+rx*Math.cos(angle),y,cz+rz*Math.sin(angle));}
      if(k<M)for(let n=0;n<N;n++){const a=k*N+n,b=k*N+(n+1)%N,c=a+N,d=b+N;indices.push(a,c,b,b,c,d);}
    }
    const bottom=positions.length/3;positions.push(sections[0][3]||0,sections[0][0],sections[0][4]||0);
    const top=positions.length/3,last=sections.at(-1);positions.push(last[3]||0,last[0],last[4]||0);
    for(let n=0;n<N;n++){const next=(n+1)%N;indices.push(bottom,n,next,top,M*N+next,M*N+n);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();return add(geo,mat);
  }
  function armor(a,b,profile,mat=gold){
    const delta=b.clone().sub(a),len=delta.length();
    const m=loft(profile.map(([u,x,z])=>[u*len,x,z]),mat);
    m.position.copy(a);m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return m;
  }
  // Black cylindrical plinth with beveled champagne-gold rims.
  cylinder(.59,.64,.045,.023,trim);cylinder(.56,.59,.235,.163,obsidian);
  cylinder(.53,.59,.048,.304,trim);ring(.56,.008,.274,brushed);
  cylinder(.49,.53,.018,.337,brushed);
  // Long legs with articulated, flush knees, ankle cuffs and sculpted feet.
  for(const sign of [-1,1]){
    const hip=V(sign*.128,1.24,0),knee=V(sign*.112,.79,.012),ankle=V(sign*.11,.415,0);
    ellipsoid(V(sign*.11,.377,.052),[.092,.045,.15],gold);
    ellipsoid(ankle,[.063,.064,.065],brushed);
    armor(ankle,knee,[[0,.055,.054],[.15,.073,.065],[.4,.085,.074],[.68,.078,.07],[.92,.057,.054],[1,.055,.054]]);
    ellipsoid(knee,[.072,.072,.073],brushed);
    ellipsoid(V(knee.x,knee.y,.061),[.061,.079,.031],trim);
    armor(knee,hip,[[0,.059,.055],[.13,.077,.072],[.44,.105,.092],[.72,.11,.102],[.94,.093,.087],[1,.078,.075]]);
    ellipsoid(hip,[.09,.088,.087],brushed);
    tube([V(sign*.13,.48,.059),V(sign*.14,.59,.076),V(sign*.13,.72,.068)],.004,trim);
    tube([V(sign*.14,.87,.068),V(sign*.17,1.02,.089),V(sign*.16,1.16,.094)],.005,brushed);
  }
  // Continuous pelvis, narrow waist and broad sculpted shoulders.
  loft([[1.13,.07,.08],[1.18,.17,.105],[1.28,.215,.125],[1.39,.183,.12],[1.47,.151,.115]],gold);
  loft([[1.36,.153,.108],[1.47,.155,.119],[1.57,.19,.139],[1.67,.255,.151],[1.78,.29,.139],[1.86,.24,.115],[1.91,.115,.084]],gold);
  for(const sign of [-1,1]){
    tube([V(0,1.63,.151),V(sign*.13,1.61,.133),V(sign*.23,1.69,.088),V(sign*.25,1.78,.066)],.005,brushed);
    tube([V(sign*.145,1.38,.075),V(sign*.12,1.48,.103),V(sign*.15,1.57,.11)],.005,trim);
    tube([V(sign*.04,1.22,.115),V(sign*.14,1.28,.099),V(sign*.185,1.35,.056)],.005,brushed);
    // Subtle chest neural-network engraving in metal, not luminous circuitry.
    const nodes=[V(sign*.025,1.74,.149),V(sign*.085,1.77,.143),V(sign*.145,1.73,.13)];
    for(let i=1;i<nodes.length;i++)rod(nodes[i-1],nodes[i],.004,brushed);
    for(const n of nodes)ellipsoid(n,[.01,.01,.006],trim);
  }
  tube([V(0,1.43,.121),V(0,1.57,.143),V(0,1.78,.141),V(0,1.85,.113)],.005,brushed);
  // Smooth, faceless robot head, with a separate curved faceplate and ear discs.
  ellipsoid(V(0,1.94,0),[.083,.09,.079],brushed);
  loft([[1.98,.074,.07],[2.02,.115,.098],[2.10,.145,.119],[2.19,.139,.116],[2.25,.10,.09],[2.28,.015,.015]],gold);
  const face=ellipsoid(V(0,2.124,.059),[.108,.125,.072],trim);
  for(const sign of [-1,1]){
    const ear=add(new T.CylinderGeometry(.048,.048,.024,40),brushed,V(sign*.135,2.13,0));ear.rotation.z=Math.PI/2;
    const cap=add(new T.CylinderGeometry(.033,.033,.012,40),trim,V(sign*.151,2.13,0));cap.rotation.z=Math.PI/2;
  }
  // Raised arms supporting the lower shoulders of the wisdom core.
  for(const sign of [-1,1]){
    const shoulder=V(sign*.285,1.79,0),elbow=V(sign*.415,2.075,.015),wrist=V(sign*.255,2.405,.026);
    ellipsoid(shoulder,[.105,.105,.104],brushed);
    armor(shoulder,elbow,[[0,.076,.073],[.16,.09,.083],[.45,.085,.078],[.85,.062,.06],[1,.052,.052]]);
    ellipsoid(elbow,[.065,.065,.065],brushed);
    const pin=add(new T.CylinderGeometry(.038,.038,.035,40),trim,V(elbow.x+sign*.054,elbow.y,elbow.z));pin.rotation.z=Math.PI/2;
    armor(elbow,wrist,[[0,.054,.055],[.15,.071,.065],[.42,.076,.068],[.76,.052,.05],[1,.041,.04]]);
    ellipsoid(wrist,[.046,.047,.047],brushed);
    const palm=ellipsoid(V(sign*.228,2.465,.024),[.055,.083,.037],gold);palm.rotation.z=sign*.29;
    for(let i=0;i<4;i++){
      const z=-.012+i*.023;
      tube([V(sign*.236,2.48,z),V(sign*.221,2.53,z),V(sign*.185,2.56,z)],.012,trim);
    }
    tube([V(sign*.193,2.44,.052),V(sign*.168,2.48,.059),V(sign*.162,2.515,.048)],.015,gold);
  }
  // Geometric open-work icosahedron; deduplicate vertices and connect the 30
  // shortest edges. The interior is a spatial neural network, not a light bulb.
  const center=V(0,2.72,.015),radius=.325,phi=(1+Math.sqrt(5))/2,verts=[];
  for(const a of [-1,1])for(const b of [-1,1]){
    verts.push(V(0,a,b*phi),V(a,b*phi,0),V(b*phi,0,a));
  }
  verts.forEach(v=>v.normalize().multiplyScalar(radius).add(center));
  const edgeLen=2*radius/Math.sqrt(1+phi*phi);
  for(let i=0;i<verts.length;i++){
    ellipsoid(verts[i],[.024,.024,.024],trim);
    for(let j=i+1;j<verts.length;j++)if(Math.abs(verts[i].distanceTo(verts[j])-edgeLen)<.0001)rod(verts[i],verts[j],.012,trim);
  }
  const inner=verts.map(v=>v.clone().sub(center).multiplyScalar(.49).add(center));
  const hub=add(new T.IcosahedronGeometry(.068,0),gold,center);
  for(let i=0;i<inner.length;i++){
    ellipsoid(inner[i],[.018,.018,.018],brushed);
    rod(inner[i],center,.005,brushed);
    rod(inner[i],verts[i],.005,brushed);
    for(let j=i+1;j<inner.length;j++)if(Math.abs(inner[i].distanceTo(inner[j])-edgeLen*.49)<.0001)rod(inner[i],inner[j],.005,brushed);
  }
  // Two small solid gold supports join fingertips to the open cage.
  for(const sign of [-1,1])rod(V(sign*.185,2.55,.024),V(sign*.17,2.58,.02),.014,trim);
  return g;
}
