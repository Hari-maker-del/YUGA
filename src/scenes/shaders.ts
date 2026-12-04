/**
 * GLSL for the YUGA universe. Kept deliberately compact: a value-noise fbm
 * (5 octaves) is the most expensive thing here, evaluated once per fragment
 * on the central planet only.
 */

const noise = /* glsl */ `
float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return v;
}
`;

export const planetVertex = /* glsl */ `
varying vec3 vNormalW;
varying vec3 vPosObj;
varying vec3 vViewDir;
void main() {
  vPosObj = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const planetFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uLightDir;
uniform vec3 uBase;
uniform vec3 uDeep;
uniform vec3 uGold;
varying vec3 vNormalW;
varying vec3 vPosObj;
varying vec3 vViewDir;
${noise}
void main() {
  vec3 n = normalize(vNormalW);
  vec3 p = normalize(vPosObj);
  vec3 L = normalize(uLightDir);

  // Slow, sculpted atmospheric bands warped by low-frequency noise
  float warp = fbm(p * 2.6 + vec3(uTime * 0.012, 0.0, uTime * 0.008));
  float bands = fbm(vec3(p.x * 1.1, p.y * 5.5 + warp * 1.8, p.z * 1.1));
  float detail = vnoise(p * 22.0);

  vec3 col = mix(uDeep, uBase, smoothstep(0.28, 0.72, bands));
  float vein = smoothstep(0.55, 0.6, bands) * (1.0 - smoothstep(0.6, 0.66, bands));
  col += uGold * vein * 0.28;
  col *= 0.86 + detail * 0.22;

  float ndl = dot(n, L);
  float wrap = smoothstep(-0.18, 0.75, ndl);
  vec3 h = normalize(L + vViewDir);
  float spec = pow(max(dot(n, h), 0.0), 42.0) * 0.28;
  float fres = pow(1.0 - max(dot(n, vViewDir), 0.0), 3.2);

  vec3 lit = col * (0.035 + wrap * 1.05)
           + uGold * spec * wrap
           + uGold * fres * (0.12 + 0.6 * wrap);

  gl_FragColor = vec4(lit, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const atmosphereVertex = /* glsl */ `
varying vec3 vNormalV;
varying vec3 vNormalW;
void main() {
  vNormalV = normalize(normalMatrix * normal);
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const atmosphereFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uLightDir;
uniform float uIntensity;
varying vec3 vNormalV;
varying vec3 vNormalW;
void main() {
  // Rendered on the back face: 0 at the outer silhouette, rising toward the planet
  float x = clamp(-vNormalV.z * 2.3, 0.0, 1.0);
  float glow = pow(x, 2.4);
  float lightSide = 0.25 + 0.75 * smoothstep(-0.3, 0.8, dot(-vNormalW, normalize(uLightDir)));
  gl_FragColor = vec4(uColor * glow * lightSide * uIntensity, glow * lightSide);
  #include <colorspace_fragment>
}
`;

export const ringVertex = /* glsl */ `
varying float vR;
varying vec3 vPosW;
void main() {
  vR = length(position.xy);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPosW = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const ringFragment = /* glsl */ `
uniform float uInner;
uniform float uOuter;
uniform vec3 uColor;
uniform vec3 uColor2;
uniform float uOpacity;
varying float vR;
void main() {
  float t = (vR - uInner) / (uOuter - uInner);
  float edge = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.9, 1.0, t));
  float bands = 0.55 + 0.25 * sin(t * 61.0) + 0.2 * sin(t * 173.0 + 1.3);
  float gap = 1.0 - 0.85 * (smoothstep(0.42, 0.44, t) * (1.0 - smoothstep(0.47, 0.49, t)));
  vec3 col = mix(uColor, uColor2, smoothstep(0.2, 0.9, t));
  float a = edge * bands * gap * uOpacity;
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;

export const starVertex = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uScale;
attribute float aSize;
attribute float aPhase;
attribute float aWarm;
varying float vTwinkle;
varying float vWarm;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vTwinkle = 0.6 + 0.4 * sin(uTime * (0.4 + aPhase) + aPhase * 6.2831);
  vWarm = aWarm;
  gl_PointSize = min(aSize * uPixelRatio * uScale / -mv.z, 7.0 * uPixelRatio);
}
`;

export const starFragment = /* glsl */ `
uniform vec3 uCool;
uniform vec3 uWarm;
uniform float uOpacity;
varying float vTwinkle;
varying float vWarm;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = pow(smoothstep(0.5, 0.0, d), 1.8);
  vec3 col = mix(uCool, uWarm, vWarm);
  gl_FragColor = vec4(col, a * vTwinkle * uOpacity);
  #include <colorspace_fragment>
}
`;
