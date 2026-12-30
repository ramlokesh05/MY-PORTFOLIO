#version 330
in vec3 world;
in vec3 local;
in vec3 n;
in vec4 shade;
flat in vec4 code;
out vec4 pixel;
uniform vec3 eye;
uniform vec3 tint;
uniform float clock;
uniform vec3 aim;
uniform sampler2DShadow depths;
uniform sampler2D atlas;
uniform int ground;
uniform vec2 resolution;
uniform sampler2D reflections;
uniform sampler2D heightMap;

float noise(vec2 p);
mat2 rotate(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
float occlusion(vec2 xy, float z){
    vec2 p=(xy-aim.xy)/32.+.5;
    if(max(abs(p.x-.5),abs(p.y-.5))>.47)return 1.;
    float result=0.;
    vec2 v=rotate(noise(gl_FragCoord.xy)*6.283)*vec2(.0014,0.);
    for(int i=0;i<8;i++){
        float h=6.-8.*texture(heightMap,p+v).r;
        result+=smoothstep(z+.015,z+.37,h);
        v=mat2(-.918,.841,-.841,-.918)*v;
    }
    return 1.-.085*result;
}

float shadow(vec3 norm){
    vec3 uv=shade.xyz*.5+.5;
    if(max(abs(uv.x-.5),abs(uv.y-.5))>.499)return 1.;
    uv.z-=.00038+.00055*(1.-max(0.,dot(norm,normalize(vec3(3,-5,8)))));
    // Disk sampling over a finite key light. Bias falls towards the
    // contact edge so the shadow cannot detach from the foot.
    vec2 off=rotate(noise(gl_FragCoord.xy)*6.283)*vec2(.00037,0.);
    float sum=0.;
    for(int i=0;i<10;i++){
        sum+=texture(depths,uv+vec3(off,0));
        off=mat2(-.896,.821,-.821,-.896)*off;
    }
    return sum*.1;
}
float noise(vec2 p){
  vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float pips(vec2 p,int v){
    vec2 delta=vec2(.26,.265);
    vec2 d=abs(p);
    float r=2.;
    if(v==1||v==3||v==5)r=length(d);
    if(v>=4)r=min(r,length(d-delta));
    if(v==6)r=min(r,length(d-vec2(.26,0)));
    if(v==2||v==3)r=min(r,min(length(p-delta),length(p+delta)));
    return r;
}
void main(){
    vec3 N=normalize(n);
    vec3 V=normalize(eye-world);
    vec3 L=normalize(vec3(3,-5,8));
    float lit=shadow(N);
    float D=length(world.xy-aim.xy);
    float key=exp(-.012*D*D);
    float grain=noise(world.xy*430.+world.z*572.);
    if(ground==1){
        float side=dot(world.xy-aim.xy,vec2(.42,.71));
        float light=.16+.84*lit;
        float pools=.08+.55*key+.8*exp(-pow(abs(side+2.5),2.)*.35);
        vec3 col=mix(vec3(.022,.027,.036),tint*.087,.55)*pools*light;
        col+=vec3(.033,.042,.06)*key*(.4+.6*lit);
        float horizon=exp(-.5*abs(side-1.8*sin(.77*clock)));
        col+=vec3(.08,.048,.021)*horizon*key*light;
        // Fine-grained slate. Scatter the reflected image along the
        // view direction and let it die away at steeper viewing angles.
        float occ=occlusion(world.xy,0.);
        vec2 screen=gl_FragCoord.xy/resolution;
        vec3 ref=vec3(0);
        float q=noise(gl_FragCoord.yx);
        for(int j=0;j<6;j++){
            float offset=(float(j)+q)/6.-.5;
            ref+=texture(reflections,screen+vec2(.005*(grain-.5),offset*.031)).rgb;
        }
        col+=ref/6.*(.032+.17*pow(1.-abs(V.z),3.));
        col*=occ*(.82+grain*.36);
        col+=vec3(.03,.021,.012)*key*pow(grain,55.)*lit;
        pixel=vec4(col,1);return;
    }
    int mat=int(code.y+.5);
    if(code.w<0. && local.x>-.138)mat=0;
    int icon=int(code.z+.5);
    vec3 silver=vec3(.79,.855,.97), coal=vec3(.011,.016,.03), gold=vec3(1.,.62,.205);
    vec3 body=mat==1?silver:mat==2?gold:coal;
    vec3 inset=mat==0?gold:vec3(.006,.006,.01);
    float metallic=mat==0?.16:.92;
    float face=smoothstep(.151,.1529,abs(local.x));
    vec2 q=vec2(local.y*sign(local.x),local.z);
    float mid=1.-smoothstep(.006,.014,abs(q.y));
    int count=int(mod(abs(code.w),10.)+.5);
    vec2 pos=vec2(q.x,abs(q.y)-.5);
    float r=pips(pos,q.y>0.?count:1+(count+2)%6);
    float dab=1.-smoothstep(.071,.077,r);
    float rim=smoothstep(.068,.074,r)*(1.-smoothstep(.075,.084,r));
    float line=mid*(1.-smoothstep(.4,.425,abs(q.x)));
    if(icon>0&&(q.y>0.||icon==10)){
        int stamp=icon==10&&q.y>0.?1:icon;
        vec2 uv=vec2(q.x,.5-abs(q.y)) / (stamp==10?.94:.82)+.5;
        if(stamp==10)uv.y=1.-uv.y;
        vec2 corner=vec2(float(stamp%4),float(stamp/4));
        float mask=texture(atlas,(corner+clamp(uv,0.,1.))/4.).a;
        dab=all(lessThan(abs(uv-.5),vec2(.5)))?mask:0.;
        rim=0.;
    }
    // Engraved double keyline, gold edge on silver, platinum on gold.
    float border=max(abs(q.x),abs(q.y)-.5);
    float trim=1.-smoothstep(.002,.005,abs(border-.44));
    trim+=.7*(1.-smoothstep(.0008,.003,abs(border-.421)));
    body=mix(body,mat==2?silver:gold,trim*face);
    float enamel=face*max(dab,line);
    body=mix(body,inset,enamel);
    body=mix(body,gold,rim*face*.85);
    float seam=1.-smoothstep(.0025,.007,abs(abs(local.x)-.093));
    body=mix(body,gold,seam*(1.-face)*.9);
    // Mill a lip around each enamel well.
    vec2 slope=vec2(dFdx(enamel),dFdy(enamel));
    vec3 normalScreen=normalize(dFdx(world)+vec3(.000001))*slope.x
                      +normalize(dFdy(world)+vec3(.000001))*slope.y;
    N=normalize(N+.63*normalScreen);
    float diff=max(0.,dot(L,N))*lit;
    float fres=pow(1.-max(0.,dot(N,V)),4.);
    vec3 R=reflect(-V,N);
    float strip=exp(-240.*pow(abs(R.y+.32*R.x-.43),2.));
    float edge=exp(-74.*pow(abs(R.z-.49),2.));
    vec3 sky=vec3(.45,.57,.83)*(.4+.6*N.z);
    vec3 fill=.23*sky+.13*vec3(1.,.71,.52)*(.9-.75*N.y);
    vec3 col=body*(fill+vec3(1.,.87,.69)*diff*1.22);
    // A diffused studio softbox and narrow moving strip in the polished metal.
    float sweep=R.z+R.x*.4+.34*sin(1.54*clock)+.18*q.x;
    float bank=exp(-18.*sweep*sweep)+.69*exp(-118.*pow(abs(sweep-.39),2.));
    float brush=noise(vec2(floor(q.y*1080.),floor(q.x*7.)));
    col+=body*(.08+bank*.53)*metallic*(.9+.18*brush)*(.64+.36*lit);
    col+=body*tint*.11*max(0.,-N.x);
    if(icon>=2)col+=body*.13;
    float ribbon=abs(dot(R,normalize(vec3(.65,.53,.78)))-.46);
    col+=vec3(1.,.84,.59)*exp(-ribbon*ribbon*3100.)*(.12+.57*fres)*(1.-enamel);
    float sheen=(.085+.57*metallic+.71*fres)*(1.-enamel*.96);
    col+=sheen*(strip*vec3(1.,.85,.64)+edge*vec3(.65,.8,1.))*.8;
    col+=gold*face*(rim+.84*trim)*(.2+bank*.58);
    col+=fres*.25*tint;
    col*=.96+.08*grain;
    col*=.55+.45*smoothstep(0.,.34,world.z);
    col*=.22+.89*key;
    if(mat!=0 && code.w>0.) {
        float satin=.7+.19*sin(4.*q.y+1.3*q.x+clock*1.7)+.09*bank;
        col*=mix(.85,satin,face);
    }
    if(icon>=2)col=mix(col,vec3(.004,.005,.007),enamel);
    if(code.w<0.){
        if(mat==0)col*=.145;
        else col=(col+body*.31*(1.-enamel))*(.006+.94*smoothstep(.14,.85,N.z));
    }
    pixel=vec4(col,1);
}
