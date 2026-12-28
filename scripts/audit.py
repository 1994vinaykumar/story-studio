"""Decode the complete export, verify frame/audio clocks and flag cuts or stalls for review."""
import argparse, json, subprocess, sys
import numpy as np
parser=argparse.ArgumentParser()
parser.add_argument('file')
parser.add_argument('frames',type=int)
parser.add_argument('--silent',action='store_true')
parser.add_argument('--portrait',action='store_true')
args=parser.parse_args()
dims=(1080,1920) if args.portrait else (1920,1080)
size='108:192' if args.portrait else '192:108'
def probe(*cmd):
    return json.loads(subprocess.check_output(['ffprobe','-v','error',*cmd,'-of','json',args.file]))
streams=probe('-show_streams')['streams']
v=next(s for s in streams if s['codec_type']=='video')
a=next((s for s in streams if s['codec_type']=='audio'),None)
def require(ok,detail):
    if not ok:raise SystemExit(detail)
require((v['width'],v['height'],v['r_frame_rate'],v['avg_frame_rate'])==(*dims,'30/1','30/1'),'Expected 1080p at constant 30 fps')
require(abs(float(v['duration'])-args.frames/30)<.001,'Incorrect duration')
base=['ffmpeg','-nostdin','-v','error','-xerror','-i',args.file]
p=subprocess.Popen([*base,'-an','-vf',f'scale={size}:flags=bilinear,format=gray','-fps_mode','passthrough','-f','rawvideo','-'],stdout=subprocess.PIPE)
n=0
prev=None
streak=1
contrasts=[]
cuts=[]
holds=[]
while True:
    data=p.stdout.read(192*108)
    if not data:break
    require(len(data)==192*108,'Short frame')
    x=np.frombuffer(data,dtype='uint8').astype('int16')
    contrasts.append(float(x.std()))
    if prev is not None:
        change=np.mean(np.abs(x-prev))
        if change>24:cuts.append(n)
        if change<.002:streak+=1
        else:
            if streak>=15:holds.append([n-streak,n-1])
            streak=1
    prev=x
    n+=1
if streak>=15:holds.append([n-streak,n-1])
require(p.wait()==0 and n==args.frames,'Failed video decode or frame count')
report=dict(decoded=n,seconds=n/30,low_detail=[i for i,v in enumerate(contrasts) if v<3],large_changes=cuts,static_ranges=holds)
if a or not args.silent:
    require(a and a['channels']==2 and a['sample_rate']=='48000','Expected stereo 48 kHz')
    require(abs(float(a['duration'])-n/30)<.034,'Audio duration differs by over one frame')
    p=subprocess.Popen([*base,'-vn','-map','0:a:0','-f','f32le','-'],stdout=subprocess.PIPE)
    peak=count=0
    power=np.zeros(2)
    while True:
        block=p.stdout.read(8*48000)
        if not block:break
        x=np.frombuffer(block,dtype='<f4').reshape(-1,2)
        require(np.all(np.isfinite(x)),'Non-finite audio')
        peak=max(peak,float(np.abs(x).max()))
        power+=(x*x).sum(axis=0)
        count+=len(x)
    require(p.wait()==0 and abs(count-n*1600)<=1600 and np.all(power>0),'Audio is missing or truncated')
    report.update(audio_frames=count,peak=peak,rms_db=(10*np.log10(power/count)).round(2).tolist())
    require(peak<1,'Clipping in encoded audio')
print(json.dumps(report))

