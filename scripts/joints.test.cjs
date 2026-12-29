'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {frame}=require('./art.cjs')
const j=require('./joints.cjs')
const {stride}=require('./motion.cjs')
test('rounded silhouettes keep required contacts visible',()=>{
 assert.equal(j.mode({hands:'none'}),'none')
 for(const k of ['hold','perch','instrument','scope','touch','point','palm','offer']){
  assert.equal(j.mode({hands:'none',[k]:true}),'joined')
 }
 assert.throws(()=>j.mode({hands:'unknown'}))
})
test('opening fingers grow from wrist and stay finite for an ordinary wave',()=>{
 const tips=[]
 const fake={at(x,y,z,r,fn){assert.ok(Number.isFinite(r));fn()},line(...v){assert.ok(v.slice(0,4).every(Number.isFinite));tips.push(v[2])},pen(){},rect(){},fade(t,f){f()}}
 for(let i=0;i<=30;i++){
  tips.length=0
  j.hand(fake,0,0,0,'skin','ink','band',i/30,false)
  assert.ok(Math.abs(Math.max(...tips)-(10+27*i/30))<1e-6)
 }
})
test('wave clears the elbow without a wrist flip, mirrored and facing right',()=>{
 for(const dir of [-1,1]){
  let prev
  for(let n=0;n<=90;n++){
   const wave=Math.sin(Math.PI*n/90)**2,a=frame(n)
   let wrist
   const at=a.at
   a.at=(x,y,z,r,fn,...args)=>{
    if(z===1&&x>85)wrist=r
    at(x,y,z,r,fn,...args)
   }
   const pos=a.actor(630,280,1,'guide',{dir,wave})
   assert.ok(Number.isFinite(wrist))
   if(prev!=null)assert.ok(Math.abs(prev-wrist)<.23)
   prev=wrist
   assert.ok((pos[0]-630)*dir>0)
  }
 }
})
test('planted soles stay flat and walking preserves a held target',()=>{
 for(const dir of [-1,1])for(let i=0;i<=60;i++){
  const p=i/60,end=400+dir*300
  const {feet}=stride(400,end,p,4)
  assert.ok(feet.some(f=>f[1]===0))
  for(const [x,lift] of feet)if(!lift)assert.ok(j.roll(lift,x)===0)
  const walk=frame(i).walk('maker',400,end,630,1,p,4,{dir,hand:[136,139],hold(){}})
  assert.deepEqual(walk.hand,[walk.x+dir*136,walk.y+139])
 }
})
