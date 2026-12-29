'use strict'
// Body-local +x faces the partner. All floor anchors use logical stage units.
// The cast is data. A scene can replace any styling field without forking geometry.
const royal=require('./ensemble.cjs')
const {current}=require('./moving.cjs')
const joint=require('./joints.cjs')
const {lids,stride}=require('./motion.cjs')
const {sin,cos,PI,atan2}=Math
const clamp=x=>Math.max(0,Math.min(1,x))
const lerp=(a,b,t)=>a+(b-a)*t
const ink='#362134',gold='#ffbf25',cream='#fff3ca',white='#fffdf5',rust='#dd4729'
const cast={
 sovereign:{skin:'#ffc087',hair:'#402333',sheen:'#703b38',robe:'#e74926',shade:'#af2c28',gem:'#d93526',hat:'petal',beard:'trim',phase:41},
 guardian:{skin:'#eaa066',hair:'#2b2235',sheen:'#553047',robe:'#7852bf',shade:'#503688',gem:'#158b97',hat:'spire',beard:'none',phase:77},
 sage:{skin:'#f1ad71',hair:'#fff6dd',sheen:'#eac990',robe:'#048886',shade:'#075470',gem:'#e74b24',hat:'bun',beard:'cloud',phase:98},
 companion:{fur:'#e88b34',shadow:'#be5729',bib:'#fff2d4',phase:21}
}
const emotions={ // brow slope, lift, eye opening, mouth arc, jaw
 neutral:[0,0,1,.25,0],concerned:[-6,2,1,-.6,0],firm:[7,-3,.87,-.28,0],
 surprised:[-1,8,1.13,0,.94],relieved:[-2,2,.93,1,.38]
}
function expression(o){
 const v=emotions[o.mood??'neutral']
 if(!v)throw Error('Unknown mood '+o.mood)
 const [slope,brow,eyes,smile,open]=v
 return {slope,brow,eyes,smile,open,...o}
}
function gait(x,z,dir,walk,animal=false){
 if(!(z>0)||![1,-1].includes(dir))throw RangeError('Positive scale and signed direction required')
 const {distance=0,progress=0,steps=6}=walk??{}
 if(!Number.isFinite(distance)||!Number.isFinite(progress))throw RangeError('Invalid walk')
 const {x:offset,feet}=stride(0,distance,progress,steps)
 const contact=(animal?[-54,-31,31,54]:walk?[-9,9]:[-23,23]).map((base,i)=>{
  const [plant,lift]=feet[animal?[0,1,1,0][i]:i]
  return {x:x+dir*(base*z+plant),lift:lift*z*(animal?.56:1)}
 })
 return {center:x+dir*offset,contact,bob:Math.max(...contact.map(f=>f.lift))/z*.22,
 swing:sin(clamp(progress)*steps*PI)}
}
function dogPose(x,y,z,o={}){
 if(current(o))return royal.dog(x,y,z,o)
 const {dir=1,tilt=0,sit=0,settle=0}=o
 const p=gait(x,z,dir,o.walk,true)
 const hx=46-16*sit,hy=-136+sit*6+settle*8-p.bob
 const cx=p.center+dir*z*hx,cy=y+z*hy
 return {...p,hx,hy,cx,cy,crown:{x:cx+dir*z*60*sin(tilt),y:cy-z*60*cos(tilt),angle:dir*tilt}}
}
function bind(a,wardrobe={}){
 const {at,flip,ell,dot,line,rect,path,pen,n}=a
 const P=(d,f,w=3.5)=>path(d,f,ink,w), E=(x,y,w,h,f,b=3.5)=>ell(x,y,w,h,f,ink,b)
 const style=(key,over)=>{
  const entry=wardrobe[key]??{},preset=cast[entry.base??key]
  if(!preset)throw Error('Unknown cast member '+key)
  return {...preset,...entry,...over}
 }
 const close=(c,o)=>clamp(o.blink??lids(n,o.blinks??[c.phase+119*Math.floor(n/119)]))
 function regalia(c,turn){
  const dx=turn*18
  if(c.hat==='bun'){
   E(-14,-104,44,40,c.hair)
   pen('M-44 -111 Q-37 -132 -14 -134',white,6)
   rect(-57,-91,84,16,gold,7,ink,3)
   return
  }
  if(c.hat==='spire'){
   E(0,-147,12,16,gold);E(0,-108,42,35,gold)
   for(const d of [-1,1])at(0,0,d,0,()=>P('M56 -44Q101 -56 109 -113L67 -86Z',gold),1)
   P('M-81 -41 Q-73 -121 0 -121 Q73 -121 81 -41Z',gold)
   pen('M-44 -69Q-39 -101 0 -118Q39 -101 44 -69',cream,6)
   rect(-64,-105,128,12,'#ef8621',6,ink,3)
  }else{
   P('M-78 -43L-96 -110L-54 -87L-44 -123L-20 -102L0 -146L23 -102L49 -123L56 -86L94 -109L78 -43Z',gold)
   for(const [x,y] of [[-95,-110],[-44,-123],[0,-146],[49,-123],[94,-110]])E(x,y,5,5,cream,2.6)
   pen('M-70 -75Q-25 -66 0 -104Q23 -67 68 -75',cream,5)
  }
  P('M-83 -65Q0 -86 83 -65L81 -42Q0 -60 -81 -42Z',gold)
  pen('M-76 -57Q-1 -75 76 -57',cream,4)
  for(let d of [-1,1])E(dx*.56+53*d,-58,6,7,'#07858b',2.3)
  E(dx,-71,21,23,gold,3);E(dx,-71,14,16,c.gem,2.5);dot(dx-4,-76,4.5,white)
 }
 function head(key,o={}){
  const c=style(key,o.style), {hair,skin,beard}=c,elder=beard==='cloud'
  const {slope,brow,eyes,smile,open,look=0,dy=0,turn=.48,tilt=0}=expression(o)
  const f=clamp(turn),dx=f*31,profile=clamp((f-.58)/.42),sh=1-.22*f
  const lid=close(c,o)
  at(0,0,1,tilt,()=>{
   if(c.hat==='bun')regalia(c,f)
   E(-7*f,-8,91,93,hair)
   const ear=x=>{E(x,16,16,22,skin,3);pen('M'+(x-4)+' 17q4 -12 9 -4','#c66448',3);E(x,39,9,12,gold,3);dot(x-1,36,3,cream)}
   if(f<.72)ear(77)
   E(6*f,4,81,78,skin)
   if(profile>.5)at(80,4,profile,0,()=>{path("M1 -6Q25 10 3 17L-3 17",skin,ink,3);ell(0,7,6,11,skin)})
   path('M-71 20Q-57 68 4 69Q52 70 79 36Q60 82 5 80Q-54 79 -71 20Z','#b34a282d')
   at(4*f,-2,1,0,()=>{
    P('M-81 -1 Q-87 -85 -5 -85 Q70 -91 80 -15 Q65 -37 34 -42 Q-10 -30 -43 -39 Q-68 -26 -81 -1Z',hair,2.5)
    pen('M-55 -51Q-19 -31 15 -47',c.sheen,5)
   })
   if(c.hat!=='bun'&&c.hat!=='none')regalia(c,f)
   if(elder){
    P('M-68 23Q-43 60 -12 61Q42 70 63 48L80 25Q85 60 66 71Q64 90 43 90Q28 111 9 105Q-9 115 -26 99Q-52 100 -56 79Q-78 70 -68 23Z',hair)
    pen('M-53 66Q-44 81 -27 79Q-23 92 -4 91',c.sheen,4)
   }else if(beard==='round'){
    P('M-67 16Q-48 56 -10 59Q48 66 81 24Q76 87 10 87Q-61 87 -67 16Z',hair,2.5)
   }
   ear(-77+15*f)
   at(dx,0,sh,0,()=>{
    if(c.mark!==false&&profile<.95){
     pen('M-8 -29Q-8 -12 0 -12Q8 -12 8 -29',white,4)
     line(0,-30,0,-20,rust,5)
    }
    for(const d of [-1,1]){
     const far=d===1
     const x=(c.eyeSpacing??34)*d+(far?-profile*7:profile*20)
     if(far&&profile>.88)continue
     at(x,3,far?1-.78*profile:1,0,()=>{
      ell(d*8,21,15,5,'#e76d586d')
      const h=17*eyes*(1-lid)
      if(h>3){
       E(0,0,13.8,h,white,2.6)
       const ix=look*4,iy=dy*h*.29
       ell(ix,iy,9.8,Math.min(12,h*.77),ink)
       if(h>10){dot(ix+3,iy-4,3.25,white);dot(ix-4,iy+4,1.5,'#d38b55')}
      }else pen('M-11 0Q0 6 11 0',ink,3.3)
      const b=-22-brow*.79+(d===-1?(o.asym??0):0)
      const arc='M'+(-15*d)+' '+(b+slope)+'Q0 '+(b-10)+' '+15*d+' '+(b-slope)
      if(elder)pen(arc,ink,7)
      pen(arc,c.browColor??hair,elder?4.3:6)
     },1)
    }
    const mx=profile*10
    if(profile<=.5)pen('M'+mx+' 4 l'+(4+4*f)+' 11 q-2 3 -8 2','#b85337',2.6)
    at(mx,0,1,0,()=>{
     if(c.moustache??(beard!=='none')){
      for(let d of [-1,1])at(0,0,d,0,()=>P('M-1 26 Q8 18 22 24 Q34 30 43 22 Q37 39 17 33 Q5 28 -1 29Z',hair,elder?2.5:1.6),1)
     }
     const radius=12+Math.max(smile,0)*4-5*open,yy=beard==='none'?34:44
     at(0,yy,1,0,()=>{
      let lip='M-'+radius+' 0Q0 '+(smile*9)+' '+radius+' 0'
      if(open>.09){
       P(lip+'Q0 '+(smile*9+open*24)+' -'+radius+' 0Z','#802937',2.5)
       if(open>.52)ell(0,smile*4+open*7,4*open,2.7*open,'#ff8f83')
      }else pen(lip,ink,3.6)
     })
    })
   },1)
  })
 }
 function perform(x,y,z,key='sovereign',o={}){
  const {dir=1,lean=0,drop=0,palm=0,offer=0,heart=0,touch,reach=touch?1:0}=o
  const live=current(o),p=live?royal.gait(x,z,dir,o.walk,false):gait(x,z,dir,o.walk),c=style(key,o.style)
  if(!c.robe)throw Error('Unknown performer '+key)
  const mode=joint.mode(o)
  if(!live&&mode!=='classic'&&o.walk)p.swing=joint.counter(p.contact.map(f=>[f.x,f.lift/z]),dir,z)
  const top=drop-p.bob+1.5*sin(n/13+c.phase),side=lean+(live?155*p.step.lean+9*p.step.turn:0)
  const {robe,shade,skin}=c
  const moveBy=live?p.step.move:0
  let wx=touch?90:-82+73*moveBy+(live?91:44)*p.swing,wy=-106+top-22*moveBy*p.swing**2,ang=0
  function move(v,X,Y,A){wx=lerp(wx,X,v);wy=lerp(wy,Y,v);ang=lerp(ang,A,v)}
  move(offer,135,-174+top,-.12)
  move(heart,7,-187+top,-.85)
  move(palm,132,-254+top,-.18)
  if(touch)move(reach,(touch.x-p.center)*dir/z,(touch.y-y)/z,dir*(touch.angle??0))
  if(touch){wy-=90*sin(reach*PI);wx-=16*sin(reach*PI)}
  if(live&&!touch){
   wy+=21*sin(PI*clamp(palm+offer+heart))
   wx+=16*sin(PI*clamp(palm+offer+heart))
  }
  function arm(back){
   const swap=touch?1:0
   const sx=side+(back?51:-60)*(1-2*swap),sy=-221+top+(back?0:reach*19)
   const X=back?(82-44*p.swing)*(1-2*swap):wx,Y=back?-113+top:wy
   if(live){
    const sign=(1-2*swap)
    const root=[sx+sign*(back?-31:29)*moveBy,sy+(back?-4:4)*p.swing]
    const end=back?[(82-49*moveBy-89*p.swing)*sign,Y-23*p.swing**2]:[X,Y]
    return royal.dressArm(a,c,o,back,root,end,mode,p)
   }
   const cx=back?98*(1-2*swap):touch?side+lerp(99,112,reach):lerp(-97,32,Math.min(1,palm+offer)),cy=back?-148+top:lerp(-77,touch?-239:-126,Math.min(1,palm+heart+reach))+top
   const len=Math.hypot(sx-cx,sy-cy)+Math.hypot(cx-X,cy-Y)
   const f=Math.min(.58,(touch&&!back?31:51)/len),U=lerp(sx,cx,f),V=lerp(sy,cy,f),A=lerp(cx,X,f),B=lerp(cy,Y,f)
   const ex=lerp(U,A,f),ey=lerp(V,B,f)
   const petW=back?0:reach
   const fore='M'+ex+' '+ey+'Q'+A+' '+B+' '+(X-16*petW)+' '+(Y-13*petW)
   const sleeve='M'+sx+' '+sy+'Q'+U+' '+V+' '+ex+' '+ey
   if(mode!=='classic'){
    const angle=joint.angle(X-cx,Y-cy,X-sx,Y-sy)
    const weight=back?0:clamp(reach)
    const endX=X-weight*15,endY=Y-weight*12
    const joined='M'+ex+' '+ey+'Q'+A+' '+B+' '+endX+' '+endY
    pen(joined,ink,33-11*weight);pen(joined,skin,26-11*weight)
    pen(sleeve,ink,50);pen(sleeve,back?shade:robe,43)
    at(ex,ey,1,atan2(B-V,A-U),()=>line(-5,-21,-5,21,gold,7))
    if(mode==='none')return
    if(!back&&touch){
     at(X,Y,1,ang,()=>{
      rect(-26,-23,53,23,skin,11,ink,3)
      pen('M19 -7H8M20 -13H8','#c26643',2)
      rect(-27,-27,10,26,gold,4,ink,2.5)
     })
    }else joint.hand(a,X,Y,angle,skin,ink,gold,back?0:palm,false,back?0:offer,back?0:-1.14*palm)
    return
   }
   pen(fore,ink,39-12*petW);pen(fore,skin,32-12*petW)
   pen(sleeve,ink,50);pen(sleeve,back?shade:robe,43)
   at(ex,ey,1,atan2(B-V,A-U),()=>line(-5,-21,-5,21,gold,7))
   const raise=back?0:palm,up=back?0:offer,pet=back?0:reach
   at(X,Y,1,back?0:ang,()=>{
    if(pet>.28){
     rect(-26,-23,53,23,skin,11,ink,3)
     pen('M19 -7H8M20 -13H8','#c26643',2)
     rect(-27,-27,10,26,gold,4,ink,2.5)
    }else if(raise>.06){
     at(0,0,1,0,()=>{
      const hand='M-16 14 Q-26 6 -33 -11 Q-37 -23 -28 -22 L-18 -13 L-18 -38 Q-15 -47 -9 -40 L-8 -45 Q-4 -52 2 -45 L3 -41 Q10 -48 13 -36 L13 -30 Q21 -37 22 -25 L21 -4 Q20 10 15 14Z'
      P(hand,skin,3)
      pen('M-9 -39V-21 M2 -41V-21M13 -30V-17M-18 -13Q-6 -13 -5 -2','#b1603e',2)
      rect(-21,10,42,12,gold,5,ink,3)
     },.5+.66*raise)
    }else if(up>.2){
     P('M-19 9 Q1 21 28 0 Q37 -12 26 -11 L8 -7 Q14 -20 4 -19 L-19 -10Z',skin,3)
     pen('M8 -7L-2 -4','#bb603c',2);rect(-24,-15,11,29,gold,4,ink,2)
    }else{
     E(0,0,20,19,skin)
     rect(-22,back||heart<.3?-20:9,44,10,gold,5,ink,2.5)
    }
   })
  }
  at(p.center,y,z,0,()=>flip(dir,()=>{
   ell(0,2,112,12,'#16466a36')
   // Leg zero counters the visible arm and must cross in front.
   const order=live?[1,0]:[0,1]
   order.forEach(i=>{
    const {x,lift}=p.contact[i]
    const X=dir*(x-p.center)/z,Y=-lift/z,d=i?1:-1
    if(live)return royal.dressLeg(a,p,i,X,Y,top,skin)
    const leg=mode==='classic'?'M'+(22*d)+' -109Q'+(X+lift/z*.61)+' -65 '+X+' '+(Y-16):joint.leg(22*d,-109+top*.5,X,Y-16,1,1,lift/z)
    pen(leg,ink,31);pen(leg,skin,24)
    at(X,Y,1,mode==='classic'?0:joint.roll(lift/z,X-22*d),()=>{
     P('M-18 -16Q-2 -21 6 -15Q29 -19 31 -6Q31 -1 20 -1H-16Q-24 -2 -18 -16Z',i?'#552938':ink,2)
     pen('M-15 -13L2 -8L9 -14',gold,3)
    })
   })
   arm(true)
   at(0,-65,1,0,()=>{
    const left=side-59,right=side+60
    const coat='M-85 0Q-71 -53 '+left+' -145 Q'+left+' -183 '+side+' -190 Q'+right+' -182 '+right+' -145 Q66 -59 83 0Q0 26 -85 0Z'
    at(0,0,1,0,()=>{
     P(coat,robe)
     a.mask(coat,()=>{
      path('M-89 -188Q-29 -95 -70 12H-95Z',shade)
      pen('M-27 -77L-38 -7M22 -73L29 -8',shade,4)
      line(side-49,-183,59,-63,gold,25);line(side-54,-180,53,-63,cream,4)
      pen('M-94 -16Q0 12 90 -16',gold,10)
      rect(-85,-81,171,14,gold,4,ink,2)
      for(let j=0;j<13;j++)dot(side-49+8*j,-181+sin(PI*j/12)*38,5,cream)
     })
     E(9,-74,13,13,gold,2.6);dot(9,-74,7,c.gem)
    },1-top/186)
   })
   arm(false)
   at(side,-319+top,c.headScale??1,0,()=>head(key,live?{...o,tilt:(o.tilt??0)+p.step.nod-.44*p.step.lean}:o))
  }))
  return {...p,head:[p.center+dir*z*side,y+z*(-319+top)],hand:{x:p.center+dir*z*wx,y:y+z*wy,angle:dir*ang}}
 }
 function hound(x,y,z,o={}){
  const {dir=1,tilt=0,look=.48,dy=-.42,ear=0,sit=0,wag=.5,tongue=0,turn=.55}=o
  const c=style(o.key??'companion',o.style),{fur,bib,shadow}=c
  const p=dogPose(x,y,z,o),lid=close(c,o)
  at(p.center,y,z,0,()=>flip(dir,()=>{
   if(current(o))royal.canineBody(a,p,c,o,n,z,dir)
   else{
   ell(0,1,106,10,'#16466a38')
   at(-66,-66+sit*26,1,sin(n*.31)*.39*wag-.1,()=>{
    P('M14 14Q-52 23 -65 -56Q-29 -19 12 -16Z',fur)
    path('M-61 -50Q-47 -36 -31 -29L-43 -11Q-57 -29 -61 -50Z',bib)
   })
   p.contact.forEach(({x,lift},i)=>{
    const X=dir*(x-p.center)/z,Y=-lift/z
    at(X,Y,1,0,()=>{
     const root=[-54,-31,31,54][i]-X
     const leg=o.hands==='classic'?'M'+(([-54,-31,31,54][i]-X)*.82)+' -64L0 -9':joint.leg(root,-64-Y-p.bob+sit*14,0,-9,i<2?-1:1,1,lift/z)
     pen(leg,ink,22);pen(leg,i%2?fur:shadow,16)
     E(3,-7,15,7.5,bib,2.8)
     pen('M8 -9Q6 -6 7 -3','#d59663',1.8)
    })
   })
   at(0,-65-p.bob+sit*14,1,-sit*.22,()=>{
    E(-3,0,77,43,fur)
    ell(36,1,34,40,bib)
    if(sit>.08){ell(-45,9,28,29,fur);pen('M-48 -13Q-14 -12 -24 31',shadow,2.6)}
   })
   }
   at(p.hx,p.hy,1,p.angle??tilt,()=>{
    for(let d of [-1,1])at(42*d,-35,d,(o.ears?.[d===-1?0:1]??ear)*d*.43+(p.jump?.flight??0)*-.52+(p.step?.nod??0)*2,()=>{
     P('M-30 5 Q-5 -47 15 -61Q24 -71 22 -51 L21 21Z',fur)
     path('M-13 -11L14 -47L13 3Z','#ffb594')
    },1)
    E(0,0,67,60,fur,3.8)
    const m=turn*19
    at(m,dy*8,1,0,()=>{
     for(let d of [-1,1]){
      const X=d*(28-3*(current(o)?Math.abs(turn):turn)),Y=-8
      const h=(1-lid)*9.8
      at(X,Y,1,d*.18-d*ear*.35,()=>ell(0,-18,9,3.8,bib))
      if(h>2){
       ell(X,Y,9,h,'#fffaf0',ink,1.9)
       const ex=X+look*2.3,ey=Y+dy*h*.24
       ell(ex,ey,7.6,h*.86,ink)
       if(h>6){dot(ex+2,ey-3,2.7,white);dot(ex-2,ey+3,1.1,'#c26e48')}
      }else pen('M'+(X-8)+' '+Y+'q8 8 16 0',ink,3)
     }
     at(m*.34,21,1,0,()=>{
      ell(0,1,36,24,bib)
      P('M-14 -6Q-13 -16 2 -15Q16 -15 15 -7Q11 2 2 3Q-8 3 -14 -6Z',ink,1)
      ell(5,-11,4,1.8,'#956868')
      if(o.jaw>.01)ell(0,10,16,14*o.jaw,'#813338',ink,2)
      if(tongue>.04)at(1,9,1,0,()=>P('M-9 0Q-11 19 0 19Q12 19 9 0Z','#ff8580',2.5),tongue)
      pen('M1 2V7Q-6 15 -15 8M1 7Q10 15 17 7',ink,2.8)
     })
    })
   })
  }))
  return p
 }
 return {perform,head,hound,dogPose}
}
module.exports={bind,cast,emotions,expression,dogPose,gait}
