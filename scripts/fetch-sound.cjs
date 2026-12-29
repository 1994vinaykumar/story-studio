'use strict'
// Original 11-second stereo cue sheet. Render without a network, samples or TTS.
const fs=require('node:fs')
const sr=48000,frames=330,N=frames*sr/30
const {PI,sin,exp,cos,sqrt,tanh,min}=Math,turn=2*PI
const mix=new Float64Array(N*2)
let state=121480
function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return (state/2147483648)-1}
function add(frame,duration,gain,pan,f){
 const offset=Math.round(frame*sr/30),samples=Math.ceil(duration*sr)
 for(let i=0;i<samples&&i+offset<N;i++){
  if(i+offset<0)continue
  const u=i/samples,t=i/sr,x=typeof pan==='function'?pan(u):pan
  const v=gain*f(t,u)*min(1,t*1100,(1-u)*48)
  mix[2*(i+offset)]+=v*sqrt(.5-.5*x)
  mix[2*(i+offset)+1]+=v*sqrt(.5+.5*x)
 }
}
function note(n,midi,level,pan=.1,duration=.68,round=0){
 const w=turn*440*2**((midi-69)/12)
 add(n,duration,level,pan,(t,u)=>{
  const p=t*w+.003*sin(31*t)
  return min(1,t*175)*(1-u)**1.3*(sin(p)+.45*sin(p*2.002)*exp(-6*t)+
    .2*sin(p*3.003)*exp(-12*t)+.13*sin(p*(round?4.21:4))*exp(-15*t))
 })
}
function sand(n,pan,level=1){
 let r=0,last=0
 add(n,.124,.064*level,pan,(t,u)=>{
  const high=random();r=.95*r+.05*high
  last=.67*last+.33*high
  return (sin(turn*t*(172-68*u))*.79+r*2.8+.21*last)*exp(-6*u)
 })
}
function air(n,duration,gain,pan,hz){
 let a=0,b=0
 add(n,duration,gain,pan,(t,u)=>{
  const w=random(),k=hz*(.6+.5*sin(PI*u))
  a+=k*(w-a);b+=.026*(a-b)
  return (a-b)*sin(PI*u)**1.4
 })
}
function yap(n,f,pan){
 let phase=0
 add(n,.182,.109,pan,(t,u)=>{
  phase+=turn*f*(1+.35*sin(PI*min(1,u*1.8))-.21*u+.025*random())/sr
  return tanh(1.42*sin(phase)+.76*sin(2*phase)+.58*sin(3*phase)+.46*random())*sin(PI*u)**.74*exp(-1.3*u)
 })
}
function score(){
 // Plucked melody with a deliberate gap for the throw.
 const pattern=[62,66,69,71,69,66,64,69,67,71,74,76,74,71,69,67,66,69,74,76,78,76,74,71]
 const chords=[[38,54,57],[43,55,59],[47,54,62],[45,52,61],[43,55,59],[38,54,57]]
 chords.forEach(([root,x,y],i)=>{
  const n=54*i
  note(n,root,.128,-.03,1.12)
  note(n+27,root+7,.094,.11,.73)
  for(const v of [13.5,40.5]){note(n+v,x,.061,-.47);note(n+v+.41,y,.061,-.22)}
 })
 pattern.forEach((m,i)=>{
  if(i===10||i===11)return
  const n=i*13.5
  note(n,m+12,.063,.23,.61,1);note(n+.36,m,.077,-.18,.58)
  if(i%4===2)note(n+7,m+8,.037,.37,.28,1)
 })
 note(316,74,.089,.12,.45);note(317,81,.078,-.19,.41,1)
}
function build(comparison=false){
 state=121480;mix.fill(0);score()
 for(let i=0;i<5;i++)air(i*82-27,3.98,.035,i%2?.58:-.59,.078)
 if(!comparison){
  for(const n of [19,34,49,68])sand(n,-.53+n/280,1.34)
  for(const n of [16,24,32,38,45,53,62,135,141,146,152,159,193,198,204,258,264,270,275,281,286,292,297,303])sand(n,.26,.65)
  yap(86,424,.28);yap(97,512,.32)
  air(121,.47,.083,-.48,.33)
  air(134,.66,.194,u=>u*1.3-.61,.4)
  air(154,.48,.081,u=>u*.51-.38,.27)
  sand(172,.17,2.1)
  add(172,.163,.117,.16,(t,u)=>sin(turn*t*(644+161*u))*exp(-4*u))
  sand(186,.41,2.3);sand(188,.47,1.39)
  air(226,.46,.058,-.1,.33)
  for(let k=0;k<3;k++)air(306+8*k,.17,.044,.16,.21)
 }else for(const n of [82,164,247])air(n-5,.35,.088,u=>.74*u-.37,.25)
 for(let i=N-1;i>sr*.215;i--){
  for(let ch=0;ch<2;ch++)mix[2*i+ch]+=.12*mix[2*(i-3744)+1-ch]+.074*mix[2*(i-10000)+ch]
 }
 const data=Buffer.alloc(44+4*N)
 data.write('RIFF');data.writeUInt32LE(36+4*N,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16)
 data.writeUInt16LE(1,20);data.writeUInt16LE(2,22);data.writeUInt32LE(sr,24);data.writeUInt32LE(4*sr,28)
 data.writeUInt16LE(4,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(4*N,40)
 for(let i=0;i<N*2;i++){
  const gain=min(1,i/(sr*.04),(N*2-i)/(sr*.55))
  data.writeInt16LE(Math.round(28000*tanh(2.22*mix[i])*gain),44+2*i)
 }
 return data
}
module.exports={build}
if(require.main===module)fs.writeFileSync(process.argv[2],build(process.argv[3]==='compare'),{flag:'wx'})
