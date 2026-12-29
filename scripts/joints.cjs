'use strict'
// All points are local to the body. Keep the same terminal point for art and props.
const limit=x=>Math.max(-1,Math.min(1,x))
function mode(o){
 const m=o.hands??'joined'
 if(!['classic','joined','none'].includes(m))throw RangeError('Expected joined, none or classic hands')
 if(m==='none'&&(o.hold||o.perch||o.instrument||o.scope||o.touch||o.point||o.palm||o.offer))return 'joined'
 return m
}
function angle(dx,dy,x,y){
 // Bias short or folded tangents toward the shoulder-to-wrist axis.
 const length=Math.hypot(dx,dy),r=Math.max(.15,1-length/70)
 return Math.atan2(dy+y*r,dx+x*r)
}
function wave(v,time){
 const t=Math.max(0,limit(v)),u=t*t*(3-2*t)
 return 1.61+u*(-3.16+.29*Math.sin(time*9.2))
}
function counter(feet,dir,z){
 return limit((dir*(feet[0][0]-feet[1][0]))/(100*z))
}
function roll(lift,stride){
 return -.17*limit(lift/24)*limit(stride/42)
}
function leg(x,y,X,Y,dir,z,lift){
 const k=(x+X)/2+dir*z*(3+lift*.96),h=(y+Y)/2
 return 'M'+x+' '+y+'L'+k+' '+h+'L'+X+' '+Y
}
function hand(a,x,y,r,skin,ink,band,open,point,offer=0,bend=0){
 const t=Math.max(0,limit(+open)),u=Math.max(0,limit(+offer))
 a.at(x,y,1,r,()=>{
  // One continuous wrist under the cuff. The finger fan grows from inside the palm.
  a.line(-21,0,0,0,ink,25);a.line(-21,0,0,0,skin,20)
  a.at(0,0,1,bend-.32*u,()=>{
   function layer(col,w){
    a.line(-11,0,5,0,col,23+w)
    for(let i=0;i<4;i++){
     const tip=10+[23,27,23,17][i]*t+(point&&i===0?31:0)+u*19
     a.line(1,(i-1.5)*5,tip,(i-1.5)*(5+5*t),col,7+w)
    }
    a.line(-5,-5,3+t*6,-12-t*12-u*6,col,9+w)
   }
   layer(ink,5);layer(skin,0)
   if(t<.45&&u<.4)a.fade(1-Math.max(t/.45,u/.4),()=>a.pen("M6 -7L11 -7M6 0L12 0M6 7L11 7","#a24d3070",1.6))
   a.pen('M-5 -6Q1 -6 3 -10','#9a452b99',1.9)
  })
  a.rect(-26,-16,11,32,band,4,ink,2.6)
 })
}
module.exports={wave,mode,angle,counter,leg,roll,hand}
