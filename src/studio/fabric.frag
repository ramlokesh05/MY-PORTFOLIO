precision highp float;
uniform vec2 size;
uniform vec2 mouse;
uniform vec2 trace[4];
uniform bool moving;
uniform float time;
uniform float pitch;
uniform float fade;

float noise(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031, .11369, .13787));
  q += dot(q, q.yzx + 19.19);
  return fract((q.x + q.y) * q.z);
}

float glow(float distance, float width) {
  float a = distance / width;
  return exp(-a * a);
}

void main() {
  vec2 p = gl_FragCoord.xy / size;
  p.y = 1. - p.y;
  float t = time * .68;
  // Advect a soft ridge along the recent cursor path, in screen proportions.
  vec2 aspect = size / min(size.x,size.y);
  vec2 previous = mouse;
  float wake = 0.;
  vec2 flow = vec2(0.);
  if (moving) for(int i=0; i<4; i++){
    vec2 segment = (trace[i] - previous)*aspect;
    vec2 d = (p-previous)*aspect;
    float len2 = dot(segment, segment);
    d -= segment * clamp(dot(d,segment)/(len2+.000001),0.,1.);
    float strength = min(.9, 13.*sqrt(len2))*(1.-float(i)*.223);
    float pulse = exp(-dot(d,d)*52.)*strength;
    flow += pulse * (vec2(-d.y,d.x)*.38+segment*.65);
    wake += pulse;
    previous = trace[i];
  }
  p += flow/aspect;
  vec2 delta = p - mouse;
  float push = exp(-6. * dot(delta,delta));
  p += .35 * push * delta + .13 * (mouse - .5);
  p.y += .085 * sin(5.2 * p.x + 3. * p.y - t);
  p.x += .069 * sin(3.7*p.y + t*.91) + .031*cos(5.*p.x - t*1.29);
  float x = p.x;
  float y = p.y;

  // Three moving ridges merge at the edges of a folded, backlit surface.
  float curl = sin(t + x * 2.6);
  float crest = .70 + .085 * sin(x * 5. + t + .65) + .105 * sin(4.9*x - .86*t + 3.85);
  float width = .092 + .238 * pow(abs(x-.4), 1.5) + .024 * curl;
  float ridge = glow(y - crest, width);
  float left = .407 - .60*y + .106*sin(3.6*y + .25 + t) + .17*sin(.64*t);
  float side = glow(x - left, .089 + .036*cos(t + 4.*y));
  float edge = 1.04 - .10*sin(3.3*y - .9*t) + .115*sin(.8*t);
  float right = glow(x - edge, .126 + .064*sin(3.4*y + .5*t));
  float light = side * .55 * (1. - smoothstep(.51,.83,y));
  light += right * .97 * (1. - .64*smoothstep(.72,1.15,y));
  light += ridge * (.57 + .36 * sin(5.2*x - t + 3.35));
  light -= .48 * glow(y-crest+.024, .047) * glow(x-.22-.06*curl, .138);
  light += .16 * glow(y-crest+.055, .013) * glow(x-.3, .124);
  light += .34 * sin(1.7*wake) + .08*wake;
  light = clamp(light,0.,.65) + .27 * (1. - exp(-3.7 * max(light - .65, 0.)));
  light *= 1. - .23 * glow(p.y-.5,.105) - .21 * glow(p.y,.15);

  // Screen the midtones with oblique rows of ink, then break up the weave.
  vec2 pixels = gl_FragCoord.xy;
  float ink = noise(pixels);
  float dust = noise(pixels + floor(time * 13.) * vec2(31., 13.));
  vec2 warp = pixels / pitch;
  warp.x += warp.y * .102 + .24*curl + .19*ink;
  warp.y += .08 * sin(t + x*12.) + .15*dust;
  vec2 threads = cos(6.28318 * warp);
  float weave = threads.x * threads.y * .15 + .087*(threads.x + threads.y);
  float n = .78*ink + .22*dust - .5;
  float mid = smoothstep(.015,.36,light) * (1. - smoothstep(.54,.95,light));
  float value = clamp(light + mid * weave + n * (.26 + .22*light + .14*mid), 0., 1.);
  float heat = smoothstep(.03,.84,x + .15*curl + .38*(y-.52));
  vec3 dark = vec3(.058,.027,.117) + n * vec3(.122,.083,.165);
  vec3 violet = mix(vec3(.19,.091,.51),vec3(.34,.066,.24),heat);
  vec3 ember = mix(vec3(.57,.38,1.),vec3(1.,.255,.055),heat);
  vec3 color = mix(dark, violet, smoothstep(.045,.32,value));
  color = mix(color, ember, smoothstep(.23,.69,value));
  color = mix(color, vec3(1.,.792,.498), smoothstep(.66,1.09,value));
  color += .14 * mid * step(.86,ink);
  color -= .09 * light * step(ink,.15);
  vec3 shadow = vec3(.027,.018,.044) + n * .071;
  shadow += vec3(.235,.081,.288) * (ridge*.74 + side*.52) * glow(x-.56-.39*curl,.43);
  shadow += vec3(.30,.134,.052)*glow(y-.43-.38*sin(t*.74+2.9*x),.14)*(.2+.49*right+.33*side);
  shadow += vec3(.06,.085,.20)*right*(.72+.24*curl);
  gl_FragColor = vec4(mix(color, shadow, fade), 1.);
}
