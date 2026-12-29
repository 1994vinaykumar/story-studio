'use strict'
const {stage}=require('./art.cjs')
const {reaction,beat,ramp}=require('./motion.cjs')
const {framing,needsRoom,shotSpec}=require('./framing.cjs')
const fps=30
const index=t=>{
 if(!Number.isFinite(t)||t<0)throw RangeError('Invalid time '+t)
 return Math.round(t*fps)
}
function words(rows){
 const result=new Map()
 for(const row of rows){
  const tokens=row.line.trim().split(/\s+/)
  if(tokens.length!==row.time.length)throw Error('Word count and start times differ')
  tokens.forEach((token,i)=>{
   const key=token.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'')
   if(!result.has(key))result.set(key,[])
   result.get(key).push(index(row.time[i]))
  })
 }
 return (word,occurrence=1)=>{
  const n=result.get(word.toLowerCase())?.[occurrence-1]
  if(n===undefined)throw Error('Missing cue '+word+' '+occurrence)
  return n/fps
 }
}
function direct(plan){
 if(!plan?.shots?.length)throw Error('Missing shots')
 const {c,g,frame,width,height}=stage(plan.format)
 let frames=0
 const shots=plan.shots.map((q,i)=>{
  const start=frames,end=index(q.to)
  if(end<=start||!q.name||typeof q.draw!=='function')throw Error('Missing direction or non-increasing end at shot '+(i+1))
  frames=end
  return {...q,start,end,index:i,frames:end-start}
 })
 const warnings=[]
 shots.forEach((q,i)=>{
  if(q.frames<8)warnings.push('Short cut at '+q.name)
  if(q.frames>210&&!q.beats?.length)warnings.push('Review the hold in '+q.name)
  if(i>1&&q.scale&&q.scale===shots[i-1].scale&&q.scale===shots[i-2].scale)warnings.push('Repeated framing at '+q.name)
  if(!q.focus)warnings.push('Set or inspect focal bounds for '+q.name)
 })
 function locate(n){
  if(!Number.isSafeInteger(n)||n<0||n>=frames)throw RangeError('Frame outside movie')
  let lo=0,hi=shots.length-1
  while(lo<hi){const m=(lo+hi)>>1;if(shots[m].end<=n)lo=m+1;else hi=m}
  const shot=shots[lo],i=n-shot.start
  return {shot,global:n,n:i,s:i/fps,u:i/Math.max(1,shot.frames-1),duration:shot.frames/fps,
   ease:(a,b)=>ramp(i,index(a),Math.max(index(a)+1,index(b))),
   pulse:(a,b,d,e)=>beat(i,index(a),index(b),index(d),index(e)),
   react:(at,from=0,to=1,down=0,tilt=.11)=>{
    const r=reaction(i,{cue:index(at)})
    return {...r,look:from+(to-from)*r.gaze,dy:down*r.gaze,tilt:tilt*r.head,brow:r.brow*.78}
   }}
 }
 const resolve=(x,q)=>typeof x==='function'?x(q):x
 const lenses=new Map()
 for(const shot of shots){
  const spec=shotSpec(shot,plan.framing)
  if(!needsRoom(spec))continue
  const samples=Array.from({length:shot.frames},(_,i)=>{
   const q=locate(shot.start+i)
   return {camera:resolve(shot.camera,q),focus:resolve(shot.focus,q)??[]}
  })
  try{lenses.set(shot,framing(samples,spec,[width,height]).cameras)}
  catch(e){throw Error(shot.name+' — '+e.message)}
 }
 function lens(q){
  const [x,y,z]=lenses.get(q.shot)?.[q.n]??resolve(q.shot.camera,q)??[width/2,height/2,1]
  if(![x,y,z].every(Number.isFinite)||z<=0)throw Error('Invalid camera at '+q.global)
  const focus=resolve(q.shot.focus,q)
  if(focus?.length){
   for(const [fx,fy,r=0] of (Array.isArray(focus[0])?focus:[focus])){
    let margin=Math.min(width/2-Math.abs((fx-x)*z),height/2-Math.abs((fy-y)*z))-r*z
    if(!Number.isFinite(margin)||r<0||margin<(q.shot.margin??12))throw Error(q.shot.name+' crops focus at frame '+q.global)
   }
  }
  return [x,y,z]
 }
 function draw(n){
  const q=locate(n),a=frame(n,plan.cast)
  a.local(()=>{
   g.clearRect(0,0,width,height)
   a.rect(0,0,width,height,plan.paper??'#fff4d6')
   a.cam(...lens(q),()=>q.shot.draw(a,q))
   if(q.shot.overlay)q.shot.overlay(a,q)
   if(plan.subtitleStyle){
    const cue=captions.find(([s,e],i)=>s<=n/fps&&n/fps<(captions[i+1]?.[0]-e<.5/fps?captions[i+1][0]:e))
    if(cue)require('./subtitles.cjs').paint(a,cue[2],plan.subtitleStyle)
   }
  })
  return c
 }
 function check(){
  for(let n=0;n<frames;n++)lens(locate(n))
  return warnings
 }
 const audio=[]
 for(const shot of shots)for(const [offset,kind,...args] of shot.sound??[]){
  const n=index(offset)+shot.start
  if(n>=shot.end)throw Error('Cue outside '+shot.name)
  audio.push([n/fps,kind,...args])
 }
 for(const cue of plan.sound??[])audio.push(cue)
 for(const [pos] of audio)if(index(pos)>=frames)throw Error('Sound beyond end of film')
 if(plan.stereo!=null&&(typeof plan.stereo!=='function'||audio.length))
  throw Error('Use one finished stereo mix or a list of individual sound cues')
 const captions=(plan.captions??[]).map(([start,end,text],i,arr)=>{
  if(index(start)>=index(end)||index(end)>frames||!text?.trim()||(i&&index(arr[i-1][1])>index(start)))throw Error('Invalid caption '+(i+1))
  return [start,end,text]
 })
 return {width:c.width,height:c.height,frames,duration:frames/fps,shots,locate,lens:n=>lens(locate(n)),draw,check,warnings,captions,stereo:plan.stereo,score:{frames,cues:audio}}
}
module.exports={direct,words,index,fps}

