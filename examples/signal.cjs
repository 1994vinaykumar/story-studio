'use strict'
// Optional narration and word timings can live beside this file. Times are seconds in the voice master.
const stops=a=>[
 ['Field',(x,y)=>{a.kite(x,y-91,.49);a.line(x,y,x,y-92)}],
 ['Mill',(x,y)=>a.mill(x,y,.39)],
 ['Tower',(x,y)=>a.tower(x,y,.32)],
 ['Orchard',(x,y)=>a.oranges(x,y,.41)],
 ['Port',(x,y)=>a.lightHouse(x,y,.47)]
]
module.exports=({words})=>{
 const at=words([{line:'One hill hides the harbor.',time:[.14,.45,1.14,1.54,1.76]},
   {line:'Can a relay solve that?',time:[2.58,2.86,3.02,3.49,3.81]},
   {line:'Five stations. Four gaps.',time:[5.15,5.62,6.45,7.37]}])
 return {
  captions:[[.14,2.36,'One hill hides the harbor.'],[2.58,4.35,'Can a relay solve that?'],[5.15,8,'Five stations. Four gaps.']],
  sound:[[0,'score',8,'GCeD','quiet']],
  shots:[
   {name:'Blocked sightline',to:at('Can'),focus:[479,346,110],scale:'map',
    sound:[[at('hides'),'knock',346,.035,-.24]],
    draw(a,q){a.relay(stops(a),q.ease(.38,at('hides')),{blocked:true})}},
   {name:'Raise the glass',to:4.98,focus:[401,326,213],scale:'close',
    sound:[[.69,'slide',.5]],
    draw(a,q){a.field();a.mill(1097,506,.92);a.actor(371,325,2.05,'maker',{...q.react(.04,0,1,-.11),instrument:true,scope:q.ease(.27,.89),len:154+89*q.ease(.81,1.4)})}},
   {name:'Count the links',to:8,scale:'overview',focus:[640,269,165],
    sound:[0,1,2,3].map(i=>[[45,55,66,76][i]/30,'chime',67+[0,4,7,12][i],.02,-.57+i*.36]),
    draw(a,q){a.relay(stops(a),Math.min(1,Math.max(0,(q.n-34)/42)),{count:true})}}
  ]}
}
