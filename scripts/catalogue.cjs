'use strict'
const fs=require('node:fs'),path=require('node:path')
const {cards}=require('./library.cjs'),{direct}=require('./director.cjs')
const {createCanvas}=require('@napi-rs/canvas')
const thumb=createCanvas(480,270),out=thumb.getContext('2d')
const grid=createCanvas(1152,Math.ceil(cards.length/6)*126),gg=grid.getContext('2d')
// Generate a single temporary cue reel. Slice the original cues into local, playable examples.
const {execFileSync}=require('node:child_process')
const tracks=new Map()
function previews(){
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'studio-'))
 try{
  const wav=path.join(dir,'audition.wav'),json=path.join(dir,'cues.json')
  const sounds=cards.filter(v=>v.section==='Sound')
  const cues=sounds.map((v,i)=>{
   const [offset,...args]=JSON.parse(v.code.slice(7))[0]
   return [i*8+offset+.045,...args]
  })
  fs.writeFileSync(json,JSON.stringify({frames:240*cues.length,cues}))
  execFileSync(require('./python.cjs')(),[path.join(__dirname,'sound.py'),json,wav])
  sounds.forEach((row,i)=>{
   const audio=execFileSync('ffmpeg',['-v','error','-ss',String(i*8),'-t',row.id==='fx-waves'||row.id==='fx-score'?'6.4':'2.8','-i',wav,'-c:a','libmp3lame','-b:a','112k','-f','mp3','pipe:1'])
   tracks.set(row.id,'data:audio/mpeg;base64,'+audio.toString('base64'))
  })
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
}
previews()
const data=cards.map((entry,i)=>{
 const p=direct({shots:[{name:entry.name,to:2,draw:entry.draw}]})
 const n=({goal:51,wipe:15,ride:41,greeting:42,lineup:49,levers:37,mail:28,clock:6,track:32,relay:55,flight:42,through:27,hoof:9,perch:9})[entry.id]??23
 out.drawImage(p.draw(n),0,0,480,270)
 const x=i%6*192,y=Math.floor(i/6)*126
 gg.drawImage(thumb,x,y,192,108)
 gg.fillStyle='#152d40';gg.fillRect(x,y+108,192,18)
 gg.fillStyle='#ffffff';gg.font='12px Round, sans-serif';gg.fillText(entry.id,x+6,y+121)
 const image=thumb.toDataURL('image/jpeg',.88)
 const motion=[]
 if(['Action','Direction','Acting'].includes(entry.section)||['wipe','handle','copy','goal'].includes(entry.id)){
   const small=createCanvas(336,189),ctx=small.getContext('2d')
   for(let i=0;i<60;i+=5){ctx.drawImage(p.draw(i),0,0,336,189);motion.push(small.toDataURL('image/jpeg',.76))}
 }
 return {...entry,image,motion,audio:tracks.get(entry.id)}
})
const html=fs.readFileSync(path.join(__dirname,'shelf.html'),'utf8').replace('/*CARDS*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
fs.writeFileSync(process.argv[2]||'Catalogue.html',html)
if(process.argv[3])fs.writeFileSync(process.argv[3],grid.toBuffer('image/jpeg',93))
console.log(cards.length,'cards')
