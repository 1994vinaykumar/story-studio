'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {direct,words}=require('./director.cjs')
const {c,g,frame,pose,anchor}=require('./art.cjs')
const {stride}=require('./motion.cjs')
const {cards,search,get}=require('./library.cjs')
const vm=require('node:vm')
const sharp=x=>new Uint8Array(x.data()).slice()
test('catalogue cards and copied examples execute at three phases',()=>{
 const p=direct({shots:[{name:'Check',to:2,draw(){}}]})
 assert.equal(search('telescope mask')[0].id,'through')
 assert.throws(()=>get('missing'))
 for(const card of cards){
  if(card.section==='Sound'){
   const q=JSON.parse(card.code.slice(7))
   assert.equal(q[0][1],card.id.slice(3))
   continue
  }
  for(const i of [0,27,59]){
   const a=frame(i),q=p.locate(i)
   const clear=()=>g.clearRect(0,0,1280,720)
   clear();a.local(()=>card.draw(a,q))
   const x=g.getImageData(0,0,1280,720).data
   assert.ok(x.some(v=>v!==0),card.id)
   clear();a.local(()=>vm.runInNewContext(card.code,{a,q}))
   const y=g.getImageData(0,0,1280,720).data
   assert.ok(Buffer.from(x.buffer).equals(Buffer.from(y.buffer)),card.id)
  }
 }
})
test('frame 0, absolute ends, exact voice cue, invalid timing and cropping',()=>{
 const heard=words([{line:'Again, again.',time:[.1,.51]}])
 assert.equal(heard('again',2),15/30)
 assert.throws(()=>heard('missing'))
 assert.throws(()=>words([{line:'One two',time:[0]}]))
 const shot={name:'a',to:.51,draw(){},focus:[640,360,80],sound:[[.1,'tick']]}
 const p=direct({shots:[shot,{...shot,to:1.04}]})
 assert.equal(p.frames,31);assert.equal(p.locate(14).u,1);assert.equal(p.locate(15).n,0)
 assert.equal(p.score.cues[1][0],.6)
 assert.throws(()=>p.locate(31));assert.throws(()=>direct({shots:[shot,shot]}))
 assert.throws(()=>direct({shots:[{...shot,sound:[[1,'tick']]}]}))
 assert.throws(()=>direct({shots:[{...shot,focus:[1280,0,14]}]}).check(),/crops/)
 assert.throws(()=>direct({shots:[shot],captions:[[0,.32,'A'],[.3,.5,'B']]}))
 const q=p.locate(3)
 assert.equal(q.react(0).gaze,1);assert.equal(q.react(0).head,0)
})
test('drawing order and seek do not change performance, transforms or costumes',()=>{
 for(const plan of [require('../examples/finch.cjs'),require('../examples/signal.cjs')({words})]){
  const d=direct(plan)
  assert.deepEqual(d.check(),[])
  for(const s of d.shots){
   const i=(s.start+s.end)>>1
   const x=sharp(d.draw(i))
   d.draw(s.start);d.draw(s.end-1)
   assert.ok(Buffer.from(x).equals(Buffer.from(d.draw(i).data())),s.name)
  }
 }
 const a=frame(38)
 assert.throws(()=>a.actor(0,0,1,'guide',{hold(){throw Error('boom')}}))
 assert.equal(g.getTransform().a,1.5)
 assert.throws(()=>a.actor(0,0,1,'artist',{hand:[9,20],scope:1}))
})
test('planted shoe, hooves, scope pupil and grip share motion anchors',()=>{
 const eps=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' versus '+y)
 for(let i=0;i<180;i++){
  const p=stride(108,1088,i/180),next=stride(108,1088,(i+1)/180)
  const fixed=(Math.floor(i/30)+1)%2
  eps(p.feet[fixed][0],next.feet[fixed][0]);eps(p.feet[fixed][1],0)
  const a=frame(i)
  for(const f of [0,1])for(const b of [0,1]){
   const ph=(i/30*1.68+.52*f+.137*b)%1
   if(ph<.338)eps(a.gait(i/30,f,b)[0]+ph*560,95.2)
  }
  for(const dir of [-1,1]){
   let contact
   const hand=[119+26*Math.sin(i*.08),90+56*Math.cos(i*.1)]
   const opt={dir,hand,hold(){const m=g.getTransform();contact=[m.e/1.5,m.f/1.5]}}
   const wrist=a.actor(526,315,1.21,'maker',opt)
   const intended=anchor(526,315,1.21,opt)
   wrist.forEach((x,k)=>{eps(x,intended[k]);assert.ok(Math.abs(x-contact[k])<.001)})
  }
 }
 const focused=pose({scope:1})
 assert.equal(focused.hy-15,0);assert.ok(focused.hx>63&&focused.hx<63+140)
})

test('voice-first departure and the four plans retain independent clocks',()=>{
 for(const [key,frames] of [['departure',225],['signal',240],['finch',480],['radio',120]]){
  let raw=require('../examples/'+key+'.cjs')
  const d=direct(typeof raw==='function'?raw({words,frame}):raw)
  assert.equal(d.frames,frames)
  assert.deepEqual(d.check(),[])
  assert.equal(d.shots.at(-1).end,frames)
  for(const s of d.shots){
   assert.equal(d.locate(s.start).n,0)
   assert.equal(d.locate(s.end-1).u,1)
  }
 }
})
test('a two-person lift pins the same prop through the whole action',()=>{
 for(let i=0;i<60;i++){
  const a=frame(i),x=628+i*.1,y=523-137*a.sm(.1,1.7),span=120
  const [left,right]=a.carry('maker','artist',x,y,()=>{},{span})
  assert.ok(Math.abs(left[0]-(x-span))<1e-6&&Math.abs(right[0]-(x+span))<1e-6)
  assert.ok(Math.abs(left[1]-y)<1e-6&&Math.abs(right[1]-y)<1e-6)
 }
})
test('full-length shot list keeps 27000 consecutive frame addresses without rounding drift',()=>{
 const shots=Array.from({length:292},(_,i)=>({name:'step '+i,to:(i+1)*900/292,draw(){},focus:[640,360,210]}))
 const d=direct({shots})
 assert.equal(d.frames,27000)
 assert.deepEqual(d.check(),[])
 for(let n=0;n<27000;n++){const q=d.locate(n);assert.equal(q.shot.start+q.n,n)}
})

