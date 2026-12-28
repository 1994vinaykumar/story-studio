'use strict'
// Modular workshop, exposed brass clockwork and articulated mechanical finch.
function workshop(a,pan=0){
 const {rect,line,ell,path,pen,dot,at,rep,colors:{ink,wood,oak,paper,gold,teal}}=a
 a.sky(pan)
 a.hill(800-pan*.05,237,1.72,'#8bcba5','#50978b')
 rep(6,i=>a.house(360+i*140-pan*.17,492,.85+i%2*.32,i))
 rect(-120,-90,585,917,'#f8dcac');rect(1080,-90,400,922,'#f8dcac')
 rect(420,-35,695,73,wood,6,ink,5)
 for(const x of [434,742,1070]){
  rect(x,-20,41,529,oak,3,ink,4);rect(x+6,-20,9,526,paper)
 }
 rect(457,158,627,24,paper,4,ink,5)
 rect(433,456,687,62,oak,4,ink,5)
 rect(366,492,848,412,'#37a7a0')
 rep(17,i=>line(384+51*i,512,384+51*i,802,'#268588',3))
 rect(396,482,758,33,paper,4,ink,4)
 rep(2,j=>{
  let y=189+j*223
  rect(-92,y,473,36,wood,6,ink,5)
  rect(-79,y,460,16,oak,3)
  rep(4,i=>{
   let x=25+i*87
   if((i+j)%3===0){gear(a,x,y-51,44,0);return}
   rect(x-31,y-96,65,96,'#ace3df',12,ink,4)
   rect(x-33,y-106,69,23,teal,5,ink,4)
   rep(7,k=>dot(x-16+(k%3)*17,y-13-16*Math.floor(k/3),8,k%2?gold:wood,ink,2))
   line(x-20,y-71,x-20,y-46,paper,5)
  })
 })
 // Tailored curtains and pulley cord.
 path('M1100 -30Q998 140 1097 316L1048 494Q1184 554 1343 487V-30Z','#e87142',ink,5)
 pen('M1182 -8Q1097 125 1150 306L1118 477M1289 -28Q1218 147 1237 303L1267 465','#bb4b37',11)
 rect(1082,278,276,45,gold,14,ink,5)
 line(942,-5,942,95,wood,6);ell(942,104,16,24,gold,ink,4)
}
function bench(a,y=543){
 const {rect,rep,line,colors:{ink,oak,wood}}=a
 rect(-80,y,1440,360,wood)
 rect(-86,y,1460,112,oak,4,ink,5)
 rep(8,i=>line(i*196,y+4,215*i-85,y+108,'#ca8143',3))
 rect(-80,y+104,1440,24,'#e8914c',2,ink,5)
 rect(-80,y+146,1440,7,'#723723')
}
function gear(a,x,y,r,angle=0,teeth=12,color='#ffbe39'){
 const {dot,at,rect,rep,line,colors:{ink,wood,cream}}=a
 at(x,y,r/100,angle,()=>{
  rep(teeth,i=>at(0,0,1,i*Math.PI*2/teeth,()=>rect(-12,-105,24,32,color,4,ink,4)))
  dot(0,0,85,color,ink,5);dot(0,0,61,wood,ink,5)
  rep(6,i=>at(0,0,1,i*Math.PI/3,()=>line(0,0,0,63,color,15)))
  dot(0,0,25,cream,ink,5);dot(0,0,12,ink);line(-5,1,5,-1,cream,3)
 })
}
function key(a,x,y,z=1,angle=0){
 const {at,both,rect,dot,line,colors:{gold,ink,lemon}}=a
 at(x,y,z,angle,()=>{
  rect(-9,-78,18,83,gold,4,ink,4)
  both(k=>{dot(k*21,-75,23,gold,ink,4);dot(k*21,-75,11,'#9e5032',ink,3)})
  line(-4,-48,-4,-7,lemon,4)
  dot(0,0,18,gold,ink,4);dot(0,0,7,ink)
 })
}
function finch(a,x,y,z=1,options={}){
 const {at,ell,path,line,pen,dot,colors:{gold,ink,red,cream,lemon}}=a
 const {turn=0,dir=1,fly=0,blink=0,chirp=0,wind=0,tilt=0}=options
 at(x,y,z,turn,()=>a.flip(dir,()=>{
  // Origin at the feet. They tuck up during flight.
  for(const k of [-1,1]){
   const b=k*23
   line(b,-64,b-13*fly,-7-24*fly,ink,9)
   line(b-6-13*fly,-4-24*fly,b+19-13*fly,-4-24*fly,ink,8)
  }
  at(-63,-84,1,-.16+.28*fly,()=>{
   path('M0 -7L-96 -53L-74 -18L-96 -6L-13 24Z','#087e8d',ink,5)
   line(-11,8,-64,-20,'#69e5d8',6)
  })
  ell(-9,-89,91,68,'#1da7a8',ink,5)
  path('M-81 -64Q-19 -68 65 -118Q98 -49 21 -24Q-37 -11 -81 -64Z',cream,ink,4)
  at(55,-130,1,tilt,()=>{
   path('M-31 -35Q-64 -79 -48 -94L-22 -66L-11 -90Q22 -68 15 -44Z',red,ink,4)
   dot(0,0,60,'#28bfba',ink,5)
   path('M-22 34Q5 4 41 10L41 44Q4 74 -22 34Z',cream)
   path('M50 -11L98 1L51 10Z',gold,ink,4)
   at(50,8,1,.53*chirp,()=>path('M0 -1L39 -6L7 14Z','#ed7531',ink,4))
   dot(5,0,27,gold,ink,4)
   if(blink<.8){ell(5,0,18,19*(1-blink),ink);dot(11,-6,5*(1-blink),cream)}
   else pen('M-10 0Q4 12 19 0',ink,6)
  })
  at(7,-80,1,.04+fly*(.54+.98*Math.sin(a.t*22)),()=>{
   path('M5 0Q-11 -59 -105 -34L-139 -30Q-101 43 -42 35Q-3 30 5 0Z','#117187',ink,5)
   pen('M-12 0Q-36 21 -83 4M-15 -10Q-47 5 -103 -14','#57d9d6',6)
   line(-41,-24,-81,-25,lemon,5)
  })
  gear(a,-11,-83,24,a.t*fly*3,9)
  key(a,-11,-83,.72,wind)
 }))
}
module.exports={workshop,bench,gear,key,finch}
