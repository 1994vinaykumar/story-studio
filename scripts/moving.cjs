'use strict'
const {unit,smooth,mix,rotate,hinge,travel,sole,waveMotion}=require('./balance.cjs')
const {arm,bend}=require('./limbs.cjs')
const {cos,sin,atan2,hypot,abs}=Math
const current=o=>o.motion!=='1.2'&&o.hands!=='classic'
const rest={move:0,swing:0,turn:0,lean:0,nod:0,lag:0,phase:0}
function body(o){
 const gait=o.step??rest,beat=smooth(o.wave??0),lift=unit(o.reach??0)
 const wave=waveMotion(o.wave,o.time)
 const tilt=(o.lean??0)+gait.lean+wave.chest+.045*lift
 const width=1-.12*gait.move
 const project=(x,y)=>{
  const [u,v]=rotate([x*width,y-211],tilt)
  return [u,v+211]
 }
 return {gait,tilt,width,project,beat,motion:wave}
}
function free(o){
 return !o.hand&&!o.point&&!o.hold&&!o.instrument&&!o.perch&&!o.scope&&!o.reach
}
function gesture(o,back=false){
 const {beat,gait:g,project,tilt,motion}=body(o)
 const t=o.time??0,side=back?-1:1,s=g.swing*side
 const wave=back?0:beat
 const reach=unit(o.reach??0)
 const lift=back?0:motion.shoulder+8*reach+6*unit(o.scope??0)
 const start=project(side*(47-33*g.move)+12*s,120-5*g.turn*side-lift)
 const arc=sin(Math.PI*wave)
 const manual=(o.swing??0)*side*(1-wave)
 const swing=mix(side*(back?76:89),side*19+9,g.move)+s*105+7*g.lag*side+51*manual
 const rise=224-33*s*s-16*s+1.65*sin(t*3+side)-12*manual**2
 const ex=side*(back?84:86)*(1-g.move)+side*14*g.move+44*s-22*g.move+28*manual
 const ey=166-12*s*s+4*s
 const base=atan2(rise-ey,swing-ex)
 const theta=mix(base,motion.forearm,wave)
 const span=mix(hypot(swing-ex,rise-ey),94,wave)
 const bx=mix(ex,146,wave)+6*arc+(back?0:motion.elbowX),by=mix(ey,96,wave)+7*arc+(back?0:motion.elbowY)
 const end=project(bx+span*cos(theta),by+span*sin(theta))
 const elbow=project(bx,by)
 return {start,end,elbow,angle:theta+tilt,wave,motion}
}
function rigArm(a,o,pose,colors,back,hidden){
 const [skin,,, ,coat,shade]=colors
 const {start,end,elbow,angle,wave,motion}=gesture(o,back)
 let root=start,b=elbow,tip=end,r=angle,open=0,point=0,grip=0,hold,perch=false,bend=0
 if(back&&o.far){
  tip=o.far
  b=[(root[0]+tip[0])*.5-24,(root[1]+tip[1])*.5+20]
  r=atan2(tip[1]-b[1],tip[0]-b[0])
 }
 if(!back){
  if(o.shoulder)root=o.shoulder
  open=o.open??smooth(((o.wave??0)-.22)/.67)*motion.fingers
  point=o.point?1:0
  grip=o.grip??(o.hold||o.instrument||o.scope?1:0)
  if(o.hold)hold=()=>a.at(...tip,1,pose.angle,()=>o.hold(a,o))
  perch=!!o.perch
  if(o.reach&&!o.hand&&!o.elbow&&!o.point&&!o.scope&&!o.instrument&&!o.hold&&!o.perch){
   b=[mix(86,82,unit(o.reach)),mix(166,191,unit(o.reach))]
   tip=[pose.hx,pose.hy]
   r=atan2(tip[1]-b[1],tip[0]-b[0])
  }else if(!free(o)||o.elbow){
   tip=[pose.hx,pose.hy]
   const dx=tip[0]-root[0],dy=tip[1]-root[1]
   const mid=hinge(root,tip,77,-1,.83)
   b=o.elbow??[Math.max(root[0]+23,mid[0]),mid[1]]
   // Custom poles may be almost coincident with the target. Blend toward
   // the larger shoulder vector before computing an orientation.
   const d=hypot(tip[0]-b[0],tip[1]-b[1]),k=.12+.48*unit(1-d/44)
   r=perch?0:atan2(tip[1]-b[1]+k*dy,tip[0]-b[0]+k*dx)
   if(o.point)r=-.46
   if(o.instrument||o.scope)r=mix(.25,-.7,unit(o.scope??0))
  }
  bend=o.wrist??(o.hold?0:(o.angle??motion.wrist))
 }
 arm(a,{root,elbow:b,end:tip,angle:r,open,point,grip,hold,perch,bend,
   handScale:1.09,hidden,skin,coat:back?shade:coat,band:'#fff2d4',ink:'#19293b'})
}
function walk(a,rig,wardrobe,key,from,to,ground,z,progress,steps,o){
 const dir=o.dir??(to<from?-1:1)
 if(!(z>0)||abs(dir)!==1)throw RangeError('Positive scale and signed direction required')
 const p=travel((to-from)*dir/z,progress,steps)
 const x=from+dir*z*(p.x+p.shift+(o.weight??0)),y=ground+z*(-409+p.drop+(o.drop??0))
 const {colors}=rig(key,wardrobe)
 const ink='#19293b'
 const supports=p.feet.map((f,k)=>({...f,x:from+dir*f.x*z,side:k?1:-1}))
 a.ell(x,ground+2,(99+8*p.move)*z,10*z,'#29354d31')
 // Foreground leg is drawn last. Its ankle is derived from the rotated shoe.
 for(const k of [1,0]){
  const f=supports[k],d=f.side,footX=dir*(f.x-x)/z,H=sole(f,22,50)
  const hip=[d*(27-13*p.move)-d*8*p.turn,211]
  const off=rotate([0,-24],f.roll)
  const base=(ground-y)/z-H,ankle=[footX+off[0],base+off[1]]
  const knee=hinge(hip,ankle,90,1,.16+.73*p.move+.74*unit((o.drop??0)/32))
  a.at(x,y,z,0,()=>a.flip(dir,()=>{
   const path=bend(hip,knee,ankle,.36)
   a.pen(path,ink,46);a.pen(path,k?'#1f344c':'#285372',38)
   a.at(footX,base,1,f.roll,()=>{
    a.path('M-21 -37H18L21 -20Q48 -18 50 -6L48 -2H-20Q-24 -15 -21 -37Z',k?'#232a39':colors[5],ink,4)
    a.line(-19,-5,46,-5,'#ffd18c',4)
    a.line(-19,-27,17,-27,colors[6],5)
    a.pen('M22 -18L18 -14M30 -16L27 -12','#ffffdfa0',2.5)
   })
  }))
  f.lift=H*z
 }
 const hand=a.actor(x,y,z,key,{...o,step:p,dir,wind:(o.wind??0)+.74*p.move-.18*p.turn,
   tilt:(o.tilt??0)+p.nod-.62*p.lean})
 return {x,y,hand,feet:supports.map(f=>[f.x,f.lift/z]),supports,step:p}
}
module.exports={current,free,body,gesture,rigArm,walk}
