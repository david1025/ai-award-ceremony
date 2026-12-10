import * as T from 'three';

// An original faceted technology award, inspired by asymmetric science-fiction
// monolith silhouettes. No copied glyphs, logos, or emissive materials.
export function createObelisk({gold,trim,brushed,obsidian}){
  const g=new T.Group();g.name='AI Monolith';
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const add=(geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;};
  const cylinder=(a,b,h,y,m)=>add(new T.CylinderGeometry(a,b,h,96),m,0,y,0);
  cylinder(.58,.66,.07,.035,obsidian);
  cylinder(.57,.58,.035,.0875,trim);
  cylinder(.55,.57,.25,.23,obsidian);
  cylinder(.59,.55,.055,.3825,trim);
  cylinder(.47,.59,.065,.4425,brushed);
  // Four offset polygonal cross sections; alternating diagonals form sculptural
  // triangular facets. Closed solid mesh with deliberately flat normals.
  const rings=[
    [[-.31,.47,-.26],[.31,.47,-.26],[.31,.47,.26],[-.31,.47,.26]],
    [[-.44,1.20,-.29],[.22,1.34,-.34],[.36,1.25,.32],[-.28,1.44,.30]],
    [[-.21,2.12,-.36],[.47,2.04,-.25],[.43,2.24,.28],[-.31,2.13,.34]],
    [[-.13,2.81,-.24],[.44,2.81,-.24],[.44,2.81,.24],[-.13,2.81,.24]]
  ].map(r=>r.map(q=>V(...q)));
  const pos=[],ids=[],materials=[gold,trim,brushed];
  function tri(a,b,c,id){
    const idx=pos.length/3;pos.push(...a.toArray(),...b.toArray(),...c.toArray());
    ids.push(id);return idx;
  }
  for(let k=0;k<3;k++)for(let i=0;i<4;i++){
    const n=(i+1)%4,a=rings[k][i],b=rings[k][n],c=rings[k+1][n],d=rings[k+1][i];
    if((i+k)%2===0){tri(a,c,b,(i+k)%3);tri(a,d,c,(i+k+1)%3);}
    else{tri(a,d,b,(i+k+1)%3);tri(b,d,c,(i+k+2)%3);}
  }
  tri(rings[0][0],rings[0][1],rings[0][2],2);tri(rings[0][0],rings[0][2],rings[0][3],2);
  tri(rings[3][0],rings[3][2],rings[3][1],1);tri(rings[3][0],rings[3][3],rings[3][2],1);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
  for(let i=0;i<ids.length;i++)geo.addGroup(i*3,3,ids[i]);
  add(geo,materials);
  // Original circuit artwork applied to one broad front-facing triangular facet.
  // Barycentric coordinates keep each etched line on its own planar surface.
  const a=rings[1][2],b=rings[2][2],c=rings[1][3];
  const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
  if(normal.z<0)normal.negate();
  const surface=(u,v)=>a.clone().multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(c,v).addScaledVector(normal,.004);
  const engraving=new T.MeshStandardMaterial({color:0x594323,metalness:.85,roughness:.52});
  engraving.userData.trophyOwned=true;
  function rod(a,b,r=.003){
    const delta=b.clone().sub(a),mid=a.clone().lerp(b,.5);
    const m=add(new T.CylinderGeometry(r,r,delta.length(),8),engraving,mid.x,mid.y,mid.z);
    m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
  }
  const paths=[
    [[.16,.16],[.32,.16],[.39,.24],[.56,.24]],
    [[.13,.25],[.25,.25],[.32,.33],[.48,.33]],
    [[.12,.36],[.22,.36],[.30,.43],[.39,.43]],
    [[.11,.49],[.20,.49],[.28,.56]],
    [[.35,.09],[.49,.09],[.59,.15],[.72,.15]]
  ];
  for(const path of paths){
    const ps=path.map(q=>surface(...q));for(let i=1;i<ps.length;i++)rod(ps[i-1],ps[i]);
    for(const n of [ps[0],ps.at(-1)])add(new T.SphereGeometry(.012,12,8),engraving,n.x,n.y,n.z);
  }
  return g;
}
