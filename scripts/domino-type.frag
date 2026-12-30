#version 330
in vec2 uv;
in vec4 color;
in vec3 mask;
out vec4 pixel;
uniform sampler2D atlas;
void main(){
  float coverage=texture(atlas,uv).a;
  float cut=smoothstep(0.,.002,min(mask.x,mask.y));
  float h=mask.x/(mask.x+mask.y);
  float shine=exp(-160.*pow(abs(h-.48),2.));
  vec3 foil=mix(vec3(.84,.64,.36),vec3(1.,.986,.93),smoothstep(.18,.62,h));
  foil+=shine*vec3(.16,.14,.1)+.12*smoothstep(.83,.98,h);
  pixel=vec4(color.rgb*foil+vec3(.19,.26,.33)*mask.z,coverage*color.a*cut);
}
