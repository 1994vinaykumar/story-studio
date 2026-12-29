'use strict'
const {mix,unit,smooth,rotate,travel,hinge,sole,trot,spring,pawContacts}=require('./balance.cjs')
const {arm,bend}=require('./limbs.cjs')
const {guided}=require('./arms.cjs')
const {sin,cos,atan2,PI}=Math
const gold='#ffbf25',ink='#362134'
function gait(x,z,dir,walk,animal){
 if(!(z>0)||![1,-1].includes(dir))throw RangeError('Positive scale and signed direction required')
 const {distance=0,progress=0,steps=6}=walk??{}
 const p=animal?trot(distance/z,progress,steps):travel(distance/z,progress,steps,{stance:23,clearance:21})
 const contact=(animal?p.paws:p.feet).map(f=>({x:x+dir*z*f.x,lift:z*sole(f,animal?11:19,animal?17:30),roll:f.roll}))
 return {center:x+dir*z*p.x,contact,bob:-p.drop*(animal?.58:.64),swing:p.swing,step:p}
}
function dog(x,y,z,o){
 const {dir=1,tilt=0,sit=0,settle=0}=o
 const p=gait(x,z,dir,o.walk,true),j=spring(o.jump,o.height),s=p.step
 const hx=46-16*sit+3*s.turn+7*j.flight,hy=-136+sit*6+settle*8-p.bob-j.up+22*j.dip-4*s.move*sin(s.phase*PI*2-.86)+47*j.pitch
 const cx=p.center+dir*z*hx,cy=y+z*hy
 const angle=tilt+j.pitch*.79+.05*s.move*sin(2*PI*s.phase-1)
 const map=(u,v)=>{const [X,Y]=rotate([u,v],angle);return {x:cx+dir*z*X,y:cy+z*Y,angle:dir*angle}}
 return {...p,contact:pawContacts(s,j,x,dir,z),hx,hy,cx,cy,crown:map(0,-60),mouth:map((o.turn??.55)*19*1.34,29+(o.dy??-.42)*8),angle,jump:j}
}
function canineBody(a,p,c,o,n,z,dir){
 const {step:s,jump:j,bob}=p,{fur,bib,shadow}=c,{sit=0,wag=.5}=o
 const y=-65-bob+sit*14-j.up+18*j.dip
 const pitch=j.pitch-sit*.22+.04*s.swing
 const root=(x,v)=>{const [u,w]=rotate([x,v],pitch);return [u,w+y]}
 a.ell(0,1,104-37*j.flight,10-3*j.flight,'#16466a38')
 a.at(...root(-63,sit*13),1,sin(n*.31-.35)*.41*wag-.13+s.nod*2+pitch,()=>{
  a.path('M14 14Q-52 23 -65 -56Q-29 -19 12 -16Z',fur,ink,3.5)
  a.path('M-61 -50Q-47 -36 -31 -29L-43 -11Q-57 -29 -61 -50Z',bib)
 })
 function leg(i){
  const v=p.contact[i],front=i>=2,near=i%2
  const X=dir*(v.x-p.center)/z,Y=-v.lift/z
  const from=root([-49,-36,34,48][i],5),ankle=[X,Y-10]
  const knee=hinge(from,ankle,30,front?-1:1,.75)
  const curve=bend(from,knee,ankle,.46)
  a.pen(curve,ink,22);a.pen(curve,near?fur:shadow,16)
  a.at(X,Y,1,v.roll,()=>{
   a.path('M-11 -2Q-15 -16 -1 -16Q17 -16 17 -4Q15 -1 9 -1H-8Z',near?bib:'#f4c38b',ink,2.7)
   a.pen('M8 -8Q6 -6 7 -3','#d59663',1.8)
  })
 }
 leg(0);leg(2);leg(1);leg(3)
 a.at(0,y,1+.06*j.flight,pitch,()=>{
  a.ell(-3,0,77,43,fur,ink,3.5)
  a.ell(36,1,34,40,bib)
  if(sit>.01)a.fade(sit,()=>{a.ell(-45,9,28,29,fur);a.pen('M-48 -13Q-14 -12 -24 31',shadow,2.6)})
 },1-.07*j.dip)
}
function dressLeg(a,p,i,X,Y,top,skin){
 const d=i?1:-1,roll=p.contact[i].roll
 const off=rotate([0,-14],roll)
 const hip=[d*(22-12*p.step.move),-109+top*.5],ankle=[X+off[0],Y+off[1]]
 const knee=hinge(hip,ankle,48,1,.8)
 const path=bend(hip,knee,ankle,.41)
 a.pen(path,ink,31);a.pen(path,skin,24)
 a.at(X,Y,1,roll,()=>{
  a.path('M-18 -16Q-2 -21 6 -15Q29 -19 31 -6Q31 -1 20 -1H-16Q-24 -2 -18 -16Z',i?'#552938':ink,ink,2)
  a.pen('M-15 -13L2 -8L9 -14',gold,3)
 })
}
function dressArm(a,c,o,back,root,end,mode,p){
 const {touch,reach=touch?1:0}=o
 const raise=back?0:o.palm??0,offer=back?0:o.offer??0,heart=back?0:o.heart??0
 const side=(back?1:-1)*(touch?-1:1)
 const [x,y]=end,[sx,sy]=root
 const act=unit(raise+offer+heart+(back?0:reach))
 const ex=mix((x+sx)/2+side*(20-22*p.step.move),mix(sx,x,.46)-17,act)
 const ey=mix((y+sy)/2+12,Math.max(sy+54,y+26),act)
 const options={upper:78,lower:90,flex:o.flex??(.24+.14*act),lift:7*act,advance:.05+.065*act}
 const pose=guided(root,[ex,ey],end,options)
 if(!back&&touch){
  const theta=(o.dir??1)*(touch.angle??0)*reach
  const [dx,dy]=rotate([-17,-11],theta)
  const target=guided(root,[mix(ex,sx+37,reach),mix(ey,sy+28,reach)],[x+dx,y+dy],options)
  arm(a,{...target,angle:theta,hidden:true,coat:c.robe,skin:c.skin,band:gold,ink,short:true,width:22})
  a.at(x,y,1,theta,()=>{
   a.path('M-24 -22Q-8 -31 7 -21L24 -12Q33 -4 22 -1L-4 0L-24 -4Z',c.skin,ink,2.7)
   a.pen('M7 -8L22 -5M3 -13L21 -9','#b8623f',1.7)
   a.rect(-27,-26,9,24,gold,4,ink,2.6)
  })
  return
 }
 const r=mix(pose.angle,-.84,raise)
 arm(a,{...pose,angle:r,bend:-.77*raise+.19*offer,open:smooth(raise),offer,short:true,width:25,handScale:1.1,
  hidden:mode==='none',skin:c.skin,ink,band:gold,coat:back?c.shade:c.robe})
}
module.exports={gait,dog,canineBody,dressLeg,dressArm}
