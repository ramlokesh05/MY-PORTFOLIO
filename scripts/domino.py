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
                p=np.linspace(half[ax]-r,half[ax],4)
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
# Sparse particles in the key light. Use the same lens, depth and motion
# pass as the stage, so the motes disappear behind the dominoes.
rng=np.random.default_rng(66)
particles=rng.uniform([-3,-12,.15,0],[156,20,6.8,1],(14000,4)).astype('f')
dust=ctx.program(vertex_shader="""#version 330
in vec4 mote;
uniform mat4 camera;
uniform vec3 center;
uniform float clock, height;
out float energy;
void main(){
    float phase=mote.w*320.+clock*.62;
    vec3 p=mote.xyz+vec3(.22*cos(phase),.13*sin(phase*.8),.21*sin(phase));
    gl_Position=camera*vec4(p,1);
    float r=length(p-center);
    float sheet=abs(p.y+1.2*p.z-center.y-2.1);
    energy=.49*exp(-r*r*.016-sheet*sheet*.12)*(.54+.46*sin(phase*2.2));
    gl_PointSize=clamp(height*(.003+.016*mote.w)/gl_Position.w,1.,height*.008);
}""",fragment_shader="""#version 330
in float energy;
out vec4 pixel;
void main(){
    float falloff=1.-smoothstep(.09,.5,length(gl_PointCoord-.5));
    pixel=vec4(vec3(1.,.76,.48)*energy*falloff,0.);
}""")
specks=ctx.vertex_array(dust,[(ctx.buffer(particles.tobytes()),'4f','mote')])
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
# Keep the metal highlights in linear half float until the lens pass.
color=ctx.texture((W,H),4,dtype='f2')
reflections=ctx.texture((W//4,H//4),4)
reflections.repeat_x=reflections.repeat_y=False
mirror=ctx.framebuffer([reflections],ctx.depth_renderbuffer(reflections.size))
overhead_depth=ctx.depth_texture((1536,1536))
overhead_depth.compare_func=''
overhead_depth.repeat_x=overhead_depth.repeat_y=False
occlusion=ctx.framebuffer(depth_attachment=overhead_depth)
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
body['reflections']=5
body['heightMap']=6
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
heading=spline([(0,0),(8,0),(17,.56),(27,0),(150,0)])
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
              (11.39,42),(13.03,52),(14.68,62),(15.83,69),(16.57,73),(17.34,76),
              (18.4,89),(19.46,103.45),(20.36,105.4),(21.19,107),(23.35,118),(24.83,125),(27.23,137),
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
tracks=[row(0,200,0,0),row(5,70,3.35,3),row(5,70,6.48,6),
        row(9,23,-3.47,4),row(108,148,3.45,3),row(110,144,6.54,6),
        row(149,189,-2.9,5)]
def finish(i):
    if i==200:return 2,10
    if i==0:return 2,1
    if i<12:return (2 if i==6 else 0),0
    if i<74:return (2 if i%6==0 else 1 if i%3==0 else 0),0
    if i<107:return (2 if i%4==0 else 1),0
    if i<149:return (1,2,0,2)[i%4],0
    return (0,2,0,1,1,1,2,0)[i%8],0
# The camera passes eight spurs on the same straight. The last tile in
# each spur is larger than the feeder dominoes and has a recessed emblem.
projects=[(9.32,11.39,34,'forkline'),(11.39,13.03,44,'devops'),
          (13.03,14.68,54,'expenses'),(14.68,16.45,64,'university')]
badges=[(21.19,23.35,110,'Microsoft'),(23.35,24.83,117,'GitHub'),
        (24.83,27.23,129,'MongoDB'),(27.23,29.58,141,'Oracle')]
stations=projects+badges
# The narrow end of each feeder faces the outer corner of the lead tile.
# Topple the feeder and its large end piece using the actual face spacing.
spur=[(.43,-.76,-1.21),(.71,-1.66,-1.48),(.75,-2.58,-pi/2),(.75,-3.48,-pi/2)]
def station_positions(j,i,p):
    delta=p-i-.57
    # Solve backwards from the heavy tile to the last regular-sized one.
    fall=angles(delta,[.78,.87,.9,.963])
    f=delta-4.
    if f>0:
        # The heavy tile accelerates, hits the table and briefly rebounds.
        u=min(1.,f/2.34)
        fall[-1]=pi*.5*(.23*u+.77*u**2)
        if f>2.34:
            phase=f-2.34
            fall[-1]-=.066*abs(sin(5.6*phase))*math.exp(-3.6*phase)
        a=fall[-1]
        fall[-2]=min(1.42,a+asin((1.155*cos(a)-.422)/2))
        for k,d in [(2,.9),(1,.87),(0,.78)]:
            a=fall[k+1]
            fall[k]=a+asin((d*cos(a)-.306)/2)
    for k,(dx,dy,a) in enumerate(spur):
        yield (xs[i]+dx,ys[i]+dy,0,a,fall[k],0 if k%2==0 else 2,0,k+1)
    yield (xs[i]+.75,ys[i]-4.57,0,-pi/2,fall[-1],2-j%2,j+2,11+j%5)

# The 150+ mosaic is a domino fan-out, not a texture. Consecutive pairs of
# small files contact each main tile. Only the backs carry the silver or
# gold finish, so the lettering is exposed by the rolling wave.
digits=['010 11111 11111 00000',
        '110 10000 10001 00100',
        '010 10000 10001 00100',
        '010 11111 10001 11111',
        '010 00001 10001 00100',
        '010 00001 10001 00100',
        '111 11111 11111 00000']
def mosaic_time(c,r):
    return 76.4+c*.571+.235*r
def field(p,t):
    for j,(_,_,i,_) in enumerate(stations):
        objects.extend(station_positions(j,i,p))
    for start,offset,lag,poses,distances in tracks:
        falls=angles(p-start-lag,distances,offset==0)
        for j,((x,y,a),f) in enumerate(zip(poses,falls)):
            i=j+start
            if offset:
                mat,stamp=(2 if i%9==0 else 0),0
                if 107<=i<149 and abs(offset)<4:
                    mat=2 if i%3 else 1
                if i>=149:mat=1 if i%5==0 else 0
            else:mat,stamp=finish(i)
            objects.append((x,y,0,a,f,mat,stamp,(i*5)%6+1))
    if 46<p<131:
        for c in range(42):
            x=xs[76]+.5025*c
            for r,f in enumerate(angles((p-mosaic_time(c,0))/.235,[1.04]*13)):
                bright=digits[6-r//2][c//2]=='1'
                mat=(1 if c<32 else 2) if bright else 0
                objects.append((x,ys[76]+.66+.52*r,0,pi/2,f,mat,0,-(c+r)%6-6))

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
    # Hold the emblem for the read, then truck along the rail with a
    # velocity-matched whip between logos. No reset or teleport at a cut.
    def dolly(group):
        def position(j,phase):
            _,_,i,_=group[j]
            a=-pi/2-.24+.44*phase
            z=1.49+.075*cos(phase*pi)
            d=6.64+.55*cos(math.tau*phase)
            el=.14+.13*cos(phase*pi+.37)
            point=V(xs[i]+.75,ys[i]-4.57,z)
            aim=point-.222*d*V(-sin(a),cos(a),0)
            return aim,aim+d*V(cos(a)*cos(el),sin(a)*cos(el),sin(el)),d-.18
        for j,(start,end,i,name) in enumerate(group):
            if j<len(group)-1 and end-.25<=t<end+.25:
                u=ease((t-end+.25)/.50)
                return blend(position(j,1),position(j+1,0),u)
            if t<end or j==len(group)-1:
                return position(j,ease((t-start-.20)/(end-start-.40)))
    def blend(a,b,f):
        return tuple((1-f)*v+f*w for v,w in zip(a,b))
    az,el,d,lead,z,drift=[track(t) for track in rig]
    close=ease((t-9.1)/2.22)*ease((17.46-t)/1.41)+ease((t-20.36)/1.24)*ease((29.98-t)/1.52)
    # Track the actual impact just below eye level. Leave the near shoulder
    # clear for the lettering and rack focus to the engraved faces.
    lead-=2.47*close
    el+=.229*close
    z-=.29*close
    az+=.23*close
    x,y,a=follow(max(0,p)+lead)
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
    z+=(1.-z)*ease((t-34.1)/1.64)
    d*=1.-.12*ease((t-34.2)/1.8)
    center=V(x,y,z)
    eye=center+d*V(cos(az)*cos(el),sin(az)*cos(el),sin(el))
    shot=(center,eye,d)
    if 8.34<t<17.66:
        shot=blend(shot,dolly(projects),ease((t-8.34)/1.22))
    if 16.19<t<21.33:
        # The camera rises before the first small tile falls. Keep the
        # leading edge in frame as it crosses all four characters.
        lift=ease((t-16.19)/1.21)
        drift=ease((t-17.32)/2.9)
        top=V(xs[88]-1.22+1.74*drift,ys[88]+3.94,.13)
        high=top+V(-.076+.139*drift,-3.55+2.12*sin(pi*drift),26.6-1.46*drift)
        overhead=(top,high,float(np.linalg.norm(high-top)))
        shot=blend(shot,overhead,lift)
    if 20.27<t<30.56:
        enter=ease((t-20.42)/.91)
        leave=ease((30.56-t)/1.18)
        shot=blend(shot,dolly(badges),enter*leave)
    return shot

notes=[1.33,3.19]+[t+3 for t in (1.04,1.92,3.71,5.51,7.35,8.39,10.03,10.49,10.90,11.30,11.68,12.11,12.83,13.97,14.34,14.71,15.08,15.44,15.82,16.2,16.56,16.89,18.19,18.9,19.3,20.35,20.76,21.43,21.83,22.25,22.6,24.23,24.95,25.33,26.58,26.94,27.49,28.14,28.56,29,29.45,29.89)]
copper=V(1,.61,.235)
blue=V(.44,.57,.89)
teal=V(.34,.53,.63)
red=V(.93,.54,.2)
lighting=[(13.03,blue),(14.68,teal),(15.83,copper),(21.19,blue),(23.35,V(.64,.52,.93)),(24.83,teal),(27.23,red),(29.58,copper)]
objects=[]

# The serif line folds out of an invisible baseline in a wave. Its small
# companion line moves on a different axis and the glint follows the beat.
def compose(t,fade):
    instances=[]
    def line(name,start,end,baseline,height,center=False,tag=False,axis=None,limit=.83):
        if t<start or t>=end:return
        chars=layout[name]
        duration=min(.79,.39*(end-start))
        u=(t-start)/duration
        v=(end-t)/min(.48,duration*.81)
        if name in ('signature','first','last'):u=(t-start)/1.36
        if name=='contact':u=(t-start)/1.15
        total=sum(g[5] for g in chars)
        size=min(height,limit*16/9/total)
        em=size*9/16
        x=((axis if axis is not None else .5)-total*em/2) if center else .062
        drift=(1-ease(u))*.062 + .026*ease((t-start)/min(4,end-start))
        for j,(sx,sy,sw,sh,res,advance,italic) in enumerate(chars):
            unit=j/max(1,len(chars)-1)
            a=sat((u-.46*unit)/.54)
            b=sat((v-.3*(1.-unit))/.7)
            enter=(1.-a)**3
            leave=(1.-b)**2
            glint=math.exp(-36*(unit-1.26*u+1.05)**2)
            if b*a>0:
                pos=x+em*((unit-(.5 if center else 0.))*drift*len(chars)-.33)
                y=baseline-size+size*(1.1*enter-.94*leave)
                if tag:
                    y=baseline-size
                    pos+=em*(enter*3.-leave*2.)
                ink=(1.,.81,.51) if tag else ((1.,.873,.67) if italic else (1.,.975,.92))
                if name in ('Microsoft','MongoDB','GitHub','Oracle','forkline'): ink=(1.,.965,.88)
                # Turn each letter from edge-on, in the same sequence as the
                # dominoes, before it settles into the title's tracking.
                fold=.92*(enter+leave) if not tag else 0.
                instances.append([pos+fold*.5*sw/res*em,y,sw/res*em*(1.-fold),sh/res*size,
                    sx/4096,sy/4096,sw/4096,sh/4096,
                    *ink,fade*ease(a*1.8)*ease(b*1.45),
                    baseline-size*.91,baseline+size*.265,.26*(leave-enter),glint])
            x+=advance*em
    line('signature',2.62,5.56,.839,.159,center=True)
    line('role',5.64,9.08,.846,.148)
    line('focus',5.82,9.08,.678,.027,tag=True)
    for (start,end,i,name),tag in zip(projects,['fork','learn','money','records']):
        line(tag,start,end,.368,.028,tag=True)
        if name=='forkline':
            line(name,start,end,.566,.155,limit=.461)
        else:
            line(name,start,end,.542,.126,limit=.46)
            line(name+'2',start+.045,end,.687,.119,limit=.48)
    line('contributions',17.41,20.86,.873,.085,center=True)
    line('cert',21.16,29.58,.455,.029,tag=True)
    for start,end,i,name in badges:
        line(name,start,end,.64,.158,limit=.463)
    line('first',34.2,41,.567,.155,True,axis=.225,limit=.315)
    line('last',34.62,41,.567,.155,True,axis=.768,limit=.337)
    line('contact',35.72,41,.836,.025,center=True,tag=True)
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
    field(p,t)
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
    # A top-down height field gives occlusion underneath each leaning
    # tile, including on the unlit side and between the miniature rows.
    top_view=np.diag(V(1/16,1/16,-.25,1))@view(V(*center[:2],2.),V(*center[:2],0.),V(0,1,0))
    occlusion.use();occlusion.clear(depth=1.)
    shadow['camera'].write(top_view.T.copy().tobytes())
    casters.render(instances=len(tiles))
    body['camera'].write(camera.T.copy().tobytes())
    body['sun'].write(sun.T.copy().tobytes())
    body['eye']=tuple(eye)
    body['aim']=tuple(center)
    body['tint']=tuple(tint)
    body['clock']=t
    depths.use(0);marks.use(1)
    body['resolution']=(W,H)
    body['ground']=0
    # Reflect the camera in the slate surface. Use a separate depth buffer
    # so the reflection has the correct occlusion at grazing angles.
    mirror.use();mirror.clear(.002,.003,.005,1,depth=1.)
    body['camera'].write((camera@np.diag(V(1,1,-1,1))).T.copy().tobytes())
    body['eye']=tuple(eye*V(1,1,-1))
    ctx.front_face='cw'
    geometry.render(instances=len(tiles))
    ctx.front_face='ccw'
    scene.use();scene.clear(.006,.008,.013,1,depth=1.)
    body['camera'].write(camera.T.copy().tobytes())
    body['eye']=tuple(eye)
    reflections.use(5);overhead_depth.use(6)
    body['ground']=1;floor.render()
    body['ground']=0;geometry.render(instances=len(tiles))
    ctx.enable(gl.PROGRAM_POINT_SIZE|gl.BLEND)
    ctx.blend_func=gl.ONE,gl.ONE
    scene.depth_mask=False
    dust['camera'].write(camera.T.copy().tobytes())
    dust['height']=float(H)
    dust['clock']=t
    dust['center']=tuple(center)
    specks.render(mode=gl.POINTS)
    scene.depth_mask=True
    ctx.disable(gl.PROGRAM_POINT_SIZE|gl.BLEND)
    ctx.disable(gl.DEPTH_TEST|gl.CULL_FACE)
    output.use()
    color.use(2);zbuffer.use(3)
    then=max(0,t-1/72)
    old_target,old_eye,_=camera_pose(then,front(then))
    previous=perspective(33)@view(old_eye,old_target,V(0,0,1))
    reprojection=previous.astype(float)@np.linalg.inv(camera.astype(float))
    grade['motion'].write(reprojection.T.astype('f').tobytes())
    grade['focus']=float(d)
    grade['stop']=.013-.011*ease((d-8)/14)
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
    cues=[.9,3.94,6.35,8.52,9.93,10.96,11.84,12.71,13.71,14.29,15.35,16.16,16.76,17.38,17.97,18.53,19.03,19.48,19.91,20.41,20.85,21.96,23.05,24.04,25.6,28.35,29.78,31.65,32.83,34.48,35.52,37.25,38.7]
    board=Image.new('RGB',(1440,270*math.ceil(len(cues)/3)))
    for j,t in enumerate(cues):
        im=Image.frombytes('RGBA',(W,H),render(t))
        im.save(work/('domino-%02d.png'%j))
        board.paste(im.resize((480,270),Image.Resampling.LANCZOS),(j%3*480,j//3*270))
    board.save(work/'continuous.jpg',quality=93)
else:
    ffmpeg=sys.argv[1]
    clock=np.linspace(0.,35.,4201)
    strikes=np.interp(np.arange(1,201),[front(t) for t in clock],clock)
    (work/'contacts.json').write_text(json.dumps(strikes.tolist()))
    # Drive the mix from geometry rather than a metronome. Each contact
    # is heard from the actual camera position, including the lateral files.
    clock_x=[front(t) for t in clock]
    events=[]
    def impact(progress,x,y,kind):
        t=np.interp(progress,clock_x,clock)
        target,eye,d=camera_pose(t,progress)
        pos=V(x,y,.8)
        dist=np.linalg.norm(pos-eye)
        side=unit(np.cross(target-eye,V(0,0,1)))
        pan=np.clip(np.dot(pos-target,side)/(.5*d),-1,1)
        events.append([float(t),kind,float(dist),float(pan)])
    for i in range(1,201):
        impact(i,xs[i],ys[i],'main')
    for _,_,i,_ in stations:
        for k,(dx,dy,_) in enumerate(spur):
            impact(i+.57+k,xs[i]+dx,ys[i]+dy,'branch')
        impact(i+4.57,xs[i]+.75,ys[i]-4.57,'emblem')
        impact(i+6.91,xs[i]+.75,ys[i]-5.94,'slate')
    for c in range(42):
        for r in range(14):
            impact(mosaic_time(c,r),xs[76]+.5025*c,ys[76]+.66+.52*r,'mini')
    (work/'collisions.json').write_text(json.dumps(events))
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
