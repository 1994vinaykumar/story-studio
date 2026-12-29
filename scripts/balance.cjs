'use strict'
// Timings are expressed in steps, distances in unscaled units facing right.
// No mutable simulation state. A shot can be sampled or cut on any frame.
const {sin,cos,PI,sqrt,hypot,abs,min,max}=Math
const unit=x=>min(1,max(0,x))
const smooth=x=>unit(x)**2*(3-2*unit(x))
const mix=(x,y,u)=>x+(y-x)*u
const windowed=(p,start,end,rise,fall)=>smooth((p-start)/rise)*smooth((end-p)/fall)
function rotate([x,y],r){return [x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)]}
function hinge(start,end,length,pole=1,bend=1){
 const [x,y]=start,[X,Y]=end,dx=X-x,dy=Y-y,d=hypot(dx,dy)
 // Ease into extension so an almost straight limb cannot snap backwards.
 const h=max(0,length*length-d*d*.25)
 const offset=pole*bend*h/sqrt(h+length*length*.014)
 return [(x+X)/2+offset*dy/max(.1,d),(y+Y)/2-offset*dx/max(.1,d)]
}
function travel(distance,progress,steps=6,style={}){
 if(!Number.isFinite(distance)||!Number.isFinite(progress)||!Number.isInteger(steps)||steps<2)throw RangeError('Expected a finite walk of at least two steps')
 const {stance=22,clearance=33,tempo=1}=style
 const dir=distance<0?-1:1,span=abs(distance),length=span/steps
 const u=unit(progress)*steps,i=min(steps-1,Math.floor(u)),f=u-i
 const power=unit(length/68)*tempo
 const atRest=side=>side*stance
 // The travelling lanes converge once walking. Support is a fixed world
 // point, including the first and last two plants.
 const mark=(j,side)=>j<0?atRest(side):j>=steps-2?span+atRest(side):
  (j+1.48)*length+side*mix(stance,4,unit(length/(2.7*stance)))
 const feet=[-1,1].map((side,k)=>{
  if(k!==i%2)return {x:dir*mark(i-1,side),lift:0,roll:0,phase:0}
  const a=mark(i-2,side),b=mark(i,side)
  const effort=unit(abs(b-a)/max(24,stance*2.7))
  const v=smooth((f-.065)/.92),lift=clearance*effort*sin(PI*f)**2*(1+.29*cos(PI*f))
  return {x:dir*mix(a,b,v),lift,roll:dir*effort*(.38*windowed(f,0,.6,.31,.29)-.21*windowed(f,.55,1,.255,.195)),phase:f}
 })
 const move=windowed(u,0,steps,.78,.74)*power
 const swing=cos((u-.13)*PI)*move
 const turn=cos((u+.045)*PI)*move
 const drop=(8.8*cos((u-.11)*2*PI)-.6)*move
 const shift=2.9*sin((u-.04)*2*PI)*move
 const lean=(.079+.026*sin((u-.18)*2*PI))*move
 return {x:distance*unit(progress),feet,move,swing:dir*swing,turn:dir*turn,drop,shift:dir*shift,lean:dir*lean,
   nod:move*.038*sin((u-.28)*2*PI),lag:move*cos((u-.27)*PI)*dir,phase:u}
}
// Height above the floor at a rotated ankle. The toe clears the ground on
// push-off and the heel settles before the sole on landing.
function sole(foot,heel,toe){
 const s=sin(foot.roll)
 return max(foot.lift,s*toe,-s*heel)
}
// The positions agree at both clip boundaries. Weight leads the throw,
// fingers release, then the shoulder and head come to rest separately.
function toss(n){
 const wind=smooth((n-3)/19),drive=smooth((n-21)/12),release=smooth((n-28)/4)
 const through=smooth((n-32)/8),relax=smooth((n-39)/24)
 const coil=wind-drive,follow=drive-relax
 return {weight:-24*coil+34*follow,drop:26*coil+12*through*(1-relax)-9*windowed(n,25,38,6,7),
  lean:-.17*coil+.19*follow,nod:.11*coil-.105*drive+.105*smooth((n-40)/20),
  coil,follow,release,open:release*(1-relax),through,relax}
}

// One authored jump. The takeoff and landing are on the ground. A short
// compression on either side of flight transfers the momentum to the legs.
function spring(progress=0,height=134){
 if(!Number.isFinite(progress)||!Number.isFinite(height)||height<0)throw RangeError('Invalid jump')
 const u=unit(progress),f=unit((u-.24)/.54)
 const prep=windowed(u,0,.24,.16,.08),land=windowed(u,.78,1,.075,.145)
 return {up:4*height*f*(1-f),dip:prep+.82*land,flight:sin(PI*f),
   pitch:.14*prep-.25*sin(2*PI*f)+.17*land,stretch:sin(PI*f)*cos(PI*f),phase:f}
}
function trot(distance,progress,steps=6){
 const p=travel(distance,progress,steps,{stance:12,clearance:21})
 const roots=[-54,-31,31,54],dir=distance<0?-1:1
 const paws=roots.map((root,i)=>{
  const pair=[0,1,1,0][i],f=p.feet[pair]
  return {...f,x:f.x+root-dir*(pair?12:-12)}
 })
 return {...p,paws}
}

// Poses are sampled directly from the cue, including on a backward seek.
// Positive x faces the receiver. The ball centre stays on the grip through
// frame 32. Draw a held prop while attached is true.
function throwPose(n,style='studio'){
 if(!Number.isFinite(n))throw RangeError('Expected a local frame')
 const puppet=style==='puppet'
 const k=puppet?.63:1
 const motion=toss(n),{coil,follow,release,relax}=motion
 const wind=smooth((n-1)/18),sweep=unit((n-19)/22),theta=2.65-2.93*smooth(sweep)
 const collect=1-wind
 const a=[-18+51*collect+(puppet?48:65)*relax,121-8*follow]
 const b=[a[0]+73*cos(theta+.31),a[1]+73*sin(theta+.31)]

 const settle=smooth((n-38)/25),pre=windowed(n,4,22,6,11)
 const start=puppet?[62,263]:[89,224],el=puppet?[57,187]:[86,166]
 const key=(v,before,after)=>v*wind*(1-settle)+before*collect+after*settle
 const point=([x,y])=>puppet?[x*k,(y-409)*k]:[x,y]
 const phi=mix(-.865,theta-.24,wind)
 const hand=point([mix(mix(74,b[0],wind)+mix(89,87,wind)*cos(phi),start[0],settle),
   mix(mix(173,b[1],wind)+mix(89,87,wind)*sin(phi),start[1],settle)-6*pre])
 const elbow=point([key(b[0],74,el[0]),key(b[1],173,el[1])])
 const shoulder=point(a)
 const far=point([mix(-70,-start[0]+(puppet?0:13),relax)+142*coil-46*follow,mix(222,puppet?263:224,relax)-65*coil-43*follow])
 return {hand,elbow,shoulder,far,weight:motion.weight*k,lean:motion.lean,drop:motion.drop*k,
  tilt:motion.nod-.43*motion.lean,open:motion.open,grip:1-release,attached:n<=32,releaseFrame:32}
}
function flight(from,to,age,duration,height){
 if(!(duration>0)||!Number.isFinite(duration)||!Number.isFinite(age)||!Number.isFinite(height))throw RangeError('Invalid arc')
 const u=unit(age/duration)
 return [mix(from[0],to[0],u),mix(from[1],to[1],u)-4*height*u*(1-u)]
}

// A reaction that travels from the eyes to the core. Use frame numbers,
// including negative lead-in frames. The feet remain in stage coordinates.
function accent(frame,cue=0,strength=1){
 const t=frame-cue
 if(!Number.isFinite(t)||!Number.isFinite(strength))throw RangeError('Finite acting cue required')
 const load=windowed(t,1,13,7,5)
 const drive=smooth((t-8)/10)
 const over=windowed(t,11,25,6,8)
 const rebound=windowed(t,18,31,6,7)
 const w=strength
 return {look:smooth(t/3),arm:smooth((t-7)/10),lift:w*(load*6-4*over+rebound),
   lean:w*(-.062*load+.055*drive+.053*over-.021*rebound),
   hip:w*(-5*load+6*drive+3*over),trail:w*(smooth((t-11)/12)+.19*over),
   nod:w*(.056*windowed(t,3,15,5,7)-.054*windowed(t,9,27,8,10))}
}
// Push-off and recovery rotate the chest while the supporting paws stay
// on the ground. Store the same contact positions used for drawing.
function pawContacts(p,j,origin,dir,z,heel=11,toe=17){
 return p.paws.map((f,i)=>{
  const front=i>1,side=front?1:-1
  const local=mix(f.x,p.x+side*(97+11*(i%2)),j.flight)
  const lift=sole(f,heel,toe)*(1-j.flight)+j.up+j.flight*(7-side*43*j.pitch)
  return {x:origin+dir*z*local,lift:Math.max(0,lift)*z,roll:f.roll+(front?-.48:.48)*j.flight}
 })
}
// A wave passes from the chest to the fingertips. The lead is fixed in
// seconds, so a shot can start on a moving pose and seek without a run-up.
function waveMotion(amount=0,time=0){
 const w=smooth(amount),q=8.25*time
 return {chest:w*(-.042+.024*sin(q+.91)),shoulder:w*(14+4*sin(q+.6)),
   elbowX:5*w*sin(q+.35),elbowY:7*w*cos(q+.3),
   forearm:-1.53+.29*sin(q-.24),wrist:.12*w*sin(q-.86),
   fingers:1-.063*w*(1-cos(q-1.2)),head:w*(.034+.027*cos(q-.63))}
}
// A complete presenting beat. Eyes find the subject, weight shifts, the
// palm unfolds and comes back down. A longer hold leaves the hit unchanged.
function present(frame,cue=0,release=cue+42,kind='studio'){
 if(![frame,cue,release].every(Number.isFinite)||release-cue<19)throw RangeError('Leave at least 19 frames for a gesture')
 const a=accent(frame,cue),b=accent(frame,release)
 const arm=a.arm-b.arm,lag=a.trail-b.trail
 const k=kind==='puppet'?.63:1,base=k===1?0:409
 const arc=sin(PI*arm)
 const tx=k===1?89:62,ty=k===1?224:263
 const ex=k===1?86:57,ey=k===1?166:187
 return {n:frame,weight:k*(a.hip-b.hip),drop:k*(a.lift+b.lift),
  lean:a.lean-b.lean,tilt:a.nod-b.nod,look:a.look-b.look,open:unit(lag),
  wrist:-.13*lag,hand:[k*(tx+arm*(173-tx)+21*arc),k*(ty-base+(107-ty)*arm+11*arc-9*(lag-arm))],
  elbow:[k*(ex+arm*(101-ex)-9*arc),k*(ey-base+arm*(170-ey)+8*arc)]}
}
module.exports={waveMotion,present,pawContacts,accent,throwPose,flight,trot,spring,unit,smooth,mix,windowed,rotate,hinge,travel,sole,toss}
