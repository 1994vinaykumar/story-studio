'use strict'
// A shoulder is a moving attachment on the rib cage. The elbow swings
// independently, and the wrist owns the exact prop or palm position.
const {sin,cos,sqrt,hypot,atan2,acos,PI,abs,min,max}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const mix=(a,b,f)=>a+(b-a)*f
const ease=t=>clamp(t)**2*(3-2*clamp(t))
const plus=([x,y],r,length)=>[x+length*sin(r),y+length*cos(r)]
function point(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)}
function along(a,b,t){return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
// Signed pole chooses the side of the bend. Smooth the last few degrees
// of extension, retaining the exact endpoint even for out-of-range props.
function elbowTo(root,end,upper,lower,pole=1){
 if(!point(root)||!point(end)||![upper,lower,pole].every(Number.isFinite)||min(upper,lower)<=0)
  throw RangeError('Use finite joints and positive segment lengths')
 const dx=end[0]-root[0],dy=end[1]-root[1],d=hypot(dx,dy),span=upper+lower
 const r=upper/span
 const unit=max(d,span*.12)
 const reach=clamp(d/(span*.52))
 const projection=mix(d*r,clamp((d*d+upper*upper-lower*lower)/(2*unit),0,d),ease(reach))
 const h2=max(0,upper**2-projection**2)
 const radius=clamp(pole,-1,1)*ease(d/(span*.28))*h2/sqrt(h2+.018*upper*upper)
 const cx=mix(projection/ unit,r,ease((d/span-.94)/.06))
 return [root[0]+cx*dx-radius*dy/unit,root[1]+cx*dy+radius*dx/unit]
}
function tangent(root,elbow,end){
 const dx=end[0]-elbow[0],dy=end[1]-elbow[1]
 const length=hypot(dx,dy),span=hypot(end[0]-root[0],end[1]-root[1])
 const bias=.48*ease(1-2.5*length/max(span,1))
 return atan2(dy+bias*(end[1]-root[1]),dx+bias*(end[0]-root[0]))
}
// An authored elbow can be fixed (an arm resting on a desk) or used as
// the preferred side of the arc. The shoulder can lead without dragging a grip.
function reach(root,end,opts={}){
 const {upper=70,lower=82,pole=1,guide,flex=1,pin}=opts
 if(!point(root)||!point(end)||guide!=null&&!point(guide)||pin!=null&&!point(pin)||
    ![upper,lower,pole,flex,opts.advance??0,opts.lift??0].every(Number.isFinite)||min(upper,lower)<=0)
   throw RangeError('Use finite joints and positive segment lengths')
 const d=hypot(end[0]-root[0],end[1]-root[1]),span=upper+lower
 const reach=ease((d/span-.6)/.43)
 const forward=opts.lock?0:reach*(opts.advance??.078)
 const lift=(opts.lock?0:opts.lift??0)*ease((root[1]-end[1]+.43*span)/span)
 const start=along(root,end,forward)
 start[1]-=lift
 const elbow=pin??along(guide??along(start,end,.47),elbowTo(start,end,upper,lower,pole),clamp(flex))
 if(!point(elbow))throw RangeError('Invalid elbow')
 return {root:start,elbow,end,angle:tangent(start,elbow,end)}
}
// An existing drawing often has a chosen bow but no explicit pole. A
// continuous signed bend avoids a flip as the guide crosses the reach line.
function guided(root,guide,end,opts={}){
 if(!point(root)||!point(guide)||!point(end))throw RangeError('Use finite joint coordinates')
 const dx=end[0]-root[0],dy=end[1]-root[1]
 const offset=(dx*(guide[1]-root[1])-dy*(guide[0]-root[0]))/max(hypot(dx,dy),1)
 const span=(opts.upper??70)+(opts.lower??82)
 const pole=Math.tanh(offset/(.095*span))
 return reach(root,end,{guide,pole,flex:.32,advance:.065,...opts})
}
// The turn affects the two sides in opposition. The shoulder travels
// first, followed by the elbow and the hand, all sampled without history.
function shoulderLine(options,step,time){
 const w=ease(options.wave??0),phase=time*8.25
 const dir=options.chestTurn??(.56*step.turn+.32*w+.16*w*sin(phase+.92))
 const turn=clamp(dir,-1,1)
 const lift=options.shoulderLift??(w*(.74+.19*sin(phase+1.04)))
 return {turn,lift,roll:-.068*turn-.057*lift,shear:-.047*turn,phase}
}
function freeArm(kind,options,step,time,project,back=false){
 const small=kind==='puppet',side=back?-1:1
 const {lift,turn,phase:q}=shoulderLine(options,step,time)
 const u=back?0:clamp(options.wave??0)
 const a=ease(u/.87),b=ease((u-.13)/.87),w=ease(u)
 const moving=clamp(step.move)*(1-w),s=side*step.swing*(1-w),lag=side*step.lag*(1-w)
 const manual=(options.swing??0)*side*(1-w)
 const home=small?21:44,base=small?-175:120
 const sx=side*(home-(small?11:31)*moving)+(small?8:13)*turn*side+(small?5:7)*a
 const sy=base-side*((small?2.6:5)*step.turn+(small?3.8:13)*lift)-side*(small?.79:1.1)*sin(q+.75)*w
 const root=project(sx,sy)
 const first=mix(side*(small?.23:.40),-.15,moving)+.78*s+.34*manual
 const second=mix(side*(small?.20:.413),.31,moving)+.90*lag+.33*manual
 // The upper arm starts the lift before the hand unfolds. Avoid the
 // square elbow of a horizontal upper arm and a vertical lower arm.
 const high=1.17+.16*cos(q+.34)-.08*sin(PI*u)
 const upperAngle=mix(first,high,a)
 const lowerAngle=mix(second,(small?2.56:2.84)+(small?.30:.32)*sin(q-.26),b)
 const len1=mix((small?41:59)+(small?2:5)*moving,small?60:85,a)
 const len2=mix((small?44:54)+(small?6:14)*moving,small?56:88,b)
 const elbow=plus([sx,sy],upperAngle,len1)
 const wrist=plus(elbow,lowerAngle,len2)
 const bend=project(...elbow),end=project(...wrist)
 return {root,elbow:bend,end,angle:tangent(root,bend,end),wave:w,
  wrist:.155*b*sin(q-.93)-.14*sin(PI*u)+.085*side*(step.lag-step.swing)}
}
// A shape-preserving cubic interpolates joint angles. It cannot overshoot
// a reversal and has a common velocity on either side of a key.
function keys(t,frames){
 if(t<=frames[0][0])return frames[0].slice(1)
 if(t>=frames.at(-1)[0])return frames.at(-1).slice(1)
 const i=frames.findIndex(row=>row[0]>t)-1
 const a=frames[i],b=frames[i+1]
 const h=b[0]-a[0],f=(t-a[0])/h
 return a.slice(1).map((v,j)=>{
  const k=j+1
  function slope(m){
   if(!m||m===frames.length-1)return 0
   const P=frames[m-1],M=frames[m],N=frames[m+1]
   const p=(M[k]-P[k])/(M[0]-P[0]),q=(N[k]-M[k])/(N[0]-M[0])
   return p*q>0?2*p*q/(p+q):0
  }
  return mix(v,b[k],ease(f))+f*(1-f)*h*((1-f)*slope(i)-f*slope(i+1))
 })
}
function angles(start,end,upper,lower){
 const dx=end[0]-start[0],dy=end[1]-start[1]
 const flex=acos(clamp((dx*dx+dy*dy-upper*upper-lower*lower)/(2*upper*lower),-1,1))
 const a=atan2(dx,dy)-atan2(lower*sin(flex),upper+lower*cos(flex))
 return [a,a+flex]
}
// The release position matches the previous film so its arc and impact
// sound remain locked. Only angles interpolate during the active swing.
const release=[89.29792760182332,223.6740179759266]
const upper=73,lower=87
const swing=[
 [0,35,121,...angles([35,121],[161,105],upper,lower),.26],
 [4,32,126,.73,2.39,.08],
 [10,5,132,-.31,1.62,-.47],
 [15,-22,131,-1.18,.16,-.93],
 [19,-38,123,-1.38,-.79,-1],
 [22,-29,126,-1.12,-.72,-.88],
 [26,-8,130,-.786,-.141,-.41],
 [29,9,130,-.46,.55,.06],
 [32,26,126,...angles([26,126],release,upper,lower),.61],
 [34,37,124,...angles([37,124],[113,199],upper,lower),.82],
 [36,48,121,...angles([48,121],[132,180],upper,lower),.97],
 [40,65,114,...angles([65,114],[170,140],upper,lower),1],
 [44,69,112,.88,2.13,.91],
 [48,64,115,1.01,2.01,.72],
 [53,50,120,.65,1.43,.29],
 [59,42,122,.31,.51,-.12],
 [64,44,120,.4,.413,0]
]
function throwMotion(n,kind,motion){
 const small=kind==='puppet',k=small?.63:1
 const pose=([x,y])=>[x*k,(y-(small?409:0))*k]
 const [x,y,arm,fore,turn]=keys(n,swing)
 const settle=ease((n-47)/17)
 const shoulder=along([x,y],small?[33,131]:[44,120],settle)
 const elbow=plus(shoulder,arm,mix(upper,small?65:59,settle))
 const hand=plus(elbow,fore,mix(lower,small?70:54,settle))
 const {coil,follow,relax}=motion
 const trail=ease((n-40)/24)
 const far=[mix(-74,small?-62:-89,trail)+181*coil-55*follow,
  mix(230,small?263:224,trail)-68*coil-38*follow]
 const spread=ease((n-29)/5)
 return {hand:pose(hand),shoulder:pose(shoulder),elbow:pose(elbow),far:pose(far),
  chestTurn:turn,shoulderLift:.63*follow-.17*coil,weight:motion.weight*k,
  lean:motion.lean,drop:motion.drop*k,tilt:motion.nod-.43*motion.lean,
  open:spread*(1-relax),grip:1-ease((n-29)/3),attached:n<=32,releaseFrame:32,
  wrist:.08*coil-.21*ease((n-31)/7)*(1-relax)}
}
module.exports={elbowTo,reach,guided,shoulderLine,freeArm,throwMotion,tangent,keys}
