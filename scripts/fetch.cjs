'use strict'
const {shore,ball}=require('./coast.cjs')
const {unit,smooth,mix,throwPose,flight}=require('./balance.cjs')
const {sin,cos,PI}=Math
const launch=140,catchAt=172,floor=615,mark=443,scale=1.12
const ease=(n,a,b)=>smooth((n-a)/(b-a))
const pulse=(n,a,b,c,d)=>ease(n,a,b)-ease(n,c,d)
function pace(n,a,b,edge=8){
 const u=unit((n-a)/(b-a)),e=Math.min(.46,edge/(b-a))
 return (u<e?.5*u*u/e:u>1-e?1-e-.5*(1-u)**2/e:u-e/2)/(1-e)
}
const {framing}=require('./framing.cjs')
const shotPlan=[
 [0,72,'walk',.10],[72,108,'reaction'],[108,156,'throw',.115],
 [156,201,'catch',.085],[201,226,'reaction'],[226,255,'close'],
 [255,330,'return',.11]
]
function originalView(n){
 if(n<72)return [519+154*pace(n,0,72),353,1.06]
 if(n<108)return [862-4*ease(n,72,108),445,2.02]
 if(n<156)return [642+240*ease(n,134,166),341,1.02]
 if(n<201)return [1136+330*pace(n,151,201,8),367,1.24]
 if(n<226)return [1525,475,1.98+.12*ease(n,201,226)]
 if(n<255)return [530,288,1.56]
 return [720-128*ease(n,255,310),365,1.16]
}
// Rehearse both extremes of each action in stage space. The ground,
// ears and hand arc are all part of the shot. The lens stays steady.
function stageView(n,kind){
 const camera=originalView(n)
 const focus=[]
 if(kind==='walk'){
  const x=124+319*pace(n,0,68)
  const pet=457+318*pace(n,5,70)
  camera[0]-=22*(1-ease(n,3,63))
  focus.push([x-154,218,31],[x,592,32],[pet+84,513,55],[pet,590,33])
 }
 if(kind==='throw'){
  const arm=lead(n,'studio').o
  focus.push([mark,184,88],[mark,598,32],
   [mark+arm.weight+arm.hand[0],floor-409+arm.drop+arm.hand[1],32],
   [775+275*pace(n,131,159,5)+92,515,52])
 }
 if(kind==='catch'){
  const d=dog(n)
  const center=d.x+d.o.walk.distance*d.o.walk.progress
  focus.push([center,584,36],[center+82,370,112])
 }
 if(kind==='return'){
  camera[0]+=99*(1-ease(n,256,300))
  const p=dog(n),center=p.x-p.o.walk.distance*p.o.walk.progress
  focus.push([mark-104,183,67],[mark,595,32],[center+124,521,32],[center,590,33])
 }
 return {camera,focus}
}
const cameraTrack=shotPlan.flatMap(([start,end,kind,room])=>{
 const samples=Array.from({length:end-start},(_,i)=>stageView(i+start,kind))
 return framing(samples,{kind,room,bounds:[-1500,-560,3400,936]}).cameras
})
function view(n){return cameraTrack[n].slice()}
function dog(n){
 let x=457,dir=1,distance=318,steps=7,progress=pace(n,5,70)
 const lookBack=pulse(n,51,66,129,138),track=pulse(n,141,160,175,194)
 let tilt=-.15*pulse(n,63,73,111,119)+.22*pulse(n,82,92,110,123)
 if(n>=128){
  x=775;distance=275;steps=5;progress=pace(n,131,159,5)
  if(n>=159){
   x=1050+325*unit((n-159)/27);distance=114;steps=3;progress=pace(n,186,205,3)
   tilt+=.15*pulse(n,180,192,193,203)-.21*ease(n,202,217)
  }
 }
 const home=n>=250
 if(home){
  dir=-1;x=1231;distance=555;steps=9;progress=pace(n,250,303,6)
  tilt=-.23*ease(n,286,303)+.14*ease(n,309,322)
 }
 const wait=pulse(n,90,106,121,132),bite=pulse(n,172,175,176,183)
 const o={dir,walk:{distance,progress,steps},jump:unit((n-147)/50),height:151,tilt:tilt+.58*track+.092*bite,
  jaw:pulse(n,163,169,171,174),settle:.86*bite+.78*wait+.95*ease(n,304,319),turn:.68-1.52*lookBack-1.89*track-.57*ease(n,190,212),
  look:1-2*lookBack-2*track-.69*ease(n,192,214)+.68*ease(n,263,296),dy:-.24-.67*pulse(n,45,67,167,175)-.58*ease(n,275,308),
  wag:.79+.27*wait,ear:.87*wait+.18*sin(n*.2),tongue:.87*pulse(n,13,32,107,121),
  blinks:[47,82,116,189,211,278,315],cue:81}
 return {x,y:floor,z:scale,o}
}
function lead(n,kind){
 const small=kind==='puppet',k=small?.63:1,z=1/k
 const v=throwPose(n-108,kind)
 const look=pulse(n,40,53,131,142)+ease(n,275,297)
 const throwAt=n>=108&&n<172
 const ready=ease(n,63,98)
 const down=16*pulse(n,82,92,94,105)
 const bob=sin(n*.203)*3.8*pulse(n,4,18,51,65)
 const o={dir:1,n,look:.88,dy:(small?4:1)*(.65*look-.42*pulse(n,136,142,182,198)),tilt:.105*look,
  smile:.44+.55*ease(n,48,61),joy:.45+.46*ease(n,50,66),wow:.66*pulse(n,136,145,174,193),
  blink:pulse(n,53,55,56,59)+pulse(n,123,126,127,130)+pulse(n,229,231,232,235)+pulse(n,313,316,317,320),
  blinks:[55,126,231,316],cue:43}
 if(n<108){
  o.hand=[(127+5*ready+29*ease(n,48,72)+5*bob/3)*k,(153-48*ready+bob+down-(small?409:0))*k]
  // Follow the change of carrying shoulder, keeping the grip on one target.
  const gait=sin(4*PI*pace(n,0,68)),raise=ease(n,64,99)
  o.lean=.06*pulse(n,49,70,89,107);o.drop=7*pulse(n,66,78,88,104)*k
  o.grip=1;o.shoulder=[(33+2*raise+7*gait)*k,(121+3*gait-5*pulse(n,68,84,89,105)-(small?409:0))*k]
  o.chestTurn=.26+.38*gait
  o.elbow=require('./arms.cjs').elbowTo(o.shoulder,o.hand,73*k,87*k)
 }else if(throwAt){
  const tilt=o.tilt
  Object.assign(o,v);o.tilt+=tilt
 }else{
  o.wave=pulse(n,222,237,252,269)
  o.lean=.044*o.wave;o.weight=12*k*o.wave;o.drop=-6*k*o.wave
  o.tilt+=-.11*o.wave
  o.chestTurn=.43*o.wave-.21*pulse(n,222,226,227,232)+.10*o.wave*sin(.275*n)
 }
 return {z,o,x0:124,x1:mark,u:pace(n,0,68),steps:4}
}
function film(kind,petPose){
 const small=kind==='puppet'
 function mouth(n){
  const {x,y,z,o}=dog(n),p=petPose(x,y,z,n,o)
  const pivot=p.mouth.angle,d=14*o.dir*(1-2.74*pulse(n,141,160,175,194))
  return [p.mouth.x+d*cos(pivot)-13*sin(pivot),p.mouth.y+13*cos(pivot)+d*sin(pivot)]
 }
 const v=throwPose(32,kind),k=small?.63:1
 const from=[mark+(v.weight+v.hand[0])/k,floor+(v.drop+v.hand[1])/k-(small?0:409)]
 const to=mouth(catchAt)
 function draw(a,n){
  const [cx,cy,zoom]=view(n)
  a.at(640,360,zoom,0,()=>a.at(-cx,-cy,1,0,()=>{
   shore(a,n,cx)
   const {x0,x1,z,o,u,steps}=lead(n,kind)
   const pet=dog(n)
   const arrival=petPose(pet.x,pet.y,pet.z,n,pet.o)
   if(n<=launch)o.hold=()=>a.at(0,0,1/z,0,()=>ball(a,0,0,n*.025))
   if(n>270){
    const reach=ease(n,271,308),c=arrival.crown
    o.weight=19*reach/z;o.drop=29*reach/z;o.lean=.134*reach
    const rub=sin((n-308)*.33)*ease(n,306,312)
    const contact=ease(n,289,306)
    // Approach the mark, then match the actual moving brow in its own
    // tangent space. Do not reach for a dog that is still a stride away.
    const dx=8*rub-4,dy=-9.5
    const near=ease(n,293,308)
    const x=c.x+dx*cos(c.angle)-dy*sin(c.angle)
    const y=c.y+dx*sin(c.angle)+dy*cos(c.angle)
    const tx=(mix(632,x,near)-mark)/z-o.weight,ty=(mix(388,y,near)-floor)/z-o.drop+(small?0:409)
    o.hand=[mix(small?39:89,tx,reach),mix(small?-92:224,ty,reach)-42*4*reach*(1-reach)/z]
    o.chestTurn=.58*reach+.075*rub
    o.shoulderLift=.16*reach
    o.flex=.37*reach
    o.guide=[mix(small?31:67,104/z,reach),mix(small?-134:178,ty+3/z,reach)]
    o.open=.36*reach;o.wrist=.16*reach
    o.contact={amount:contact,angle:c.angle+.032*rub}
   }
   if(n>=255)a.pet(pet,n)
   const cast=a.walk(x0,x1,floor,z,u,steps,o)
   if(n<255)a.pet(pet,n)
   if(n>launch){
    const [x,y]=n<catchAt?flight(from,to,n-launch,catchAt-launch,175):mouth(n)
    if(n<catchAt)a.ell(x,floor+1,22,4,'#73433431')
    const crush=.12*pulse(n,171,172,173,176)
    a.at(x,y,1+crush,0,()=>ball(a,0,0,n*.025+.22*(Math.min(n,catchAt)-launch)),1-crush)
   }
  }))
 }
 return {draw,from,to,mouth}
}
module.exports={film,view,originalView,shotPlan,stageView,dog,lead,pace,launch,catchAt}
