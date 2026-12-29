'use strict'
// Rehearse a whole shot once. Keep a single lens multiplier across the shot,
// including through existing pans and pushes. All points are world coordinates.
const actions=new Set(['walk','run','throw','catch','return','jump','chase','lift','handoff','action'])
const close=new Set(['close','close-up','closeup','reaction','portrait','insert','locked'])
function options(spec){
 if(typeof spec==='string')return {kind:spec}
 if(spec===false)return {locked:true}
 if(spec==null)return {}
 if(typeof spec!=='object'||Array.isArray(spec))throw TypeError('Use an action name or framing options')
 return spec
}
// A shot label takes precedence over a default for the whole sequence.
// A reaction or an explicitly locked composition always retains its lens.
function shotSpec(shot,defaults){
 const base=options(defaults),local=options(shot.framing)
 const kind=local.kind??shot.action??base.kind
 const locked=shot.locked===true||close.has(shot.scale)||close.has(shot.action)||
   (local.locked??base.locked??false)
 const s={...base,kind,...local,locked}
 for(const k of ['busy','transfer','subjects','moving','bounds']){
  if(shot[k]!=null&&local[k]==null)s[k]=shot[k]
 }
 return s
}
function needsRoom(spec){
 const s=options(spec)
 if(close.has(s.kind)||s.locked)return false
 return actions.has(s.kind)||s.transfer===true||s.busy===true||
   ((s.subjects??1)>1&&s.moving===true)||s.room!=null
}
function framing(samples,spec={},size=[1280,720]){
 const [width,height]=size
 const s=options(spec),busy=needsRoom(s)
 const {room=.10,safe=.06,maxRoom=.18,bounds}=s
 if(!Array.isArray(samples)||!samples.length||![width,height,room,safe,maxRoom].every(Number.isFinite)||
    width<=0||height<=0||safe<0||safe>=.5||room<0||maxRoom<room)throw RangeError('Invalid framing or empty shot')
 if(bounds&&(!Array.isArray(bounds)||bounds.length!==4||!bounds.every(Number.isFinite)||
     bounds[0]>=bounds[2]||bounds[1]>=bounds[3]))throw RangeError('Invalid set bounds')
 let spread=busy?1+room:1
 let limit=Infinity
 const path=samples.map(({camera=[width/2,height/2,1],focus=[]},i)=>{
  const [x,y,z]=camera
  if(![x,y,z].every(Number.isFinite)||z<=0)throw RangeError('Invalid lens at frame '+i)
  if(!busy)return [x,y,z]
  for(const [fx,fy,r=0] of (!focus.length||Array.isArray(focus[0]))?focus:[focus]){
   if(![fx,fy,r].every(Number.isFinite)||r<0)throw RangeError('Invalid focus at frame '+i)
   spread=Math.max(spread,(Math.abs(fx-x)+r)*z/(width*(.5-safe)),
    (Math.abs(fy-y)+r)*z/(height*(.5-safe)))
  }
  if(bounds){
   const [l,t,r,b]=bounds
   limit=Math.min(limit,2*z*Math.min(x-l,r-x)/width,2*z*Math.min(y-t,b-y)/height)
  }
  return [x,y,z]
 })
 // Do not reveal the edges of a finite set. Tell the director when the
 // requested breathing room needs a larger set or different blocking.
 if(spread>Math.min(limit,1+maxRoom)+1e-6)throw RangeError('Recompose this action or extend the set to fit the full movement')
 const cameras=path.map(([x,y,z])=>[x,y,z/spread])
 return {spread,room:spread-1,cameras}
}
module.exports={framing,needsRoom,shotSpec}
