'use strict'
// 7.5-second sample of cutting on words. Supply your own trimmed voice separately.
// Start cues are measured from this clip's zero, including the first pause.
module.exports=({words})=>{
 const at=words([{line:'In twelve minutes, this boat will leave the harbor.',time:[.65,.77,1.13,1.89,2.07,2.27,2.47,2.71,2.91]},
  {line:'And every single person on board is going to the wrong beach.',time:[3.63,3.75,4.23,4.61,5.01,5.17,5.49,5.73,6.01,6.19,6.31,6.65]}])
 return {
  captions:[[.65,3.52,'In twelve minutes, this boat will leave the harbor.'],[3.63,5.47,'And every single person on board'],[5.49,7.46,'is going to the wrong beach.']],
  sound:[[1.68,'score',5.82,'GeCD','waltz'],[1.8,'waves',5.4]],
  shots:[
   {name:'The deadline',to:at('this')-.22,scale:'insert',focus:[[392,377,264],[919,397,180]],
    sound:[[.018,'tick',-.3],[1.018,'tick',-.3]],
    camera:q=>[640,360,1.05-.05*q.u],
    draw(a,q){a.plank();a.pass(906,398,.93,'EAST BEACH','ISLAND FERRY','DEPARTS 12 : 00');a.clock(395,379,1.09,11,48,'HARBOR',q.ease(.21,1.12));a.quill(821,648,1.1,1.31)}},
   {name:'The ferry',to:at('And'),scale:'wide',focus:[707,382,208],
    sound:[[.13,'whistle'],[.95,'bird',-.39]],
    camera:q=>[716-76*q.u,365+12*q.u,1.22-.22*q.u],
    draw(a,q){a.bay(166-94*q.u);a.ferry(730,577,1.17);a.pier();a.gull(1423-574*q.s,169+38*Math.sin(a.t*3),1.44,-1)}},
   {name:'The passengers',to:at('going')+.07,scale:'medium',focus:q=>[854-240*q.u,281,123],
    draw(a,q){a.passengers(q.u)}},
   {name:'The destination',to:7.5,scale:'detail',focus:[625,423,173],
    sound:[[.06,'knock',324,.025,.22],[.75,'bird',.16]],draw(a){a.dockSign('EAST BEACH')}}
  ]}
}
