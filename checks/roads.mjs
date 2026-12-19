// Run with Node.js 22.12+ from the source package.
import {campusRoads} from '../src/campus.js'
import {architecture} from '../src/architecture.js'
import {shells} from '../src/panorama.js'

// A street segment, including its sidewalk and rounded ends, is a capsule.
// In the building's local coordinates, minimize distance to its rectangle.
// Distance to a convex set along a line is convex, even across its corners.
function clearance([sx,sz],[ex,ez],width,[x,z,w,d,,,angle]){
  const c=Math.cos(angle), s=Math.sin(angle)
  function distance(t){
    const dx=sx-x+t*(ex-sx), dz=sz-z+t*(ez-sz)
    return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-w/2),
                      Math.max(0,Math.abs(dx*s+dz*c)-d/2))
  }
  let left=0,right=1
  for(let n=0;n<48;n++){
    const step=(right-left)/3
    if(distance(left+step)<distance(right-step))right-=step
    else left+=step
  }
  return Math.min(distance(0),distance(1),distance(left))-width/2
}

const ground=shells.filter(row=>!(row[8]>1)) // skip elevated passages
// Entrance canopies have a separate blocking volume outside each shell.
const blocks=[]
const rotated=(x,z,u,v,a=0)=>[
  x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)
]
const facades=architecture({rotated,blocks,box(){},emit(){}})
for(const z of [1016,1074,1133])facades.classroom(446,z,36,20.5)
const footprints=ground.concat(blocks.map(b=>[b.x,b.z,b.w,b.d,b.y,'canopy',b.a]))
let minimum=Infinity, juYuan=Infinity, overlaps=0
for(const [id,{points,width}] of campusRoads.entries()){
  for(let i=1;i<points.length;i++){
    for(const building of footprints){
      const gap=clearance(points[i-1],points[i],width,building)
      minimum=Math.min(minimum,gap)
      if(id===6 && building[0]>590 && building[1]>730 && building[1]<770)juYuan=Math.min(juYuan,gap)
      if(gap < -1e-5){
        console.error('Overlap', {road:id,segment:i,center:building.slice(0,2),gap})
        overlaps++
      }
    }
  }
}
console.log({roads:campusRoads.length,shells:ground.length,canopies:blocks.length,overlaps,minimum,juYuan})
if(overlaps || !Number.isFinite(minimum) || !Number.isFinite(juYuan) || juYuan<2)process.exitCode=1
