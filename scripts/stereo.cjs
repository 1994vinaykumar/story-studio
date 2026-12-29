'use strict'
// The shipped effect mix is an interleaved 16-bit PCM WAV with a standard
// 44-byte header. Validate it before the first frame reaches the encoder.
function stereo(build,frames){
 if(typeof build!=='function')throw TypeError('Expected a stereo mix function')
 const b=build()
 if(!Buffer.isBuffer(b)||b.length!==44+6400*frames||
    b.toString('ascii',0,4)!=='RIFF'||b.readUInt32LE(4)!==b.length-8||
    b.toString('ascii',8,16)!=='WAVEfmt '||b.readUInt32LE(16)!==16||
    b.readUInt16LE(20)!==1||b.readUInt16LE(22)!==2||b.readUInt32LE(24)!==48000||
    b.readUInt32LE(28)!==192000||b.readUInt16LE(32)!==4||b.readUInt16LE(34)!==16||
    b.toString('ascii',36,40)!=='data'||b.readUInt32LE(40)!==b.length-44)
  throw Error('Use a 48 kHz stereo PCM16 WAV with exactly 1600 samples per channel per video frame')
 return b
}
module.exports={stereo}
