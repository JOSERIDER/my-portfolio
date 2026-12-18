attribute vec2 level;
uniform float fold;
varying vec3 rock;
varying vec3 eye;
varying vec2 row;

void main() {
  vec3 v = position;
  // Irregular bedding follows the same faults across adjacent strata.
  float ridge = sin(v.x*.034 + v.z*.018)*7. + sin(v.z*.053 - v.x*.025)*5.;
  float fault = sin(v.x*.15 + v.z*.09)*2.5 + cos(v.z*.32)*1.3;
  v.y += fold * (ridge + fault) * smoothstep(0.,8.,level.x);
  rock = v;
  row = level;
  vec4 view = modelViewMatrix * vec4(v,1.);
  eye = view.xyz;
  gl_Position = projectionMatrix * view;
}
