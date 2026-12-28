"""Stereo score and foley. Inputs are a frame-based cue sheet and optional dry narration."""
import json, math, subprocess, sys, wave
from pathlib import Path
import numpy as np
from numpy import sin,cos,exp,pi
sr=48000
cfg=json.loads(Path(sys.argv[1]).read_text())
N=cfg['frames']*(sr//30)
if not isinstance(N,int) or N<1600: raise ValueError('Invalid frame count')
rng=np.random.default_rng(cfg.get('seed',170))
music=np.zeros((N,2),np.float32)
foley=np.zeros_like(music)
def timeline(d): return np.arange(round(sr*d))/sr
def add(pos,y,p=0,bus=foley):
    i=round(pos*sr)
    left,right=max(0,i),min(N,i+len(y))
    if right<=left:return
    y=y[left-i:right-i]
    bus[left:right,0]+=math.sqrt(1-p)*y
    bus[left:right,1]+=math.sqrt(1+p)*y
def soft(t,a=.01,r=.01):
    return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/r)
def band(t,lo,hi):
    x=rng.normal(0,1,len(t))
    a=np.r_[0,np.cumsum(x)]
    def blur(n):return (a[n:]-a[:-n])/n
    x1=blur(max(1,int(sr/hi*.44)))
    x2=blur(max(2,int(sr/lo*.44)))
    v=x1[:len(x2)]-x2
    return np.pad(v/v.std(),(0,len(t)-len(v)))
def note(pos,midi,amp=.015,pan=0,kind='pl',dur=1.03,bus=music):
    if kind not in ('pizz','pl','vibe','key','reed','pad'):raise ValueError('Unknown instrument '+kind)
    t=timeline(dur)
    f=440*2**((midi-69)/12)
    phi=2*pi*f*t
    def stack(ratios,decay,stiff=.00046):
        y=np.zeros_like(t)
        for k,v in enumerate(ratios,1):
            y+=v*sin(k*phi*(1+k*k*stiff)+k*.047*sin(31*t))*exp(-t*decay*(.66+.34*k))
        return y
    if kind=='pl':
        y=stack([1,.49,.24,.21,.05,.063,.04,.048],4.75,.00012)
        y+=.098*band(t,880,4700)*exp(-45*t)
        y*=soft(t,.002,.06)
    if kind=='key':
        y=stack([.92,.31,.33,.09,.13,.048,.01],2.63,.000123)+.43*sin(phi*1.002)*exp(-t*2.8)
        y*=soft(t,.006,.12)
    if kind=='pizz':
        y=stack([1,.65,.28,.15,.066,.06,.07,.02],5.9,.00006)
        y+=.15*band(t,50,950)*exp(-37*t)
        y*=soft(t,.005,.06)
    if kind=='vibe':
        y=(sin(phi)+.26*sin(2.984*phi)*exp(-6*t)+.32*sin(phi*4.033)*exp(-11*t))*exp(-3.46*t)
        y*=soft(t,.003,.072)
    if kind=='reed':
        ph=phi+.22*sin(t*29)-.6*(1-exp(-t*54))
        y=(sin(ph)+.22*sin(2*ph)+.105*sin(3*ph)+.025*band(t,700,2400))*(1+.07*sin(31*t))
        y*=soft(t,.06,.103)
    if kind=='pad':
        y=(sin(phi*1.003)+.62*sin(phi*.997)+.19*sin(2*phi)+.11*sin(3.002*phi))*np.sin(pi*t/dur)**1.7
    add(pos,y*amp,pan,bus)
# Chord voicings can be combined into any phrase.
chords={'G':[43,55,59,62,69],'C':[36,55,60,64,67],'D':[38,54,57,62,64],'e':[40,55,59,64,67],'a':[45,57,60,64,67],'b':[47,54,59,62,66],'A':[45,55,57,61,64],'F':[41,57,60,65,69]}
def phrase(start,end,ch,mode='waltz',volume=1):
    measure=(end-start)/len(ch)
    for bar,sym in enumerate(ch):
        pos=start+measure*bar
        bass,*tri=chords[sym]
        def p(a):return pos+a*measure
        def play(a,n,gain,pan,k='pl',d=1): note(p(a),n,gain*.001*volume,pan,k,d)
        loud=mode=='run'
        play(0,bass,26 if loud else 22,-.1,'pizz')
        if mode in ('waltz','run'):
            for count,a in enumerate([1/3,2/3] if not loud else [.25,.75]):
                for i,m in enumerate(tri[:3]):
                    play(a+.009*i,m,7.6-i*.29,.39,'pl',.5)
                play(a,tri[(bar-count)%4]+12,5.8,-.63,'vibe',.55)
            if loud or bar%2:play(.5 if loud else 5/6,bass+7,15.5,-.08,'pizz',.46)
            if loud:
                for l in range(8):
                    t=timeline(.11)
                    add(p(l/8),(.00185 if l%2 else .00115)*band(t,4600,12500)*np.sin(pi*t/.11)**2,-.46,music)
                    if l%2:play(l/8,tri[(bar+l//2)%4],8.35,-.41,'pl',.53)
            if bar%3==0:
                for i,m in enumerate(tri[1:3]):play(-.13,m,3.7,.4*(-1)**i,'pad',measure*1.26)
        elif mode=='quiet':
            for j,q in enumerate([0,1,3,2] if bar%2 else [1,2,0,3]):
                play(j/5,tri[q],6.6,(-1)**q*.29,'key',1.49)
            for j,m in enumerate(tri[:3]):play(-.1,m,3.6,.44*(-1)**j,'pad',measure*1.39)
        else:
            play(.41,tri[1],9,.47,'pizz',.65)
            play(.69,tri[3],9,-.42,'pl',.73)
def tune(start,unit,notes,amp=.0082,k='reed',pan=-.24):
    for loc,midi,n in notes:
        note(start+loc*unit,midi,amp,pan,k,n*unit)

def air(pos,duration,level,lo=100,hi=1800,pan=0,flutter=0):
    t=timeline(duration)
    x=band(t,lo,hi)*np.sin(pi*t/duration)**1.7
    if flutter:x*=.77+.23*sin(2*pi*t*flutter+sin(t*4)*.93)
    add(pos,x*level,pan)
def knock(pos,freq,amp=.036,p=0,decay=25):
    t=timeline(min(7/decay,.6))
    x=.63*sin(2*pi*freq*t+.4)+.34*sin(2*pi*freq*1.49*t)+.26*sin(2*pi*freq*2.37*t+.3)+.17*sin(2*pi*freq*4.413*t)
    x*=exp(-decay*t)
    x+=.47*band(t,1000,6800)*exp(-decay*2.21*t)+.21*band(t,132,618)*exp(-decay*t)
    add(pos,amp*x*soft(t,.00054,.01),p)
def bend(pos,start,end,d,a,p=0,v=0):
    t=timeline(d)
    y=np.cumsum(np.linspace(start,end,len(t))+v*sin(t*32.9))*2*pi/sr
    x=(sin(y)+.28*sin(2*y)+.09*sin(3*y))*np.sin(pi*t/d)**1.2
    add(pos,x*a,p)
def chime(pos,n,a=.018,p=.03):
    note(pos,n,a,p,'vibe',1.24,foley)
    note(pos+.032,n+12,.23*a,-p,'vibe',.98,foley)
def swish(pos,d=.48,g=.011,p=.15):
    air(pos,d,g,104,1040,p)
    air(pos+d*.19,d*.75,g*.39,659,5300,-p)
def slide(pos,d=.48):
    air(pos,d,.008,319,2800,-.29,15)
    bend(pos+.025,305,611,d-.075,.007,.29,7)
    knock(pos+d-.04,681,.029,.33,47);knock(pos+d,1382,.011,.39,30)
def sea(a,b):
    for i in range(int((b-a)/2.1)+1):
        air(a-1+i*2.1,4.14,.00294,70,1283,(-1)**i*.65,.63)
        air(a+i*2.1,2.88,.00146,930,4510,(-1)**(i+1)*.65,1.27)
def bird(pos,p=-.56):
    bend(pos,764,1180,.195,.0069,p,36)
    bend(pos+.108,1210,613,.39,.0069,p,24)
def whistle(pos,amp=.009):
    for f in [163,205,246]:
        t=timeline(.99)
        x=2*pi*f*t-.66*sin(18*t)-1.4*sin(8*t)
        y=(sin(x)+.36*sin(2*x)+.28*sin(3*x)+.12*sin(5*x))*(1+.016*band(t,1400,5115))
        add(pos,y*amp*soft(t,.14,.36),.23)

def gear(pos):
    for k in range(9):
        knock(pos+k*.041,400+90*(k%2),.014,.26,64)
    knock(pos+.34,192,.045,-.12,21)
    knock(pos+.372,760,.017,.26,33)

def tick(pos,p=0):
    knock(pos,1492,.041,p,57)
    knock(pos+.037,2491,.015,-p,89)
def hooves(start,duration,volume=.87):
    # Absolute phase matches art.gait during changes of camera and crop.
    for cycle in range(math.floor(start*1.68),math.ceil((start+duration)*1.68)+2):
        for leg,offset in enumerate([0,.137,.52,.657]):
            pos=(cycle-offset)/1.68
            if start<=pos<start+duration:
                level=volume*[1.23,.89,1,.72][leg]
                pan=-.19+.13*leg
                freq=rng.uniform(205,245)+66*(leg%2)
                knock(pos,freq,.044*level,pan,28)
                bend(pos-.015,131,67,.093,.027*level,pan)
                air(pos,.149,.006*level,510,4600,pan)
                knock(pos+.013,542+17*leg,.019*level,pan,42)
def score(pos,duration,ch,mode='waltz',volume=1):
    if not ch or mode not in ['run','waltz','quiet','sneak'] or duration<=0:raise ValueError('Invalid score')
    phrase(pos,pos+duration,ch,mode,volume)
def waves(pos,duration):
    sea(pos,pos+duration)
fx={fn.__name__:fn for fn in (note,tune,air,knock,bend,chime,swish,slide,bird,whistle,gear,tick,hooves,score,waves)}
for pos,kind,*args in cfg['cues']:
    if kind not in fx or not 0<=pos<N/sr:raise ValueError('Unknown or out-of-range cue '+kind)
    fx[kind](pos,*args)
for dt,pan,gain in ((.042,1,.141),(.069,0,.115),(.113,1,.094),(.182,0,.065),(.29,1,.045)):
    delay=int(sr*dt)
    for j in range(delay,N,sr*6):
        music[j:j+sr*6,pan]+=gain*music[j-delay:min(j+sr*6,N)-delay,1-pan]
voice=np.zeros(N,np.float32)
bed_gain=1 if len(sys.argv)>3 else 3.65
if len(sys.argv)>3:
    raw=subprocess.check_output(['ffmpeg','-nostdin','-v','error','-i',sys.argv[3],'-vn','-ac','1','-ar',str(sr),'-f','f32le','pipe:1'])
    v=np.frombuffer(raw,dtype='<f4')
    if len(v)>N and np.max(np.abs(v[N:]))>.001:raise ValueError('Narration extends past the final frame. Extend the plan or trim at a verified pause.')
    if not len(v) or not np.all(np.isfinite(v)):raise ValueError('Invalid voice samples')
    # Normalize the active blocks so different voice exports sit over the same score.
    a=v[:len(v)//480*480].reshape(-1,480)
    levels=np.mean(a*a,axis=1)
    active=levels[levels>1e-5]
    gain=min(4,.071/np.sqrt(np.mean(active))) if len(active) else 1.
    voice[:min(N,len(v))]=v[:N]*gain
    del v,raw,a
# One continuous master. Keep the full take through the last word.
env=np.sqrt(np.mean(voice.reshape(-1,800)**2,axis=1))
env=np.convolve(np.pad(np.minimum(env*23,1),(10,10),'edge'),np.ones(21)/21,'valid')
with wave.open(open(sys.argv[2],'xb'),'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(sr)
    for i in range(0,N,sr*4):
        stop=min(N,i+sr*4)
        ix=np.arange(i,stop)
        duck=np.interp(ix,np.arange(len(env))*800+400,env)
        fade=np.minimum(1,(N-1-ix)/min(N*.15,sr*.37))**.78
        bed=music[i:stop]*(1.12-.25*duck[:,None])+foley[i:stop]*1.08
        mixed=voice[i:stop,None]+bed_gain*bed*fade[:,None]
        out=.854*np.tanh(3.06*mixed)*np.minimum(1,np.minimum(ix,N-1-ix)/150)[:,None]
        if not np.all(np.isfinite(out)):raise ValueError('Nonfinite signal')
        w.writeframes(np.round(out*32767).astype('<i2').tobytes())

