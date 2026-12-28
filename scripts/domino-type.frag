#version 330
in vec2 uv;
in vec4 color;
in vec3 mask;
out vec4 pixel;
uniform sampler2D atlas;
void main(){
  float coverage=texture(atlas,uv).a;
  float cut=smoothstep(0.,.002,min(mask.x,mask.y));
  pixel=vec4(color.rgb+vec3(.16,.21,.27)*mask.z,coverage*color.a*cut);
}
