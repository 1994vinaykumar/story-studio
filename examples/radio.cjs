'use strict'
const ink='#152f46', ivory='#fff9df', sea='#148685', gold='#ffb233', light='#b3ffd9'
const tx=[12,24,48], rx=tx.map(n=>n+45), lengths=[6,18,6]
module.exports={shots:[{name:'An R travels by radio',to:4,scale:'wide',focus:[[228,389,198],[1052,389,198],[640,165,119]],
 sound:[...tx.map((n,i)=>[n/30,'bend',590,590,lengths[i]/30,.022,-.68]),...rx.map((n,i)=>[n/30,'bend',740,740,lengths[i]/30,.023,.68]),[3.36,'chime',78,.018,.56]],
 draw(a,q){
  a.rect(0,0,1280,720,'#eaf8ed');a.rect(0,526,1280,194,'#d9efe3')
  a.title('Morse code by radio',640,76,55,ink)
  for(let j=0;j<22;j++)a.ell(325+30*j,161,3,3,'#91bcb6')
  for(let i=0;i<3;i++)if(q.n>=tx[i]&&q.n<=rx[i]){
    const u=(q.n-tx[i])/45,x=301+678*u,y=161,w=i===1?84:28
    a.at(x,y,Math.min(1,u*7,(1-u)*7),0,()=>{
      a.rect(-w/2,-14,w,28,gold,14,ink,4)
      for(let j=0;j<2;j++)a.at(w/2+12+15*j,0,1+j*.37,0,()=>a.pen('M0 -16Q12 0 0 16',sea,4))
    })
  }
  a.radio(q,228,false,tx,lengths);a.radio(q,1052,true,rx,lengths)
  const p=q.ease(1.8,2.08)
  a.fade(p,()=>{
   a.ell(640,403,105,105,'#fffbea',ink,5)
   a.title('R',640,403,132,ink)
   a.title('dot  dash  dot',640,565,30,ink)
  })
  a.fade(q.ease(3.31,3.54),()=>a.at(722,474,1,0,()=>{
   a.ell(0,0,36,36,sea,ink,4);a.pen('M-15 0L-4 12L17 -12',ivory,8)
  }))
 }}]}

