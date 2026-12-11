import * as T from 'three';
import {hatchState,liftY} from './reveal-motion.js';
// Original black-gold iris assembly: a full depth-tested annular stage,
// eight curved shutters in radial tracks, shaft walls, locking ribs and lamps.
export function createRevealHatch(){
 const root=new T.Group();root.name='AI Monolith mechanical iris chamber';root.visible=false;
 const metal=new T.MeshStandardMaterial({color:0x17191d,metalness:.72,roughness:.46,envMapIntensity:.45});
 const gold=new T.MeshStandardMaterial({color:0xc69a51,metalness:1,roughness:.24});
 const edge=new T.MeshStandardMaterial({color:0xf3c97d,metalness:.95,roughness:.19});
 const black=new T.MeshStandardMaterial({color:0x07080b,metalness:.34,roughness:.48,side:T.DoubleSide});
 const abyss=new T.MeshBasicMaterial({color:0x020203,side:T.DoubleSide,toneMapped:false});
 const liftSurface=new T.MeshStandardMaterial({color:0x101114,metalness:.22,roughness:.72,envMapIntensity:.12});
 const lamp=new T.MeshStandardMaterial({color:0xe1ae63,emissive:0xd89b43,emissiveIntensity:.3,metalness:.2,roughness:.25});
 const add=(g,m,x=0,y=0,z=0,parent=root)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;};
 // Extruded rings have a real open center and an opaque top surface.
 function annulus(inner,outer,top,depth,mat){
  const s=new T.Shape();s.absarc(0,0,outer,0,Math.PI*2,false);
  const h=new T.Path();h.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(h);
  const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:96});
  const o=add(geo,mat,0,top,0);o.rotation.x=Math.PI/2;return o;
 }
 function torus(r,t,y,m){const o=add(new T.TorusGeometry(r,t,12,128),m,0,y,0);o.rotation.x=Math.PI/2;return o;}
 const hole=1.32;
 annulus(hole,3.50,-.012,.34,metal);
 annulus(1.30,1.43,-.004,.12,gold);
 annulus(1.49,1.57,-.002,.045,black);
 annulus(2.75,2.94,-.006,.11,gold);
 annulus(3.28,3.45,-.005,.18,black);
 torus(1.34,.024,.002,edge);torus(1.58,.015,.005,lamp);torus(2.84,.022,.004,edge);torus(3.39,.018,.004,gold);
 // Deep cylindrical shaft. No fake alpha-masked floor or transparent base.
 const wall=add(new T.CylinderGeometry(hole,hole,4.4,96,1,true),abyss,0,-2.22,0);
 add(new T.CylinderGeometry(hole,hole,.08,96),abyss,0,-4.44,0);
 for(let i=0;i<48;i++){const a=i*Math.PI/24,r=3.08;const rib=add(new T.BoxGeometry(.13,.018,.23),i%6===0?gold:black,Math.cos(a)*r,.01,Math.sin(a)*r);rib.rotation.y=-a+Math.PI/2;}
 for(let i=0;i<8;i++){const a=i*Math.PI/4,r=2.44;const housing=add(new T.CylinderGeometry(.095,.12,.05,24),black,Math.cos(a)*r,.012,Math.sin(a)*r);add(new T.CylinderGeometry(.052,.052,.015,24),lamp,housing.position.x,.046,housing.position.z);}
 // Curved wedge shutters cover the opening when locked, and retract radially
 // underneath the annular housing. Alternating levels avoid coplanar flicker.
 const blades=[];
 const N=8,sector=Math.PI*2/N;
 for(let i=0;i<N;i++){
  const s=new T.Shape(),r=1.39;
  s.moveTo(-.10,-.04);s.quadraticCurveTo(.40,-.19,r*Math.cos(-sector*.52),r*Math.sin(-sector*.52));
  s.absarc(0,0,r,-sector*.52,sector*.58,false);
  s.quadraticCurveTo(.40,.46,-.10,-.04);
  const g=new T.ExtrudeGeometry(s,{depth:.055,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:2,curveSegments:24});
  g.rotateX(Math.PI/2);
  const pivot=new T.Group();pivot.rotation.y=-i*sector;root.add(pivot);
  const blade=add(g,i%2?gold:edge,0,-.07-i*.009,0,pivot);
  blades.push({pivot,blade,index:i});
 }
 // Lift platform belongs to the shaft, not the trophy. It ends flush with
 // the lip and physically supports the award at the final hero pose.
 const lift=add(new T.CylinderGeometry(1.265,1.265,.12,96),liftSurface,0,-3.2,0);
 const liftRim=add(new T.CylinderGeometry(1.27,1.27,.025,96),gold,0,-3.1,0);
 // The shaft intentionally contains no light; its opaque interior stays black.
 function update(t,height){
  const s=hatchState(t),y=liftY(s.lift,height);
  for(const {pivot,blade,index} of blades){blade.position.x=1.61*s.aperture;blade.position.z=.14*s.aperture;blade.rotation.y=-.35*s.aperture;blade.position.y=-.07-index*.009-.08*s.aperture;}
  lift.position.y=y-.075;liftRim.position.y=y-.018;
  lamp.emissiveIntensity=s.ringGlow*.85;
  // Until the platform reaches the lip, its surface is matte black and its
  // decorative rim is concealed so a gold disk cannot precede the trophy.
  lift.material=s.lift>=1?liftSurface:abyss;liftRim.visible=s.lift>=1;
  for(const {blade} of blades)blade.visible=s.aperture<1;
  return s;
 }
 return {root,update};
}
