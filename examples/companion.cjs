'use strict'
// This portrait uses only stage coordinates. Draw a low horizon for the tall frame.
const cast={sovereign:{robe:'#147a94',shade:'#16506e'},companion:{fur:'#d87c33'}}
function background(a){
 a.rect(0,0,a.width,a.height,a.grad(30,1130,'#5acbf0','#ffefd0'))
 a.dot(512,249,80,'#fff4bc')
 a.cloud(121-a.t*12,315,.72)
 a.hill(550,770,2)
 a.rect(0,838,720,442,'#fff2ce')
}
module.exports={format:'portrait',cast,subtitleStyle:{},captions:[[0,2,'A sound in the grass.'],[2,4,'A familiar face.']],
 shots:[
 {name:'Hear it',to:2,focus:[340,600,214],draw(a,q){
  background(a)
  const response=q.ease(.44,1)
  a.hound(308,871,1.85,{tilt:-.44*response,look:q.ease(.3,.4),dy:-response,ear:1-response,blinks:[12]})
 }},
 {name:'Settle',to:4,focus:[[230,745,84],[445,532,116]],draw(a,q){
  background(a)
  const reach=q.ease(.11,.97),settle=q.ease(1,1.41)
  const dog=a.hound(180,877,1.02,{tilt:-.44+.38*reach,ear:settle,settle,look:.95,dy:-1,blink:q.pulse(.99,1.15,1.41,1.66)})
  a.perform(452,879,1.16,'sovereign',{dir:-1,look:1,dy:1,tilt:.19+.13*reach,lean:42*reach,drop:45*reach,touch:dog.crown,reach,mood:'relieved'})
 }}
 ]}
