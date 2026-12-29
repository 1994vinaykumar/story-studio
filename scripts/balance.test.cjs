'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {travel,trot,spring,pawContacts,sole,throwPose,flight,accent,rotate}=require('./balance.cjs')
const {film,dog,lead,launch,catchAt,view}=require('./fetch.cjs')
const puppet=require('../package.json').name==='story-puppet'
const kind=puppet?'puppet':'studio'
const pose=puppet?(x,y,z,n,o)=>require('./companion.cjs').pupPose(x,y,z,n/30,o):
 (x,y,z,n,o)=>require('./performers.cjs').dogPose(x,y,z,o)
const demo=film(kind,pose)
const near=(a,b,e=.00001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)
test('every stance is pinned through unequal first and last steps and mirrored travel',()=>{
 for(const steps of [2,3,4,7,10])for(const distance of [0,75,-290,470,616]){
  let prev=travel(distance,0,steps)
  for(let n=0;n<steps*40;n++){
   const p=travel(distance,(n+1)/(steps*40),steps),support=1-Math.floor(n/40)%2
   near(p.feet[support].x,prev.feet[support].x)
   near(p.feet[support].lift,0)
   near(p.feet[support].roll,0)
   for(const f of p.feet){
    const h=sole(f,22,50),s=Math.sin(f.roll)
    assert.ok(h>=-22*s&&h>=50*s)
   }
   prev=p
  }
  near(prev.x,distance);near(prev.swing,0);near(prev.drop,0);near(prev.lean,0)
 }
 assert.throws(()=>travel(1,.5,1));assert.throws(()=>travel(1,NaN))
})
test('the upper body leads, follows through and settles without keeping a moving wrist frozen',()=>{
 const a=accent(4),b=accent(14),c=accent(35)
 assert.ok(a.look>a.arm&&b.arm>b.trail)
 near(c.lift,0);near(c.nod,0)
 const frames=Array.from({length:121},(_,i)=>travel(660,i/120,6))
 assert.ok(Math.max(...frames.map(p=>p.drop))-Math.min(...frames.map(p=>p.drop))>15)
 assert.ok(frames.some(p=>Math.abs(p.turn-p.lag)>.85))
 for(let i=1;i<frames.length;i++)assert.ok(Math.abs(frames[i].lean-frames[i-1].lean)<.022)
})
test('diagonal paws remain planted, all four clear the floor in flight, no toe sinks on landing',()=>{
 for(const dir of [-1,1])for(const z of [.59,1.7]){
  for(let i=0;i<=160;i++){
   const p=trot(321,i/160,8),a=pawContacts(p,spring(),412,dir,z)
   assert.ok(a.filter(f=>f.lift<1e-6).length>=2)
   near(a[0].lift,a[3].lift);near(a[1].lift,a[2].lift)
   const u=i/160,b=pose(599,612,z,i,{dir,jump:u,tilt:-.32})
   for(const f of b.contact){
    assert.ok(f.lift>=0)
    if(u>.24&&u<.78)assert.ok(f.lift>0)
    else near(f.lift,0)
   }
  }
 }
 assert.throws(()=>spring(.3,-5))
})
test('the grip and the ball share the entire wind-up, release, arc and mouth contact',()=>{
 const walk=puppet?require('./performance.cjs').walk:null
 for(const dir of [-1,1])for(let n=0;n<=64;n++){
  const v=throwPose(n,kind),z=puppet?1/.63:1
  let anchor
  const o={...v,dir,n,hold:v.attached?b=>{const m=b.g.getTransform();anchor=[m.e/1.5,m.f/1.5]}:undefined}
  const result=puppet?walk('lead',443,443,615,z,0,2,o):require('./art.cjs').frame(n).walk('guide',443,443,615,z,0,2,o)
  if(n<=32){
   result.hand.forEach((value,i)=>near(value,anchor[i],.001))
   if(n===32&&dir===1)result.hand.forEach((value,i)=>near(value,demo.from[i],.001))
  }else assert.equal(anchor,undefined)
 }
 assert.deepEqual(flight(demo.from,demo.to,0,32,175),demo.from)
 demo.mouth(catchAt).forEach((value,i)=>near(flight(demo.from,demo.to,32,32,175)[i],value))
 assert.throws(()=>flight([0,0],[0,0],1,0,1))
})
test('the ball stays within the camera and clear of the eyes on approach',()=>{
 for(let n=launch;n<=catchAt;n++){
  const [cx,cy,zoom]=view(n)
  const [x,y]=flight(demo.from,demo.to,n-launch,32,175)
  assert.ok((Math.abs(x-cx)+28)*zoom<640&&(Math.abs(y-cy)+28)*zoom<360)
  const d=dog(n),p=pose(d.x,d.y,d.z,n,d.o)
  const {turn,dy,look}=d.o
  for(const side of [-1,1]){
   const [u,v]=puppet?
    rotate([side*(30-Math.abs(p.turn)*.22)+p.turn+5*look,-6+5*dy],p.rot):
    rotate([19*turn+side*(28-3*Math.abs(turn)),-8+dy*8],p.angle)
   const distance=Math.hypot(p.center+d.z*(p.hx+u)-x,d.y+d.z*(p.hy+v)-y)
   assert.ok(distance>28+10*d.z,'ball covers an eye at frame '+n+' ('+distance+')')
  }
 }
})
test('the seven-shot short seeks in either direction with identical pixels',()=>{
 const d=puppet?require('./park.cjs'):require('./director.cjs').direct(require('../examples/fetch.cjs'))
 const sample=puppet?n=>{d(n/30);return require('./stage.cjs').c}:n=>d.draw(n)
 assert.equal(d.frames,330)
 const pixels=n=>Buffer.from(sample(n).data())
 for(const i of [2,101,140,172,189,238,310]){
  const ref=pixels(i);sample(329);sample(0)
  assert.ok(ref.equals(pixels(i)),'state leaked into '+i)
 }
})
test('the near foot counters the free arm on both passes across the stage',()=>{
 for(const dir of [-1,1])for(const scale of [.77,1.24]){
  const from=616-dir*288,to=from+dir*576
  for(let i=1;i<6;i++){
   const p=i/6
   const w=puppet?require('./performance.cjs').walk('pilot',from,to,614,scale,p,6,{n:12*i}):
     require('./art.cjs').frame(i*12).walk('runner',from,to,614,scale,p,6)
   const [nearFoot,farFoot]=puppet?w.support:w.supports
   const delta=(nearFoot.x-farFoot.x)*dir
   const swing=dir*(w.hand[0]-w.x)/scale
   assert.ok(delta*swing<0,kind+' failed passing step '+i)
  }
 }
})
test('the presenting gesture returns to rest and separates the eyes, palm and wrist',()=>{
 const {present,waveMotion}=require('./balance.cjs')
 const pose=n=>present(n,10,53,kind)
 const a=pose(0),b=pose(14),c=pose(24),d=pose(44),e=pose(87)
 assert.equal(b.look,1);assert.equal(b.open,0)
 assert.ok(c.open>0&&c.open<1)
 assert.ok(d.hand[1]<a.hand[1]&&d.open===1)
 for(const k of ['weight','drop','lean','tilt','open','look','wrist'])near(a[k],e[k])
 for(const k of ['hand','elbow'])a[k].forEach((v,j)=>near(v,e[k][j]))
 assert.throws(()=>present(0,2,3,kind))
 const sample=Array.from({length:30},(_,i)=>waveMotion(1,i/30))
 for(const k of ['chest','elbowX','elbowY','forearm','wrist','head']){
  const values=sample.map(s=>s[k])
  assert.ok(Math.max(...values)-Math.min(...values)>.04,k)
 }
})
test('backing up preserves all four paw offsets at both ends',()=>{
 for(const distance of [355,-355]){
  for(const p of [0,1]){
   const t=trot(distance,p,7)
   t.paws.forEach((f,i)=>near(f.x-t.x,[-54,-31,31,54][i]))
  }
 }
})
test('the two stereo mixes are distinct, exactly eleven seconds and repeatable',()=>{
 const {build}=require('./fetch-sound.cjs')
 const demo=build(),score=build(true)
 for(const wav of [demo,score]){
  assert.equal(wav.length,44+4*48000*11)
  assert.equal(wav.readUInt16LE(22),2)
  assert.equal(wav.readUInt32LE(24),48000)
  let peak=0,diff=0
  for(let i=44;i<wav.length;i+=4){
   const l=wav.readInt16LE(i),r=wav.readInt16LE(i+2)
   peak=Math.max(peak,Math.abs(l),Math.abs(r))
   diff+=Math.abs(l-r)
  }
  assert.ok(peak>5000&&peak<32000&&diff>1e6)
 }
 const {stereo}=require('./stereo.cjs')
 const plan=puppet?require('./park.cjs'):require('../examples/fetch.cjs')
 assert.ok(!demo.equals(score));assert.ok(demo.equals(stereo(plan.stereo,330)))
 assert.throws(()=>stereo(()=>demo,329))
 const bad=Buffer.from(demo)
 bad.writeUInt16LE(1,22)
 assert.throws(()=>stereo(()=>bad,330))
})
