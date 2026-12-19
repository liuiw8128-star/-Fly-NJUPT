// Run from the repository root with Node.js >= 22.12. No extra packages.
import assert from 'node:assert/strict'
import {walkingSurfaces} from '../src/surfaces.js'
import {platformMotion} from '../src/platform-motion.js'
import {shells} from '../src/panorama.js'
import {washedOut} from '../src/visibility.js'

function setup(water = () => false) {
  const surfaces = walkingSurfaces()
  const motion = platformMotion({surfaces, surface: (x,z) => ({water:water(x,z)})})
  const spawn = (x,z,y=0) => {
    const p = {x,y,z}
    motion.init(p)
    return p
  }
  function tick(p,n) {
    for(let i=0;i<n;i++) motion.vertical(p,1/120)
  }
  return {surfaces,motion,spawn,tick}
}

{
  const {surfaces,motion,spawn,tick} = setup()
  const p = spawn(480,1200)
  assert(motion.jump(p,1.5))
  tick(p,47)
  assert(p.y>1.48)
  assert(motion.jump(p,3))
  assert(!motion.jump(p,60))
  tick(p,70)
  assert(p.y>4.46 && p.y<=4.5)
  tick(p,130)
  assert(!p.airborne && p.y===0 && p.jumpCount===0)

  // A passage can have both a low ceiling and a walkable roof.
  surfaces.add(480,1200,10,10,0,5,6)
  motion.jump(p,24)
  tick(p,16)
  assert(p.y<=3.1001 && p.y>2.8 && p.vy<=0)
  tick(p,120)
  assert.equal(p.y,0)
  const above = spawn(480,1200,6)
  assert.equal(above.y,6)
  for(let i=0;i<60;i++) motion.advance(above,0.1,0)
  assert(above.airborne)
  tick(above,150)
  assert.equal(above.y,0)
}
{
  const {motion,spawn,tick} = setup(x=>x>480.4)
  const p = spawn(480,1200)
  motion.jump(p,2)
  for(let i=0;i<20;i++){motion.advance(p,0.08,0);tick(p,1)}
  assert(p.x>481)
  const entryX = p.x
  tick(p,180)
  // Walking and cycling handle waterHit themselves. Landing must not teleport to shore.
  assert.equal(p.x,entryX)
  assert.equal(p.waterHit,true)
  assert.equal(p.airborne,false)
  assert.equal(p.vy,0)
  assert.ok(p.y>=0 && p.y<0.1)
}
{
  const {motion,surfaces,spawn} = setup()
  for(const [x,z,w,d,h,,,,bottom] of shells)assert(Number.isFinite(x+z+w+d+h+bottom))
  for(const [x,z,w,d,h,,angle,,bottom] of shells)surfaces.add(x,z,w,d,angle,bottom,bottom+h)
  const p = spawn(578,767)
  for(let i=0;i<160;i++)motion.advance(p,0,-0.1)
  assert(Math.abs(p.z-751)<0.001)
  for(let i=0;i<100;i++)motion.advance(p,0,-0.1)
  for(let i=0;i<300;i++)motion.advance(p,0.1,0)
  assert(p.x>587 && p.x<593, 'West face of the dorm should stop the player')
}
{
  // The bright-frame guard must not mistake occasional snowflakes for whiteout.
  const rgba = new Uint8ClampedArray(40*24*4).fill(255)
  globalThis.document={createElement:()=>({getContext:()=>({
    drawImage(){},getImageData:()=>({data:rgba})
  })})}
  assert(washedOut({}))
  for(let i=0;i<rgba.length;i+=8)rgba[i]=130
  assert(!washedOut({}))
  delete globalThis.document
}
console.log('PASS · double jump, ceiling, roof, water entry, dorm walls, snow exposure')
