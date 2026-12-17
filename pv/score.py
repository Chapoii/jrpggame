"""48 second original arrangement of the game's melodies, rendered at 48 kHz."""
import json, wave, math
from pathlib import Path
import numpy as np
P = Path(__file__).resolve().parent / "work"
tunes = json.loads((P / "themes.json").read_text())
sr=48000
rng=np.random.default_rng(587)
N=48*sr
out=np.zeros((N,2))
pi=np.pi
notes=[[48,52,55,59],[50,53,57,60],[52,55,59,62],[41,48,53,57],[43,50,55,59],[45,52,57,60]]
def timeline(length):
    return np.arange(int(length*sr))/sr
def put(start,y,gain=1,pan=0):
    k=int(round(sr*start))
    if k<0:
        y=y[-k:]
        k=0
    n=min(len(y),N-k)
    if n<=0:return
    y=y[:n]*gain
    out[k:k+n,0]+=y*np.sqrt(.5-.49*pan)
    out[k:k+n,1]+=y*np.sqrt(.5+.49*pan)
def hz(note):return 440*2**((note-69)/12)
def rise(t,a):return np.minimum(t/a,1)**.84
def sin(ph):return np.sin(2*pi*ph)
def ping(s,key,gain=.12,length=1.3,pan=0):
    t=timeline(length)
    p=hz(key)*t
    y=sin(p+.018*sin(p*2))*np.exp(-4.6*t/length)
    y+=.36*sin(2.001*p)*np.exp(-10*t/length)+.15*sin(p*3.008)*np.exp(-16*t/length)
    y+=.16*sin(p*.9993)*np.exp(-3*t/length)
    put(s,y*rise(t,.005)*rise(length-t,.05),gain,pan)
def chime(s,key=57,gain=.16):
    t=timeline(5.7)
    y=0
    for a,w,rate in [(.5,.25,1.1),(1,.8,.9),(1.002,.4,.83),(1.191,.22,1.3),(1.503,.22,1.24),(2,.35,.88),(2.51,.22,1.5),(3.014,.18,2.4),(4.152,.15,3.2),(5.41,.1,4)]:
        y+=w*sin(hz(key)*t*a)*np.exp(-t*rate)
    put(s,y*rise(t,.004)*rise(5.7-t,.13),gain)
def bow(s,key,length,gain=.08,pan=0,attack=.15,release=.38,kind="strings"):
    t=timeline(length+release)
    phase=hz(key)*t+.027*sin(5.1*t+key*.23)*rise(t,.23)
    env=rise(t,attack)*rise(length+release-t,release)**1.6
    if kind=="strings":
        y=np.zeros_like(t)
        for detune in [1.0019,.997,1.0053,.9999]:
            p=phase*detune+rng.random()
            y+=(sin(p)+.34*sin(p*2)+.19*sin(p*3)+.095*sin(p*4)+.058*sin(p*5))*.48
        env*=1+.07*sin(4.4*t)
    elif kind=="bass":
        y=sin(phase)+.28*sin(2*phase)+.17*sin(phase*3)
    else:
        y=sin(phase)+.13*sin(phase*2)+.22*sin(phase*3)+.067*sin(phase*5)
        y+=.22*sin(2.001*phase+0.1)
    put(s,y*env,gain,pan)
def sweepNoise(t,low,hi):
    # Two-pole shaped noise produced by differencing moving averages.
    n=len(t)
    x=np.cumsum(rng.standard_normal(n+low))
    y=(x[low:low+n]-x[:n])/low-(x[low:low+n]-x[low-hi:low-hi+n])/hi
    return y/(np.std(y)+.0001)
def sea(s,end,vol):
    t=timeline(end-s)
    for pan in (-.89,.89):
        a=sweepNoise(t,112,19)
        b=sweepNoise(t,801,138)
        swell=.24+.76*(.5+.5*sin(.24*t+.04*pan))**2
        put(s,(a*.51+b)*swell*rise(t,.45)*rise(end-s-t,1.45),vol,pan)
def rush(s,d=.48,v=.065,pan=0):
    t=timeline(d)
    w=(np.sin(pi*t/d))**2.8
    put(s,(sweepNoise(t,89,14)+.45*sweepNoise(t,584,140))*w,v,pan)
def thump(s,vol=.37,key=46):
    t=timeline(.77)
    y=sin(t*key+4.7*(1-np.exp(-t*38)))*np.exp(-9*t)
    y+=.34*sin(t*key*2.02)*np.exp(-11*t)
    y+=sweepNoise(t,45,5)*.24*np.exp(-t*97)
    put(s,y*rise(t,.002),vol)
def snap(s,vol=.15):
    t=timeline(.45)
    env=np.exp(-14*t)*rise(t,.001)
    put(s,(sweepNoise(t,20,3)*.8+.67*sin(187*t-.65*np.exp(-30*t)))*env,vol,.1)
def hat(s,vol=.025,d=.14,pan=.52):
    t=timeline(d)
    y=np.diff(rng.standard_normal(len(t)+1))
    put(s,y*rise(t,.001)*np.exp(-6*t/d),vol,pan)
def boom(s,gain=.5):
    t=timeline(2.6)
    y=sin(t*39+4*(1-np.exp(-9*t)))*np.exp(-2.7*t)
    y+=.46*sin(t*77+2*(1-np.exp(-10*t)))*np.exp(-3.7*t)
    y+=.35*sweepNoise(t,460,168)*np.exp(-4.4*t)
    put(s,y*rise(t,.01),gain)
def tick(s,pitch):
    t=timeline(.061)
    put(s,(sin(t*pitch)+sweepNoise(t,60,9)*.65)*np.exp(-108*t)*rise(t,.001),.13)
def harmony(s,ch,length=1.,level=1,mode="soft"):
    keys=notes[ch]
    big=mode=="fight"
    pad=mode=="pad"
    for j,k in enumerate(keys):
        bow(s,k+12,length-.014,(.048 if big else .047)*level,[-.7,-.31,.36,.68][j],min(.21,length*.16),.2 if big else .46)
    bow(s,keys[0]-12,length-.05,.16*level,0,.03,.18,"bass")
    if pad:return
    for j in range(round(length*8)):
        if not big and j%2:continue
        m=keys[[0,1,2,1,3,2,1,2][j%8]]
        if big:
            bow(s+j*.125,m,.08,(.126 if j%2==0 else .085)*level,(-1)**j*.3,.022,.07,"lead")
            if not j%2:ping(s+j*.125,12+m,.06*level,.29,(-1)**(j//2)*.46)
        else:
            ping(s+j*.125,m+12,.11*level,.78,(-1)**(j//2)*.42)
def motif(name,s,n,step=.25,gain=.132,bright=False):
    for j in range(n):
        key=60+tunes[name][2][j%16]
        t=s+j*step
        bow(t,key,step*.89,gain,0,.021,.11,"lead")
        ping(t,key,gain*.6,.58,.17)
        if bright:
            bow(t,key-12,.91*step,gain*.84,-.26,.04,.1)
            ping(t,key+12,gain*.28,.38,.36)
def lift(end,dur=1.6,vol=.055):
    t=timeline(dur)
    put(end-dur,(sweepNoise(t,53,7)*.87+.42*sin(143*t+212*t*t/dur))*rise(t,dur)**3*rise(dur-t,.04),vol)
def runup(end,keys,step=.052,g=.12):
    for j,key in enumerate(keys):
        ping(end-(len(keys)-j)*step,key,g,.85,-.5+j/len(keys))

# The tide stops. Small bell harmonics carry the original port melody.
sea(0,8.8,.032)
chime(.21,60,.147)
for i,ch in enumerate([0,3]):
    harmony(i*2,ch,2,.68,"pad")
for i,n in enumerate(tunes["port"][2][:8]):
    ping(.42+i*.45,60+n,.125,2.08,.15*(-1)**i)
rush(3.53,.65,.044)
for t,ch in [(4,5),(6,2)]: harmony(t,ch,2,.82,"pad")
boom(4,.39)
for t,k in [(4,1870),(4.5,2180),(5,1880),(5.5,2180),(6,1880),(6.5,2180),(7,1880),(7.5,2180)]:tick(t,k)
chime(5,52,.14)
for j,k in enumerate([76,74,72,71]):ping(5.85+.43*j,k,.095,1.34)
lift(8,1.24);runup(8,[55,59,62,67,71,74,79],.077)
# Travelling theme, with the game's arpeggios, doubled by bowed voices.
for i,ch in enumerate([0,3,4,0,2,5,3,4,5,3,2]):
    harmony(8+i,ch,1,.88)
    thump(8+i,.23);hat(8.25+i,.021)
    if i>1:snap(8.5+i,.06)
motif("port",8,16,.25,.117,True)
motif("wood",12,16,.25,.12)
motif("cave",16,8,.375,.102)
for s in [8,11,13.5,16,24,27.5,30,32,42]:
    hat(s,.06,1.17);rush(s-.25,.52,.05)
for t,k in [(16.50,81),(17.33,84),(18.06,88)]:ping(t,k,.15,1.28,.3)
runup(19,[64,67,71,76,79,83,88],.059,.084)
# Letter in the water, followed by the battle build.
sea(18.6,24.5,.029)
chime(19.02,69,.099)
harmony(19,5,2.0,.57,"pad");harmony(21,3,1.62,.58,"pad");harmony(22.63,4,1.26,.69,"pad")
for j,k in enumerate([76,72,71,67,69,72,76,79,83,79]):ping(19.18+.437*j,k,.124,1.31,.22*(-1)**j)
lift(24,1.68,.074)
for i in range(6):thump(23+i*.16,.10+.042*i,68-i*3)
# Action section. Sync each strike to the actual first flash of the battle effect.
for i,ch in enumerate([5,3,0,4,5,1,3,2,5,3,4,5]):
    s=24+i
    harmony(s,ch,1,.96,"fight")
    if i in [0,4,8]:boom(s,.23)
    thump(s,.32)
    if i%2==1:thump(s+.375,.19)
    if i%3!=1:thump(s+.75,.24)
    snap(s+.5,.14)
    for j in range(8):hat(s+.125*j,.027 if j%2 else .014,pan=(-1)**j*.54)
motif("battle",24,16,.25,.135,True)
motif("boss",28,16,.25,.129,True)
motif("boss",32,12,.25,.147,True)
def strike(s,kind):
    enemy=kind=="hit"
    rush(s-.186,.26,.118,-.34 if enemy else .48)
    thump(s,.43,67 if enemy else 56)
    t=timeline(.56)
    if kind in ("hit","fire"):
        put(s,(.5*sweepNoise(t,200,22)+.82*sin(99*t+17*(1-np.exp(-12*t))))*np.exp(-9*t),.28)
    for j,key in enumerate({"fire":[54,48,36],"ice":[88,95,100],"light":[74,81,86],"hit":[90,70,51],"duet":[60,67,72,76,79,84,88,91]}[kind]):
        if enemy:
            put(s+j*.03,sin(hz(key)*(.086-.086*np.exp(-t/.086)))*np.exp(-20*t),.14,-.35)
        else:ping(s+j*.052,key,.155,.69,.53)
for s,kind in [(25,"fire"),(26.267,"ice"),(26.967,"hit"),(28.2,"ice"),(28.934,"hit"),(33,"light"),(35,"duet")]:strike(s,kind)
for s in [24.4,25.733,32.267,32.467,33.73]:ping(s,83,.084,.22,.34)
rush(33.7,.67,.10);lift(35,1.09,.093)
boom(35,.45);hat(35,.084,1.6)
# Silence under the question, then resolve to the port theme.
boom(36.08,.54);chime(36.12,45,.241)
harmony(36,5,2.4,.56,"pad");harmony(38.4,3,1.6,.65,"pad");harmony(40,4,1.22,.59,"pad")
for i,t in enumerate([36.5,37.5,38.5,39.5,40.5,41.5]):tick(t,1550+i%2*500)
for i,k in enumerate([69,67,64,65,69,74]):ping(36.92+i*.71,k,.112,1.8,-.15)
lift(42,.69,.071)
runup(42,[55,59,62,67,71,74,79],.052)
for i,ch in enumerate([0,3,4,0]):harmony(42+i,ch,1,.98)
motif("port",42,12,.25,.123,True)
for s in [42,43,44,45]:
    thump(s,.28);hat(s+.24,.025)
for j,k in enumerate([48,55,60,64,67,72,76,79,84]):ping(45+j*.063,k,.116,2.8,j*.12-.5)
chime(45,60,.101)
harmony(46,0,1.52,.67,"pad");sea(43.2,48,.017)
# Short stereo early reflections and diffuse tail with cross-channel damping.
dry=out.copy()
for lag,amp in [(.051,.104),(.102,.081),(.174,.057),(.254,.075),(.38,.043),(.51,.035),(.751,.023)]:
    i=round(sr*lag);out[i:]+=dry[:-i,::-1]*amp
for side in [0,1]:
    t=timeline(1.65)
    impulse=rng.normal(size=len(t))*np.exp(-t*4)*rise(t,.035)
    impulse=np.convolve(impulse,np.ones(8)/8,"same")
    impulse*=.0095
    out[:,side]+=np.fft.irfft(np.fft.rfft(impulse,n=N+len(t))*np.fft.rfft(dry[:,side]*.7+dry[:,1-side]*.3,n=N+len(t)),n=N+len(t))[:N]
time=timeline(48)
out*=np.minimum(1,(48-time)/1.19)[:,None]**1.6
out=np.tanh(out*1.45)*.93
with wave.open(str(P/"score.wav"),"wb") as f:
    f.setnchannels(2);f.setsampwidth(2);f.setframerate(sr);f.writeframes((out*32767).astype("<i2").tobytes())
print("peak",np.abs(out).max(),"RMS dB",20*np.log10(np.sqrt((out*out).mean())))
