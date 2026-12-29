'use strict'
// A film is a local JS file exporting a plan. The output is always outside the source file.
const fs=require('node:fs'),path=require('node:path')
const {spawn,spawnSync}=require('node:child_process')
const {once}=require('node:events')
const {createCanvas}=require('@napi-rs/canvas')
const {direct}=require('./director.cjs')
function run(exe,args){
 const r=spawnSync(exe,args,{encoding:'utf8',maxBuffer:8e6})
 if(r.error||r.status!==0)throw Error(r.error?.message||r.stderr||exe+' failed')
 return r.stdout
}
function probe(file){
 const streams=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',file])).streams
 const v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio')
 return {width:v?.width,height:v?.height,frames:Number(v?.nb_frames),rate:v?.r_frame_rate,duration:Number(v?.duration),seconds:Number(a?.duration),channels:a?.channels,rateHz:Number(a?.sample_rate)}
}
function proof(film,out,flat=false){
 const cols=Math.min(4,film.shots.length),w=film.width>film.height?384:216,h=film.width>film.height?216:384
 const cells=flat?film.shots.flatMap(q=>[q.start,Math.floor((q.start+q.end-1)/2),q.end-1]):film.shots.map(q=>q.start+Math.floor(q.frames*(q.proof??.62)))
 const doc=createCanvas(cols*w,Math.ceil(cells.length/cols)*(h+26)),g=doc.getContext('2d')
 g.fillStyle='#13263b';g.fillRect(0,0,doc.width,doc.height)
 g.font='bold 14px Round, sans-serif';g.fillStyle='#fffcf1'
 cells.forEach((n,i)=>{
  const x=(i%cols)*w,y=Math.floor(i/cols)*(h+26)
  g.drawImage(film.draw(n),x,y,w,h)
  g.fillText((n/30).toFixed(2)+'s    '+film.locate(n).shot.name,x+10,y+h+18,w-20)
 })
 fs.writeFileSync(out,doc.toBuffer('image/jpeg',93),{flag:'wx'})
}
function srt(captions){
 const tc=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',')
 return captions.map(([a,b,txt],i)=>[i+1,tc(a)+' --> '+tc(b),txt,''].join('\n')).join('\n')
}
async function render(film,out,voice,python,picture=false){
 const dir=fs.mkdtempSync(path.join(path.dirname(out),'.studio-'))
 let ff
 try{
  let audio=[]
  if(!picture&&film.stereo&&!voice){
   const track=path.join(dir,'mix.wav')
   fs.writeFileSync(track,require('./stereo.cjs').stereo(film.stereo,film.frames))
   audio=['-i',track]
  }else if(!picture&&(voice||film.score.cues.length)){
   if(film.stereo)console.warn('Using the supplied narration in place of the example mix.')
   const track=path.join(dir,'mix.wav'),score=path.join(dir,'score.json')
   fs.writeFileSync(score,JSON.stringify(film.score))
   run(python||require('./python.cjs')(),[path.join(__dirname,'sound.py'),score,track,...(voice?[path.resolve(voice)]:[])])
   audio=['-i',track]
  }
  let cc=[]
  if(!picture&&film.captions.length){
   const sub=path.join(dir,'captions.srt')
   fs.writeFileSync(sub,srt(film.captions))
   cc=['-i',sub]
  }
  const work=path.join(dir,'new.mp4')
  ff=spawn('ffmpeg',['-nostdin','-v','error','-n','-f','rawvideo','-pixel_format','rgba','-video_size',film.width+'x'+film.height,'-framerate','30','-i','pipe:0',...audio,...cc,'-map','0:v',
   ...(audio.length?['-map','1:a','-c:a','aac','-b:a','256k']:[]),
   ...(cc.length?['-map',(audio.length?2:1)+':s','-c:s','mov_text','-metadata:s:s:0','language=eng','-disposition:s:0','0']:[]),
   '-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',work],
   {stdio:['pipe','ignore','inherit']})
  let failure
  ff.stdin.on('error',e=>{failure=e})
  const done=once(ff,'close').catch(e=>{failure=e;return [-1]})
  for(let n=0;n<film.frames;n++){
   if(failure||ff.stdin.destroyed)throw failure||Error('Video pipe closed')
   if(!ff.stdin.write(Buffer.from(film.draw(n).data())))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  if((await done)[0]!==0||failure)throw failure||Error('Encoder failed')
  const info=probe(work)
  if(info.frames!==film.frames||info.rate!=='30/1'||info.width!==film.width||info.height!==film.height||
    (audio.length&&(info.channels!==2||info.rateHz!==48000||Math.abs(info.seconds-film.duration)>.034)))throw Error('Export check failed')
  fs.copyFileSync(work,out,fs.constants.COPYFILE_EXCL)
  console.log(JSON.stringify(info))
 }finally{
  if(ff&&ff.exitCode===null)ff.kill()
  fs.rmSync(dir,{recursive:true,force:true})
 }
}
async function main(args){
 const [mode,entry,file,voice]=args
 if(mode==='audit'){
  if(!entry||!file)throw Error('studio.cjs audit film.mp4 expected-frames [--silent] [--portrait]')
  console.log(run(require('./python.cjs')(),[path.join(__dirname,'audit.py'),entry,file,...args.slice(3)]).trim())
  return
 }
 if(!['proof','edges','score','check','render','picture'].includes(mode)||!entry)throw Error('studio.cjs check|proof|edges|score|picture|render plan.cjs [new-output] [narration]')
 const plan=require(path.resolve(entry))
 const film=direct(typeof plan==='function'?plan({words:require('./director.cjs').words,frame:require('./art.cjs').frame}):plan)
 console.log(film.frames+' frames / '+film.shots.length+' shots / '+film.duration.toFixed(3)+' seconds')
 film.check().forEach(w=>console.warn(w))
 if(mode==='check')return
 if(!file||fs.existsSync(file))throw Error('Provide a fresh output filename')
 const out=path.resolve(file)
 if(mode==='picture'){
  if(voice)throw Error('picture writes video only')
  return render(film,out,undefined,undefined,true)
 }
 if(mode==='render')return render(film,out,voice)
 if(mode==='score'&&film.stereo)throw Error('The plan supplies a finished PCM mix. Use the mix generator to export its WAV.')
 if(mode==='score')return fs.writeFileSync(out,JSON.stringify(film.score,null,2),{flag:'wx'})
 proof(film,out,mode==='edges')
}
module.exports={main,render,proof,probe,srt}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1})

