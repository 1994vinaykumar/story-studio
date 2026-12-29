'use strict'
// Drawing helpers use +x along the palm. A sleeve has one connected outside
// contour, even when two bones fold together. No disc covers the elbow.
const {mix,unit,rotate}=require('./balance.cjs')
function bend(a,b,c,r=.32){
 const near=q=>[mix(b[0],q[0],r),mix(b[1],q[1],r)].join(' ')
 return 'M'+a.join(' ')+'L'+near(a)+'Q'+b.join(' ')+' '+near(c)+'L'+c.join(' ')
}
function cloth(a,root,elbow,end,color,ink,w=33){
 const d=bend(root,elbow,end,.44)
 a.pen(d,ink,w+6);a.pen(d,color,w)
 const seam=bend(root,elbow,end,.39)
 a.pen(seam,'#fff7da13',w*.58)
}
function fingers(a,skin,ink,t,point,grip,offer){
 if(point){
  a.path('M-20 -9Q-10 -8 -5 -12Q0 -15 7 -13L34 -12C43 -11 43 -3 34 -3L14 -3Q18 1 14 5Q15 12 5 13Q-6 14 -12 9L-20 9Z',skin,ink,2.8)
  a.pen('M-8 -8Q2 -13 8 -6Q11 -2 4 -2L0 -3M8 3H14M6 8H12','#81372db3',1.7)
  return
 }
 const size=[.94,1,.87,.62]
 const edge=[-10.8,-5.5,.45,6.1,10.5]
 const ext=size.map((v,i)=>unit(t*(1.24-.08*i)-.065*i))
 // Interpolated outline with rounded tips. At rest the little finger curls
 // underneath and the thumb folds over the other fingers.
 const lengths=size.map((v,i)=>mix([13,15,13,9][i],12+v*25,ext[i])+offer*13)
 const spread=i=>edge[i]*(1+.54*t)
 let d='M-20 -9Q-9 -9 -6 -11Q-2 -13 5 -11'
 for(let i=0;i<4;i++){
  const X=lengths[i],Y=spread(i),Z=spread(i+1)
  const next=i===3?0:mix(Math.min(X,lengths[i+1])-4,10,t)
  const tip=Y
  d+='L'+(X-4)+' '+tip+'C'+(X+1.6)+' '+tip+' '+(X+1.2)+' '+Z+' '+(X-4)+' '+Z
  if(i<3)d+='L'+next+' '+edge[i+1]
 }
 d+='Q-1 15 -9 10L-20 9Z'
 a.path(d,skin,ink,2.8)
 a.path('M-17 5Q0 11 8 8Q3 15 -8 9L-17 8Z','#8b301728')
 const h=t*8+offer*3,w=grip*5
 const thumb='M-12 -6Q-8 '+(-13-h)+' '+(-4-w*.3)+' '+(-14-h)+'Q'+(4-w)+' '+(-15-1.5*h)+' '+(7-w)+' '+(-9-1.4*h)+'Q'+(10-w)+' '+(-4-h)+' '+(5-w)+' '+(-4-h)+'L-1 -6'
 a.fade(1-grip,()=>a.path(thumb,skin,ink,2.6))
 a.pen('M-10 -6L-2 -6',skin,3)
 if(grip>.001)a.fade(grip,()=>{
  a.path('M-8 -6Q-9 -13 -1 -13L8 -9Q14 -5 9 -1Q6 1 1 -3L-3 -3',skin,ink,2.4)
  a.pen('M5 2L11 2M3 7L9 7','#74301f88',1.5)
 })
}
function arm(a,o){
 const {root,elbow,end,skin,ink,coat,band,angle,open=0,point=0,grip=0,offer=0,bend:turn=0,
  width=33,handScale=1,hidden=false,hold,perch,short=false}=o
 const [x,y]=end
 const off=(dx,dy=0)=>rotate([dx*handScale,dy*handScale],angle).map((v,i)=>v+end[i])
 const cuff=off(-21)
 if(short){
  const trace=bend(root,elbow,hidden?end:off(-13),.5)
  a.pen(trace,ink,width+6);a.pen(trace,skin,width)
  const hem=[mix(root[0],elbow[0],.68),mix(root[1],elbow[1],.68)]
  const alpha=Math.atan2(elbow[1]-root[1],elbow[0]-root[0])
  a.line(...root,...hem,ink,width+18);a.line(...root,...hem,coat,width+12)
  a.at(...hem,1,alpha,()=>a.rect(-4,-width/2-6,8,width+12,band,3,ink,2))
 }else cloth(a,root,elbow,hidden?end:off(-28),coat,ink,width)
 if(hidden)return
 if(hold){
  a.at(x,y,handScale,angle,()=>a.ell(-5,0,15,14,skin,ink,2.5))
  hold()
 }
 a.at(x,y,1,angle,()=>a.at(0,0,handScale,0,()=>{
  if(perch){
   a.path('M-23 -13Q-4 -22 11 -17L48 -17Q65 -16 53 -5L41 2Q12 23 -21 12Z',skin,ink,3)
   a.pen('M17 4L44 -5M-11 -10Q-4 -1 8 -9','#934728',2)
  }else{
   a.line(-22,0,0,0,ink,23);a.line(-22,0,0,0,skin,18)
   a.at(-9,0,1,turn,()=>a.at(9,0,1,0,()=>fingers(a,skin,ink,unit(+open),+point,unit(+grip),unit(+offer))))
  }
 }))
 a.at(...cuff,handScale,angle,()=>{
  const w=short?13:16
  a.rect(-7,-w,11,2*w,band,4,ink,2.7)
  a.line(-3,-w+4,-3,0,'#fff7cc88',2.4)
 })
}
module.exports={arm,bend,cloth}
