"""Offline camera and domino animation for Ram Lokesh's showreel."""
import json, math, subprocess, sys, time
from pathlib import Path

work = Path('node_modules/.reel-tools')
sys.path.insert(0, str(work/'renderer'))
import moderngl as gl
import numpy as np
from PIL import Image

from math import sin, cos, asin, atan2, pi, sqrt
V = lambda *x: np.array(x, dtype='f')
unit = lambda v: v / np.linalg.norm(v)
sat = lambda x: max(0., min(1., x))
def ease(x):
    a=sat(x)
    return a*a*(3.-2.*a)

def view(eye,target,up):
    f=unit(target-eye)
    side=unit(np.cross(f,up))
    axes=np.stack([side,np.cross(side,f),-f])
    m=np.eye(4,dtype='f')
    m[:3,:3]=axes
    m[:3,3]=-axes@eye
    return m

def perspective(degrees):
    f=1/math.tan(degrees*pi/360)
    return np.array([[f*9/16,0,0,0],[0,f,0,0],[0,0,-80.1/79.9,-16/79.9],[0,0,-1,0]],dtype='f')

def domino():
    # Beveled porcelain body. Round all twelve edges, including the foot.
    half=V(.153,.5,1.)
    r=.048
    verts=[]
    for a in range(3):
        for sign in (-1,1):
            b,d=(a+1)%3,(a+2)%3
            def samples(ax):
                p=np.linspace(half[ax]-r,half[ax],5)
                return np.r_[-p[::-1],p]
            mesh=[]
            for y in samples(b):
                row=[]
                for z in samples(d):
                    p=V(0,0,0)
                    p[a],p[b],p[d]=sign*half[a],y,z
                    center=np.clip(p,-half+r,half-r)
                    normal=unit(p-center)
                    row.append([*(center+r*normal),*normal])
                mesh.append(row)
            for i in range(len(mesh)-1):
                for j in range(len(mesh[0])-1):
                    q=[mesh[i][j],mesh[i+1][j],mesh[i+1][j+1],mesh[i][j+1]]
                    if sign<0:q.reverse()
                    verts.extend(q[k] for k in (0,1,2,0,2,3))
    return np.array(verts,dtype='f')

proof='--proof' in sys.argv
W,H=(960,540) if proof else (3840,2160)
ctx=gl.create_standalone_context(require=330)
print(ctx.info['GL_RENDERER'],flush=True)
def shader(name):
    return (Path('scripts')/name).read_text(encoding='utf-8-sig')
vert=shader('domino.vert')
body=ctx.program(vertex_shader=vert,fragment_shader=shader('domino.frag'))
shadow=ctx.program(vertex_shader=vert,fragment_shader='#version 330\nvoid main(){}')
grade=ctx.program(vertex_shader="""#version 330
out vec2 uv;
void main(){
    uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
    gl_Position=vec4(uv*2.-1.,0,1);
}""",fragment_shader=shader('domino-grade.frag'))
quad=ctx.vertex_array(grade,[])
cube=ctx.buffer(domino().tobytes())
instances=ctx.buffer(reserve=4096*32,dynamic=True)
geometry=ctx.vertex_array(body,[(cube,'3f 3f','point','normal'),(instances,'4f 4f /i','base','info')])
casters=ctx.vertex_array(shadow,[(cube,'3f 12x','point'),(instances,'4f 4f /i','base','info')])
floor_mesh=ctx.buffer(np.array([[x*100,y*100,-.003,0,0,1] for x,y in [(-1,-1),(1,-1),(1,1),(-1,-1),(1,1),(-1,1)]],dtype='f').tobytes())
floor_info=ctx.buffer(V(.153,0,-1,0,0,0,0,0).tobytes())
floor=ctx.vertex_array(body,[(floor_mesh,'3f 3f','point','normal'),(floor_info,'4f 4f /i','base','info')])
depths=ctx.depth_texture((2048,2048))
depths.repeat_x=depths.repeat_y=False
shadow_map=ctx.framebuffer(depth_attachment=depths)
color=ctx.texture((W,H),4)
zbuffer=ctx.depth_texture((W,H))
zbuffer.compare_func=''
color.repeat_x=color.repeat_y=False
scene=ctx.framebuffer([color],zbuffer)
output=ctx.simple_framebuffer((W,H),components=4)
def atlas(name):
    im=Image.open(work/name).convert('RGBA')
    tex=ctx.texture(im.size,4,im.tobytes())
    tex.build_mipmaps()
    return tex
marks=atlas('inlays.png')
titles=atlas('titles.png')
layout=json.loads((work/'layout.json').read_text())
body['depths']=0
body['atlas']=1
grade['colorFrame']=2
grade['focusDepth']=3
type_pass=ctx.program(vertex_shader=shader('domino-type.vert'),fragment_shader=shader('domino-type.frag'))
type_pass['atlas']=4
glyphs=ctx.buffer(reserve=256*64,dynamic=True)
lettering=ctx.vertex_array(type_pass,[(glyphs,'4f 4f 4f 4f /i','rect','region','ink','motion')])

# Slope-limited Hermite interpolation. Both the camera and the collision front
# keep their velocity across cues, including the transitions between chapters.
def spline(keys):
    x,y=np.array(keys,dtype=float).T
    rates=np.diff(y)/np.diff(x)
    slopes=[0.]
    for a,b in zip(rates,rates[1:]):
        slopes.append(0. if a*b<=0 else 2*a*b/(a+b))
    slopes.append(0.)
    def sample(t):
        if t<=x[0]:return y[0]
        if t>=x[-1]:return y[-1]
        i=int(np.searchsorted(x,t))-1
        h=x[i+1]-x[i]
        u=(t-x[i])/h
        return (y[i]+(y[i+1]-y[i])*ease(u)
            +h*u*(1-u)*((1-u)*slopes[i]-u*slopes[i+1]))
    return sample

# One unbroken track measured in tile spacings. The opening bends flatten into
# a straight for the overhead shot, then flow into a tightening final spiral.
step=.88
heading=spline([(0,0),(8,0),(22,.58),(41,-.61),(59,.65),(77,0),
                (107,0),(122,.35),(136,-.34),(145,-.18),(150,0)])
def angle(i):
    if i<=150:return heading(i)
    # Radius decreases linearly with arc length. Integral of ds/r.
    return -(.88/.136)*math.log((10.4-.136*(i-150))/10.4)

path=[(0.,0.,0.)]
for i in range(1,201):
    x,y,_=path[-1]
    a=angle(i-.5)
    path.append((x+step*cos(a),y+step*sin(a),angle(i)))
xs,ys,azimuth=np.array(path).T
def follow(p):
    return np.array([np.interp(p,range(len(path)),v) for v in (xs,ys,azimuth)])

front=spline([(0,-.8),(1.33,0),(3.19,2),(4.92,7),(6.71,13),(8.51,22),(10.35,34),
              (11.39,42),(13.03,52),(14.68,62),(15.83,69),(17.34,79),
              (19.2,92),(21.19,107),(23.35,118),(24.83,125),(27.23,137),
              (29.58,149),(30.49,159),(31.56,174),(32.89,193),(34.35,200)])

# Actual leading edges rest against their neighbors. On curves the inner
# corners touch a little sooner, so compensate for the changing normal.
def angles(progress,distances,locked=False):
    end=len(distances)
    first=min(end,math.floor(progress))
    fall=[0.]*(end+1)
    if first<0:return fall
    f=min(1.,progress-first)
    if first==end:
        fall[first]=0 if locked else pi*.5*ease(f)
    else:
        fall[first]=asin((distances[first]-.306)/2)*(.8*f+.2*f*f)
    for i in range(first-1,-1,-1):
        a=fall[i+1]
        fall[i]=a+asin((distances[i]*cos(a)-.306)/2)
    return fall

def row(start,end,offset,lag):
    poses=[(x-offset*sin(a),y+offset*cos(a),a) for x,y,a in path[start:end+1]]
    distances=[math.hypot(x-X,y-Y)-.46*abs(a-A) for (x,y,a),(X,Y,A) in zip(poses,poses[1:])]
    return (start,offset,lag,poses,distances)
# Echoes run alongside the main track. Leave the inside of the spiral clear
# and a dark pocket behind the contribution tally.
tracks=[row(0,200,0,0),row(5,77,3.35,3),row(5,76,6.48,6),
        row(10,148,-3.47,4),row(24,142,-6.72,7),
        row(108,148,3.45,3),row(110,144,6.54,6),
        row(149,189,-2.9,5)]
def finish(i):
    if i==200:return 1,10
    if i==0:return 1,1
    if i<12:return (2 if i==6 else 0),0
    if i<42:return (2 if i%6==0 else 1),0
    for n,right in enumerate((52,62,69,79)):
        if i<right:return n+3,n+2
    if i<107:return (2 if i%4==0 else 1),0
    for n,right in enumerate((118,125,137,149)):
        if i<right:return 1,6+n
    return (0,2,0,1,1,1,2,0)[i%8],0
def field(p):
    for start,offset,lag,poses,distances in tracks:
        falls=angles(p-start-lag,distances,offset==0)
        for j,((x,y,a),f) in enumerate(zip(poses,falls)):
            i=j+start
            if offset:
                mat,stamp=(2 if i%9==0 else 0),0
                if 107<=i<149 and abs(offset)<4:
                    mat=(4,7,5,8)[sum(i>=k for k in (118,125,137))]
                if i>=149:mat=1 if i%5==0 else 0
            else:mat,stamp=finish(i)
            objects.append((x,y,0,a,f,mat,stamp,(i*5)%6+1))
    # Fall the small, paired porcelain inlays just as the wave passes them.
    font=['010 11111 11111 00000',
          '110 10000 10001 00100',
          '010 10000 10001 00100',
          '010 11111 10001 11111',
          '010 00001 10001 00100',
          '010 00001 10001 00100',
          '111 11111 11111 00000']
    for r,pattern in enumerate(font):
        for col,on in enumerate(pattern):
            if on!='1':continue
            x=xs[93]+(col-10)*1.1
            y=ys[93]+5.64+(3-r)*1.1
            f=ease((p-78-.29*col-.21*(6-r))/2.4)
            for dx in (-.265,.265):
                objects.append((x+dx,y-.58,0,pi/2,f*pi*.5,1 if col<16 else 2,0,-(r%6+1)))

# Camera is a single crane move. Pull away from the engraved RL, travel just
# above the falling edge, rise above the typography, then orbit the last tile.
# time, azimuth, elevation, distance, look ahead, aim height, offset across
camera_keys=[
 (0,-3.08,.025,1.85,0,1.51,0),
 (1.33,-2.91,.068,3.51,0,1.25,0),
 (3.19,-2.15,.26,7.45,.75,.74,0),
 (4.92,-1.41,.32,8.03,1,.84,0),
 (6.71,-1.1,.72,10.24,.93,.8,0),
 (8.51,-1.89,1.21,15.6,.54,.71,0),
 (10.35,-2.33,.79,9.,.86,.8,0),
 (11.39,-2.62,.49,6.98,1.35,.93,0),
 (13.03,-2.91,.31,6.19,1.5,1.02,0),
 (14.68,-2.67,.44,6.64,1.66,.92,0),
 (15.83,-2.26,.59,7.18,1.27,.87,0),
 (17.34,-1.85,1.06,15.1,2,.45,1.62),
 (18.48,-1.61,1.42,26.35,1.12,.12,4.66),
 (19.56,-1.55,1.52,27.,0,.12,4.77),
 (20.34,-1.5,1.32,23.5,0,.25,3.84),
 (21.19,-2.56,.66,8.86,1.33,.84,.3),
 (22.3,-2.95,.31,5.85,1.45,1.05,0),
 (23.35,-2.88,.28,5.46,1.46,1.08,0),
 (24.83,-2.53,.43,6.19,1.39,1.,0),
 (26.3,-2.79,.38,5.88,1.5,1.05,0),
 (27.23,-3.03,.34,5.41,1.41,1.08,0),
 (28.5,-2.74,.44,6.41,1.31,.93,0),
 (29.58,-1.99,.81,11.,.74,.68,0),
 (30.49,-1.58,1.21,20.5,.5,.41,0),
 (31.56,-1.45,1.49,32.,0,.32,0),
 (32.89,-.84,1.34,23.15,0,.37,0),
 (34.35,-.54,.58,9.1,0,.88,0),
 (35.65,-.33,.29,7.99,0,.58,0),
 (39.99,.04,.16,9.86,0,.45,0)]
rig=[spline([(r[0],r[j]) for r in camera_keys]) for j in range(1,7)]
def camera_pose(t,p):
    az,el,d,lead,z,drift=[track(t) for track in rig]
    close=ease((t-9.1)/2.22)*ease((17.46-t)/1.41)+ease((t-20.36)/1.24)*ease((29.98-t)/1.52)
    # Track the actual impact just below eye level. Leave the near shoulder
    # clear for the lettering and rack focus to the engraved faces.
    lead-=2.47*close
    el+=.229*close
    z-=.29*close
    az+=.23*close
    x,y,a=follow(max(0,p)+lead)
    # Give the entire 150+ mark a brief moment in frame while tiles still fall.
    wide=ease((t-17.18)/1.45)*ease((21.2-t)/1.42)
    x=x*(1-wide)+xs[93]*wide
    x-=.56*sin(a)*close
    y+=drift+.56*cos(a)*close
    az+=a*ease((17.8-t)/1.5)
    az+=a*ease((t-20.4)/1.8)*ease((30.62-t)/1.35)
    # Dolly ahead of the contact wave over the center of the closing coil.
    lift=ease((t-29.64)/1.72)
    dest=ease((t-31.9)/2.45)
    x=x*(1-lift)+lift*(xs[150]*(1-dest)+xs[-1]*dest)
    y=y*(1-lift)+lift*((ys[150]+9.25)*(1-dest)+ys[-1]*dest)
    az+=(azimuth[-1]-math.tau)*ease((t-32.2)/2.4)
    center=V(x,y,z)
    eye=center+d*V(cos(az)*cos(el),sin(az)*cos(el),sin(el))
    return center,eye,d

notes=[1.33,3.19]+[t+3 for t in (1.04,1.92,3.71,5.51,7.35,8.39,10.03,10.49,10.90,11.30,11.68,12.11,12.83,13.97,14.34,14.71,15.08,15.44,15.82,16.2,16.56,16.89,18.19,18.9,19.3,20.35,20.76,21.43,21.83,22.25,22.6,24.23,24.95,25.33,26.58,26.94,27.49,28.14,28.56,29,29.45,29.89)]
copper=V(1,.37,.115)
blue=V(.11,.43,1)
teal=V(.07,.64,.42)
red=V(1,.13,.055)
lighting=[(13.03,blue),(14.68,teal),(15.83,copper),(21.19,blue),(23.35,V(.64,.52,.93)),(24.83,teal),(27.23,red),(29.58,copper)]
objects=[]

# The serif line folds out of an invisible baseline in a wave. Its small
# companion line moves on a different axis and the glint follows the beat.
def compose(t,fade):
    instances=[]
    def line(name,start,end,baseline,height,center=False,tag=False):
        if t<start or t>=end:return
        chars=layout[name]
        duration=min(.79,.39*(end-start))
        u=(t-start)/duration
        v=(end-t)/min(.48,duration*.81)
        if name=='signature':u=(t-start)/1.63
        if name=='contact':u=(t-start)/1.15
        total=sum(g[5] for g in chars)
        size=min(height,(.85 if center else .83)*16/9/total)
        em=size*9/16
        x=.5-total*em/2 if center else .062
        drift=(1-ease(u))*.062 + .026*ease((t-start)/min(4,end-start))
        for j,(sx,sy,sw,sh,res,advance,italic) in enumerate(chars):
            unit=j/max(1,len(chars)-1)
            a=sat((u-.46*unit)/.54)
            b=sat((v-.3*(1.-unit))/.7)
            enter=(1.-a)**3
            leave=(1.-b)**2
            glint=math.exp(-45*(unit-1.42*u+1.29)**2)
            if b*a>0:
                pos=x+em*((unit-(.5 if center else 0.))*drift*len(chars)-.33)
                y=baseline-size+size*(1.1*enter-.94*leave)
                if tag:
                    y=baseline-size
                    pos+=em*(enter*3.-leave*2.)
                ink=(1.,.81,.51) if tag else ((1.,.873,.67) if italic else (1.,.975,.92))
                if name in ('Microsoft','MongoDB','GitHub','Oracle','forkline'): ink=(1.,.965,.88)
                instances.append([pos,y,sw/res*em,sh/res*size,
                    sx/4096,sy/4096,sw/4096,sh/4096,
                    *ink,fade*ease(a*1.8)*ease(b*1.45),
                    baseline-size*.91,baseline+size*.265,.26*(leave-enter),glint])
            x+=advance*em
    line('signature',2.78,6.6,.831,.132)
    line('role',6.71,10.77,.837,.144)
    line('focus',6.96,10.77,.688,.026,tag=True)
    for start,end,name,tag in [
        (11.12,13.03,'forkline','fork'),(13.03,14.68,'devops','learn'),
        (14.68,15.9,'expenses','money'),(15.9,17.60,'university','records')]:
        line(name,start,end,.837,.121)
        line(tag,start,end,.712,.025,tag=True)
    line('contributions',17.93,20.8,.842,.092,center=True)
    line('cert',21.16,29.58,.695,.027,tag=True)
    for start,end,name in [(21.19,23.35,'Microsoft'),(23.35,24.83,'GitHub'),
                           (24.83,27.23,'MongoDB'),(27.23,29.58,'Oracle')]:
        line(name,start,end,.837,.134)
    line('signature',34.5,41,.799,.128,center=True)
    line('contact',35.6,41,.87,.022,center=True,tag=True)
    if instances:
        glyphs.write(np.array(instances,dtype='f').tobytes())
        titles.use(4)
        ctx.enable(gl.BLEND)
        ctx.blend_func=gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA
        lettering.render(mode=gl.TRIANGLE_STRIP,vertices=4,instances=len(instances))
        ctx.disable(gl.BLEND)

def render(t):
    objects.clear()
    p=front(t)
    center,eye,d=camera_pose(t,p)
    field(p)
    tint=copper
    for cue,color_key in lighting:
        a=ease((t-cue+.36)/.72)
        tint=(1-a)*tint+a*color_key
    # Bound the geometry pass to the illuminated area. The far field is black.
    tiles=np.array(objects,dtype='f')
    tiles=tiles[np.sum((tiles[:,:2]-center[:2])**2,axis=1)<38**2]
    instances.write(tiles.tobytes())
    camera=perspective(33)@view(eye,center,V(0,0,1))
    sun=np.diag(V(1/17,1/17,-1/50,1))@view(center+V(3,-5,8)*3,center,V(0,0,1))
    ctx.enable(gl.DEPTH_TEST|gl.CULL_FACE)
    shadow_map.use();shadow_map.clear(depth=1.)
    shadow['camera'].write(sun.T.copy().tobytes())
    casters.render(instances=len(tiles))
    scene.use();scene.clear(.006,.008,.013,1,depth=1.)
    body['camera'].write(camera.T.copy().tobytes())
    body['sun'].write(sun.T.copy().tobytes())
    body['eye']=tuple(eye)
    body['aim']=tuple(center)
    body['tint']=tuple(tint)
    depths.use(0);marks.use(1)
    body['ground']=1;floor.render()
    body['ground']=0;geometry.render(instances=len(tiles))
    ctx.disable(gl.DEPTH_TEST|gl.CULL_FACE)
    output.use()
    color.use(2);zbuffer.use(3)
    grade['focus']=float(d)
    grade['stop']=.012-.009*ease((d-8)/14)
    grade['time']=t
    grade['hit']=max([0]+[math.exp(-13*(t-a)) for a in notes if a<=t])
    fade=ease(t*1.77)*ease((40-t)/1.54)
    grade['fade']=fade
    grade['bars']=.061+.44*(1-ease(t/.94))
    grade['exposure']=1.13
    quad.render(vertices=3)
    compose(t,fade)
    return output.read(components=4,alignment=1)

if proof:
    cues=[.9,1.9,3.94,5.65,7.75,9.95,11.89,13.66,15.25,16.61,17.75,18.56,
          19.48,20.6,21.96,22.8,24.04,25.6,26.85,28.35,29.78,30.63,31.65,32.83,
          33.53,34.48,35.52,37.25,38.7,39.42]
    board=Image.new('RGB',(1440,270*math.ceil(len(cues)/3)))
    for j,t in enumerate(cues):
        im=Image.frombytes('RGBA',(W,H),render(t))
        im.save(work/('domino-%02d.png'%j))
        board.paste(im.resize((480,270),Image.Resampling.LANCZOS),(j%3*480,j//3*270))
    board.save(work/'continuous.jpg',quality=93)
else:
    ffmpeg=sys.argv[1]
    target=str(work/'domino-4k.mp4')
    command=[ffmpeg,'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','3840x2160','-r','30','-i','pipe:0','-i',str(work/'piano-40.m4a'),'-map','0:v','-map','1:a','-c:a','copy','-pix_fmt','yuv420p','-c:v','libx264','-threads','6','-crf','17','-preset','veryfast','-movflags','+faststart','-t','40',target]
    proc=subprocess.Popen(command,stdin=subprocess.PIPE)
    started=time.monotonic()
    for f in range(1200):
        proc.stdin.write(render(f/30))
        if f%90==0:
            print(f,'frames',round(time.monotonic()-started,1),'seconds',flush=True)
    proc.stdin.close()
    if proc.wait():raise RuntimeError('Film encoding failed')
