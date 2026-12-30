#version 330
in vec2 uv;
out vec4 pixel;
uniform sampler2D colorFrame;
uniform sampler2D focusDepth;
uniform float time;
uniform float fade;
uniform float focus;
uniform float stop;
uniform float hit;
uniform float bars;
uniform float exposure;
uniform mat4 motion;
float noise(vec2 p){
    vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
void main(){
    // Top-down buffer suitable for a raw video pipe.
    vec2 p=vec2(uv.x,1.-uv.y);
    float depth=texture(focusDepth,p).x;
    float distance=8./(80.-depth*79.9);
    float coc=clamp(abs(1.-focus/distance)*stop,0.,.012);
    vec3 col=texture(colorFrame,p).rgb;
    // Reproject the previous shutter position per pixel. An in-focus
    // emblem stays sharp while the foreground streaks past on the truck.
    vec4 prev=motion*vec4(vec3(p,depth)*2.-1.,1.);
    vec2 movement=clamp(.5+.5*prev.xy/prev.w-p,vec2(-.088),vec2(.088));
    float jitter=noise(gl_FragCoord.xy);
    if(coc>.00042 || length(movement)>.00038){
        vec2 scale=vec2(.5625,1.)*coc;
        vec3 sum=col;
        vec2 ray=vec2(1,0);
        for(int i=0;i<12;i++){
          ray=mat2(-.7374,.6755,-.6755,-.7374)*ray;
          vec2 path=((float(i)+jitter)/12.-.5)*movement;
          sum+=texture(colorFrame,p+path+scale*ray*sqrt(float(i+1)/12.)).rgb;
        }
        col=sum/13.;
    }
    vec2 delta=uv-.5;
    col*=exposure*(1.04-.93*dot(delta,delta));
    col+=hit*vec3(.036,.016,.006)*exp(-abs(uv.y-.37)*7.);
    // Bloom is driven by scene highlights rather than the title graphics.
    vec3 glare=vec3(0);
    for(int i=1;i<=4;i++){
        vec2 shift=vec2(.00056,.001)*float(i*i)*(.6+jitter*.7);
        vec3 a=texture(colorFrame,p+shift).rgb+texture(colorFrame,p-shift).rgb;
        glare+=max(vec3(0),a-1.52);
    }
    col+=glare*.012*vec3(1.,.81,.57);
    col=pow(max(col,vec3(.0)),vec3(.52));
    col=col/(1.+col*.33)*1.23;
    col=mix(smoothstep(vec3(.018),vec3(1.24),col),col,.21);
    float ending=smoothstep(34.,35.6,time);
    float cert=smoothstep(8.94,9.42,time)*(1.-smoothstep(16.25,16.95,time))
              +smoothstep(20.76,21.27,time)*(1.-smoothstep(29.29,29.98,time));
    col*=1.-.79*smoothstep(.49+ending*.2,.87+ending*.06,uv.y);
    col*=1.-.85*cert*(1.-smoothstep(.4,.63,uv.x));
    col*=1.-.73*ending*smoothstep(.08,.25,abs(delta.x));
    // A brass hairline traces out from the standing tile. A star glints
    // across the nickel inlay before the last piano chord decays.
    float reach=.37*smoothstep(34.35,36.35,time);
    float filigree=step(.086,abs(delta.x))*step(abs(delta.x),reach);
    float rules=exp(-1700.*abs(abs(delta.y)-.144));
    col+=vec3(1.,.72,.41)*rules*filigree*.84;
    vec2 ray=delta-vec2(-.067+.133*smoothstep(35.,38.,time),-.202);
    float pulse=exp(-5.*pow(abs(time-36.92),2.));
    col+=pulse*vec3(1.,.79,.42)*(exp(-25.*length(ray))*.64+
        exp(-620.*abs(ray.y)-7.*abs(ray.x))+exp(-820.*abs(ray.x)-21.*abs(ray.y)));
    col+=.022*(noise(gl_FragCoord.xy+floor(time*30.)*7.)-.5);
    if(abs(uv.y-.5)>.5-bars) col=vec3(.008,.009,.012);
    pixel=vec4(col*fade,1);
}

