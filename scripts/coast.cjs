'use strict'
// A coastal path built in depth. The camera travels in the same world as
// the cast. Offshore objects move at a fraction of the foreground speed.
const {sin,cos,PI}=Math
function shore(a,n,camera){
 const {at,rect,ell,dot,line,path,pen,grad}=a
 const sea='#38bcca',foam='#fff9dd',dark='#185064',rock='#367981'
 const t=n/30
 rect(-1600,-600,5100,1820,grad(-55,490,'#63c7ee','#abe9f1','#fff4c8'))
 at((camera-640)*.91,0,1,0,()=>{
  dot(841,115,62,'#fff3bf');dot(841,115,50,'#fff9d6')
  for(let [x,y,s] of [[-104,151,1],[275,74,.56],[471,234,.62],[826,163,.54],[1287,131,1.32],[1641,232,1]]){
   at(x-t*4,y,s,0,()=>{
    path('M-166 6Q-173 -5 -126 -11Q-104 -45 -70 -26Q-24 -108 32 -35Q72 -56 99 -18Q150 -15 172 6Z','#fffdf0')
    line(-113,16,46,16,'#fffbed',5)
   })
  }
  for(let i=0;i<3;i++)at(618+i*60-t*18,101+24*sin(i*4)+12*sin(t*.81+i),1-i*.115,0,()=>{
   const h=12*sin(t*4+i)
   pen('M-19 '+h+'Q-7 -7 0 4Q8 -7 19 '+h,'#38738a',3)
  })
  path('M-760 387Q-200 228 20 322Q163 230 360 344Q534 281 696 352Q1063 216 1343 333Q1667 214 2105 392Z','#85c9cf')
 })
 rect(-1600,351,5100,210,grad(351,172,sea,'#87dece'))
 line(-1550,351,3500,351,foam,3)
 for(let i=0;i<65;i++){
  const x=(camera-640)*.74-452+(i*137.5)%2720+8*sin(i+t*1.72),y=359+(i*31)%102
  line(x,y,x+14+(i*9)%43,y,i%4?'#cff3de':'#ffffff',2+i%3)
 }
 at((camera-640)*.68,0,1,0,()=>{
  // Headland, lighthouse, lantern room and rail.
  path('M762 364Q847 338 877 304L1006 272L1110 291Q1154 347 1280 363Z',rock)
  path('M819 343Q909 220 1114 281L1160 315Q1092 297 1038 330Q950 304 819 343Z','#71ad64')
  at(1002,278,1,0,()=>{
   path('M-36 4L-21 -109H21L36 4Z','#fff8d5',dark,3)
   path('M-26 -77H26L30 -46H-30Z','#eb5945')
   rect(-10,-26,20,29,dark,8)
   rect(-24,-145,48,38,'#fc9363',3,dark,4)
   rect(-16,-139,32,26,'#ffe888',4)
   line(0,-137,0,-109,dark,3)
   path('M-35 -144Q-2 -188 35 -144Z','#ef5d41',dark,3)
   dot(0,-170,6,dark)
   for(let i=-2;i<=2;i++)line(i*18,-120,i*18,-104,dark,2.5)
   rect(-40,-107,80,7,dark,3)
   line(-38,-120,38,-120,dark,3)
  })
  for(let i=0;i<7;i++){
   const X=888+i*34,Y=291-19*sin(i*.68)
   ell(X,Y,32,17,i%3?'#367e62':'#51a267')
  }
  at(304+t*7,353+2*sin(t*2),.76,.045*sin(t*2),()=>{
   path('M-42 0H39L24 14H-28Z','#a34d35')
   line(-4,0,-4,-80,dark,3)
   path('M-9 -76L-10 -6H-58Z',foam)
   path('M2 -67Q31 -32 32 -6H2Z','#ffad4c')
  })
 })
 path('M-1600 449Q-1000 300 -500 430Q-70 323 223 427Q504 495 892 428Q1203 359 1673 446Q2056 499 3500 353V709H-1600Z','#7dc169')
 for(let i=-6;i<26;i++){
  const x=i*111
  ell(x,494,122,44+15*sin(i),i%3?'#4eaa69':'#389775')
  for(let k=0;k<3;k++)ell(x+36*k,475+13*k,39,10,'#99d667')
 }
 rect(-1600,504,5100,448,grad(504,280,'#f6d28c','#ffedb2'))
 path('M-1600 510H3500V526Q2300 502 1356 538Q1142 498 730 522Q290 541 -220 514L-1600 550Z','#ffe5a1')
 for(let i=0;i<81;i++){
  const x=-440+i*33,y=538+(119*i)%154
  ell(x,y,3+7*(1+cos(i*7)),2+i%3,i%3?'#e6ac5c85':'#ffffff8a')
 }
 for(let i=-4;i<25;i++){
  const x=i*128,k=i%3
  at(x,715+18*cos(i),1+.24*cos(i*1.7),0,()=>{
   ell(0,30,111,45,'#62aa62')
   for(let j=-2;j<=2;j++)at(j*15,0,.68,j*.47,()=>path('M0 18Q-13 -20 0 -42Q17 -15 0 18Z',j%2?'#4e9c63':'#76b552'))
   if(k===1)for(const j of [-1,1]){
    for(let h=0;h<5;h++)dot(14*j+7*cos(h*1.257),-19+j*4+7*sin(h*1.257),5,foam)
    dot(14*j,-19+j*4,5,'#ffb732')
   }
  })
 }
}
function ball(a,x,y,angle=0){
 a.at(x,y,1,angle,()=>{
  a.dot(0,0,28,'#ed4735','#622c34',3.5)
  a.path('M-25 9Q-1 17 21 -16Q33 -1 17 18Q-4 36 -25 9Z','#b92236')
  a.pen('M-18 -20Q8 -14 18 20M-19 19Q-3 2 23 -13','#fff4b9',5)
  a.ell(-11,-13,5,3.4,'#fff5db')
 })
}
module.exports={shore,ball}
