"""Place the supplied foley takes at the contacts from the physics pass."""
import json, math, wave
from pathlib import Path
import numpy as np

tools=Path('node_modules/.reel-tools')
assets=Path('public/studio')
rate=48000
with wave.open('assets/foley/brass.wav') as source:
    assert source.getnchannels()==2 and source.getframerate()==rate
    sounds=np.frombuffer(source.readframes(source.getnframes()),dtype='<i2').reshape(-1,2)/32768

def clip(start,end):
    a=sounds[round(start*rate):round(end*rate)].copy()
    a[:200]*=np.linspace(0,1,200)[:,None]
    a[-1200:]*=np.linspace(1,0,1200)[:,None]
    return a

def track(duration):
    return np.zeros((round(duration*rate),2))

def add(out,src,at,level,speed=1,pan=0):
    start=round(at*rate)
    # Playback at slightly different rates for each material and perspective.
    if speed!=1:
        frames=np.arange(len(src))
        samples=np.arange(0,len(src),speed)
        src=np.column_stack([np.interp(samples,frames,s) for s in src.T])
    stop=min(len(out),start+len(src))
    out[start:stop]+=src[:stop-start]*level*np.sqrt([1-pan,1+pan])

def write(path,buf):
    print(path,'peak',np.max(np.abs(buf)))
    with wave.open(str(path),'wb') as h:
        h.setparams((2,2,rate,0,'NONE','uncompressed'))
        h.writeframes((np.clip(buf,-1,1)*32760).astype('<i2').tobytes())

clack=clip(.195,.61)
snap=clip(1.456,1.83)
rise=clip(3.13,6.53)
button=track(.46)
add(button,clack,0,1.18,.79)
add(button,snap,.008,.51,1.15)
button[-1800:]*=np.linspace(1,0,1800)[:,None]
write(assets/'press.wav',button)
intro=track(3.45)
add(intro,rise,0,1.8)
for k in range(7):
    # Accelerate the count into the white flare in the opening animation.
    add(intro,snap,.055+1.04*(1-(1-k/7)**1.58),.104+.027*k,.68+.063*k,math.sin(k)*.65)
add(intro,clack,1.165,.82,.69)
add(intro,snap,1.18,.38,.9)
write(assets/'arrival.wav',intro)

# Use the contacts and camera-space locations from the same simulation
# as the film. No regular tick loop. Heavier pieces get a second bounce.
mix=track(40)
events=json.loads((tools/'collisions.json').read_text())
rng=np.random.default_rng(480)
for t,kind,distance,pan in events:
    stretch=rng.uniform(.91,1.08)
    near=min(1.25,(8./distance)**.64)
    level=near*rng.uniform(.86,1.11)
    pan*=.67
    if kind=='mini':
        # Small pieces are brighter, quieter and have a much shorter tail.
        add(mix,snap[:4300],t-.009,.047*level,stretch*1.46,pan)
        add(mix,clack[:6500],t-.007,.042*level,stretch*1.33,pan)
    elif kind=='slate':
        add(mix,clack,t-.017,.53*level,stretch*.596,pan)
        add(mix,snap,t-.01,.25*level,stretch,pan)
        add(mix,clack,t+.075,.107*level,stretch*.86,pan)
    else:
        gain={'main':.148,'branch':.125,'emblem':.263}[kind]
        if t>30:gain*=.74
        body=.765 if kind=='emblem' else .94
        add(mix,clack,t-.014,level*gain,stretch*body,pan)
        add(mix,snap,t-.008,level*gain*rng.uniform(.34,.74),stretch*1.034,pan)
# Only the air portion of the sweep follows the lens between adjacent tiles.
air=clip(3.44,4.284)
air[-7500:]*=np.linspace(1,0,7500)[:,None]
for t in [9.08,11.39,13.03,14.68,16.76,20.91,23.35,24.83,27.23,29.83]:
    speed=rng.uniform(1.85,2.24)
    add(mix,air,t-.67/speed,.238,speed,-.33)
    add(mix,air[::-1],t-.12/speed,.162,speed,.57)
for t in [1.33,5.64,17.34,19.55,31.56,34.35]:
    add(mix,rise,t-1.196,.27 if t<30 else .40)
add(mix,button,36.905,.158,.75)
# Simulate early wall and floor returns, with progressively less treble.
dry=mix.copy()
for delay,gain in [(.011,.175),(.023,.112),(.037,.076),(.062,.058),(.092,.041),(.137,.024)]:
    frames=int(delay*rate)
    dry[1:]=dry[1:]*.54+dry[:-1]*.46
    mix[frames:]+=dry[:-frames,::-1]*gain
write(tools/'domino-fx.wav',mix)
