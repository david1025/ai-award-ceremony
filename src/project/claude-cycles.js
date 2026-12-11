// Independently implemented direction rules described on page 2 of Don Knuth,
// Claude’s Cycles, revised 2026-04-14. Only odd m >=3. Wraparound edges are directed.
export function claudeCycles(m=3){
 if(!Number.isInteger(m)||m<3||m%2===0||m>25)throw Error('odd side length 3–25 required');
 return Array.from({length:3},(_,cycle)=>{
  const vertices=[[0,0,0]];
  for(let n=0;n<m**3;n++){
   const v=vertices.at(-1),[x,y,z]=v,s=(x+y+z)%m;
   const order=s===0?(y===m-1?[0,1,2]:[2,1,0]):s===m-1?(x===0?[2,1,0]:[1,2,0]):(x===m-1?[2,0,1]:[1,0,2]);
   const next=v.slice(),axis=order[cycle];next[axis]=(next[axis]+1)%m;vertices.push(next);
  }
  return vertices;
 });
}
export function validateCycles(cycles,m){
 const arcs=new Set();
 if(cycles.length!==3)return false;
 for(const cycle of cycles){
  if(cycle.length!==m**3+1||cycle[0].join()!==cycle.at(-1).join()||new Set(cycle.slice(0,-1).map(v=>v.join())).size!==m**3)return false;
  for(let i=1;i<cycle.length;i++){
   const a=cycle[i-1],b=cycle[i],diff=b.map((v,j)=>(v-a[j]+m)%m);
   if(a.some(v=>!Number.isInteger(v)||v<0||v>=m)||b.some(v=>!Number.isInteger(v)||v<0||v>=m)||diff.filter(v=>v===1).length!==1||diff.some(v=>v!==0&&v!==1))return false;
   const key=a.join()+'>'+b.join();if(arcs.has(key))return false;arcs.add(key);
  }
 }
 return arcs.size===3*m**3;
}
