#version 330
in vec4 rect;     // top left and dimensions in picture space
in vec4 region;   // glyph in the type atlas
in vec4 ink;
in vec4 motion;   // baseline clipping, lean, highlight
out vec2 uv;
out vec4 color;
out vec3 mask;
void main(){
  vec2 corner=vec2(gl_VertexID%2,gl_VertexID/2);
  vec2 pt=rect.xy+corner*rect.zw;
  pt.x+=(corner.y-.7)*motion.z*rect.w*.5625;
  gl_Position=vec4(2.*pt-1.,0.,1.);
  uv=region.xy+corner*region.zw;
  color=ink;
  mask=vec3(pt.y-motion.x,motion.y-pt.y,motion.w);
}
