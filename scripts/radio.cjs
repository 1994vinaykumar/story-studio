// Radio face and indicator lights. Cue times and lengths are local frames.
'use strict'
const ink='#152f46', ivory='#fff9df', sea='#148685', gold='#ffb233', light='#b3ffd9'
function radio(a,q,x=640,isRx=false,times=[12,24,48],lengths=[6,18,6]){
 if(times.length!==3||lengths.length!==3)throw Error('Use three radio indicators')
 const count=times.filter(n=>q.n>=n).length
 const blink=times.reduce((v,n,i)=>Math.max(v,q.pulse((n-1)/30,n/30,(n+lengths[i]-2)/30,(n+lengths[i]+1)/30)),0)
 const face=isRx?'#03adac':gold,shade=isRx?'#0f6a72':'#df6d2a'
 a.at(x,417,1,0,()=>{
   a.ell(0,168,151,15,'#bddad1')
   a.rect(-110,-122,220,282,ink,34)
   const knob=isRx?49:-96
   a.rect(knob,-163,47,58,ink,8)
   for(let i=0;i<5;i++)a.rect(knob+6+8*i,-156,4,21,'#7693a6',2)
   const side=isRx?-1:1
   a.at(side*73,-131,1,0,()=>{
    a.rect(-12,-131,24,151,ink,11); a.rect(-6,-119,5,91,'#728aa1',3)
    a.rect(-22,-31,44,38,ink,7); a.rect(-16,-23,32,6,shade,2)
    a.ell(0,-125,17,17,ink)
    a.ell(0,-125,9,9,blink>.3?light:'#8295a3')
    a.fade(blink*.72,()=>a.ell(0,-125,32-10*blink,32-10*blink,null,sea,5))
   })
   a.rect(-116,-112,232,266,shade,32,ink,6)
   a.rect(-116,-132,232,264,face,32,ink,6)
   a.pen('M-95 -101Q-95 -112 -84 -112H35',ivory,5)
   a.ell(82,-103,8,8,count===3?light:ivory,ink,3)
   a.rect(-93,-83,186,90,ink,15)
   for(let j=0;j<3;j++){
    const lit=q.n>=times[j], w=j===1?56:23
    a.rect((j-1)*55-w/2,-50,w,23,lit?light:'#40596b',11)
   }
   for(let i=0;i<4;i++)a.rect(-76,33+20*i,152,10,ink,5)
   a.title(isRx?'RECEIVE':'SEND',0,225,34,ink)
 })
}

module.exports={radio}
