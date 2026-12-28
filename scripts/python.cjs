'use strict'
// Honor an explicit environment first. Otherwise probe Python installations for this skill only.
const {spawnSync}=require('node:child_process')
const {existsSync}=require('node:fs')
const {join,delimiter}=require('node:path')
module.exports=function python(){
 const exe=process.platform==='win32'?['python.exe','python3.exe']:['python3','python']
 const onPath=[...new Set((process.env.PATH||'').split(delimiter).filter(Boolean))]
 const choices=process.env.STUDIO_PYTHON?[process.env.STUDIO_PYTHON]:
    onPath.flatMap(dir=>exe.map(name=>join(dir,name))).filter(existsSync)
 for(const file of choices){
  const r=spawnSync(file,['-B','-c','import numpy,sys; assert sys.version_info >= (3,9)'],{stdio:'ignore',timeout:12000})
  if(r.status===0)return file
 }
 throw Error('Set STUDIO_PYTHON to a Python 3.9+ interpreter with NumPy. Install NumPy in that environment if needed.')
}
