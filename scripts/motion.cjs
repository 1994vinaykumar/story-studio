// Frame-based acting channels. Pure math so all rigs can use the same timing.
const clamp=x=>Math.min(1,Math.max(0,x))
function ramp(n,a,b){
 const u=clamp((n-a)/(b-a))
 return u*u*(3-2*u)
}
const beat=(n,a,b,c,d)=>ramp(n,a,b)-ramp(n,c,d)
function lids(n,centers=[]){
 return centers.reduce((v,k)=>Math.max(v,beat(n,k-2,k,k+1,k+3)),0)
}
// Target is found first. Delay the head, then the gesture, without moving anchors.
function reaction(n,{cue=0,delay=0,blinks=[],effort=0}={}){
 const t=n-cue-delay
 const gaze=ramp(t,0,3),head=ramp(t,3,10),gesture=ramp(t,6,15)
 const settle=beat(t,6,10,10,17)
 return {gaze,head,gesture,settle,blink:lids(n-delay,blinks),
   brow:beat(t,1,5,10,19),pop:-6*settle+1.4*beat(t,12,16,16,21),
   tremor:clamp(effort)*Math.sin(1.36*t)}
}
// Shorten the palm along its tangent. The point of contact never translates.
function pressure(amount,strength=.09){
 const d=clamp(amount)*strength
 return [1+d,1-d]
}
// Travel progress is also the step clock, so easing the hips cannot slide a planted foot.
function stride(from,to,progress,steps=6){
 if(!Number.isInteger(steps)||steps<2)throw RangeError('At least two steps')
 const u=clamp(progress)*steps, i=Math.min(steps-1,Math.floor(u)), f=u-i
 const x=from+(to-from)*u/steps
 // Support points fall at mid-step, with both feet together at each end.
 const stop=k=>k<=0?0:k>=steps-1?steps:k+.5
 const feet=[0,1].map(k=>{
   const moving=k===i%2
   const a=stop(i-1),b=stop(i+1)
   const point=moving?a+(b-a)*ramp(f,0,1):stop(i)
   return [from+(to-from)*point/steps,moving?24*Math.sin(Math.PI*f)**2:0]
 })
 return {x,feet}
}
module.exports={ramp,beat,lids,reaction,pressure,stride}
