'use strict'
function parseSrt(source){
 const time=s=>{
  if(!/^\d{2,}:[0-5]\d:[0-5]\d,\d{3}$/.test(s))throw Error('Invalid SRT time '+s)
  const [h,m,sec,ms]=s.split(/[:,]/).map(Number)
  return (3600000*h+60000*m+1000*sec+ms)/1000
 }
 return source.replace(/^\uFEFF/,'').trim().split(/\r?\n\s*\r?\n/).map(block=>{
  const [number,times,...lines]=block.split(/\r?\n/)
  if(!/^\d+$/.test(number)||!lines.length)throw Error('Invalid SRT block')
  const [s,e]=times.split(/\s+-->\s+/)
  return [time(s),time(e),lines.join('\n')]
 })
}
function paint(a,text,options={}){
 const portrait=a.height>a.width
 const {x=portrait?331:640,y=portrait?971:628,size=portrait?44:36,maxWidth=portrait?538:1030,
  fill='#201933f3',color='#fffdf3',accent='#ffca38'}=options
 const g=a.g,measure=s=>g.measureText(s).width
 g.font='bold '+size+'px Round, sans-serif'
 let lines=text.split('\n')
 if(lines.length===1&&measure(text)>maxWidth){
  const words=text.split(/\s+/)
  let cost=Infinity
  for(let j=1;j<words.length;j++){
   const pair=[words.slice(0,j).join(' '),words.slice(j).join(' ')]
   const score=Math.max(...pair.map(measure))
   if(score<cost){cost=score;lines=pair}
  }
 }
 const w=Math.min(maxWidth,Math.max(...lines.map(measure)))+48
 const step=Math.round(size*1.18),h=step*lines.length+24,top=y-h/2
 if(top<0||top+h>a.height||x<w/2||x+w/2>a.width)throw RangeError('Caption exceeds stage bounds')
 a.rect(x-w/2,top,w,h,fill,18)
 lines.forEach((line,i)=>a.title(line,x,top+12+(i+.5)*step-1,size,i===lines.length-1?accent:color,maxWidth))
}
module.exports={parseSrt,paint}
