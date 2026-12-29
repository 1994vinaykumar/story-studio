'use strict'
// Art is evaluated on a shared HD canvas. Frame-local functions never retain pose state.
const flow=require('./moving.cjs')
const joint=require('./joints.cjs')
const fs=require('node:fs')
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas')
const clamp=x=>Math.min(1,Math.max(0,x))
const {lids,beat,stride}=require('./motion.cjs')
function makeStage(portrait){
const width=portrait?720:1280,height=portrait?1280:720
const c=createCanvas(width*1.5,height*1.5),g=c.getContext('2d')
g.scale(1.5,1.5);g.lineJoin=g.lineCap='round'
function font(alias,custom,choices){
 const file=custom||choices.find(p=>fs.existsSync(p))
 if(file&&!GlobalFonts.registerFromPath(file,alias)&&custom)throw Error('Cannot open font '+file)
}
font('Round',process.env.STUDIO_FONT,['/System/Library/Fonts/Avenir Next.ttc','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'])
font('Narrow',process.env.STUDIO_CONDENSED,['/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'])
const {sin,cos,PI:pi,atan2,sqrt,abs,floor}=Math,tw=pi*2
const A='#f7b970',K='#19293b',D='#193d56',W='#fffaf0',P='#fff2d4',Y='#ffbd29',H='#ffe788',R='#e73929',V='#aa2835',B='#237bb2',T='#078981',M='#75dcd6',O='#914432',J='#462836',F='#ffcc96',Z='#ed9767'
const minmax=x=>Math.min(1,Math.max(x,0)),mix=(a,b,x)=>a+(b-a)*x
const rand=n=>{let k=sin(n*75.345+78)*23463.755;return k-floor(k)}
const rep=(n,f)=>{for(let i=0;i<n;i++)f(i)},both=f=>{f(-1);f(1)}

function local(fn){g.save();try{fn()}finally{g.restore()}}
function at(x,y,k,a,fn,sy=k){if(!k||!sy)return;local(()=>{g.translate(x,y);if(a)g.rotate(a);g.scale(k,sy);fn()})}
function flip(d,fn){at(0,0,d,0,fn,1)}
function cam(x,y,z,f){at(width/2,height/2,z,0,()=>at(-x,-y,1,0,f))}
function fade(v,f){if(v<=0)return;local(()=>{g.globalAlpha*=Math.min(1,v);f()})}
function grad(y,h,...cs){const a=g.createLinearGradient(0,y,0,y+h);cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a}
function paint(a,f,k,w){if(f){g.fillStyle=f;g.fill(a)}if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke(a)}}
function path(d,f,k=null,w=3){paint(new Path2D(d),f,k,w)}
function pen(d,k=K,w=3){path(d,null,k,w)}
function line(x,y,X,U,k=K,w=3){g.beginPath();g.moveTo(x,y);g.lineTo(X,U);g.strokeStyle=k;g.lineWidth=w;g.stroke()}
function ell(x,y,rx,ry,f,k=null,w=3){if(rx<=0||ry<=0)return;let a=new Path2D();a.ellipse(x,y,rx,ry,0,0,tw);paint(a,f,k,w)}
function dot(x,y,r,...args){ell(x,y,r,r,...args)}
function rect(x,y,w,h,f,r=0,k=null,a=3){if(!r&&!k){g.fillStyle=f;g.fillRect(x,y,w,h);return}let q=new Path2D();q.roundRect(x,y,w,h,r);paint(q,f,k,a)}
function mask(d,fn){local(()=>{g.clip(typeof d==='string'?new Path2D(d):d);fn()})}
function clip(x,y,w,h,r,fn){let a=new Path2D();a.roundRect(x,y,w,h,r);mask(a,fn)}
function circ(x,y,r,fn){let a=new Path2D();a.arc(x,y,r,0,tw);mask(a,fn)}
function title(v,x,y,h,col=K,w=1100,font='Round',align='center'){g.textAlign=align;g.textBaseline='middle';g.font='bold '+h+'px '+font+', sans-serif';g.fillStyle=col;g.fillText(String(v),x,y+1,w)}
function spark(x,y,z,col=W){at(x,y,z/10,0,()=>path('M0 -13 Q1 -1 10 0Q1 1 0 13Q-1 1 -10 0Q-1 -1 0 -13Z',col))}
function poly(pts,f,k,w){path('M'+pts.map(q=>q.join(' ')).join('L')+'Z',f,k,w)}

const presets=[
 ['#efad79','#b65943','#532331','#8c3b30','#067f80','#075165','#ffbf25'],
 ['#f4bb85','#bb6445','#612d28','#a55335','#c74230','#882636','#ffe3aa'],
 ['#9d523f','#672d2c','#201e34','#4b3142','#345b8f','#244263','#ffba36'],
 ['#c88055','#944534','#4a2230','#793033','#4e8b5c','#2f6456','#e2ce64'],
 ['#e89d67','#ac4c37','#3a2631','#7b3c32','#234a67','#102e45','#f8ecd1'],
 ['#f9bf89','#c47650','#47222a','#963e28','#116095','#143a62','#ffbd26'],
 ['#f1b885','#b45243','#aa4c28','#e7843d','#2e839e','#156182','#ffda70'],
 ['#99503b','#642b2d','#241a2d','#583348','#ca4835','#913130','#8fdfe4'],
 ['#e9a570','#c37958','#442135','#7a3942','#875d9e','#5e4478','#ffbc83'],
 ['#a9644d','#6e3835','#322130','#70343d','#2e8f62','#147153','#efce6e']]

const styleKeys=['skin','shadow','hair','highlight','coat','shade','trim']
const names=['guide','maker','scholar','grower','captain','rider','traveler','guest','artist','runner']
function rig(key=0,wardrobe={}){
 const obj=typeof key==='object'?key:wardrobe[key]??{base:key}
 const base=obj.base??0, id=typeof base==='number'?base:names.indexOf(base)
 if(!Number.isInteger(id)||!presets[id])throw RangeError('Unknown performer '+base)
 return {id,colors:styleKeys.map((k,i)=>obj[k]??presets[id][i]),costume:obj.costume}
}
// Single hand solution for the foreground sleeve, prop and fingers. Coordinates relative to the face.
function pose(opt={}){
 const {wave=0,reach=0,scope=0,point=false,hand}=opt
 const raise=clamp(wave)**2*(3-2*clamp(wave)),a=Math.sin((opt.time??0)*9.2)
 const [hx,hy]=hand??(point?[166,101]:[89+raise*(42+20*a)+reach*47+scope*105,206-raise*(215+7*Math.cos((opt.time??0)*8))-reach*74-scope*191])
 if(flow.current(opt)&&flow.free(opt)&&!opt.elbow){
  const {end:[hx,hy],elbow,angle}=flow.gesture(opt)
  return {hx,hy,elbow,angle,open:opt.open??raise>.42}
 }
 const swing=opt.swing??0
 const free=!hand&&!point&&!opt.hold&&!opt.instrument&&!opt.perch&&!reach&&!scope
 const shift=free?swing*(1-raise):0
 return {hx:hx+shift*51,hy:hy-12*shift**2+(flow.current(opt)&&!hand&&!point&&!scope&&!opt.hold&&!opt.instrument&&!opt.perch?(18+1.65*sin((opt.time??0)*3+1))*(1-clamp(reach)):0),angle:opt.angle??raise*(.18+a*.36),open:opt.open??raise>.42,
  elbow:opt.elbow??(point?[97,167]:[113+shift*28+49*raise+35*scope,178-59*raise-26*scope])}
}
function anchor(x,y,z,o){
 const {hx,hy}=pose(o)
 return [x+(o.dir??1)*z*hx,y+z*hy]
}
function frame(n=0,wardrobe={}){
 if(!Number.isSafeInteger(n)||n<0)throw RangeError('Expected a nonnegative frame index')
 const t=n/30,cast=presets.slice()
const lin=(a,b,x=t)=>minmax((x-a)/(b-a)),sm=(a,b,x=t)=>{const r=lin(a,b,x);return r*r*(3-2*r)},out=(a,b,x=t)=>1-(1-lin(a,b,x))**3
const pop=(a,b,x=t)=>{let r=lin(a,b,x)-1;return 1+2.4*r*r*r+1.4*r*r}
function cloud(x,y,z){at(x,y,z,0,()=>{
 path('M-240 0Q-221 -14 -171 -13Q-153 -49 -112 -38Q-85 -114 -25 -92Q18 -84 26 -58Q63 -79 99 -33Q151 -36 165 -13Q221 -11 234 0Z','#fffdee')
 path('M-220 0Q-207 -8 -155 -4Q-124 -40 -84 -23Q-20 -51 27 -21Q78 -28 85 -12Q117 -21 165 0Z','#ffe8c7')
 rect(-110,7,180,4,'#fffbe6',2)
})}
function sky(a=0){
 rect(-400,-420,2100,1600,grad(-15,520,'#4fbde8','#8be0f2','#fff1c7'))
 for(let i=0;i<6;i++){let x=(((i*411-t*6-a*.04+3000)%2350)+2350)%2350-437
 cloud(x,107+rand(i*3)*190,.43+rand(i+91)*.73)}
}
function gull(x,y,z,d=1){
 at(x,y,z,0,()=>flip(d,()=>{
 let a=sin(t*4.8+y*.015)*.67
 both(j=>at(0,0,j,a*j,()=>{path('M-2 0Q24 -31 61 -19Q39 -18 7 8Z',W,D,2);path('M39 -19L62 -20L44 -14Z',D)},1))
 path('M-26 4L-6 0Q16 -5 22 3L33 6L21 7Q11 18 -15 9L-28 9Z',W,D,1.8);dot(16,2,1.6,K)
 }))
}
function water(y,shift=0){
 rect(-400,y,2150,1100,grad(y,700-y+110,'#23bec7','#159cad','#156786'))
 for(let i=0;i<130;i++){
 const f=rand(i+100),v=y+Math.pow(f,1.72)*(850-y),x=(rand(7*i+1)*2000+sin(1.07*t+i)*18+80-shift*.14)%2000-260
 line(x,v,x+(14+rand(i*11)*103)*(.26+f),v+sin(i),i%4?'#acf2df88':'#0c79a869',1+f*3)
 if(i%6===0)spark(x+27,v,Math.max(0,5*sin(t*3+i)),W)
 }
}
function hill(x,y,z,f='#75b6ac',side='#529fa3',edge=0){
 at(x,y,z,0,()=>{
 path('M-431 218Q-347 177 -273 117L-209 93Q-177 57 -135 62L-80 15Q-47 2 0 0Q93 -6 145 70Q233 91 271 155L434 228V300H-431Z',f)
 path('M-40 11L4 1Q96 -4 145 69L181 80L242 148L305 189L334 246L72 229L92 150L68 161L67 123L11 100L22 70L-12 46L2 28Z',side)
 if(edge)rep(12,i=>{let j=i*13;line(6+j,64+j*.6,32+j,101+j*.6,'#e4dab452',3)})
 })
}
function pine(x,y,z,f='#287362'){
 at(x,y,z,.018*sin(t*2+x),()=>{
 line(0,-75,0,0,'#584038',6)
 path('M0 -162Q19 -126 21 -53Q24 -13 0 -16Q-21 -17 -18 -62Q-13 -134 0 -162Z',f)
 path('M0 -155Q19 -103 9 -61Q10 -35 -11 -24Q-28 -67 0 -155Z','#bcdc5b46')
 })
}
function bush(x,y,z,f='#23836a',c='#5fb95d'){
 at(x,y,z,0,()=>{rep(8,i=>{let a=i*18-66,b=rand(i)*24-30
 dot(a,b,23+rand(i+98)*18,f);dot(a-3,b-14,19,c)})
 rep(13,i=>{let a=rand(i+38)*155-75,h=rand(i+62)*51-55;line(a,h,a+6,h-4,'#ffffa54f',5)})
 })
}
function house(x,y,z,seed=9){
 const col=['#fff2cf','#ffd88e','#fff7dc','#efad7a'][seed%4]
 at(x,y,z,0,()=>{
 rect(-45,-114,87,115,col)
 path('M42 -114L73 -152L96 -114V0H42Z','#cb8663')
 rect(-37,-161,14,56,O)
 path('M-56 -114L-27 -153H77L49 -114Z',seed%2?'#d35441':'#ed7c42')
 pen('M-56 -113H49L73 -151L103 -112',O,6)
 rect(-45,-112,87,12,'#b061412f')
 rep(2,j=>rep(3,i=>{let a=i*26-37,b=j*48-92;rect(a,b,13,23,D,2);rect(a-5,b-1,5,23,T);rect(a+15,b-1,5,23,T);rect(a-3,b+23,20,4,W)}))
 rect(64,-75,16,25,O,2)
 })
}
function lightHouse(x,y,z){
 at(x,y,z,0,()=>{
 path('M-53 0L-29 -199H29L53 0Z',P,K,3)
 path('M-42 -83L-36 -130H36L42 -83Z',R)
 path('M6 0L12 -192H28L52 0Z','#984b4940')
 rect(-43,-224,86,46,M,2,K,5);rect(-56,-192,112,12,D,3);rect(-11,-43,22,43,D,9);dot(0,-153,8,T)
 path('M-56 -226L0 -263L56 -226Z',R,K,3);line(0,-263,0,-279,K,4)
 rep(4,i=>line(-38+26*i,-224,-38+26*i,-191,K,4))
 })
}
function village(x,y,z){
 at(x,y,z,0,()=>{
 clip(-980,-700,1410,718,0,()=>hill(-190,-342,1.67,'#8fc991','#69b88b'))
 rep(21,i=>{let a=i*48-676,h=-7-210*rand(1+i*2)
 if(i%2)pine(a-25,h+5,.99)
 house(a,h,.59+rand(i+23)*.66,i)})
 rep(15,i=>house(i*65-680,3,.64+rand(i+33)*.54,i+4))
 rect(-690,-18,1011,28,'#bd8261')
 path('M300 -24Q352 -41 418 -16L506 14H300Z','#ac805b')
 lightHouse(329,-26,1.08)
 })
}
function distant(x=0){
 sky(x);hill(490-x*.08,241,1.8,'#90c8c3','#60aeb3')
 hill(960-x*.09,307,1.16);hill(50-x*.11,292,1.15)
 water(437,x)
}
function bay(x=0){
 distant(x);village(364-x*.27,454,.92)
 gull(847+((t*45)%660)-x*.2,135+25*sin(t*1.9),.65,1)
 gull(963+((t*35)%540)-x*.21,162+19*cos(t*1.3),.46,1)
}
function grass(x,y,z){
 at(x,y,z,0,()=>{const v=sin(3*t+x)
 for(let i=-2;i<3;i++)at(i*4,0,.58+.32*sin(i*4+1),.25*i+.12*v,()=>path('M-3 0Q-9 -21 -2 -43Q-1 -15 7 0Z',i%2?'#6ca748':'#89bb50'))})
}
function field(a=0){
 distant(a)
 path('M-300 438Q130 293 522 423Q790 342 933 482L1500 474V890H-300Z','#91c65b')
 path('M-300 588Q701 381 1700 540V910H-300Z','#bedb6b')
 rep(32,i=>{let x=((i*161+50000-a*.75)%1840+1840)%1840-220,y=586+rand(i+2)*208;grass(x,y,.6+.62*rand(i));if(i%3)dot(x+8,y-27,5, i%2?W:Y)})
}
function leaf(x,y,a,z,f=T){
 at(x,y,z,a,()=>{path('M-40 -1 Q-4 -29 41 0Q0 30 -40 -1Z',f);line(-32,0,16,0,'#ebf49088',2)})
}
function flutter(x,y,z,col=R,dir=1){
 at(x,y,z,0,()=>flip(dir,()=>{
 let a=15*sin(6*t+y),d=11*cos(t*5+x)
 path('M0 0 Q39 '+a+' 88 '+d+'L138 '+(a-7)+'L102 '+(a+24)+'L137 '+(a+51)+'Q70 '+(57+d)+' 0 53Z',col,K,2)
 path('M0 0L23 '+(a*.6)+'L26 '+(55+a*.4)+'L0 54Z','#572a3937')
 }))
}
function bunting(x,y,X,Y,k=1){
 function pt(v){return [mix(x,X,v),mix(y,Y,v)+k*228*v*(1-v)]}
 for(let i=0;i<16;i++){let [a,b]=pt(i/16),[c,d]=pt((i+1)/16)
 line(a,b,c,d,D,3*k)
 poly([[a,b],[c-6*k,d],[(a+c)/2+k*(18+sin(i+t*4)*11),b+50*k]],[R,Y,W,T,'#ff8542'][i%5])}
}


function eye(x,y,d,look,dy,open,brow,col,far,glasses){
 at(x,y,far?.84:1,d*.025,()=>{
 at(0,-24-brow*8,1,d*brow*.29,()=>pen('M-15 1 Q-4 -7 13 -2',col,5.2))
 if(open<.13){pen('M-13 0Q0 9 14 0',K,4.1);return}
 at(0,0,1,0,()=>{
 const rim='M-17 2Q-12 -22 6 -17Q18 -15 17 7Q13 19 -3 17Q-16 16 -17 2Z'
 path(rim,W);mask(rim,()=>{
 const X=look*7.55+2,Y=dy*5.8
 ell(X,Y,11.8,15,'#49252a',K,2.4);ell(X+1,Y-1,8.2,12,'#161728')
 dot(X+4,Y-6,3.65,'white');dot(X-4,Y+6,1.8,'#f8c87c')
 })
 pen('M-19 2Q-11 -21 5 -17Q15 -15 17 3',K,3.9)
 if(d<0)pen('M-16 -1L-22 -7',K,2.7)
 },open)
 if(glasses)dot(0,2,25,'#e5fff521',K,4)
 })
}
function face(j,x,y,z,dir,opt={}){
 const [skin,bl,hair,light,coat,shade,trim]=cast[j]
 const {look=.75,dy=0,smile=.8,wow=0,tilt=0,brow=0,blink=0,wind=0,wink=false}=opt
 const mill=j===1,leo=j===4,lead=j===0,horse=j===5
 at(x,y,z,tilt,()=>flip(dir,()=>{
 if(lead||mill){
 at(-61,-45,1,.12*sin(t*3.8)-.21*wind,()=>{
 if(mill){dot(-22,11,52,hair,K,4);dot(-36,4,33,light);pen('M-63 -12Q-34 -32 -25 9',hair,4)}
 else{
 path('M6 -12Q-66 -40 -74 43Q-79 106 -132 90Q-101 142 -42 108Q8 77 -5 31Z',hair,K,4)
 path('M-10 1Q-51 -15 -62 42T-94 97Q-60 92 -51 56Q-41 18 -9 13Z',light)
 pen('M-37 54Q-47 103 -99 110','#bd5d37',3)
 }
 pen('M-11 -14Q-30 7 -14 18',trim,17)
 })
 }
 path('M-87 35Q-110 -67 -54 -86Q9 -124 68 -57Q94 -24 63 43L31 56H-66Z',hair,K,4)
 if(j===2||j===3||j===7||j===9)rep(9,i=>{let a=i*.35;dot(-73*cos(a),-28-45*sin(a),28+i%3*5,hair)})
 path('M-69 -22 Q-48 -92 34 -69Q76 -56 72 -3Q89 54 35 76Q-4 95 -52 53Q-75 34 -69 -22Z',skin,K,3.8)
 path('M-60 6Q-39 58 13 70Q44 78 61 53Q25 104 -27 68Q-62 45 -60 6Z',bl)
 ell(-66,17,18,22,skin,K,3);pen('M-74 18Q-71 7 -63 16L-67 22',bl,3.6)
 if(lead||mill){dot(-67,37,7,Y,K,2);dot(-69,35,2,W)}
 if(lead){
 path('M-80 9Q-113 -62 -48 -91Q3 -116 56 -78Q82 -59 77 -16Q48 -20 22 -56Q10 -29 -26 -26L-13 -40Q-39 -28 -49 -10Q-58 3 -59 23L-67 1Z',hair,K,4)
 path('M-69 -28Q-41 -78 7 -69Q-11 -63 -34 -52L-13 -58Q-39 -41 -69 -28Z',light)
 pen('M44 -67Q63 -54 65 -37',light,6)
 pen('M-79 -14Q-80 -94 6 -94Q41 -94 63 -70',K,18)
 pen('M-79 -14Q-80 -94 6 -94Q41 -94 63 -70',trim,13)
 at(-59,-74,1,-.37,()=>{path('M-6 0Q-56 -37 -54 -6Q-59 25 -6 7Q50 27 39 -1Q42 -27 -6 0Z',trim,K,3);dot(-7,2,9,'#ed7731',K,2)})
 }else if(mill){
 path('M-77 4Q-72 -96 -8 -82Q61 -94 80 -31Q39 -24 11 -55Q-21 -16 -55 -15L-56 14Z',hair,K,4)
 path('M-87 -6Q-88 -113 0 -109Q65 -111 82 -33Q12 -76 -87 -6Z','#ef5736',K,4)
 rep(6,i=>dot(-65+i*23,-53-27*sin(i*.52),4,P))
 }else{
 path('M-76 -12Q-101 -60 -36 -78Q29 -111 69 -51L76 -24Q38 -24 28 -39Q18 -21 -4 -25L4 -38Q-25 -27 -55 -17L-54 16L-64 8Z',hair,K,4)
 if(j===6){path('M-104 -45L-85 -87Q-78 -117 -15 -108Q45 -104 64 -64L105 -48L122 -36Q68 -20 -104 -45Z',Y,K,4);pen('M-87 -72Q13 -64 69 -62',R,14)}
 if(j===8){at(-47,-59,1,-.4,()=>{both(d=>ell(17*d,0,15,22,M,K,3));dot(0,0,9,Y,K,2)})}
 if(j===9){pen('M-76 -49Q-6 -82 90 -31',T,18)}
 if(leo||horse){
 path('M-70 -42Q-133 -95 -41 -108Q39 -136 88 -96Q114 -66 72 -49Z',leo?W:R,K,4)
 path('M-72 -56Q5 -83 74 -63L76 -42Q15 -62 -73 -34Z',K)
 path('M-16 -46Q56 -56 110 -31Q107 -12 51 -27L3 -38Z',D,K,4)
 pen('M-53 -54Q3 -72 69 -57',Y,3)
 if(leo){dot(26,-83,16,K);pen('M26 -93V-74M16 -82Q23 -67 36 -82M19 -86H33',Y,3)}
 }else if(j===3){pen('M-87 -49Q-3 -84 79 -49','#ad571f',24);pen('M-95 -38Q-5 -59 91 -42',Y,19)}
 }
 ell(-34,26,16,6,'#eb6b626b');ell(61,23,10,5,'#e6695266')
 const opened=1-blink
 eye(-17,1,-1,look,dy,wink?.02:opened,brow,hair,false,j===2)
 eye(48,-1,1,look,dy,opened,brow*.75,hair,true,j===2)
 if(j===2)pen('M7 0Q16 -8 27 0',K,3)
 pen('M22 7Q24 16 30 20Q30 24 21 24',bl,3.4)
 if(!leo)for(let i=0;i<4;i++)dot(-40+8*i,22+3*(i%2),1.6,bl)
 at(17,46,1,-.06,()=>{
 if(opt.talk!=null){let h=clamp(opt.talk)*11;if(h<1)pen('M-12 0Q0 6 12 0',K,3);else{ell(0,2,10+h*.51,h,'#712736',K,2);ell(0,h*.6+1,7,h*.34,'#fc807c')}}
 else if(wow>.42){ell(0,2,7+wow*4,6+wow*8,'#762c33',K,2.5);ell(0,7,5,3,'#fa8675')}
 else if(smile>.68){
 path('M-20 -3Q0 2 19 -6Q16 17 1 16Q-14 16 -20 -3Z','#642535',K,2.8)
 path('M-15 -1Q1 3 16 -4Q7 6 -10 4Z',W)
 path('M-8 12Q-1 5 9 11Q4 18 -8 12Z','#f47f74')
 }else pen('M-15 0Q0 '+(smile*17)+' 14 -3',K,3.3)
 })
 if(leo){
 path('M-63 20Q-41 60 -6 63Q39 79 71 35Q71 75 22 90Q-47 86 -63 20Z',hair,K,3)
 path('M21 30Q4 22 -4 32L-22 40Q-1 52 21 38Q42 51 61 36Q46 41 40 31Q32 25 21 30Z',hair)
 pen('M-8 70L0 75M6 71L11 75',light,3)
 }
 }))
}
// Upper body poses share local hand coordinates with the props.
function palm(x,y,a,j,open=0,dir=1){
 const skin=cast[j][0]
 at(x,y,1,a,()=>flip(dir,()=>{
 if(open){
 path('M-13 8L-21 -4 Q-27 -13 -21 -14L-13 -9L-17 -28Q-16 -34 -10 -31L-5 -16L-6 -38Q-3 -43 2 -38L4 -18L8 -35Q11 -39 15 -34L12 -13L20 -25Q27 -26 25 -18L16 6Q11 15 0 15Q-10 15 -13 8Z',skin,K,2.6)
 pen('M-12 -7Q-6 -7 -5 -2',Z,2)
 }else{ell(0,0,16,13,skin,K,3);pen('M-6 4L-4 9M1 5L3 10',cast[j][1],2.3)}
 }))
}
function sleeve(j,x,y,m,h,X,U,width=35){
 const d='M'+x+' '+y+'Q'+m+' '+h+' '+X+' '+U
 pen(d,K,width+6);pen(d,cast[j][4],width);pen(d,'#fff8cf29',width*.42);dot(x,y,width*.51,cast[j][4])
 at(X,U,1,atan2(U-h,X-m),()=>rect(-19,-width/2-1,17,width+2,P,4,K,2))
}
function actor(x,y,z,key,opt={}){
 const {id:j,colors,costume}=rig(key,wardrobe),saved=cast[j]
 const options={...opt,time:t+j*1.27}
 if(opt.point&&(opt.hand||opt.hold))throw Error('Pointing and holding need separate hands')
 if((opt.scope||opt.instrument)&&(opt.hand||opt.hold||opt.point||opt.wave||opt.reach))throw Error('Optics require a free hand')
 cast[j]=colors
 try { drawActor(x,y,z,j,options,costume) } finally {cast[j]=saved}
 return anchor(x,y,z,options)
}
function drawActor(x,y,z,j,opt,costume){
 const {dir=1,wave=0,scope=0,reach=0,wind=0,point=0}=opt
 const [skin,bl,hair,light,coat,shade,trim]=cast[j]
 const r=t+(j*1.27)
 const blink=opt.blink??lids(floor(r*30)%121,[34,108])
 const breath=sin(r*3.6)*1.9
 at(x,y,z,0,()=>flip(dir,()=>{
 const mode=joint.mode(opt),s=opt.swing??0
 function arm(sx,sy,cx,cy,X,Y,front){
  let angle=joint.angle(X-cx,Y-cy,X-sx,Y-sy)
  if(front&&wave&&!opt.elbow&&!opt.hand&&!point){
   angle=joint.wave(wave,r)
   cx=X-64*Math.cos(angle);cy=Y-64*Math.sin(angle)
  }
  if(front&&opt.perch)angle=0
  const show=mode==='joined'
  const d=show?18:0
  const u=X-d*Math.cos(angle),v=Y-d*Math.sin(angle)
  const curve='M'+sx+' '+sy+'Q'+cx+' '+cy+' '+u+' '+v
  pen(curve,K,39);pen(curve,front?coat:shade,33)
  if(!show)return
  const spread=front?(opt.open==null?clamp(wave):Number(opt.open)):0
  const rotation=front&&opt.hold?pose(opt).angle:0
  if(front&&opt.hold)at(X,Y,1,rotation,()=>opt.hold(api,opt))
  if(front&&opt.perch){
   at(X,Y,1,0,()=>{
    path("M-23 -13Q-4 -22 11 -17L48 -17Q65 -16 53 -5L41 2Q12 23 -21 12Z",skin,K,3)
    pen("M17 4L44 -5M-11 -10Q-4 -1 8 -9",bl,2)
    rect(-26,-16,11,32,P,4,K,2.6)
   })
   return
  }
  joint.hand(api,X,Y,angle,skin,K,P,spread,front&&point,front&&opt.perch,front&&opt.angle!=null&&!opt.hold?opt.angle:0)
 }
 const live=flow.current(opt)
 const torso=flow.body(opt)
 if(live)flow.rigArm(api,opt,null,cast[j],true,mode==='none')
 else if(mode==='classic'){
 sleeve(j,-47,121,-76,174,-43,222)
 palm(-43,226,0,j)
 }else arm(-47,121,-83-26*s,174,-61-49*s,222-14*s*s,false)
 function bodyArt(){
 if(live){
  const {roll,shear}=torso.line
  g.save()
  g.transform(1,roll,shear,1,-211*shear,0)
 }
 path('M-38 92Q-68 100 -65 243H73Q74 99 36 91L29 80H-29Z',coat,K,4)
 path('M-38 96Q-38 195 -14 241L-63 241Q-66 133 -38 96Z',shade)
 rect(-20,45,53,65,skin,12,K,2)
 if(live){
  // The scarf and front seam travel across the chest as it turns.
  const turn=torso.line.turn
  g.transform(1-.045*Math.abs(turn),0,.025*turn,1,-11*turn,0)
 }
 path('M-32 90L15 161L42 91Q12 131 -32 90Z',P)
 path('M-27 82L-50 100L-10 159L4 132L-5 128L14 112Z',shade,K,2)
 if(j===4){both(j=>{for(let i=0;i<3;i++)dot(17+j*20,169+i*25,5,Y,K,1.7)});pen('M47 106L65 108',Y,9)}
 else {
 at(-23,99,1,.21*sin(r*5)+wind*.21,()=>path('M2 -7Q-71 -38 -134 34L-91 32L-93 51Q-48 7 2 9Z',trim,K,3))
 path('M-37 83Q-8 110 38 85L46 103Q-1 130 -42 99Z',trim,K,3)
 path('M-11 105L16 118L-5 163L-22 124Z',trim,K,3)
 line(21,149,21,238,shade,3);rep(3,i=>dot(31,171+i*26,4,Y))
 }
 if(costume) local(()=>costume(api,opt))
 if(live)g.restore()
 const rot=((opt.tilt??0)+.025*sin(r*3)+(live?torso.motion.head:0))*(1-scope)
 const drawHead=()=>face(j,4,breath*(1-scope),1,1,{...opt,tilt:rot,blink:blink*(1-scope),wind,wink:scope>.7||opt.wink})
 if(live)at(0,0,1/torso.width,0,drawHead,1)
 else drawHead()
 }
 if(live)at(0,211,torso.width,torso.tilt,()=>at(0,-211,1,0,bodyArt),1)
 else bodyArt()
 const {hx,hy,angle,open,elbow}=pose(opt)
 if(scope>0||opt.instrument)at(63,hy-15,1,0,()=>telescope(Math.max(140,opt.len??175)))
 if(live)flow.rigArm(api,opt,{hx,hy,angle,open,elbow},cast[j],false,mode==='none')
 else if(mode!=='classic')arm(48,116,...elbow,hx,hy,true)
 else if(point){
 sleeve(j,48,124,97,167,159,107)
 palm(166,101,-.35,j)
 line(168,98,193,77,K,14);line(168,98,193,77,skin,9)
 }else{
 sleeve(j,48,116,...elbow,hx,hy)
 if(opt.hold) at(hx,hy,1,angle,()=>opt.hold(api,opt))
 if(opt.perch)at(hx,hy,1,0,()=>{path("M-16 -14Q-4 -22 11 -17L48 -17Q65 -16 53 -5L41 2Q12 23 -11 12Z",skin,K,3);pen("M17 4L44 -5M-11 -10Q-4 -1 8 -9",bl,2)})
 else palm(hx,hy,angle,j,open)
 }
 }))
}
function telescope(len){
 rect(-6,-11,len+12,22,'#b16829',6,K,3)
 rect(1,-8,len,8,Y,2)
 rect(33,-15,len*.58,30,O,3,K,3);rect(40,-13,len*.58-9,10,'#ed8754',2)
 rect(len*.58,-21,len*.42+12,42,'#dfa339',3,K,3)
 rect(len*.58+6,-16,len*.42-3,9,H,2)
 for(let a of [-7,27,len*.58-4,len])rect(a,-(a<30?17:24),12,a<30?34:48,D,4,K,3)
 ell(len+12,0,8,22,M,K,3);ell(len+13,-8,3,7,W)
}


// Full body. The support shoe stays in stage coordinates during a stride.
function walk(key,from,to,ground,z,progress,steps=6,options={}){
 if(flow.current(options))return flow.walk(api,rig,wardrobe,key,from,to,ground,z,progress,steps,options)
 const {x,feet}=stride(from,to,progress,steps),dir=options.dir??(to<from?-1:1)
 const y=ground-z*(409+Math.max(...feet.map(f=>f[1]))*.23)
 const {colors}=rig(key,wardrobe)
 ell(x,ground+2,102*z,10*z,'#29354d34')
 feet.forEach(([foot,lift],k)=>{
   const side=(k?1:-1)*dir,fx=foot+side*23*z,fy=ground-lift*z
   const h=x+side*z*30,hip=y+z*209,knee=(h+fx)/2+dir*(lift+4)*z
   const leg=options.hands==='classic'?'M'+h+' '+hip+'Q'+knee+' '+(hip+80*z)+' '+fx+' '+(fy-21*z):joint.leg(h,hip,fx,fy-23*z,dir,z,lift)
   pen(leg,K,48*z);pen(leg,k?D:'#1e384b',39*z)
   at(fx,fy,z,options.hands==='classic'?0:dir*joint.roll(lift,(fx-h)*dir/z),()=>flip(dir,()=>{
    path('M-23 -39H19L22 -19Q52 -17 52 -3L49 0H-23Z',k?colors[5]:K,K,4)
    line(-21,-4,47,-4,A,4);line(-20,-29,18,-29,colors[6],5)
   }))
 })
 const swing=options.hands==='classic'?0:joint.counter(feet,dir,z)
 const hand=actor(x,y,z,key,{...options,dir,swing})
 return {x,y,feet,hand}
}

function ring(x,y,z){
 at(x,y,z,0,()=>{
 dot(0,0,37,null,K,22);dot(0,0,37,null,W,16)
 for(let i=0;i<4;i++)at(0,0,1,i*pi/2,()=>pen('M-11 -35Q0 -39 11 -35',R,16))
 })
}
function deck(){
 rect(-225,-128,337,93,'#b06740',5,K,5)
 for(let j=0;j<6;j++){
 const a=-215+j*53
 rect(a,-124,48,80,T,3,K,3)
 actor(a+23,-112+sin(t*2+j)*3,.19+(j%3)*.016,[7,9,8,6,7,9][j],{wave:j%2?1:0,dir:j===2?-1:1})
 }
 rect(115,-234,140,178,P,7,K,6)
 for(let j=0;j<3;j++){let a=125+j*41;rect(a,-213,35,74,D,4,K,3);rect(a+2,-206,30,50,'#4ca9b8',2)}
 actor(181,-192,.27,4,{look:.75})
 rect(96,-244,180,20,R,6,K,4);rect(108,-224,155,8,'#cbb582')
 rect(117,-136,141,53,P,5,K,4)
 ring(185,-110,.64)
}
function ferry(x,y,z,dir=1,run=0.5){
 at(x,y+4*sin(t*2.6),z,.014*cos(t*2.6),()=>flip(dir,()=>{
 ell(0,9,363,25,'#154f6577')
 rep(6,i=>{let k=(i/6+t*.47)%1;fade(.78*(1-k),()=>ell(-88-193*k,-254-105*k,25+47*k,21+37*k,W))})
 rect(-125,-247,73,117,R,8,K,6);rect(-132,-267,87,35,K,5);rect(-120,-226,63,26,P)
 rect(-230,-165,366,60,P,4,K,4);rect(-244,-169,384,16,R,5,K,3)
 rep(9,i=>rect(-209+i*37,-149,24,24,D,5))
 deck()
 line(48,-160,48,-338,O,7);line(44,-337,-235,-166,K,2);line(56,-306,291,-240,K,2);flutter(48,-333,.61,R,-1)
 rep(7,i=>poly([[15-i*33,-319+20*i],[-14-i*33,-301+20*i],[13-i*33,-284+20*i]],[Y,W,R][i%3]))
 const hull='M-363 -101L114 -90Q257 -90 368 -123Q337 -39 257 10H-279Q-341 -17 -363 -101Z'
 path(hull,K,K,6)
 mask(hull,()=>{
 rect(-391,-22,751,65,R)
 pen('M-361 -91Q191 -63 370 -110',W,10)
 pen('M-361 -77Q191 -49 370 -96',Y,5)
 rep(9,i=>{dot(-290+41*i,-52,12,K,Y,3);dot(-292+41*i,-55,7,M)})
 })
 rep(4,i=>{let a=-326+i*97;line(a,-98,a,-145,K,4);if(i>0)ring(a,-78,.42)})
 line(-326,-146,68,-146,K,4)
 at(257,-64,.35,.04,()=>{poly([[0,-43],[39,-7],[0,46],[-39,-7]],R,W,4);spark(0,0,13,H)})
 for(let i=0;i<11;i++){let a=(((t*.49+i/11)%1)+1)%1;fade(.85*(1-a),()=>ell(330-a*734,5+4*sin(a*17+t),29+34*a,5+8*run*sin(a*pi),W))}
 }))
}
function pier(){
 for(let i=0;i<6;i++){
 const x=i*263-36
 rect(x,602,68,186,O,7,K,4);ell(x+34,602,34,13,A,K,4);ell(x+34,602,21,7,null,O,2)
 rep(3,k=>rect(x-7,624+10*k,82,11,P,6,K,2))
 pen('M'+(x+64)+' 641 q92 76 199 2',K,13);pen('M'+(x+64)+' 641 q92 76 199 2',A,8)
 }}
function passengers(u=.5){
 const s=u*2.2
 const x=240*u
 sky();water(470)
 at(-x,4*sin(t*3),1,.009*cos(t*2),()=>{
 rect(-35,-8,1831,162,P,5,K,6);rect(-18,116,1797,36,O)
 for(let i=0;i<5;i++)rect(375*i-31,35,39,788,O,6,K,6)
 bunting(-45,53,1579,26,1.53)
 const a=[7,9,8,6,7]
 for(let j=0;j<5;j++){
 let d= j===1?-1:1
 actor(130+j*362,338+63*cos(j*4),1.58-j%3*.12,a[j],{dir:d,wave:sm(.12+.23*j,.77+.2*j,s)*(j%2?0:1),wow:(j===1||j===3?0:1)*sm(1.07+.2*j,1.56+.2*j,s),look:.9*sm(0,.92,s)-.19,brow:.45})
 }
 rect(-22,557,1822,196,W,0,K,6);rect(-22,545,1822,29,O,4,K,6)
 rect(-22,641,1822,43,R)
 rep(5,i=>{rect(368*i+26,567,19,199,O);ring(368*i+133,682,1.49)})
 })
}
function quill(x,y,z,a){
 at(x,y,z,a,()=>{rect(-10,-216,20,205,'#df562f',4,K,3);rect(-9,-46,18,38,Y);rect(-10,-227,20,18,K,3);poly([[-10,-10],[0,30],[10,-10]],A,K,3);poly([[-3,19],[0,30],[3,19]],K)})
}
function plank(){
 rect(-160,-150,1760,1200,'#ce8050')
 for(let i=-2;i<7;i++){
 let y=i*154;rect(-160,y,1708,148,i%2?'#b5633f':'#c77449',0)
 line(-167,y,1540,y,'#7a382b',6);line(-100,y+6,1500,y+6,'#ef9b5b',5)
 for(let j=0;j<7;j++)pen('M-110 '+(y+j*22)+' q300 -23 670 2t890 0',j%2?'#85332727':'#ffe3a72a',4+rand(i+j)*7)
 ell(1090-i*176,y+108,51,9,null,'#93452877',4)
 }
}
function clock(x,y,z,hour=11,minute=48,caption="TIME",highlight=0){
 at(x,y,z,-.12,()=>{
 dot(6,19,257,'#552a2477');dot(0,-291,48,null,K,19);dot(0,-291,48,null,Y,11)
 rect(-29,-282,58,44,Y,9,K,5);for(let i=0;i<5;i++)line(-21+i*10,-274,-21+i*10,-252,O,3)
 dot(0,0,254,O,K,6);dot(-2,-8,249,'#f9a728',K,5);dot(-2,-9,236,null,H,10)
 dot(0,0,221,P,K,7);dot(0,0,209,W,O,3)
 let a=clamp(highlight)
 if(a>0){g.beginPath();g.moveTo(0,0);g.arc(0,0,206,-pi/2-tw*(1-minute/60)*a,-pi/2);g.closePath();g.fillStyle='#fb8e65';g.fill()}
 rep(60,i=>at(0,0,1,i*tw/60,()=>line(0,-202,0,i%5?-193:-182,K,i%5?2.5:5)))
 rep(12,i=>title(i+1,sin((i+1)*pi/6)*155,-cos((i+1)*pi/6)*155,33,K))
 title(caption,0,77,18,T,116)
 for(let [a,d,h,k] of [[tw*(hour+minute/60)/12,106,14,K],[tw*minute/60,160,10,K],[.55+.105*(floor(t)+sm(0,.1,t%1)),189,4,R]])at(0,0,1,a,()=>line(0,27,0,-d,k,h))
 dot(0,0,14,Y,K,5)
 })
}
function pass(x,y,z,v='ADMIT ONE',line1='TICKET',line2='12 : 00'){
 at(x,y,z,-.115,()=>{
 rect(-239,-117,503,278,'#4b1c1959',16)
 rect(-251,-131,503,269,P,12,K,4);rect(-233,-113,467,232,null,9,T,4)
 rect(-232,-115,464,65,T,5);title(line1,1,-79,34,W,429)
 title(v,1,17,77,K,417,'Narrow');line(-201,60,201,60,O,3)
 title(line2,0,89,30,O,401)
 both(j=>dot(248*j,0,18,'#b46640'))
 })
}
function sign(label,x,y,z=1){
 at(x,y,z,-.044,()=>{
 rect(-333,-84,672,192,O,15,K,6);rect(-337,-96,673,188,T,14,K,5);rect(-322,-82,643,158,null,14,P,5)
 title(label,0,4,108,W,532,'Narrow');both(j=>dot(293*j,-3,7,Y,K,2))
 })
}
function kite(x,y,z,rot=0,wind=1){
 at(x,y,z,rot+.13*sin(t*3),()=>{
 const pt=a=>[-.53*a*wind+36*sin(a*.025-t*5)*Math.min(a/75,1),126+a]
 for(let i=0;i<250;i+=5){
 line(...pt(i),...pt(i+5),K,2.9)
 if(i%40===15)at(...pt(i),1,-.19+cos(i*.025-5*t)*.45,()=>path('M-20 -14L0 -6L22 -14L19 12L0 5L-22 13Z',i%80>20?R:Y,K,2))
 }
 path('M0 -120L109 -27L0 131L-109 -27Z',R,K,4)
 path('M0 -117L105 -27H0Z','#ff7143')
 path('M-104 -27L0 127V-27Z','#ff5531')
 path('M-103 -21L0 62L103 -21L84 9L0 91L-84 9Z',V)
 path('M-86 -43L0 -88L86 -43L0 -112Z',H)
 line(0,-117,0,125,'#791c29',2);pen('M-107 -27Q0 -58 107 -27','#912730',2)
 spark(0,-34,46,P);dot(0,-35,8,Y)
 })
}
function sock(u=.66){
 const s=u*2
 sky();cloud(-88+t*21,356,1.52);hill(590,549,1.77,'#8ab878','#65a791')
 const v=sm(.18,.65,u)
 at(962,281,1,0,()=>{
 line(0,-23,0,460,K,22);line(-4,-28,-4,460,P,9);dot(0,-22,26,Y,K,4)
 line(-16,17,-97,-73,K,5);line(-16,17,-97,74,K,5)
 function pt(i,k){let a=i/13
 return [-101-585*a*(.41+.59*v),118*a+184*a*(1-v)-171*v*a+42*sin(6*a-6*t)*a+(84-47*a)*k]}
 for(let i=12;i>=0;i--)poly([pt(i,-1),pt(i+1,-1),pt(i+1,1),pt(i,1)],floor(i/2)%2?P:R,K,1.1)
 ell(-99,0,27,86,V,K,5);ell(-97,0,13,73,'#741530')
 })
 for(let i=0;i<22;i++){let x=1650-((s*s*371+i*109)%1850),y=103+rand(i)*543+cos(t*5+i)*36
 fade(v,()=>{leaf(x,y,t*6+i,.44+rand(i)*.47,i%3?'#267151':'#a5bd33')
 if(i%4===0)pen('M'+(x+49)+' '+y+' q79 4 224 -21','#ffffffa5',5)})}
}
function mill(x,y,z){
 at(x,y,z,0,()=>{
 path('M-100 0L-65 -240H65L100 0Z',P,K,5)
 path('M30 -221L63 -227L96 -3H40Z','#d69662')
 rect(-27,-97,54,97,T,20,K,4)
 for(let j=0;j<3;j++)rect(47+j*4,-94-j*27,25,12,O,3)
 path('M-96 -208Q-43 -296 0 -307Q48 -297 94 -208Z',R,K,6)
 rect(-96,-216,186,15,O,3)
 at(0,-173,1,.59*t,()=>{
 rep(4,i=>at(0,0,1,i*pi/2,()=>{
 path('M0 -49L54 -68L54 -206H0Z',W,K,4)
 line(0,0,0,-211,O,11);rep(5,j=>line(7,-198+j*28,52,-198+j*28,O,3))
 }));dot(0,0,21,Y,K,4);dot(0,0,8,K)
 })
 })
}

function envelope(x,y,z,tilt=0,open=false,subject='A MESSAGE',message='HELLO'){
 at(x,y,z,tilt,()=>{
 rect(-248,-122,515,274,'#69312155',11)
 rect(-258,-135,516,270,P,11,K,5)
 if(open){
 rect(-241,-117,482,234,null,8,T,4)
 title(subject,0,-65,29,T,450)
 title(message,0,9,94,K,452,'Narrow')
 pen('M-114 77Q-63 46 22 77T139 63',R,6)
 }else{
 pen('M-251 126L-61 -13M252 127L42 -9','#a76542',4)
 path('M-254 -128L-16 28Q0 39 18 27L254 -128Z',W,O,4)
 seal(0,25,1)
 }
 })
}
function seal(x,y,z){
 at(x,y,z,0,()=>{dot(0,3,49,V,K,3);dot(0,-3,46,R);dot(0,-4,36,null,V,4);poly([[0,-32],[24,-8],[0,24],[-24,-8]],A);spark(0,-7,14,P)})
}
function bag(u=.4){
 sky();field(30*t)
 const travel=sm(.05,.9,u)
 cam(640,376,1.04+.14*u,()=>{
 path('M-50 87 Q477 140 1350 -13V835H-50Z','#bb6431')
 path('M140 83L117 765H1110L1059 166Q1045 88 911 100Z','#863f2e',K,8)
 rect(240,279,791,418,J,69,K,7)
 at(665-47*travel,69+415*travel,1.27,-.18+.2*travel,()=>{
 envelope(0,0,1)
 at(81,-131,1,.14,()=>{
 pen('M44 -167L0 -63',K,107);pen('M44 -167L0 -63',B,94)
 rect(-38,-88,109,44,Y,8,K,4)
 path('M-30 -47Q-74 -43 -95 -18L-117 29Q-108 41 -97 36L-76 17Q-74 46 -62 51Q-52 55 -42 48Q-31 56 -19 51Q-3 58 7 44L21 7L49 -39Z',F,K,5)
 pen('M-61 29L-62 49M-35 29L-40 50M-14 30L-21 52',O,3)
 })
 })
 path('M214 311Q663 418 1063 304L1074 697Q1051 746 979 747H274Q215 736 214 692Z','#b6582d',K,7)
 pen('M235 352Q655 453 1043 348','#fbc878',5)
 both(j=>{let x=637+275*j;rect(x-46,282,92,408,O,18,K,7);rect(x-56,472,112,110,Y,13,K,6);rect(x-35,495,70,60,O,7,K,5);line(x,526,x,584,K,6)})
 poly([[640,462],[714,516],[640,618],[567,518]],'#7b3524',K,5);spark(640,526,37,P)
 })
}
const frac=x=>x-floor(x)
function keys(vals,u){
 let m=vals.findIndex(v=>v[0]>u);if(m<0)m=vals.length-1
 let [a,...X]=vals[m-1],[b,...Y]=vals[m]
 return X.map((x,i)=>mix(x,Y[i],lin(a,b,u)))
}
function gait(time,front,far){
 let q=frac(time*1.68+(front?.52:0)+(far?.137:0))
 if(q<.34)return [95.2-560*q,-10,0,0]
 const frames=front?[[.34,-95,-10,0,.14],[.43,-118,-38,13,.58],[.55,-84,-99,48,1.29],[.67,17,-109,61,1.4],[.78,104,-95,40,.61],[.9,147,-45,0,-.3],[1,95.2,-10,0,0]]:[[.34,-95,-10,0,.14],[.46,-147,-52,-16,.68],[.56,-121,-87,-46,1.12],[.7,-12,-95,-63,1.16],[.82,96,-68,-61,.3],[.92,130,-49,-17,-.34],[1,95.2,-10,0,0]]
 return keys(frames,q)
}
function legRun(front,far,bob){
 const x=front?103:-99,v=front?1:-1
 const [dx,y,bend,rot]=gait(t,front,far)
 let X=x+dx,N=x+dx*.52+bend+v*7,U=-166+bob,FY=mix(U,y,.49)-8
 const col=far?'#793732':'#bd5a2a'
 let d='M'+x+' '+U+'Q'+(x+v*19)+' '+(FY-14)+' '+N+' '+FY+'L'+X+' '+y
 pen(d,K,27);pen(d,col,20)
 pen('M'+mix(N,X,.66)+' '+mix(FY,y,.66)+'L'+X+' '+y,P,19)
 ell(x,U,36,46,col)
 dot(N,FY,12,col)
 at(X,y,1,rot,()=>path('M-13 -12L7 -15L23 -3L24 9H-14Z',K,K,3))
}
function horse(x,y,z,options={}){
 const ph=tw*t*1.68,bob=10*cos(ph-.22),swing=sin(ph)
 at(x,y,z,0,()=>{
 ell(3,1,218,12,'#87411c42')
 for(let j of [0,1])legRun(j,1,bob)
 at(0,bob,1,-.038*swing,()=>{
 const a=sin(ph*.67)*26
 path('M-111 -200 Q-186 -248 -217 '+(-197+a)+'T-342 '+(-222+a)+' Q-307 '+(-146+a)+' -259 -157L-299 -137Q-235 -113 -182 -158Q-161 -180 -119 -169Z',J,K,4)
 pen('M-134 -200 Q-195 -217 -224 '+(-184+a)+'T-307 '+(-196+a),O,7)
 path('M-149 -180Q-146 -235 -67 -219Q-19 -205 68 -223Q100 -230 126 -190Q152 -123 71 -121Q-24 -94 -87 -140Q-153 -115 -149 -180Z','#c96632',K,5)
 path('M-96 -147Q7 -133 63 -157L112 -159Q83 -115 -10 -116Z','#933724')
 path('M40 -197L168 -313L223 -279L131 -146L69 -139Z','#bf5c2d')
 path('M49 -212Q51 -266 129 -303Q169 -321 179 -306L150 -276Q110 -276 96 -233L91 -258L55 -202Z',J,K,4)
 at(175,-285,1,.075*swing,()=>{
 path('M-31 22L-18 -13L-28 -52Q-5 -51 6 -32L23 -62Q42 -56 34 -25L100 31Q113 48 92 66L72 67L24 45Q-12 63 -30 34Z','#d7773e',K,4)
 path('M8 -12L27 -23L94 38L84 55L59 44Z',P)
 path('M-16 -24Q-41 -9 -62 -28Q-32 -28 -16 -46L-13 -27Q-1 -37 15 -26L-2 -4Z',J)
 ell(84,49,24,18,'#6b3536',K,3);dot(90,44,5,K);pen('M101 52L82 57',K,3)
 ell(18,9,9,10,K);dot(22,6,3,W)
 line(-5,-18,-4,48,O,10);line(63,17,45,54,K,10);dot(50,47,8,Y,K,3)
 })
 path('M-83 -225H51L43 -146L-35 -132L-86 -161Z',B,K,4);pen('M-76 -167L-33 -144L34 -156',Y,4)
 rect(-78,-244,145,25,'#73372c',9,K,4)
 rect(-82,-209,74,57,O,10,K,4);pen('M-78 -204L-45 -178L-12 -202',A,3);dot(-45,-178,6,Y)
 if(options.harness){
 pen('M-288 -211Q-44 -122 224 '+(-238+8*swing),K,5)
 pen('M-288 -221Q-44 -132 224 '+(-247+8*swing),Y,3)
 }else{
 at(-24,-243+.5*bob,1,.34+.055*swing,()=>{
 path('M-23 0Q-52 -32 -27 -106H31L51 -11L-5 6Z',B,K,4)
 face(5,5,-133,.55,1,{look:1,smile:.58,tilt:-.24,blink:lids(floor(t*30)%59,[44])})
 const f=16*sin(t*12)
 path('M-12 -105Q-103 -112 -132 '+(-77+f)+'T-244 '+(-59+f)+'l21 12l-14 21Q-157 -24 -119 '+(-51+f)+'T-19 -76Z',Y,K,4)
 pen('M-37 -97Q-86 -94 -122 '+(-72+f)+'T-213 '+(-55+f),H,5)
 rect(-35,-105,83,29,Y,12,K,4)
 })
 const handY=-293+bob
 pen('M25 -321Q44 -260 96 '+handY,K,29);pen('M25 -321Q44 -260 96 '+handY,B,21)
 pen('M96 '+handY+'Q169 -188 224 '+(-238+8*swing),K,4);palm(97,handY,0,5)
 pen('M-11 -236L38 -205L-3 -144',K,34);pen('M-11 -236L38 -205L17 -173',D,25)
 pen('M0 -149L23 -138',K,19)
 }
 })
 legRun(0,0,bob);legRun(1,0,bob)
 })
}
function gallop(crop='wide'){
 const close=crop==='hooves',head=crop==='rider'
 let z=close?2.45:head?1.8:1.2
 const x=close?603:head?626:610,y=close?537:head?969:659
 const dist=t*1.68*560*z
 sky(dist*.5);hill(470,231,1.48);hill(1140,204,1.73,'#75b88d','#499974')
 rect(-10,454,1310,670,'#bbd668')
 rep(10,i=>{let X=1590-(dist*.16+i*217)%2170;pine(X,520,1.17);bush(X,535,1.56)})
 rect(-5,y-41,1300,261,'#ffd283')
 for(let i=0;i<60;i++){
 let X=1520-(dist+rand(i)*1920)%1920,Y=y+rand(i+6)*149-28
 ell(X,Y,5+rand(i)*55,2+rand(2*i)*3,i%2?'#e69f59':'#ffe2a4')
 }
 for(let i=0;i<21;i++){let a=frac(t*1.68+i/21);fade(.71*(1-a),()=>dot(x-z*(186+325*a),y-z*(5+64*a*rand(i)),z*(4+a*31),'#fff2c3'))}
 horse(x,y,z)
 if(!head)rep(13,i=>{let X=1550-(dist*1.32+i*151)%1963;grass(X,762,2.3)})
}

function signal(x,y,z,left=-1.57,right=1.57,theta=0,only=false){
 at(x,y,z,0,()=>{
 if(!only){rect(-10,-24,20,214,'#643629',3,K,3);rect(-7,-26,6,209,'#c97d40');both(d=>line(0,32,d*64,176,K,3))}
 at(0,0,1,theta,()=>{
 rect(-135,-13,270,26,K,5,K,3);rect(-128,-9,253,6,'#816048',1)
 both(d=>{let a=d<0?left:right
 at(d*121,0,1,a,()=>{
 rect(-8,-13,108,26,K,4);rect(2,-9,94,5,'#795034',1);rect(79,-12,12,24,'#bd432b');rect(85,-12,6,24,'#f39b4f')
 dot(0,0,15,D,K,3);dot(0,0,10,Y,K,2);dot(-2,-2,4,P)
 })})
 dot(0,0,17,O,K,3);dot(0,0,10,Y,K,2);line(-5,3,5,-3,K,2)
 })
 })
}
function tower(x,y,z,active=0,only=false){
 at(x,y,z,0,()=>{
 const turn=active?sm(active,active+.3)-sm(active+.99,active+1.26):0
 signal(0,-420,.82,-pi/2+(active?pi*sm(active+.3,active+.66):0),pi/2-(active?pi*sm(active+.6,active+.93):0),-.45*turn)
 if(only)return
 path('M-93 1L-69 -218H71L95 1Z',P,K,5);path('M13 1L24 -193L-57 -206H71L95 1Z','#db9563')
 for(let i=0;i<8;i++)rect(-69+i%3*21,-164+i*20,19,11,'#edc288',1)
 rect(-47,-85,59,89,O,19,K,4);rect(-41,-77,47,78,T,13,K,3);dot(-4,-35,4,Y)
 rect(-26,-172,42,58,D,14,K,4);rect(-19,-163,27,44,M,9);line(-32,-114,24,-114,R,6)
 rect(-95,-295,190,86,D,3,K,5)
 rep(5,i=>{rect(-90+i*37,-285,32,57,M,1);poly([[-90+i*37,-285],[-58+i*37,-285],[-90+i*37,-255]],W)})
 rect(-110,-228,220,24,O,3,K,4);rect(-121,-230,242,9,Y,4,K,2)
 path('M-120 -295L-41 -342H47L121 -295Z',R,K,4);path('M-44 -340L-11 -300H101L48 -340Z',V)
 line(-119,-292,117,-292,K,7)
 })
}
function telescopeAt(x,y,z,a){at(x,y,z,a,()=>{line(125,0,57,134,K,13);line(125,0,185,134,K,13);telescope(246)})}
function bug(u=.4){
 const a=sm(0,.5,u)
 rect(0,0,1280,720,grad(0,680,'#e5f48d','#3c9b60'))
 for(let i=0;i<17;i++){let x=rand(2*i)*1302
 at(x,808,7+rand(i)*11,.34*sin(2*t+i),()=>path('M-3 0Q-3 -41 7 -62Q3 -34 4 0Z',i%2?'#4da84d':'#78bb36'))}
 cam(640,367,1.03+.34*a,()=>{
 pen('M144 670Q404 279 1105 399','#245435',47)
 pen('M144 662Q404 279 1105 391','#8bbc36',30)
 at(521+122*a,325,1,-.079+.05*sin(t*5),()=>{
 for(let i=0;i<3;i++)line(-40+i*33,12,-53+i*36,44+sin(t*15+i)*6,K,6)
 both(d=>{pen('M50 2Q'+(71+d*17)+' -41 '+(73+d*22)+' -42',K,4);dot(73+d*22,-42,5,K)})
 ell(53,3,32,31,K);path('M-74 25C-73 -53 27 -59 43 18Q-10 38 -74 25Z',R,K,5)
 dot(-35,-5,12,K);dot(4,11,9,K);dot(-2,-22,7,K)
 let b=1-beat(u,.65,.69,.72,.76)
 both(d=>{ell(56+d*14,-4,12,14*b+.7,W);ell(58+d*14,-3,6,8*b+.9,K)})
 })
 })
}
function oranges(x,y,z){
 at(x,y,z,0,()=>{
 ell(4,2,101,11,'#3666386f')
 path('M-34 0L-13 -29L-15 -148L-84 -202L-74 -216L-16 -177L-34 -231L9 -220L16 -164L81 -238L96 -212L15 -133L16 -31L33 0Z',O,K,4)
 line(-6,-94,-5,-25,A,4)
 at(0,-201,1,.043*sin(t*3),()=>{
 for(let j=0;j<11;j++){
 let a=tw*j/11
 dot(87*cos(a),78*sin(a),64,'#19694f')
 dot(86*cos(a),78*sin(a)-18,59,j>5?'#579d41':'#2e8d4a')
 }
 dot(-14,-38,94,'#549d3e')
 rep(17,i=>{let a=i*2.4,v=sqrt(i/17)
 let X=127*v*cos(a),U=135*v*sin(a)-16
 leaf(X+17,U-15,-.36,.46,'#176848');dot(X,U,13,'#eb6414',O,2);dot(X-3,U-4,10,'#ffa426');dot(X-7,U-7,3,H)})
 })
 })
}
function levers(u=.5){
 const a=sm(0,.4,u),b=sm(.4,.82,u)
 plank()
 cam(584+134*u,346,1.14,()=>{
 rect(143,65,1003,601,'#623021',34,K,6)
 rep(9,i=>{let x=177+i*110;rect(x,95,89,535,i%2?'#91442a':'#b65d35',9,K,3)})
 for(let j=0;j<3;j++){
 let x=367+273*j,angle=[a,b,sm(.66,.94,u)][j]
 both(d=>{line(x+d*88,-5,x+d*88,350,K,16);line(x+d*88,-5,x+d*88,350,A,10);for(let i=0;i<8;i++){let y=36+i*40-35*angle*d;line(x+d*88-5,y-5,x+d*88+5,y+4,O,3)}})
 at(x,328,1,angle*1.58-.83,()=>{
 dot(0,0,100,O,K,9);dot(0,0,82,A,K,4)
 rep(6,k=>at(0,0,1,k*pi/3,()=>line(0,0,0,76,O,14)))
 line(0,0,0,198,K,33);line(0,0,0,198,Y,21)
 dot(0,0,24,K);dot(0,0,15,Y);dot(0,199,32,R,K,5);dot(-8,189,9,W)
 })
 }
 const hand=1.58*b-.83,x=640-199*sin(hand),y=328+199*cos(hand)
 const arm='M'+x+' '+y+' Q'+(x-36)+' 636 724 921'
 pen(arm,K,79);pen(arm,'#345b8f',69);pen(arm,'#3c6b9f',26)
 at(x,y,1,.21,()=>{rect(-38,14,72,33,P,8,K,5);at(0,0,2.26,0,()=>palm(0,0,0,2))})
 })
}


// Reusable staging. Callback panels are full stage, clipped to the viewport.
function through(draw,x=640,y=360,radius=324){
 draw(api)
 g.beginPath();g.rect(0,0,1280,720);g.arc(x,y,radius,0,tw,true)
 g.fillStyle='#102336';g.fill('evenodd')
 dot(x,y,radius,null,O,15);dot(x,y,radius+8,null,Y,5)
 rep(4,i=>at(x,y,1,i*pi/2,()=>{
  line(0,radius-75,0,radius-9,D,3)
  both(d=>rep(4,k=>line((k+1)*20*d,radius-32,(k+1)*20*d,radius-13,D,2)))
 }))
}
function divide(u,left,right){
 const v=clamp(u),edge=1280-640*v
 left(v,edge/2)
 if(v>0)clip(edge,0,1280-edge,720,0,()=>{
  right(v,960+105*(1-v));line(edge+4,0,edge+4,720,P,10)
 })
}
function lineup(keys,u=.8){
 if(keys.length<1||keys.length>7)throw Error('Use one to seven performers')
 const w=1280/keys.length
 keys.forEach((key,i)=>{
  const h=out(i*.4/keys.length,.27+i*.4/keys.length,u)
  clip(i*w,0,w,720,0,()=>{
   rect(w*i,0,w,720,grad(0,610,['#fbd173','#ff894d','#72d4ca','#aeda53','#64c6eb'][i%5],P))
   cloud(w*(i+.5),153,.8)
   actor(w*(i+.5),322+(1-h)*675,Math.min(w/144,2.3),key,{dir:i>=keys.length/2?-1:1,look:.77-sm(.6,.8,u),tilt:.075*sin(t*4+i)})
   if(i)line(i*w,0,i*w,720,W,9)
  })
 })
}
function route(nodes,progress,opts={}){
 if(nodes.length<2||!nodes.every(v=>Array.isArray(v)&&v.length>=2&&v.slice(0,2).every(Number.isFinite)))throw Error('Invalid route')
 const {width=8,ink=K,active=Y,idle=P,stop=12,count=false,draw}=opts
 const a=clamp(progress)*(nodes.length-1)
 const pos=f=>{
  const j=Math.min(nodes.length-2,Math.floor(f)),r=f-j
  return [mix(nodes[j][0],nodes[j+1][0],r),mix(nodes[j][1],nodes[j+1][1],r)]
 }
 for(let i=0;i<nodes.length-1;i++){
  const p=pos(i),q=pos(i+1)
  line(...p,...q,ink,width+5);line(...p,...q,idle,width)
  if(a>i)line(...p,...pos(Math.min(a,i+1)),active,width)
  if(count&&a>=i+1){const [x,y]=pos(i+.5);dot(x,y,27,R,W,3);title(i+1,x,y,30,W)}
 }
 nodes.forEach(([x,y,name],i)=>{
  if(stop)dot(x,y,stop,i<=a?active:idle,ink,3)
  if(name)title(name,x,y+51,29,i<=a?active:idle,opts.maxWidth??210)
 })
 const [x,y]=pos(a)
 if(draw)draw(x,y,a)
 return [x,y]
}
function travel(stops,progress){
 if(stops.length<2||stops.length>7)throw Error('Use two to seven stops per panorama')
 const d=clamp(progress)*(stops.length-1),off=914*d
 distant(off)
 at(-off,0,1,0,()=>{
  stops.forEach(([name,draw],i)=>{
   let x=640+i*914
   if(x-off< -694||x-off>1980)return
   hill(x-56,289,1.35,'#7fb88b','#509a75')
   ell(x,567,712,168,'#96c95d')
   pine(x-341,507,1.2);pine(x+293,516,1.6)
   bush(x-255,508,1.22);bush(x+347,518,1.96)
   draw(x,475,i)
   rep(18,j=>{const q=x-448+51*j;grass(q,532+rand(j)*30,1.33);if(j%2)dot(q,514,6,W)})
  })
 })
 rect(0,539,1280,182,K);line(0,542,1280,542,Y,6)
 route(stops.map(([name],i)=>[150+i*980/(stops.length-1),606,name]),progress,{
  idle:W,ink:D,maxWidth:Math.min(235,925/(stops.length-1)),draw:(x,y)=>envelope(x,y-2,.18,-.07*cos(t*4))})
}
function atlas(labels,progress=0,changed=false){
 plank()
 rect(34,27,1212,666,P,10,K,4);rect(49,41,1182,638,'#97dfe5',3,D,3)
 rep(14,i=>line(52,58+45*i,1225,58+45*i,'#e6fff563',1.4))
 rep(26,i=>line(68+45*i,43,68+45*i,674,'#e6fff563',1.4))
 at(650,336,1,0,()=>{
 const isle='M-533 69Q-561 -40 -389 -120Q-278 -136 -257 -198Q-240 -252 -70 -226Q2 -292 174 -216L305 -176Q358 -119 413 -116Q552 -99 478 35Q508 132 371 107Q297 154 247 78Q166 67 126 136L96 184L17 167L-43 104Q-171 122 -187 55Q-222 149 -291 108Q-478 191 -533 69Z'
 pen(isle,'#d2f3ee',44);pen(isle,'#fff3a7',24);path(isle,'#abd575','#478c63',4)
 for(let i=0;i<4;i++){
 const x=i*169-290,y=-90+45*sin(i*2.1)
 path('M'+(x-84)+' '+(y+103)+'l90 -132l60 105Z','#649553')
 poly([[x-80,y+100],[x+6,y-30],[x-26,y+88]],'#82b860')
 pine(x+58,y+115,.47);pine(x+83,y+127,.31)
 }

 })
 at(147,144,1,0,()=>{dot(0,0,49,null,K,2);rep(4,i=>at(0,0,1,i*pi/2,()=>poly([[0,-64],[11,0],[-11,0]],i?D:R)));title('N',0,-77,22)})
 const a=clamp(progress)
 route([[978,452],[788,257],[594,198],[417,276],[279,466]],a,{width:6,idle:'#8fc1a5',stop:6,draw:(x,y)=>{ell(x,y,19,9,'#112d4833');line(x,y,x,y-53,K,4);kite(x,y-69,.42)}})
 for(let i=0;i<2;i++){
  const x=i?978:279,selected=i?a<.5:a>=.5
  rect(x-155,552,310,77,selected?K:W,5,K,3)
  title(labels[i],x,593,42,selected?W:K,278,'Narrow')
 }
 if(changed)both(d=>line(939,452+36*d,1017,452-36*d,V,10))
}
function relay(stations,progress=1,{road=false,count=false,parcel=false,blocked=false}={}){
 const size=stations.length
 if(size<2||size>7)throw Error('Use two to seven stations')
 distant()
 const pitch=1028/(size-1)
 const data=stations.map(([name,draw],i)=>[126+i*pitch,427-146*sin(pi*i/(size-1)),name,draw])
 rect(-9,548,1308,202,'#5fa754')
 const pathNodes=[]
 data.forEach(([x,y,name,draw],i)=>{
  const d=pitch*.69
  const pathD='M'+(x-d)+' 568Q'+(x-63)+' '+y+' '+x+' '+y+'Q'+(x+76)+' '+y+' '+(x+d)+' 568Z'
  path(pathD,'#90c85f')
  mask(pathD,()=>{poly([[x,y],[x+61,568],[x+d,568],[x+d,y]],'#419356');pine(x-37,y+106,.39)})
  draw(x,y,i)
  pathNodes.push([x,y+91]);if(i<size-1)pathNodes.push([x+pitch*.5,534])
 })
 if(road)route(pathNodes,progress,{stop:0,width:12,active:R,draw:(x,y)=>dot(x,y,11,Y,K,3)})
 else if(blocked){
  let x=data[1][0],y=data[1][1]-4
  route([[133,260],[x,y]],progress,{width:6,active:R,stop:0})
  if(progress>=1){dot(x,y,24,R,W,4);both(d=>line(x-12,y+12*d,x+12,y-12*d,W,6))}
 }else route(data.map(([x,y])=>[x,y-188]),progress,{count,draw:parcel?(x,y)=>envelope(x,y,.18):null})
 rect(0,575,1280,145,K)
 data.forEach(([x,y,name],i)=>title(name,x,645,33,i===Math.round(progress*(size-1))?Y:W,Math.min(209,pitch-12)))
}
function optics(x,y,z,turn=0,length=233){at(x,y,z,turn,()=>telescope(length))}


function dockSign(text='NORTH PIER'){
 sky();water(540);cloud(25,341,1.42)
 g.lineCap='round'
 rect(85,-11,1138,59,'#955236',9,K,6)
 at(620,411,1.37,.045*sin(4*t),()=>{
 both(j=>{line(218*j,-332,218*j,-75,K,19);line(218*j,-332,218*j,-75,A,11)})
 sign(text,0,0)
 at(-129,-134,1,-.05,()=>{
 line(-20,7,-20,41,O,7);line(7,7,7,40,O,7)
 path('M-132 -43L-70 -28Q-21 -45 11 -36Q17 -121 71 -108Q110 -101 104 -64L139 -53L100 -42Q59 -21 56 6Q3 37 -54 7Z',W,K,4)
 path('M-102 -34Q-33 -49 37 -24Q-12 16 -102 -34Z','#8fb8cb',K,3)
 let b=beat(t%2.73,.7,.84,.93,1.04)
 ell(79,-78,5,7-6*b,K)
 poly([[103,-67],[143,-52],[100,-48]],Y,K,3)
 })
 })
}

function finish(u=.95,label="FINISH"){
 const s=u*4
 let a=sm(.29,.83,u),x=647+42*sin(3*t),y=201+18*sin(2.4*t)
 cam(mix(x,640,a),mix(y+26,350,a),mix(2.04,1,a),()=>{
 distant();gull(380+79*s,157,.78)
 path('M-9 516Q351 438 774 515L1300 591V777H-20Z','#ffe0a1')
 for(let i=0;i<10;i++)ell(63+i*130,621+38*sin(i*5),32,6,'#dc98534a')
 pen('M517 530 Q493 336 '+x+' '+y,K,2.6)
 kite(x,y,1.06,-.12)
 both(j=>{line(640+300*j,602,640+300*j,307,K,11);dot(640+300*j,302,11,Y,K,3)})
 bunting(-10,266,344,341,.69);bunting(940,340,1310,223,.93)
 rect(342,329,596,103,R,3,K,4)
 title(label,640,387,87,W,331,'Narrow')
 both(j=>{rep(12,i=>{if((i%4+floor(i/4))%2)rect(640+j*228+(i%4-2)*23,346+23*floor(i/4),23,23,W)})})
 for(let i=0;i<13;i++)actor(19+103*i,647+rand(i)*48,.57+rand(i)*.38,[7,8,9,6,8,7][i%6],{dir:i>6?-1:1,wave:i%4?1:0,dy:-1,look:.3})
 })
}
function message(u=.5,subject='NOTICE',text='NEW ROUTE',label='COPY   /   03'){
 plank();
 cam(628+22*u,378,1.13-.09*u,()=>{
 rect(168,92,891,588,'#57291f',26,K,5);rect(174,78,893,575,T,18,K,5);rect(202,100,837,529,null,12,Y,4)
 quill(246,190,1.35,2.9)
 const k=sm(.48,.67,u),grab=sm(.67,.96,u)
 at(632+973*grab,343+11*sin(grab*5),1,-.05+.18*grab,()=>{
 envelope(0,0,1.24,0,true,subject,text)
 at(302+557*(1-k),102,1,-.2,()=>{
 pen('M142 30L517 69',K,135);pen('M142 30L517 69',R,123)
 rect(136,-39,39,139,W,11,K,4)
 path('M151 -20L61 -62L-4 -49Q-55 -45 -68 -10Q-66 9 -35 6L11 -4L-22 36Q-48 73 14 68L73 59L136 62Z',F,K,5)
 pen('M-16 49L35 34M-8 65L45 49M11 -4L33 -14',O,3)
 })
 })
 fade(1-grab,()=>{rect(384,532,508,72,K,11);title(label,638,569,30,W,456)})
 })
}

function wipe(u,from,to){
 const v=sm(.03,.97,u)
 if(v<.5)from();else to()
 at(1640-2000*v,0,1,0,()=>{
 rect(-237,-36,474,818,O,2,K,7);rect(-216,-22,137,800,A)
 rep(4,i=>rect(-249,227+42*i,498,44,P,18,K,6))
 })
}
function carry(left,right,x,y,draw,{span=129,z=1.65,faceY=292,spread=384}={}){
 const points=[]
 for(const d of [-1,1]){
  const root=x+d*spread
  const hand=[(spread-span)/z,(y-faceY)/z]
  points.push(actor(root,faceY,z,d===-1?left:right,{dir:-d,hand,elbow:[115,168],
   dy:clamp((y-faceY)/265),look:.94,brow:.49,smile:.33}))
 }
 at(x,y,1,0,draw)
 for(const [i,[X,Y]] of points.entries()){
  const {colors}=rig(i?right:left,wardrobe)
  at(X,Y,z,0,()=>{ell(0,0,16,13,colors[0],K,3);pen('M-6 4L-4 9M1 5L3 10',colors[1],2.3)})
 }
 return points
}

 const api={t,n,c,g,width,height,framing:require('./framing.cjs').framing,arms:require('./arms.cjs'),dockSign,finish,message,wipe,carry,local,at,flip,cam,fade,grad,mask,clip,circ,rect,title,line,ell,dot,path,pen,poly,spark,
  colors:{ink:K,dark:D,paper:W,cream:P,gold:Y,lemon:H,red:R,berry:V,blue:B,teal:T,mint:M,wood:O,oak:A},
  sm,lin,pop,mix,rand,rep,both,actor,walk,anchor,pose,rig,gait,
  present:require('./balance.cjs').present,accent:require('./balance.cjs').accent,throwPose:require("./balance.cjs").throwPose,flight:require("./balance.cjs").flight,
  sky,cloud,hill,pine,bush,water,house,village,lightHouse,distant,bay,field,grass,leaf,flutter,bunting,gull,
  ring,ferry,deck,pier,passengers,quill,plank,clock,pass,sign,kite,sock,mill,envelope,seal,bag,horse,gallop,
  signal,tower,telescopeAt,bug,oranges,levers,optics,through,divide,lineup,route,travel,atlas,relay}
 for(const [name,fn] of Object.entries({...require('./workshop.cjs'),...require('./radio.cjs')}))api[name]=(...args)=>fn(api,...args)
 Object.assign(api,require('./performers.cjs').bind(api,wardrobe))
 return api
}
return {c,g,frame,rig,names,anchor,pose,width,height}
}
const landscape=makeStage(false)
let portrait
function stage(format='landscape'){
 if(format==='landscape')return landscape
 if(format==='portrait')return portrait??=makeStage(true)
 throw RangeError('Unknown format '+format)
}
module.exports={...landscape,stage}
