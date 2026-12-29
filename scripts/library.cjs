'use strict'
// One drawing per card. Each card is directly callable from draw(a,q), including when seeking.
const cards=[]
function add(section,id,name,tags,draw,code){
 if(cards.some(c=>c.id===id))throw Error('Duplicate card '+id)
 cards.push({section,id,name,tags,draw,code:code??'('+draw.toString()+')(a,q)'})
}
const cast=['guide','maker','scholar','grower','captain','rider','traveler','guest','artist','runner']
for(const [i,id] of cast.entries()){
 const options={dir:i%2?-1:1,tilt:i%2?.08:-.07,look:.71,smile:i%3?.96:.5}
 const x=options.dir===1?568:698
 add('Cast',id,id[0].toUpperCase()+id.slice(1),['ponytail bow female','hair bun bandana mill','curly glasses engineer','headband field','skipper uniform beard','cap scarf messenger','sun hat','curly hair','flower hair','green headband'][i],
  a=>a.actor(x,336,2.13,id,options),'a.actor('+x+',336,2.13,"'+id+'",'+JSON.stringify(options)+')')
}
function group(key,rows){for(const row of rows)add(key,...row)}
group('Acting',[
 ['shoulder','Lead a wave from the shoulder','turn roll sleeve greeting lift lag wrist shoulder rotation',(a,q)=>{
   const wave=q.pulse(.03,.57,1.37,1.96)
   a.walk('guide',515,515,666,1.11,0,2,{wave,look:.8,smile:.9})
 }],
 ['elbow','Bend to a fixed grip','shoulder elbow flex reach guide contact grip cuff wrist',(a,q)=>{
   const w=q.pulse(.03,.67,1.25,1.97)
   a.actor(435,295,1.81,'maker',{look:1,dy:.68,hand:[160,138],guide:[78,183],flex:.65,
    chestTurn:.68*w,shoulderLift:.53*w,lean:.08*w,hold:b=>b.key(0,0,1.2,.20)})
 }],
 ['balance','Full-body walk','stride hips torso planting toe heel shoulder', (a,q)=>a.walk('runner',347,907,642,1.04,q.u,6,{look:.84,smile:.94})],
 ['answer','From glance to gesture','presenter explain eyes timing weight shift anticipation follow through',(a,q)=>{
   a.walk('guide',461,461,655,1.05,0,2,a.present(q.n,2,34))
 }],
 ['throw','Underarm throw','toss ball release grip wind up follow through',(a,q)=>{
   const v=a.throwPose(q.n),r=a.throwPose(32)
   a.walk('maker',367,367,619,1,q.u,2,{...v,hold:v.attached?b=>b.dot(0,0,26,'#e44832',b.colors.ink,3):undefined})
   if(!v.attached)a.dot(...a.flight([367+r.weight+r.hand[0],210+r.drop+r.hand[1]],[975,517],q.n-32,27,172),26,'#e44832',a.colors.ink,3)
 }],
 ['leap','Crouch and land','jump stretch dog compression gravity landing',(a,q)=>a.hound(623,633,1.44,{jump:q.u,height:145,look:.55,tongue:.38})],
 ['look-back','Over the shoulder','turn dog eye tracking ear reaction',(a,q)=>{
   const v=q.pulse(.2,.66,1.21,1.92)
   a.hound(602,617,2,{look:1-2*v,tilt:.38*v,ear:.62*v,turn:.7-1.7*v})
 }],
 ['joined','Follow the forearm','wrist cuff wave elbow fingers joined', (a,q)=>a.actor(516,337,1.95,'guide',{hands:'joined',wave:q.ease(.1,1)})],
 ['rounded','Rounded sleeve','no hands mitten silhouette simple', (a,q)=>a.actor(516,337,1.95,'guide',{hands:'none',wave:q.ease(.1,1)})],
 ['footfall','From knee to heel','steps planted ankle sole swing counter walk', (a,q)=>a.walk('runner',330,950,653,1.14,q.u,6)],
 ['paws','Bending paws','animal trot dog bent legs feet knee', (a,q)=>a.hound(340,553,1.6,{walk:{distance:580,steps:6,progress:q.u}})],
 ['optical','Looking through glass','telescope sightline scope wink raise', (a,q)=>{a.field();a.actor(321,312,2.08,'guide',{instrument:true,scope:q.ease(0,.5),len:230})}],
 ['greeting','Returning a wave','two shots split response hand', (a,q)=>a.divide(1,()=>{a.field();a.actor(253,310,1.9,'guide',{wave:q.ease(0,.55)})},()=>{a.bay();a.actor(1020,325,1.9,'captain',{dir:-1,wave:q.ease(.4,1.1)})})],
 ['reveal','Notice and react','blink gaze expression eyes head delayed surprise',(a,q)=>{a.workshop();a.actor(486,342,2.29,'scholar',{...q.react(.3,-.4,.9,-.1),wow:q.pulse(.47,.63,1.54,1.87)})}],
 ['point','Point to a detail','index finger target explain gesture',a=>{a.field();a.actor(348,294,1.82,'grower',{point:true,dy:.6});a.gear(837,412,95,a.t)}],
 ['talk','Speaking face','mouth dialogue speech phoneme',a=>a.actor(634,350,2.58,'artist',{talk:.52+.42*Math.sin(a.t*19)})],
 ['grip','Hold a tool','contact grip continuous sleeve wrist cuff',a=>{a.actor(426,284,1.86,'maker',{hand:[181,93],hold:b=>b.key(0,0,1.35,.18)})}],
 ['perch','Support a small object','contact hand landing palm',a=>{const [x,y]=a.actor(914,315,1.69,'artist',{dir:-1,hand:[190,103],perch:true});a.finch(x-28,y-28.73,1.16)}],
 ['stride','Step between marks','walk full body shoes feet planted', (a,q)=>{a.field();a.walk('guide',244,1016,658,1.09,q.u,7)}],
 ['lineup','Introduce the team','ensemble cast panels roster', (a,q)=>a.lineup(['guide','maker','scholar','grower','captain'],q.u)],
 ['wardrobe','Costume variation','suit clothing palette outfit',a=>a.actor(591,348,2.14,{base:'guide',coat:'#a03544',shade:'#662345',trim:'#a1dfd9',hair:'#24223a'})]
])
group('Cast',[
 ['sovereign','Travelling monarch','king hero crown ruby tilak moustache warm full body',a=>a.perform(640,671,1.27,'sovereign',{heart:1,mood:'relieved'})],
 ['guardian','Keeper of the gates','royal guardian spire silhouette firm open palm stop',a=>a.perform(640,666,1.26,'guardian',{dir:-1,palm:1,mood:'firm'})],
 ['sage','Elder with a topknot','sage white bun soft beard smile teal',a=>a.perform(640,663,1.31,'sage',{offer:1,mood:'relieved',look:.9})],
 ['companion','Little companion','dog pup ears cream muzzle animal stand',a=>a.hound(602,639,2.39,{tilt:-.23,tongue:.68})],
 ['angles','Turn the head','face front profile three quarter beard moustache',a=>[0,.5,1].forEach((turn,i)=>a.at(220+i*417,410,1.84,0,()=>a.head('sovereign',{turn,look:turn,style:{beard:'round'}})))],
 ['moods','Five expressions','face emotion neutral concerned firm surprised relieved',a=>['neutral','concerned','firm','surprised','relieved'].forEach((mood,i)=>a.at(140+i*250,374,1.19,0,()=>a.head('sovereign',{mood,turn:.36})))],
 ['harness','Harnessed horse','bridle reins gallop riderless',a=>a.horse(650,608,1.17,{harness:true})]
])
group('Acting',[
 ['request','Appeal then pledge','palm up hand heart shoulder sleeve gesture',(a,q)=>{const v=q.ease(.88,1.49);a.perform(634,662,1.33,'sovereign',{offer:q.ease(0,.54)*(1-v),heart:v,mood:'concerned',look:1})}],
 ['halt','A firm answer','stop palm no head shake brows',(a,q)=>a.perform(620,656,1.26,'guardian',{palm:q.ease(.08,.65),tilt:.058*Math.sin(q.s*8)*q.pulse(.22,.44,1.23,1.55),look:1,mood:'firm'})],
 ['listen','Listen and settle','dog look up tilt ears tongue sit blink animal',(a,q)=>{const u=q.ease(.14,.6);a.hound(590,630,2.23,{ear:1-u,dy:-q.ease(0,.14),tilt:-.45*u,tongue:u,sit:q.ease(.88,1.5),look:.86})}],
 ['return-look','Find each other','dog eye contact eyeline glance reaction tilt',(a,q)=>{a.perform(760,641,1.23,'sovereign',{dir:-1,...q.react(.15,0,1,1,.29)});a.hound(447,641,1.37,{tilt:-.45*q.ease(.57,1.15),dy:-q.ease(.4,.52),look:1})}],
 ['comfort','Settle under a hand','dog contact palm touch pet wrist hold',(a,q)=>{const reach=q.ease(.07,.93),settle=q.ease(.96,1.36),dog=a.hound(480,645,1,{tilt:-.33+.28*reach,ear:settle,settle,blink:settle});a.perform(752,647,1.16,'sovereign',{dir:-1,reach,lean:42*reach,drop:45*reach,tilt:.26,dy:1,look:.85,touch:dog.crown})}],
 ['trot','Travelling companions','dog walk planted foot paw steps trot ground',(a,q)=>{a.field();const walk={distance:371,progress:q.u,steps:9};a.perform(555,653,1.23,'sovereign',{walk,look:.9});a.hound(244,653,1.16,{walk:{...walk,steps:13},tilt:-.28,tongue:.4})}]
])

group('Places',[
 ['workshop','Inventor’s room','interior desk technology jars',a=>{a.workshop();a.bench()}],
 ['bay','Fishing harbor','boats water town shore coast port',a=>a.bay()],
 ['field','Wildflower meadow','hill nature field sun daytime',a=>a.field()],
 ['village','Hillside village','homes town roofs houses',a=>{a.distant();a.village(569,541,1.18)}],
 ['pasture','Winding hills','landscape ridge distant sky',a=>{a.sky();a.hill(491,236,2);a.hill(944,161,2,'#9aca5a','#4e9e5d',1)}],
 ['mill','Windmill','landmark mechanism',a=>{a.field();a.mill(631,596,1.35)}],
 ['orchard','Orange trees','fruit plants garden',a=>{a.field();a.oranges(388,568,1.1);a.oranges(844,622,1.54)}],
 ['tower','Signal station','semaphore relay arms lookout',a=>{a.field();a.tower(636,638,1.17,.25)}],
 ['beacon','Lighthouse','signal coastal harbor island',a=>{a.field();a.lightHouse(650,607,1.86)}],
 ['water','Shimmering sea','waves ocean shore',a=>{a.sky();a.water(282)}],
 ['pier','Wooden pier','ropes bollards mooring dock',a=>{a.bay();a.cam(640,495,1.4,()=>a.pier())}],
 ['forest','Tree line','bush pine evergreen',a=>{a.field();a.rep(9,i=>{a.pine(i*153,577,1.6+a.rand(i));a.bush(i*150,634,1.7)})}],
 ['table','Timber surface','wood desk tabletop plank',a=>a.plank()]
])
group('Action',[
 ['radio','Radio exchange','technology receiver transmitter signal morse code pulses',(a,q)=>{a.radio(q,320);a.radio(q,960,true,[22,34,58])}],
 ['wind','Sudden gust','windsock weather leaves speed', (a,q)=>a.sock(q.u)],
 ['skiff','Passenger ferry','boat steam transport sailing',a=>{a.distant();a.ferry(640,573,1.45)}],
 ['passengers','Crowd by the rail','boat passengers ensemble reaction', (a,q)=>a.passengers(q.u)],
 ['hoof','Hoof contact','horse gallop legs road run',a=>a.gallop('hooves')],
 ['ride','Rider close-up','horse moving scarf profile',a=>a.gallop('rider')],
 ['race','Horse in motion','gallop rider road tracking running',a=>a.gallop('wide')],
 ['mail','Pack a letter','messenger bag saddle envelope', (a,q)=>a.bag(q.u*.79)],
 ['levers','Pull the lever','gear grip machinery pulley ropes',(a,q)=>a.levers(q.u)],
 ['signal','Moving arms','semaphore machine signal rotation',a=>{a.sky();a.signal(640,369,2.33,-1.53,1.12,.25*Math.sin(a.t*3))}],
 ['insect','Ladybird in grass','bug leaf macro blink',(a,q)=>a.bug(q.u)],
 ['flight','Clockwork flight','bird wing spring animal finch',a=>a.finch(640,530,1.89,{fly:1,chirp:.6})],
 ['gull','Seabird','animal sky flap flying',a=>{a.sky();a.gull(641,361,6.7)}]
])
group('Props',[
 ['dock','Destination board','sign gull perch ropes nod bird swinging text',a=>a.dockSign('NORTH PIER')],
 ['goal','Finish line','kite crowd bunting flag fans race', (a,q)=>a.finish(q.u,'FINISH')],
 ['copy','Take the message','arm wrist grab insert paper envelope withdraw hand',(a,q)=>a.message(q.u,'CHANGE OF PLAN','WEST BEACH','ARCHIVE   /   03')],
 ['wipe','Pass behind a mast','turn transition occlude blocking foreground',(a,q)=>a.wipe(q.u,()=>{a.field();a.actor(545,366,1.8,'maker',{dir:-1})},()=>{a.bay();a.actor(545,366,1.8,'maker')})],
 ['handle','Carry together','heavy lifting shared grip prop hands contact',(a,q)=>{a.field();a.carry('guide','grower',640,500-168*q.ease(0,1.84),()=>a.envelope(0,0,.49))}],
 ['kite','Diamond kite','wind string ribbons sky',a=>{a.sky();a.kite(697,256,1.9)}],
 ['clock','Pocket watch','time countdown ticket antique',a=>{a.plank();a.clock(640,397,1.1,11,48,'FERRY',1)}],
 ['ticket','Printed ticket','pass sign editable text travel',a=>{a.plank();a.pass(644,355,1.78,'NORTH PIER','DAY PASS','12 : 00')}],
 ['sign','Painted sign','label text words board',a=>a.sign('ORCHARD',640,360,1.51)],
 ['letter','Message insert','note mail reveal editable text envelope',a=>{a.plank();a.envelope(636,363,1.7,-.055,true,'NEXT STOP','THE MILL')}],
 ['sealed','Wax seal','closed envelope letter clue',a=>a.envelope(639,356,1.78,.08)],
 ['pencil','Painted pencil','quill writing',a=>a.quill(312,499,3.3,1.12)],
 ['cog','Brass cog','gear wheel rotate engineering technology',a=>a.gear(640,362,284,a.t)],
 ['key','Winding key','turn lock unlock metal brass',a=>a.key(577,562,5.3,.34)],
 ['flags','Festival colors','bunting holiday race finish line',a=>{a.sky();a.bunting(0,228,1280,236,2.1)}],
 ['glass','Spyglass on stand','optics telescope tripod detail',a=>{a.bay();a.bench(600);a.telescopeAt(337,472,2.28,-.16)}],
 ['ring','Life ring','life preserver ferry safety',a=>a.ring(640,358,5.9)]
])
group('Direction',[
 ['framing','Leave room for the action','framing camera busy wide action shot pan lens dog tail feet margin',(a,q)=>{
   const v=a.framing([{camera:[640,360,1],focus:[[120,600,48],[1175,596,49]]}],'walk')
   a.cam(...v.cameras[0],()=>{
    a.rect(-200,-100,1680,980,'#c9eef0')
    a.rect(-200,520,1680,360,'#ffdfab')
    a.walk('runner',135,740,620,1.04,q.u,7,{look:.9})
    a.hound(495,622,1.13,{walk:{distance:605,progress:q.u,steps:8},look:.82,tongue:.53})
   })
 }],
 ['through','Telescope view','pov circular mask detail close-up',(a,q)=>a.through(()=>a.bug(q.u))],
 ['split','Two places at once','split screen contrast parallel reply',(a,q)=>a.divide(q.ease(.2,.83),()=>a.field(),()=>a.bay())],
 ['atlas','Move the finish','geography paper island map travel route',(a,q)=>a.atlas(['WEST','EAST'],q.u,true)],
 ['track','Follow a route','parallax map travel panorama stages',(a,q)=>a.travel([['Field',(x,y)=>a.kite(x,y-220,1)],['Mill',(x,y)=>a.mill(x,y,1.1)],['Orchard',(x,y)=>a.oranges(x,y,1)]],q.u)],
 ['relay','Count the gaps','sightline map signal communication teaching',(a,q)=>a.relay([['Field',(x,y)=>a.kite(x,y-66,.41)],['Mill',(x,y)=>a.mill(x,y,.41)],['Tower',(x,y)=>a.tower(x,y,.31)],['Port',(x,y)=>a.lightHouse(x,y,.44)]],q.u,{count:true,parcel:true})],
 ['route','Trace a path','connections graph travel diagram',(a,q)=>{a.rect(0,0,1280,720,'#163149');a.route([[140,386,'Start'],[485,186,'Exchange'],[800,414,'Relay'],[1115,264,'Finish']],q.u,{count:true})}],
 ['push','Push toward the clue','camera zoom framing', (a,q)=>a.cam(640,368,1+q.u,()=>{a.plank();a.envelope(640,368,1)})]
])
for(const [id,title,example,visual] of [
 ['score','Underscore',[0,'score',5,'GeCD','waltz',1],'flight'],
 ['chime','Arrival chime',[.1,'chime',74,.018,.2],'letter'],
 ['note','Plucked note',[0,'note',67,.013,0,'pl',1],'key'],
 ['tune','Short melody',[0,'tune',.3,[[0,67,1],[1,72,2]]],'ring'],
 ['hooves','Ground contacts',[0,'hooves',2],'hoof'],
 ['knock','Wood tap',[.2,'knock',330,.03,-.1],'table'],
 ['tick','Clock tick',[.1,'tick',.3],'clock'],
 ['gear','Ratchet',[.1,'gear'],'levers'],
 ['waves','Waves on shore',[0,'waves',4],'water'],
 ['slide','Optical extension',[.2,'slide',.53],'glass'],
 ['swish','Pass by',[.2,'swish',.43,.008],'track'],
 ['bird','Two-note chirp',[.1,'bird',.22],'gull'],
 ['bend','Pitch glide',[.1,'bend',320,880,.3,.013],'cog'],
 ['air','Filtered wind',[0,'air',1.5,.006,230,1300,.2,5],'wind'],
 ['whistle','Ferry horn',[0,'whistle'],'skiff']
])add('Sound','fx-'+id,title,'audio stereo music effects '+visual,cards.find(c=>c.id===visual).draw,'sound: ['+JSON.stringify(example)+']')
function get(id){const c=cards.find(x=>x.id===id);if(!c)throw RangeError('Unknown card '+id);return c}
function search(s=''){const terms=s.trim().toLowerCase().split(/\s+/);return cards.filter(c=>terms.every(t=>[c.section,c.id,c.name,c.tags].join(' ').toLowerCase().includes(t)))}
function play(id,a,q){return get(id).draw(a,q)}
module.exports={cards,get,search,play}
if(require.main===module){
 const [cmd,...xs]=process.argv.slice(2)
 if(cmd==='--code')console.log(get(xs[0]).code)
 else if(cmd==='--show')console.log(JSON.stringify(get(xs[0]),null,2))
 else console.log(search(process.argv.slice(2).join(' ')).map(x=>[x.id,x.section,x.name].join('  ·  ')).join('\n'))
}
