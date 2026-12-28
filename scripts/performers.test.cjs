'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {stage,frame}=require('./art.cjs')
const {direct}=require('./director.cjs')
const {parseSrt}=require('./subtitles.cjs')
const {gait,dogPose,cast,emotions}=require('./performers.cjs')
const {search}=require('./library.cjs')
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' vs '+y)
test('landscape stays the default and portrait owns its stage, lens and proof',()=>{
 const d=direct(require('../examples/companion.cjs'))
 assert.deepEqual([d.width,d.height,d.frames,d.check()],[1080,1920,120,[]])
 assert.deepEqual([stage().width,stage().height],[1280,720])
 assert.throws(()=>stage('narrow'))
 const v=Buffer.from(d.draw(89).data())
 assert.deepEqual([frame(0).width,frame(0).height],[1280,720])
 direct(require('../examples/finch.cjs')).draw(0)
 d.draw(7)
 assert.ok(v.equals(d.draw(89).data()))
 const shot={name:'test',to:1,focus:[723,100,6],draw(){}}
 assert.throws(()=>direct({format:'portrait',shots:[shot]}).check(),/crops/)
 let dx,dy
 const shot2={...shot,camera:[200,99,1.5],focus:[200,99,23],draw(a){
  const m=a.g.getTransform();dx=m.e+m.a*200;dy=m.f+m.d*99
 }}
 direct({shots:[shot2],format:'portrait'}).draw(1)
 near(dx,540);near(dy,960)
})
test('SRT millisecond precision, CRLF, multiline, independent opt-in caption layer',()=>{
 const captions=parseSrt('\uFEFF1\r\n00:00:00,000 --> 00:00:00,751\r\nLittle\r\nfox.\r\n')
 assert.deepEqual(captions,[[0,.751,'Little\nfox.']])
 assert.throws(()=>parseSrt('1\nbad --> bad\nOops'))
 const opt={format:'portrait',captions,shots:[{name:'a',to:1,draw(){}}]}
 const sample=(style,n)=>Buffer.from(direct({...opt,subtitleStyle:style}).draw(n).data())
 assert.ok(!sample({},7).equals(sample(null,7)))
 assert.ok(sample({},24).equals(sample(null,24)))
})
test('eyes, brows and mouth are independent of gesture in either direction',()=>{
 const A=frame(6),g=A.g
 const take=(opts,dir)=>{
  g.clearRect(0,0,1280,720)
  const p=A.perform(610,645,1,'sovereign',{dir,...opts})
  const crop=(x,y,w,h)=>Buffer.from(g.getImageData(x*1.5,y*1.5,w*1.5,h*1.5).data)
  return [crop(545,288,130,92),crop(430,440,360,134),p.hand]
 }
 for(const d of [1,-1]){
  const [face,,hand]=take({},d)
  for(let i=0;i<=15;i++){
   const [still,arm,wrist]=take({palm:i/15},d)
   assert.ok(still.equals(face))
   const [changed,stillArm,point]=take({palm:i/15,mood:'concerned',smile:.9,brow:3,open:.48},d)
   assert.ok(!changed.equals(face)&&stillArm.equals(arm))
   assert.deepEqual(point,wrist)
   if(i>0)assert.notDeepEqual(wrist,hand)
  }
 }
 assert.equal(new Set(Object.values(cast).map(v=>v.phase)).size,4)
 assert.equal(Object.keys(emotions).length,5)
})
test('cast variants, mood sheet and gaze presets can be found and drawn from a clean frame',()=>{
 assert.equal(search('dog planted')[0].id,'trot')
 assert.equal(search('firm palm stop')[0].id,'guardian')
 const a=frame(11)
 for(const k of ['sage','guardian','sovereign'])for(const turn of [0,.55,1])
  for(const tilt of [-.43,.43])for(const mood of Object.keys(emotions))a.at(250,250,1,0,()=>a.head(k,{turn,tilt,mood}))
 assert.throws(()=>a.head('sage',{mood:'guess'}))
 assert.equal(a.g.getTransform().a,1.5)
})
test('all supporting feet and diagonal paw pairs stay planted in ground coordinates',()=>{
 for(const animal of [true,false])for(const dir of [1,-1])for(const z of [.9,1.33]){
  const sample=i=>gait(323,z,dir,{distance:244,steps:8,progress:i/160},animal)
  for(let i=0;i<160;i++){
   const s=sample(i),next=sample(i+1)
   const moving=Math.floor(i/20)%2
   s.contact.forEach((p,j)=>{
    const k=animal?[0,1,1,0][j]:j
    if(k!==moving){
     near(p.lift,0);near(p.x,next.contact[j].x)
    }else if(i%20)assert.ok(p.lift>0)
   })
  }
  near(sample(160).center,323+dir*244)
 }
})
test('crown contact tracks the rotated forehead through settle and camera translation',()=>{
 for(const dir of [-1,1])for(let i=0;i<=18;i++){
  const o={tilt:-.36+i*.018,dir,ear:i/18,settle:i/18}
  const a=frame(i),dog=a.hound(614,643,1.1,o)
  assert.deepEqual(dog,dogPose(614,643,1.1,o))
  const p=a.perform(614+dir*272,645,1.18,'sovereign',{dir:-dir,lean:43,drop:44,touch:dog.crown})
  near(p.hand.x,dog.cx+dir*66*Math.sin(o.tilt))
  near(p.hand.y,dog.cy-66*Math.cos(o.tilt))
  near(p.hand.angle,dir*o.tilt)
  near((p.hand.x-i)*1.2,(dog.crown.x-i)*1.2)
 }
})
test('named cast overrides persist without changing the defaults or geometry on later shots',()=>{
 const cast={visitor:{base:'sovereign',hat:'none',mark:false,headScale:.96,browColor:'#392e21',eyeSpacing:32,beard:'none'},fox:{base:'companion',fur:'#c04828'}}
 const draw=(f,key)=>{
  const a=frame(21,f)
  a.rect(0,0,1280,720,'#fffff0')
  a.perform(820,672,1.16,key)
  a.hound(414,672,1.34,{key:key==='visitor'?'fox':'companion',ears:[1,0]})
  return Buffer.from(a.c.data())
 }
 const v=draw({},'sovereign')
 assert.ok(!draw(cast,'visitor').equals(v))
 assert.ok(draw({},'sovereign').equals(v))
 assert.throws(()=>frame(1).head('absent'))
})
