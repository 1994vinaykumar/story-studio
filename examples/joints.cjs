'use strict'
const navy='#112942',mint='#72efca',white='#fffaf0'
const ease=(q,a,b)=>q.ease(3*a,3*b)
const scenes=[
 ['Which hand reads best?', 'Shoulder, elbow and wrist', (a,q,hands)=>{
  a.actor(151,279,1.26,'guide',{motion:'1.2',hands,wave:ease(q,.1,.4)-ease(q,.7,.98),look:.8,smile:1})
 },3],
 ['Opening the hand','Watch the thumb and fingers as the palm turns',(a,q,hands)=>{
  a.perform(280,782,1.57,'guardian',{motion:'1.2',hands,palm:ease(q,.05,.58)-ease(q,.78,1),mood:'firm',look:.8})
 }],
 ['Holding a key','Follow the cuff and the grip through the lift',(a,q,hands)=>{
  const v=ease(q,.06,.53)-ease(q,.68,.98)
  a.actor(68,161,2.12,'maker',{motion:'1.2',hands,hand:[125+54*v,193-111*v],angle:.35-.6*v,hold:b=>b.key(0,0,1.18,0),look:.9,dy:.65})
 }],
 ['Walking in step','Watch the arms swing against the stride',(a,q,hands)=>{
  a.walk('runner',169,485,604,.95,q.u,4,{motion:'1.2',hands,look:.86})
 }],
 ['Landing a step','Follow the hips, knees, ankles and soles',(a,q,hands)=>{
  a.at(320-1000*q.u,0,1,0,()=>{for(let i=-4;i<16;i++)a.line(i*100,575,i*100,599,'#b27c4c',5)
  a.walk('guide',0,1000,572,2.25,q.u,4,{motion:'1.2',hands})})
 }],
 ['A lighter trot','Follow the paws from the chest to the ground',(a,q,hands)=>{
  a.hound(209-537*q.u,544,1.79,{motion:'1.2',hands,walk:{distance:760,steps:7,progress:q.u},wag:.76,tongue:.76,look:.9})
 }]
]
module.exports={sound:[[0,'score',6,'GeCG','sneak',.85],[6,'score',6,'CeGa','run',.85],[12,'score',6,'DaGC','run',.85],[7.53,'chime',78,.05,.15]],
 shots:scenes.map(([name,note,draw,count=2],i)=>({name,to:3*(i+1),focus:[640,365,180],draw(a,q){
 a.rect(0,0,1280,720,navy)
 a.title(name,640,46,42,white)
 const w=1280/count
 ;(count===3?['classic','none','joined']:['classic','joined']).forEach((hands,k)=>{
  a.at(k*w,0,1,0,()=>{
   a.clip(8,92,w-16,530,21,()=>{
    a.rect(0,92,w,530,a.grad(92,440,'#74cef1','#fffade'))
    a.dot(w-80,190,54,'#fff7cb')
    a.ell(80,569,430,147,'#80c9b7');a.ell(w,574,370,112,'#49a99e')
    a.rect(0,540,w,90,'#f5d6a0')
    draw(a,q,hands)
   })
   a.rect(24,107,197,43,navy,22)
   a.title(({classic:'1.1   Original',none:'Rounded sleeve',joined:'1.2   Joined'})[hands],122,128,23,hands==='joined'?mint:white,174)
  })
 })
 a.title(note,640,668,29,white)
 }}))}
