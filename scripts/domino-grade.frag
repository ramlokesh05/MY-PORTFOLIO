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
    if(coc>.00042){
        vec2 scale=vec2(.5625,1.)*coc;
        vec3 sum=col;
        vec2 ray=vec2(1,0);
        for(int i=0;i<10;i++){
          ray=mat2(-.7374,.6755,-.6755,-.7374)*ray;
          sum+=texture(colorFrame,p+scale*ray*sqrt(float(i+1)*.1)).rgb;
        }
        col=sum/11.;
    }
    vec2 delta=uv-.5;
    col*=exposure*(1.04-.93*dot(delta,delta));
    col+=hit*vec3(.036,.016,.006)*exp(-abs(uv.y-.37)*7.);
    col=pow(max(col,vec3(.0)),vec3(.52));
    col=col/(1.+col*.33)*1.23;
    col=smoothstep(vec3(.018),vec3(1.16),col);
    col*=1.-.79*smoothstep(.49,.87,uv.y);
    col+=.022*(noise(gl_FragCoord.xy+floor(time*30.)*7.)-.5);
    if(abs(uv.y-.5)>.5-bars) col=vec3(.008,.009,.012);
    pixel=vec4(col*fade,1);
}

