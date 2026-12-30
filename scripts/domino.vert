#version 330
in vec3 point;
in vec3 normal;
in vec4 base; // world position and azimuth
in vec4 info; // fall, material, icon, pip pattern
uniform mat4 camera;
uniform mat4 sun;
out vec3 world;
out vec3 local;
out vec3 n;
out vec4 shade;
flat out vec4 code;
void main(){
    float a=base.w, f=info.x;
    vec3 forward=vec3(cos(a),sin(a),0);
    vec3 side=vec3(-sin(a),cos(a),0);
    vec3 up=vec3(0,0,1);
    mat3 rot=mat3(forward*cos(f)-up*sin(f),side,up*cos(f)+forward*sin(f));
    // The forward lower edge stays in contact with the stage during a fall.
    float size=info.w<0.?.5:(info.w>10.?1.38:1.);
    world=base.xyz+size*(rot*(point+vec3(-.153,0,1.0))+forward*.153);
    n=rot*normal;
    local=point;
    code=info;
    shade=sun*vec4(world,1);
    gl_Position=camera*vec4(world,1);
}
