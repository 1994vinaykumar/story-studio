'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {elbowTo,reach,shoulderLine,freeArm,guided}=require('./arms.cjs')
const {throwPose,flight,travel,present}=require('./balance.cjs')
const {film,view,originalView,shotPlan,stageView,launch,catchAt}=require('./fetch.cjs')
const {framing,shotSpec,needsRoom}=require('./framing.cjs')
const puppet=require('../package.json').name==='story-puppet'
const kind=puppet?'puppet':'studio',k=puppet?.63:1
const animal=puppet?(x,y,z,n,o)=>require('./companion.cjs').pupPose(x,y,z,n/30,o):
 (x,y,z,n,o)=>require('./performers.cjs').dogPose(x,y,z,o)
const movie=film(kind,animal)
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' versus '+b)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const span=v=>Math.max(...v)-Math.min(...v)
const world=p=>[443+(p.hand[0]+p.weight)/k,615+(p.hand[1]+p.drop)/k-(puppet?0:409)]
test('the shoulder turns through the throw without shortening either bone',()=>{
 let prev,flex=[],roll=[]
 for(let i=0;i<48;i++){
  const v=throwPose(i,kind)
  const {elbow:b,hand:c,shoulder:a}=v
  near(dist(a,b)/k,73);near(dist(b,c)/k,87)
  if(prev){
   assert.ok(dist(a,prev.shoulder)<6.3*k)
   assert.ok(dist(b,prev.elbow)<20.5*k)
   assert.ok(dist(c,prev.hand)<36*k)
  }
  flex.push(Math.acos(((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/(73*87*k*k)))
  roll.push(v.chestTurn)
  prev=v
 }
 assert.ok(span(flex)>1.42&&span(roll)>1.9)
 assert.ok(Math.min(...flex)>.22&&Math.max(...flex)<2.25)
})
test('the ball leaves the fingers on time, immediately leads the palm and lands at the mouth',()=>{
 assert.equal(launch,140);assert.equal(catchAt,172)
 near(dist(movie.from,[565.1567238981,421.6841343241]),0)
 let prior=0
 for(let i=0;i<=9;i++){
  const hand=world(throwPose(32+i,kind))
  const ball=flight(movie.from,movie.to,i,catchAt-launch,175)
  const gap=dist(ball,hand)
  if(!i){near(gap,0);continue}
  assert.ok(ball[0]>hand[0]&&ball[1]<hand[1]&&gap>prior,'overtaking hand at '+(launch+i))
  if(i===4)assert.ok(gap>60)
  prior=gap
 }
 near(dist(movie.mouth(catchAt),flight(movie.from,movie.to,32,32,175)),0)
})
test('free arm has independent shoulder roll, forearm and wrist motion with no drift at rest',()=>{
 const gait=travel(0,0,2),id=(x,y)=>[x,y]
 const sample=(wave,i)=>freeArm(kind,{wave},gait,i/30,id)
 const arc=Array.from({length:45},(_,i)=>sample(1,i))
 assert.ok(span(arc.map(a=>a.root[1]))>2)
 assert.ok(span(arc.map(a=>a.angle))>.47)
 assert.ok(span(arc.map(a=>a.wrist))>.24)
 assert.ok(span(arc.map(a=>a.elbow[1]))>10)
 for(let i=0;i<arc.length;i++){
  const a=arc[i]
  near(dist(a.root,a.elbow),puppet?60:85)
  near(dist(a.elbow,a.end),puppet?56:88)
  assert.ok(a.end[0]>a.root[0]&&a.end[1]<a.elbow[1])
 }
 assert.deepEqual(sample(0,0),sample(0,850))
 const line=u=>shoulderLine({chestTurn:u},gait,0)
 near(line(-.6).roll,-line(.6).roll)
 near(line(-.6).shear,-line(.6).shear)
 const p=n=>present(n,7,50,kind)
 near(p(0).chestTurn,p(88).chestTurn)
 assert.ok(p(21).chestTurn>.38&&p(21).shoulderLift>0)
})
test('the wrist stays pinned when the shoulder advances, the elbow folds or its guide crosses the arm',()=>{
 const a=[12,123],end=[144,87],guide=[82,172]
 const fixed=reach(a,end,{guide,flex:0,lock:true})
 assert.deepEqual(fixed.root,a);assert.deepEqual(fixed.elbow,guide)
 assert.deepEqual(reach(a,end,{pin:guide}).elbow,guide)
 const soft=reach(a,end,{guide,lift:8,flex:.65})
 assert.deepEqual(soft.end,end)
 assert.ok(soft.root[0]>a[0]&&soft.root[1]<a[1])
 assert.ok(dist(soft.elbow,guide)>1)
 const mirror=elbowTo([0,0],[-120,4],73,87,-1)
 const p=elbowTo([0,0],[120,4],73,87,1)
 near(-mirror[0],p[0]);near(mirror[1],p[1])
 let prev
 for(let i=-20;i<=20;i++){
  const j=guided([0,0],[65,i/10],[120,0])
  if(prev)assert.ok(dist(prev,j.elbow)<.22)
  prev=j.elbow
 }
 for(const d of [0,1,34,159.99,160,160.01,222]){
  const pose=reach([0,0],[d,0],{upper:73,lower:87})
  assert.deepEqual(pose.end,[d,0])
  assert.ok([...pose.root,...pose.elbow,pose.angle].every(Number.isFinite))
 }
 assert.throws(()=>elbowTo(a,end,0,89))
 assert.throws(()=>reach(a,end,{guide:[0,NaN]}))
 assert.throws(()=>reach(a,end,{pin:[0,NaN]}))
})
test('a carried object stays put through changes of turn, lift, elbow guide and travel direction',()=>{
 for(const dir of [-1,1])for(const w of [0,.33,.73,1]){
  let held
  const hand=puppet?[80,-143]:[153,155]
  const opt={dir,chestTurn:w,shoulderLift:.7*w,lean:.09*w,hand,flex:w,n:21,
   guide:puppet?[40,-130]:[79,175],hold:b=>{const m=b.g.getTransform();held=[m.e/1.5,m.f/1.5]}}
  const actor=puppet?require('./performance.cjs').walk('lead',610,610,633,1.32,0,2,opt):
   require('./art.cjs').frame(21).walk('guide',610,610,633,1.32,0,2,opt)
  near(dist(held,actor.hand),0,.002)
  near(dist(held,[actor.x+dir*1.32*hand[0],actor.y+1.32*hand[1]]),0,.002)
 }
})
test('only four Fetch actions gain room, with one fixed multiplier and no clipped return',()=>{
 let changes=0
 for(const [a,b,action] of shotPlan){
  const ratio=originalView(a)[2]/view(a)[2]
  if(ratio>1)changes++
  for(let n=a;n<b;n++){
   const [x,y,z]=view(n),old=originalView(n)
   near(old[2]/z,ratio)
   if(['reaction','close'].includes(action)){assert.deepEqual(view(n),old);continue}
   assert.ok(ratio>=1.08&&ratio<1.13)
   for(const [u,v,r] of stageView(n,action).focus){
    assert.ok((Math.abs(u-x)+r)*z<=1280*.44+.0001,'horizontal crop '+n)
    assert.ok((Math.abs(v-y)+r)*z<=720*.44+.0001,'vertical crop '+n)
   }
  }
 }
 assert.equal(changes,4)
})
test('protect reactions, lock existing cameras, and reject a set too small for the complete action',()=>{
 const samples=[{camera:[605,365,1.25],focus:[605,454,12]},{camera:[620,360,1.1],focus:[[1120,430,33]]}]
 for(const kind of ['close','close-up','reaction','portrait','insert','locked']){
  assert.deepEqual(framing(samples,{kind,busy:true,room:.14}).cameras,samples.map(s=>s.camera))
 }
 assert.equal(needsRoom(shotSpec({action:'throw',scale:'close'})),false)
 assert.equal(needsRoom(shotSpec({framing:false,action:'catch'})),false)
 assert.equal(needsRoom(shotSpec({subjects:2,moving:true})),true)
 assert.equal(needsRoom(shotSpec({subjects:2})),false)
 assert.equal(needsRoom(shotSpec({action:'look'})),false)
 const r=framing(samples,'throw')
 near(r.spread,1.10)
 r.cameras.forEach((c,i)=>near(samples[i].camera[2]/c[2],1.10))
 assert.throws(()=>framing([{}],{kind:'run',bounds:[0,0,1280,720]}),/extend the set/)
 assert.throws(()=>framing([{focus:[2000,350,18]}],'lift'),/Recompose/)
 assert.throws(()=>framing([],'walk'));assert.throws(()=>framing([{camera:[2,3,0]}],'walk'))
})
test('the director honors action metadata, an unaltered close-up and non-sequential seeks',()=>{
 const dir=require('./director.cjs')
 const settings=[{action:'throw'},{action:'throw',framing:'reaction'},{subjects:2,moving:true},{action:'quiet'}]
 const shots=settings.map((s,i)=>({...s,layout:'stage',frames:15,name:'Shot '+i,
  to:(i+1)/2,draw(){},camera:q=>[620+q.n,360,1.12],focus:[605,360,36]}))
 const reel=puppet?dir.compile(shots,{stage(){}}):dir.direct({shots})
 for(const n of [0,15,59,44,29,14,30,4,49,0]){
  const [x,y,z]=reel.lens(n)
  near(x,620+n%15);near(y,360);near(z,1.12/([0,2].includes(Math.floor(n/15))?1.10:1))
 }
})
test('an action changes only the set camera and leaves overlays in screen space',()=>{
 const dir=require('./director.cjs')
 let overlayZoom,sceneZoom
 const stage=puppet?require('./stage.cjs'):require('./art.cjs')
 const draw=()=>sceneZoom=stage.g.getTransform().a
 const overlay=()=>overlayZoom=stage.g.getTransform().a
 const shot={action:'walk',name:'Entrance',to:1,frames:30,layout:'entry',draw,overlay}
 const reel=puppet?dir.compile([shot],{entry:draw}):dir.direct({shots:[shot]})
 const clean=stage.g.getTransform().a
 if(puppet)reel(.2)
 else reel.draw(6)
 near(sceneZoom,clean/1.1,.0001)
 near(overlayZoom,clean,.0001)
 near(stage.g.getTransform().a,clean)
 if(puppet){
  const x=dir.compile('1 entry cast handoff\n1 entry cast reaction',{entry:draw})
  near(x.lens(4)[2],1/1.1);near(x.lens(44)[2],1)
 }else{
  const x=dir.direct({format:'portrait',shots:[{...shot,focus:[360,640,95]}]})
  const [u,v,z]=x.lens(12)
  near(u,360);near(v,640);near(z,1/1.1)
 }
})
test('the raised hand has breathing room and the pat stays with the moving head',()=>{
 let count=0
 const stage=puppet?require('./stage.cjs'):require('./art.cjs')
 const walk=puppet?require('./performance.cjs').walk:null
 const sign=puppet?'lead':'guide'
 const blank=()=>{}
 const api={at:(x,y,z,r,cb)=>cb(),rect:blank,ell:blank,pen:blank,path:blank,dot:blank,line:blank,
  grad:blank,pet:blank,walk:(...args)=>args}
 for(let i=226;i<255;i++){
  const {x0,x1,z,o,u,steps}=require('./fetch.cjs').lead(i,kind)
  const args=[sign,x0,x1,615,z,u,steps,o]
  const r=puppet?walk(...args):stage.frame(i).walk(...args)
  const [cx,cy,zoom]=view(i)
  assert.ok((Math.abs(cx-r.hand[0])+44)*zoom<640)
  assert.ok((Math.abs(cy-r.hand[1])+44)*zoom<360)
  if(o.wave>.95)assert.ok(r.hand[0]-r.x>116,kind+' at '+i)
 }
 for(let i=308;i<330;i++){
  let anchor
  api.walk=(...args)=>{
   const o=args.at(-1)
   near(o.contact.amount,1)
   const r=puppet?walk(sign,...args):stage.frame(i).walk(sign,...args)
   anchor=r.hand
  }
  movie.draw(api,i)
  const pet=require('./fetch.cjs').dog(i)
  const c=animal(pet.x,pet.y,pet.z,i,pet.o).crown
  const dx=anchor[0]-c.x,dy=anchor[1]-c.y
  near(dy*Math.cos(c.angle)-dx*Math.sin(c.angle),-9.5,.001)
  assert.ok(Math.abs(dx*Math.cos(c.angle)+dy*Math.sin(c.angle))<12.01)
  count++
 }
 assert.equal(count,22)
})
