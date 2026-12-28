'use strict'
// The Clockwork Finch. A wordless mechanical story. All artwork comes from the shared library.
const {sin,cos,PI}=Math
const cast={
 sol:{base:'scholar',coat:'#2c64a0',trim:'#ffb92c'},
 pia:{base:'artist',hair:'#6d2927',highlight:'#c95b27',coat:'#be3f39',shade:'#872f39',trim:'#ffe189'}
}
function rest(a,x,y,z,o){
 a.ell(x-5,y,94*z,11*z,'#8b4f3560')
 a.finch(x,y,z,o)
}
const land=(a,q)=>{
 const u=q.ease(.08,1.13)
 const [hx,hy]=a.actor(914,315,1.69,'pia',{dir:-1,hand:[190,103+8*q.pulse(1.1,1.18,1.18,1.38)],perch:true,elbow:[105,175],
  look:.9,dy:-.71+.98*u,brow:.66-.52*u,tilt:.11-.16*u,smile:.24+.74*q.ease(.94,1.32)})
 const y=hy-28.73-146*(1-u)
 a.finch(hx-28-(1-u)*756,y,1.16,{fly:1-q.ease(.84,1.25),turn:-.23*(1-u),
  tilt:-.11*q.ease(1.33,1.65),chirp:q.pulse(1.38,1.47,1.52,1.67)})
}
module.exports={cast,
 sound:[[0,'score',4.6,'GeC','sneak',1.32],[4.87,'score',4.15,'DaG','run',1.28],
 [9.2,'score',6.2,'CeDG','waltz',1.26],[.2,'tune',.255,[[0,67,1.7],[3,71,1.2],[5,74,1.85],[7,71,1.5]],.012,'vibe',-.29],[9.38,'tune',.257,[[0,72,1.6],[2,76,1],[3,79,2],[5,76,1],[6,71,2.5],[9,67,2],[12,69,1.5],[14,74,2],[17,67,2.7]],.0098,'reed',-.2],[15.24,'chime',74,.025,.15]],
 shots:[
 {name:'One sleepy bird',to:2.3,scale:'wide',focus:[[354,320,135],[777,444,155]],
  camera:q=>[640+38*q.u,360+19*q.u,1+.1*q.ease(0,2.3)],
  sound:[[.24,'tick',-.24],[1.24,'tick',-.24],[1.66,'knock',411,.037,.26]],
  draw(a,q){
   a.workshop(73*q.u)
   const r=q.react(.36,-.29,1,.81,.13)
   a.actor(333+r.gesture*35,325+15*r.head,1.57,'sol',{...r,smile:.4-.94*r.head,reach:r.gesture})
   a.bench()
   rest(a,781,599,1.23,{blink:1,tilt:.17})
   a.clock(1102,563,.32,9,40,'TICK')
   a.gear(566,586,42,.2)
  }},
 {name:'An idea',to:3.67,scale:'face',focus:[617,314,243],
  sound:[[.59,'chime',79,.02,-.25]],draw(a,q){
   a.workshop(70)
   const r=q.react(.3,.88,.55,-.9,-.13)
   a.actor(586,353+1.9*r.pop,2.47,'sol',{...r,smile:.89*r.head,wow:q.pulse(.27,.43,.61,.83)})
   a.fade(q.pulse(.47,.52,.85,1.13),()=>a.both(d=>a.spark(861+55*d,151+38*d,22,a.colors.lemon)))
  }},
 {name:'Turn the key',to:5.93,scale:'insert',focus:[611,366,179],
  sound:[[.18,'gear'],[.79,'gear'],[1.41,'gear'],[2,'knock',347,.046,.05]],
  draw(a,q){
   a.workshop()
   a.bench(619)
   const wind=PI*(q.ease(.12,.75)+q.ease(.77,1.39)+q.ease(1.4,2.01))
   a.finch(665,736,4.45,{blink:1,wind})
   const x=615+246*sin(wind),y=367-246*cos(wind)
   const grip='M'+x+' '+y+' Q'+(x-128)+' '+(y-124)+' -241 49'
   a.pen(grip,'#19293b',133);a.pen(grip,'#2c64a0',119)
   a.at(x,y,1,-.21,()=>{
    a.rect(-125,-69,49,128,'#fff0cb',13,'#19293b',6)
    a.rect(-83,-62,140,127,'#9d523f',47,'#19293b',6)
    a.ell(-42,-42,57,31,'#b46244','#19293b',5)
    for(let i=0;i<3;i++)a.line(8,-18+i*22,53,-18+i*22,'#672d2c',5)
   })
  }},
 {name:'Inside the clockwork',to:7.41,scale:'cutaway',focus:[640,360,272],
  sound:[[.03,'gear'],[.55,'gear'],[1.05,'gear']],draw(a,q){
   a.plank()
   a.rect(124,75,1032,567,'#1b465b',56,'#16283c',9)
   a.rect(146,97,988,523,null,44,'#ffcc66',5)
   const angle=q.u*2.8
   for(const x of [199,1088])for(const y of [159,559]){
    a.dot(x,y,21,'#bd7255','#19293b',5);a.line(x-9,y+9,x+9,y-9,'#19293b',6)
   }
   a.gear(375,374,188,angle,16)
   a.gear(639,326,100,-angle*2+.09,8,'#ff9053')
   a.gear(871,370,154,angle*16/13+.29,13)
   a.at(375,374,1,angle,()=>a.dot(0,-133,11,'#ea3b2e','#fff2db',4))
  }},
 {name:'First chirp',to:9.21,scale:'face',focus:[651,352,218],
  sound:[[.33,'tick'],[.63,'bird',.3],[1.06,'bird',.3],[1.48,'swish',.48,.014]],
  draw(a,q){
   a.workshop();a.bench(575)
   const v=q.ease(1.32,1.75)
   a.ell(562,637,216*(1-v),22*(1-v),'#8b4f3560')
   a.finch(566,638+18*q.pulse(1.17,1.33,1.33,1.51)-340*v,2.61,{wind:PI*(1-q.ease(.07,.91)),fly:v,blink:1-q.ease(.16,.37),tilt:.19-.39*q.ease(.34,.7),chirp:q.pulse(.6,.69,.8,.94)+q.pulse(1,1.1,1.18,1.32)})
  }},
 {name:'Flight over the bench',to:11.23,scale:'wide',focus:[254,359,117],
  sound:[[.03,'air',1.94,.004,260,3200,.29,7],[.8,'chime',76,.013]],
  draw(a,q){
   a.workshop(594*q.u)
   a.actor(254,379,1.32,'sol',{look:.96,dy:-.71+.2*q.u,tilt:-.21,wow:1,wind:.45})
   a.bench()
   a.gear(807,608,48);a.quill(447,596,1.13,1.52)
   const x=487+1002*q.u
   a.finch(x,331+39*sin(PI*2*q.u)-14*sin(PI*q.u),.88+.48*q.u,{fly:1,turn:-.24*cos(PI*2*q.u)})
  }},
 {name:'A soft landing',to:13.5,scale:'medium',focus:[545,365,177],
  sound:[[1.14,'knock',490,.042,-.18],[1.34,'bird',-.17]],draw(a,q){a.workshop(723);land(a,q)}},
 {name:'A wink in return',to:16,scale:'paired',focus:q=>[924-79*q.ease(.17,.91),321,113],
  sound:[[.2,'swish',.5,.0035],[1.42,'bird',.12],[1.86,'chime',79,.018,-.37]],
  draw(a,q){
   a.divide(1,(v)=>{
    a.workshop(800)
    a.actor(277+43*q.ease(.15,.91),320,1.95,'sol',{look:1,smile:1,tilt:.06,wave:q.ease(.82,1.24)})
   },(v)=>{
    a.workshop(540)
    a.actor(1014,346,1.64,'pia',{dir:-1,look:.97,dy:-.46,smile:1,wink:q.s>1.79&&q.s<2.02,
      hand:[155,101],perch:true})
    a.finch(732.6,483.76,.96,{tilt:-.23,blink:q.pulse(1.1,1.22,1.26,1.34),chirp:q.pulse(1.39,1.52,1.66,1.74)})
   })
  }}
 ]}

