#version 330
in vec3 world;
in vec3 local;
in vec3 n;
in vec4 shade;
flat in vec4 code;
out vec4 pixel;
uniform vec3 eye;
uniform vec3 tint;
uniform vec3 aim;
uniform sampler2DShadow depths;
uniform sampler2D atlas;
uniform int ground;

float shadow(vec3 norm){
    vec3 uv=shade.xyz*.5+.5;
    if(max(abs(uv.x-.5),abs(uv.y-.5))>.499)return 1.;
    uv.z-=.00038+.00055*(1.-max(0.,dot(norm,normalize(vec3(3,-5,8)))));
    vec2 off=vec2(.00049,.00026);
    return (texture(depths,uv+vec3(off,0))+texture(depths,uv-vec3(off,0))+
      texture(depths,uv+vec3(off.y,-off.x,0))+texture(depths,uv-vec3(off.y,-off.x,0)))*.25;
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
    float key=exp(-.019*D*D);
    float grain=noise(world.xy*430.+world.z*572.);
    if(ground==1){
        float side=dot(world.xy-aim.xy,vec2(.42,.71));
        float light=.16+.84*lit;
        float pools=.08+.55*key+.8*exp(-pow(abs(side+2.5),2.)*.35);
        vec3 col=mix(vec3(.022,.027,.036),tint*.087,.55)*pools*light;
        col+=vec3(.033,.042,.06)*key*(.4+.6*lit);
        col*=.8+grain*.4;
        pixel=vec4(col,1);return;
    }
    int mat=int(code.y+.5);
    int icon=int(code.z+.5);
    vec3 ivory=vec3(.87,.78,.61), coal=vec3(.025,.03,.043), gold=vec3(.86,.45,.115);
    // Pigments stay with the pieces as the travelling light changes hue.
    vec3 glaze[6]=vec3[6](vec3(.51,.124,.035),vec3(.023,.135,.5),
        vec3(.018,.212,.105),vec3(.52,.224,.047),vec3(.19,.116,.39),vec3(.48,.018,.012));
    vec3 body=mat==1?ivory:mat==2?gold:mat>=3?glaze[mat-3]:coal;
    vec3 inset=mat==1||mat==2?vec3(.017,.018,.023):vec3(.95,.76,.46);
    float metallic=mat==2?.94:.06;
    float face=smoothstep(.151,.1529,abs(local.x));
    vec2 q=vec2(local.y*sign(local.x),local.z);
    float mid=1.-smoothstep(.006,.014,abs(q.y));
    int count=int(abs(code.w)+.5);
    vec2 pos=vec2(q.x,abs(q.y)-.5);
    float r=pips(pos,q.y>0.?count:1+(count+2)%6);
    float dab=1.-smoothstep(.071,.077,r);
    float rim=smoothstep(.068,.074,r)*(1.-smoothstep(.075,.084,r));
    float line=mid*(1.-smoothstep(.4,.425,abs(q.x)));
    if(icon>0&&(q.y>0.||icon==10)){
        int stamp=icon==10&&q.y>0.?1:icon;
        vec2 uv=vec2(q.x,.5-abs(q.y)) / (stamp==10?.94:.71)+.5;
        if(stamp==10)uv.y=1.-uv.y;
        vec2 corner=vec2(float(stamp%4),float(stamp/4));
        float mask=texture(atlas,(corner+clamp(uv,0.,1.))/4.).a;
        dab=all(lessThan(abs(uv-.5),vec2(.5)))?mask:0.;
        rim=0.;
    }
    float enamel=face*max(dab,line);
    body=mix(body,inset,enamel);
    body=mix(body,gold,rim*face*.85);
    float seam=1.-smoothstep(.0025,.007,abs(abs(local.x)-.093));
    body=mix(body,gold,seam*(1.-face)*.9);
    float diff=max(0.,dot(L,N))*lit;
    float fres=pow(1.-max(0.,dot(N,V)),4.);
    vec3 R=reflect(-V,N);
    float strip=exp(-240.*pow(abs(R.y+.32*R.x-.43),2.));
    float edge=exp(-74.*pow(abs(R.z-.49),2.));
    vec3 sky=vec3(.45,.57,.83)*(.4+.6*N.z);
    vec3 fill=.23*sky+.13*vec3(1.,.71,.52)*(.9-.75*N.y);
    vec3 col=body*(fill+vec3(1.,.87,.69)*diff*1.22);
    if(icon==10)col+=body*vec3(.94,.76,.48)*max(0.,dot(N,V))*.72;
    col+=body*tint*.22*max(0.,-N.x);
    float sheen=(.13+.78*metallic+.76*fres)*(1.-enamel*.88);
    col+=sheen*(strip*vec3(.93,.76,.52)+edge*vec3(.52,.73,1.))*.94;
    col+=fres*.25*tint;
    col*=.96+.08*grain;
    col*=.64+.36*smoothstep(0.,.31,world.z);
    col*=.47+.7*key;
    pixel=vec4(col,1);
}
