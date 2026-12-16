precision highp float;
uniform vec2 size;
uniform vec2 mouse;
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
  float t = time * .38;
  vec2 delta = p - mouse;
  float push = exp(-6. * dot(delta,delta));
  p += .28 * push * delta + .09 * (mouse - .5);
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
  vec3 dark = vec3(.001, .063, .076) + n * vec3(.045,.21,.24);
  vec3 blue = vec3(.035, .235, .274);
  vec3 silver = vec3(.925,.946,.921);
  vec3 color = mix(dark, blue, smoothstep(.018,.3,value));
  color = mix(color, silver, smoothstep(.09,1.1,value));
  color += .12 * mid * step(.86,ink);
  color -= .08 * light * step(ink,.15);
  vec3 shadow = vec3(.003,.039,.029) + n * .086;
  shadow += vec3(.0,.139,.185) * (ridge*.58 + side*.17) * glow(x-.56-.3*curl,.31);
  gl_FragColor = vec4(mix(color, shadow, fade), 1.);
}
