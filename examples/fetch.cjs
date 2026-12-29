'use strict'
const {film}=require('../scripts/fetch.cjs')
const {dogPose}=require('../scripts/performers.cjs')
const demo=film('studio',(x,y,z,n,o)=>dogPose(x,y,z,o))
const scenes=[
 [72,'Two friends',[465,383,98]],[108,'An invitation',[693,404,90]],
 [156,'Underarm throw',[575,387,100]],[201,'Catch',q=>[420+390*q.u,371,112]],
 [226,'Proud of the catch',[660,413,112]],[255,'Come back',[520,270,109]],
 [330,'Together again',[632,377,107]]]
module.exports={stereo:()=>require('../scripts/fetch-sound.cjs').build(),shots:scenes.map(([end,name,focus])=>({name,to:end/30,focus,draw(a,q){
 demo.draw({...a,walk:(...args)=>a.walk('guide',...args),pet:({x,y,z,o})=>a.hound(x,y,z,o)},q.global)
}}))}
