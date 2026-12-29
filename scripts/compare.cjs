'use strict'
// Optional side-by-side renderer. Point the first argument at the previous
// skill directory. The regular skill and the new film run independently.
const {createCanvas}=require('@napi-rs/canvas')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const path=require('node:path')
const pkg=require('../package.json'),puppet=pkg.name==='story-puppet'
const previous=puppet?'2.1':'1.2',next=puppet?'2.2':'1.3'
const show=puppet?'Story Puppet':'Story Studio'
const clip=puppet?['A walk with weight','Lifting together','Reaching for the scanner','A puppy in motion']:
 ['A walk with weight','A wave from the shoulder','Taking a step','A puppy in motion']
const {pace}=require('./fetch.cjs')
function source(dir){
 const load=name=>require(path.join(dir,'scripts',name+'.cjs'))
 if(!puppet)return {frame:load('art').frame}
 return {frame:()=>load('stage'),stride:load('motion').stride,hatch:load('hatch').assets,
  investigator:load('signal').assets.investigator,pup:load('scenes').assets.pup}
}
function compare(folder){
 const root=path.resolve(folder)
 if(!require(path.join(root,'package.json')).version.startsWith(previous+'.'))throw Error('Use '+show+' '+previous+' as the reference')
 const sides=[source(root),source(path.join(__dirname,'..'))]
 const canvas=createCanvas(1920,1080),ctx=canvas.getContext('2d')
 ctx.scale(1.5,1.5)
 function label(text,x,y,size,color){
  ctx.fillStyle=color;ctx.font='bold '+size+'px "Avenir Next", sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y)
 }
 return n=>{
  const cuts=[0,82,164,247,330],i=cuts.findIndex(t=>t>n)-1,j=n-cuts[i],frames=cuts[i+1]-cuts[i]
  const v=pace(j,0,frames-1),offset=460*v
  sides.forEach((src,index)=>{
   const a=src.frame(n),g=a.g
   g.save()
   g.fillStyle='#eaf3ef';g.fillRect(0,0,1280,720)
   const sky=g.createLinearGradient(0,90,0,543)
   sky.addColorStop(0,'#9adaee');sky.addColorStop(1,'#fff5cd')
   g.fillStyle=sky;g.fillRect(0,0,640,560)
   g.fillStyle='#fff8dd';g.beginPath();g.arc(520,204,54,0,6.284);g.fill()
   for(let b=-1;b<4;b++){
    g.fillStyle=b%2?'#6bc1b1':'#9fdbc1';g.beginPath()
    g.ellipse(55+b*320-(i===0?.21*offset:0),590,300,142-15*b,0,0,6.284);g.fill()
   }
   g.fillStyle='#f5d696';g.fillRect(0,546,640,175)
   for(let k=-3;k<11;k++){
    g.fillStyle='#dcae6c';g.fillRect(135*k-(i===0||i===3?offset:(i===2&&!puppet?306*v:0)),633,63,3)
   }
   if(i===0){
    g.translate(314-offset,0)
    if(puppet)a.person(offset,618,1.00,j/30,{kind:'king',look:.94,grin:true,walk:1,stride:src.stride(0,460,v,6)})
    else a.walk('runner',0,460,618,.965,v,6,{look:.95,smile:.92})
   }else if(i===1){
    if(puppet){
     const frame=Math.round(9+j*1.45)
     g.translate(321,376);g.scale(.826,.826);g.translate(-640,-436)
     src.hatch.person(frame,-1);src.hatch.person(frame,1);src.hatch.drawEgg(frame)
    }else a.actor(244,309,1.51,'guide',{wave:a.sm(0,.9,j/30)-a.sm(1.77,2.68,j/30),look:.9,smile:.9})
   }else if(i===2){
    if(puppet){
     g.translate(320,373);g.scale(1.56,1.56);g.translate(-447,-490)
     src.investigator(199+j)
    }else{
     g.translate(315-306*v,0)
     a.perform(0,617,1.04,'sovereign',{walk:{distance:306,steps:6,progress:v},look:.88,mood:'relieved'})
    }
   }else{
    g.translate(310-450*v,0)
    if(puppet){
     g.translate(450*v,0);g.scale(-1,1)
     const t=7.4+j/30
     if(!index)src.pup(0,547,1.57,t)
     else src.pup(450*v,547,1.57,t,{walk:{distance:450,steps:7,progress:v}})
    }else a.hound(0,547,1.57,{walk:{distance:450,steps:7,progress:v},look:.95,wag:.85,tongue:.7})
   }
   g.restore()
   ctx.drawImage(a.c,0,0,960,1080,index*640,0,640,720)
  })
  const dark='#102e40'
  ctx.fillStyle=dark;ctx.fillRect(0,0,1280,84);ctx.fillRect(0,649,1280,71)
  ctx.fillRect(638,0,4,720)
  label(clip[i],640,44,36,'#fff8df')
  label(show+'  '+previous,320,685,29,'#ffffff')
  label(show+'  '+next,960,685,29,'#7af2c6')
  return canvas
 }
}
async function run(folder,file){
 const draw=compare(folder)
 const enc=spawn('ffmpeg',['-v','error','-n','-f','rawvideo','-s','1920x1080','-pix_fmt','rgba','-framerate','30','-i','pipe:0','-f','wav','-i','pipe:3','-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-c:a','aac','-b:a','224k','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit','pipe']})
 const done=once(enc,'close')
 enc.stdin.on('error',()=>{});enc.stdio[3].on('error',()=>{})
 enc.stdio[3].end(require('./fetch-sound.cjs').build(true))
 for(let n=0;n<330;n++){
  if(enc.stdin.destroyed)break
  if(!enc.stdin.write(Buffer.from(draw(n).data())))await once(enc.stdin,'drain')
 }
 enc.stdin.end()
 if((await done)[0])throw Error('Comparison encoder failed')
}
if(require.main===module)run(process.argv[2],process.argv[3]).catch(e=>{console.error(e);process.exitCode=1})
module.exports={compare}
