// Corte longitudinal de tejido bajo la sonda ecográfica (sección "¿Qué es la Fisioterapia Invasiva Ecoguiada?").
// La cara frontal del bloque (z = 0) ES el plano de la ecografía: la sonda apoya su eje largo sobre ese plano
// y la aguja entra pegada a su extremo, "en plano", visible en todo su recorrido hasta la lesión del tendón.
// El tejido es una textura sólida calculada en la GPU: cada cara del bloque muestra lo que habría ahí adentro.
import * as THREE from 'three';
import { studio } from './lab3d.js';

// ------------------------------------------------------------------ Anatomía (unidades del modelo)
const X0 = -2.6; // borde izquierdo
const D = 1.7; // profundidad del bloque (de z = 0 hacia atrás)
const PROBE = { x: 0.42, z: -0.1, half: 1 };
const TIP = new THREE.Vector3(0.46, -1.27, 0);
const ENTRY = new THREE.Vector3(PROBE.x - PROBE.half - 0.15, 0, 0);

const wave = (x, z, a, k, f) => Math.sin(x * k + f) * a + Math.sin(z * 2.1 + x * 0.7 + f) * a * 0.6;
// Altura de la superficie superior de cada capa
const press = (x, z) => {
  const dx = Math.max(0, Math.abs(x - PROBE.x) - 0.85);
  const dz = Math.max(0, Math.abs(z - PROBE.z) - 0.12);
  return -0.045 * Math.exp(-(dx * dx + dz * dz) / 0.035);
};
const SURF = [
  (x, z) => wave(x, z, 0.018, 1.1, 0.4) + press(x, z),
  (x, z) => -0.15 + wave(x, z, 0.02, 1.3, 1.0) + press(x, z) * 0.9,
  (x, z) => -0.52 + wave(x, z, 0.035, 1.2, 2.2) + press(x, z) * 0.6,
  (x, z) => -1.08 + wave(x, z, 0.022, 0.9, 0.6) - (x - 0.3) * (x - 0.3) * 0.012,
  (x, z) => -1.47 + wave(x, z, 0.02, 1.0, 3.1) - (x - 0.3) * (x - 0.3) * 0.022,
  () => -2.08,
];
// Corte escalonado a la derecha, para ver la superficie de cada capa
const RIGHT = [1.72, 1.96, 2.2, 2.42, 2.62];
const NAMES = ['skin', 'fat', 'muscle', 'tendon', 'bone'];

// ------------------------------------------------------------------ Textura sólida (GLSL)
const NOISE = /* glsl */ `
  float h1(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
  vec3 h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
  vec2 h2(vec2 p){ vec3 q = fract(p.xyx*vec3(.1031,.1030,.0973)); q += dot(q, q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
  float vn(vec3 p){
    vec3 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float fbm(vec3 p){ return vn(p)*.55 + vn(p*2.03+7.1)*.29 + vn(p*4.1+3.3)*.16; }
  // Voronoi: x = distancia al centro, y = distancia al borde, z = identidad de la celda
  vec3 vor2(vec2 x){
    vec2 n = floor(x), f = fract(x); float a = 8., b = 8., id = 0.;
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j); vec2 o = h2(n+g); vec2 r = g+o*.9-f; float d = dot(r,r);
      if(d<a){ b=a; a=d; id=o.x; } else if(d<b) b=d; }
    return vec3(sqrt(a), sqrt(b)-sqrt(a), id);
  }
  vec3 vor3(vec3 x){
    vec3 n = floor(x), f = fract(x); float a = 8., b = 8., id = 0.;
    for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec3 g = vec3(i,j,k); vec3 o = h3(n+g); vec3 r = g+o*.9-f; float d = dot(r,r);
      if(d<a){ b=a; a=d; id=o.x; } else if(d<b) b=d; }
    return vec3(sqrt(a), sqrt(b)-sqrt(a), id);
  }
  // Suavizado: el detalle más fino que un píxel se funde con su promedio
  float gPx;
  float aa(float v, float f){ return mix(v, .5, smoothstep(.22,.55,f*gPx)); }
  float ed(float a, float b, float f, float x){ return smoothstep(a, b + f*gPx*.9, x); }
  vec3 rgb(float r, float g, float b){ return pow(vec3(r,g,b)/255., vec3(2.2)); }
`;

// Cada función define color (c), relieve (h, en unidades del modelo) y rugosidad (r). v = 0 arriba de la capa, 1 abajo.
const LAYER = {
  skin: /* glsl */ `
    float edge = .2 + .16*vn(vec3(p.x*16., 3., p.z*16.));
    vec3 micro = vor3(vec3(p.x*30., p.y*6., p.z*30.) + vn(p*9.)*.9);
    float tone = fbm(p*2.6)*.75 + vn(p*38.)*.25;
    vec3 epi = mix(rgb(205.,156.,130.), rgb(234.,194.,170.), tone);
    epi *= mix(.93, 1., smoothstep(.0,.2, micro.y));
    float col1 = vn(vec3(p.x*9.+vn(p*5.)*3., p.y*46., p.z*9.));
    vec3 derm = mix(rgb(224.,168.,154.), rgb(246.,216.,202.), col1*.75 + .25*vn(p*28.));
    derm = mix(derm, rgb(236.,196.,158.), smoothstep(.7,1.,v)*.5);
    float top = 1. - smoothstep(edge-.06, edge+.04, v);
    c = mix(derm, epi, top);
    c = mix(c, rgb(178.,116.,94.), .5*exp(-pow((v-edge)/.07,2.)));
    h = mix(col1*.005, smoothstep(.0,.3,micro.y)*.003 + aa(fbm(p*30.),60.)*.004, top);
    r = mix(.52, .56, top);
  `,
  fat: /* glsl */ `
    vec3 q = p + (vec3(vn(p*5.), vn(p*5.+9.), vn(p*5.+17.))-.5)*.12;
    vec3 w = vor3(q*vec3(6.4,8.4,6.4));
    vec3 s = vor3(q*2.1 + 4.);
    float lob = 1.-pow(1.-smoothstep(.0,.5,w.y),2.);
    vec3 w2 = vor3(q*21.+2.);
    c = mix(rgb(238.,192.,104.), rgb(250.,222.,152.), .2 + .6*w.z + .2*w2.z);
    c = mix(c, rgb(255.,236.,180.), pow(max(0., 1.-w.x*1.15), 1.5)*.5);
    c = mix(rgb(222.,160.,100.), c, smoothstep(.0,.2,w.y)*.7+.3);
    float sept = 1.-ed(.015,.06,2.1,s.y);
    c = mix(c, rgb(248.,226.,200.), sept*.85);
    c = mix(c, rgb(242.,214.,196.), smoothstep(.93,1.,v)*.9);
    h = lob*.02 + smoothstep(.0,.4,w2.y)*.003*(1.-smoothstep(.2,.5,21.*gPx));
    r = mix(.6,.42,lob);
  `,
  muscle: /* glsl */ `
    vec2 bend = vec2(vn(vec3(p.x*.9, p.y*2., 1.)), vn(vec3(p.x*.9, 5., p.z*2.))) - .5;
    vec2 q = vec2(p.y + p.x*.085, p.z) + bend*.16;
    vec3 f = vor2(q*vec2(8.5,7.));
    vec3 g = vor2(q*vec2(30.,26.)+3.);
    float fine = aa(vn(vec3(p.x*2.4, q*95.)), 95.);
    float stri = aa(vn(vec3(p.x*34., q*26.)), 40.);
    c = mix(rgb(138.,52.,50.), rgb(192.,96.,86.), .2 + .45*g.z + .35*fine);
    c = mix(c, rgb(210.,122.,108.), f.z*.35);
    c *= .88 + .2*vn(vec3(p.x*1.3, q*5.));
    c *= .9 + .16*stri;
    c = mix(rgb(104.,36.,38.), c, ed(.0,.1,30.,g.y)*.35+.65);
    float peri = 1.-ed(.02,.075,8.5,f.y);
    c = mix(c, rgb(236.,196.,182.), peri*.8*(.55+.45*vn(p*vec3(3.,12.,12.))));
    float fasc = max(1.-smoothstep(.02,.055,v), smoothstep(.95,.985,v));
    fasc *= mix(.3 + .5*vn(p*vec3(1.2,4.,3.)), 1., step(.001,v));
    c = mix(c, rgb(238.,222.,214.), fasc*.85);
    h = (smoothstep(.0,.5,f.y)*.02 + ed(.0,.3,30.,g.y)*.006*(1.-smoothstep(.2,.5,30.*gPx)) + fine*.004)*(1.-fasc);
    r = mix(.4, .34, f.z);
  `,
  tendon: /* glsl */ `
    float m = exp(-dot((p-uTip)/vec3(.4,.15,.5), (p-uTip)/vec3(.4,.15,.5)));
    vec3 warp = (vec3(vn(p*8.), vn(p*8.+5.), vn(p*8.+11.))-.5);
    vec2 q = vec2(p.y - (-.012*(p.x-.3)*(p.x-.3)), p.z) + warp.yz*m*.22;
    q += (vec2(vn(vec3(p.x*1.1,p.y*3.,2.)), vn(vec3(p.x*1.1,4.,p.z*3.)))-.5)*.05;
    q.x += sin(p.x*52. + vn(p*3.)*5.)*.0024;
    vec3 f = vor2(q*vec2(17.,14.));
    float fine = aa(vn(vec3(p.x*1.6, q*150.)), 150.);
    float fine2 = aa(vn(vec3(p.x*3.4+warp.x*m*4., q*62.)), 62.);
    c = mix(rgb(206.,200.,190.), rgb(252.,247.,236.), .12 + .5*fine + .38*fine2);
    c = mix(rgb(176.,170.,166.), c, ed(.0,.13,17.,f.y)*.5+.5);
    c *= .92 + .1*f.z;
    float torn = smoothstep(.45,.75, vn(p*vec3(9.,26.,16.)+warp*5.));
    c = mix(c, mix(rgb(224.,120.,96.), rgb(150.,44.,40.), torn), smoothstep(.12,.85,m)*.92);
    float para = max(1.-smoothstep(.02,.07,v), smoothstep(.93,.98,v)) * mix(.25,1.,step(.001,v));
    c = mix(c, rgb(226.,212.,206.), para*.6);
    h = ed(.0,.5,17.,f.y)*.009*(1.-smoothstep(.15,.4,17.*gPx)) + fine*.005 + fine2*.005 - torn*m*.02;
    r = .3;
  `,
  bone: /* glsl */ `
    vec3 q = p + (vec3(vn(p*7.), vn(p*7.+3.), vn(p*7.+8.))-.5)*.1;
    vec3 t = vor3(q*vec3(17.,16.,17.));
    float cort = 1.-smoothstep(.14,.24, v + (vn(p*8.)-.5)*.08);
    float hole = ed(.1,.34,17.,t.y);
    vec3 sp = mix(rgb(242.,226.,196.), mix(rgb(190.,118.,92.), rgb(224.,168.,132.), t.z), hole);
    vec3 co = mix(rgb(230.,216.,190.), rgb(250.,243.,228.), fbm(p*vec3(5.,20.,5.)));
    c = mix(sp, co, cort);
    c = mix(c, rgb(222.,200.,178.), (1.-smoothstep(.01,.04,v))*mix(.25,.6,step(.001,v)));
    h = mix(-hole*.012*(1.-smoothstep(.15,.45,17.*gPx)), fbm(p*18.)*.005, cort);
    r = mix(.55,.42,cort);
  `,
};

function tissueMaterial(name, uniforms) {
  const mat = new THREE.MeshStandardMaterial({ metalness: 0, roughness: 0.4, envMapIntensity: 0.85, side: THREE.DoubleSide });
  mat.customProgramCacheKey = () => 'tejido-' + name;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aV;\nvarying float vV;\nvarying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvV = aV; vP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vV; varying vec3 vP; uniform vec3 uTip; uniform vec3 uEntry; uniform vec3 uPoint;
        ${NOISE}
        float tH; float tR;
        vec3 tissue(vec3 p, float v){ gPx = length(fwidth(p))*.75; vec3 c; float h = 0.; float r = .4; ${LAYER[name]} tH = h; tR = r; tH *= mix(1., .45, smoothstep(.006,.02,gPx)); return c; }
        vec3 bumpN(vec3 sp, vec3 n, vec2 d, float fd){
          vec3 sx = dFdx(sp), sy = dFdy(sp); vec3 r1 = cross(sy,n), r2 = cross(n,sx); float det = dot(sx,r1)*fd;
          return normalize(abs(det)*n - sign(det)*(d.x*r1 + d.y*r2));
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 tc = tissue(vP, vV);
        tc *= mix(.8, 1., smoothstep(0.,.1,1.-vV));
        // El tejido cede alrededor de la aguja
        vec3 ab = uPoint-uEntry; float kk = clamp(dot(vP-uEntry,ab)/max(dot(ab,ab),1e-4),0.,1.);
        float dn = length(vP-(uEntry+ab*kk));
        float has = step(.02, length(ab));
        tc *= mix(1., mix(.5,1.,smoothstep(.012,.085,dn)), has);
        diffuseColor.rgb = tc;`
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = tR;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumpN(-vViewPosition, normal, vec2(dFdx(tH), dFdy(tH)), faceDirection);');
  };
  return mat;
}

// ------------------------------------------------------------------ Geometría
// Malla de una cara a partir de una función (s, t) -> { punto, v }
function face(nu, nv, fn) {
  const pos = [];
  const av = [];
  const idx = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const [x, y, z, v] = fn(i / nu, j / nv);
      pos.push(x, y, z);
      av.push(v);
    }
  const w = nu + 1;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * w + i;
      idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aV', new THREE.Float32BufferAttribute(av, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const soft = (d, w) => {
  const t = Math.min(1, Math.max(0, d / w));
  return 1 - (1 - t) * (1 - t);
};

function layerGroup(i, uniforms) {
  const g = new THREE.Group();
  const mat = tissueMaterial(NAMES[i], uniforms);
  const top = SURF[i];
  const bot = SURF[i + 1];
  const jag = (z, t) => Math.sin(z * 9 + i * 2) * 0.018 + Math.sin(z * 23 + i) * 0.008 + Math.sin(t * 3.1) * (i === 1 ? 0.035 : 0.012);
  const R = (z, t) => RIGHT[i] + (i < 4 ? jag(z, t) : 0);
  // Borde superior apenas redondeado en los cantos expuestos
  const bev = i === 0 ? 0.035 : 0.022;
  const yTop = (x, z, xr) => top(x, z) - bev * (1 - Math.min(soft(xr - x, 0.07), 1)) - (i === 0 ? 0.012 * (1 - soft(-z, 0.04)) : 0);
  const mk = (geo) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  };
  const NX = 120;
  const NZ = 40;
  const NY = 10;
  const px = (s, xr) => X0 + (xr - X0) * s;
  // Cara frontal (plano de la ecografía)
  mk(face(NX, NY, (s, t) => { const x = px(s, R(0, t)); const a = yTop(x, 0, R(0, t)); const b = bot(x, 0); return [x, a + (b - a) * t, 0, t]; }));
  // Superficie superior
  mk(face(NX, NZ, (s, t) => { const z = -D + D * t; const xr = R(z, 0); const x = px(s, xr); return [x, yTop(x, z, xr), z, 0]; }));
  // Cara derecha (escalón)
  mk(face(NZ, NY, (s, t) => { const z = -D * s; const x = R(z, t); const a = yTop(x, z, x); const b = bot(x, z); return [x, a + (b - a) * t, z, t]; }));
  // Izquierda y fondo
  mk(face(NZ, NY, (s, t) => { const z = -D + D * s; const a = yTop(X0, z, 9); const b = bot(X0, z); return [X0, a + (b - a) * t, z, t]; }));
  mk(face(NX, NY, (s, t) => { const x = px(1 - s, R(-D, t)); const a = yTop(x, -D, R(-D, t)); const b = bot(x, -D); return [x, a + (b - a) * t, -D, t]; }));
  return g;
}

// Cuerpo por secciones superelípticas: [y, medio ancho x, medio espesor z, exponente]
function loft(sections, seg = 80, sub = 10) {
  const rows = [];
  for (let k = 0; k < sections.length - 1; k++)
    for (let s = 0; s < sub; s++) {
      const t = s / sub;
      const get = (n) => {
        const p = (j) => sections[Math.min(sections.length - 1, Math.max(0, j))][n];
        const [a, b, c, d] = [p(k - 1), p(k), p(k + 1), p(k + 2)];
        return n === 0 ? b + (c - b) * t : 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      };
      rows.push([get(0), get(1), get(2), get(3)]);
    }
  rows.push(sections[sections.length - 1]);
  const g = face(seg, rows.length - 1, (s, t) => {
    const [y, rx, rz, e] = rows[Math.round(t * (rows.length - 1))];
    const a = s * Math.PI * 2;
    const c = Math.cos(a);
    const n = Math.sin(a);
    const k = Math.max(1e-3, rx);
    const l = Math.max(1e-3, rz);
    return [Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * k, y, Math.sign(n) * Math.pow(Math.abs(n), 2 / e) * l, 0];
  });
  // Costura cerrada: mismas normales en el primer y último vértice de cada fila
  const no = g.getAttribute('normal');
  for (let j = 0; j < rows.length; j++) {
    const a = j * (seg + 1);
    const b = a + seg;
    const v = new THREE.Vector3(no.getX(a) + no.getX(b), no.getY(a) + no.getY(b), no.getZ(a) + no.getZ(b)).normalize();
    no.setXYZ(a, v.x, v.y, v.z);
    no.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

function linearProbe() {
  const g = new THREE.Group();
  const add = (geo, mat) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const shell = new THREE.MeshPhysicalMaterial({ color: '#e8ecf1', roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.35, side: THREE.DoubleSide });
  const rubber = new THREE.MeshStandardMaterial({ color: '#39424f', roughness: 0.6, side: THREE.DoubleSide });
  const navy = new THREE.MeshPhysicalMaterial({ color: '#1f3357', roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide });
  // Lente de contacto
  add(loft([[0.0, 0.9, 0.1, 3], [0.015, 0.95, 0.15, 3.4], [0.05, 0.97, 0.175, 3.8], [0.13, 0.975, 0.185, 4]]), rubber);
  // Cabezal, cuello y mango
  add(loft([[0.13, 0.985, 0.2, 4], [0.17, 1.0, 0.215, 4], [0.45, 0.985, 0.225, 3.6], [0.62, 0.93, 0.225, 3.2], [0.8, 0.74, 0.22, 2.8], [0.98, 0.52, 0.215, 2.6], [1.18, 0.42, 0.21, 2.5]]), shell);
  add(loft([[1.18, 0.425, 0.214, 2.5], [1.22, 0.43, 0.218, 2.5], [1.5, 0.42, 0.218, 2.5], [1.8, 0.39, 0.21, 2.4], [2.0, 0.345, 0.195, 2.3], [2.1, 0.28, 0.17, 2.2], [2.17, 0.19, 0.14, 2.1], [2.21, 0.1, 0.09, 2]]), navy);
  // Marca de orientación y línea de unión
  add(loft([[0.3, 0.999, 0.2235, 3.9], [0.315, 0.998, 0.2245, 3.9]], 72, 2), new THREE.MeshStandardMaterial({ color: '#b5bec9', roughness: 0.5, side: THREE.DoubleSide }));
  const mark = add(new THREE.SphereGeometry(0.035, 20, 14), new THREE.MeshStandardMaterial({ color: '#4f86e0', roughness: 0.35 }));
  mark.scale.set(1, 1, 0.4);
  mark.position.set(-0.8, 0.5, 0.2);
  // Cable
  for (let i = 0; i < 6; i++) {
    const ring = add(new THREE.TorusGeometry(0.092 - i * 0.006, 0.02, 10, 28), rubber);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 2.2 + i * 0.055;
  }
  const curve = new THREE.CatmullRomCurve3([[0, 2.14, 0], [0.0, 2.6, -0.02], [0.12, 3.1, -0.15], [0.55, 3.6, -0.5], [1.3, 4.0, -1]].map((p) => new THREE.Vector3(...p)));
  add(new THREE.TubeGeometry(curve, 60, 0.062, 14), rubber);
  return g;
}

// Aguja tipo punción: cuerpo de acero, mango en espiral y anillo. La punta queda en el origen y sube por +Y.
function steelNeedle(len) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#f3f6fa', metalness: 1, roughness: 0.2, envMapIntensity: 1.5 });
  const add = (geo, mat = steel) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const R = 0.017;
  add(new THREE.CylinderGeometry(R, R, len - 0.1, 18)).position.y = 0.1 + (len - 0.1) / 2;
  const tip = add(new THREE.ConeGeometry(R, 0.1, 18));
  tip.rotation.x = Math.PI;
  tip.position.y = 0.05;
  // Mango de alambre enrollado
  const H = 0.95;
  const turns = 30;
  const pts = [];
  for (let i = 0; i <= turns * 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * 0.04, len + (i / (turns * 10)) * H, Math.sin(a) * 0.04));
  }
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 14, 0.017, 6));
  add(new THREE.CylinderGeometry(0.034, 0.034, H, 18)).position.y = len + H / 2;
  const ring = add(new THREE.TorusGeometry(0.06, 0.015, 12, 30));
  ring.position.y = len + H + 0.055;
  return g;
}

// Haz de la sonda sobre la cara del corte
function beam() {
  const x0 = PROBE.x - 0.92;
  const x1 = PROBE.x + 0.92;
  const yb = -1.98;
  const g = new THREE.PlaneGeometry(1, 1, 40, 1);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = x0 + (p.getX(i) + 0.5) * (x1 - x0);
    p.setXYZ(i, x, p.getY(i) > 0 ? SURF[0](x, 0) - 0.03 : yb, 0.004);
  }
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vUv; uniform float uT;
      void main(){
        float e = min(vUv.x, 1.-vUv.x);
        float edge = 1.-smoothstep(.0,.008,e);
        float fade = smoothstep(.0,.3,vUv.y);
        float sw = fract(uT*.22); float y = 1.-vUv.y;
        float scan = exp(-pow((y-sw)/.035,2.))*smoothstep(0.,.1,sw)*(1.-smoothstep(.75,1.,sw));
        float a = (.12 + .12*vUv.y + edge*.75 + scan*.32)*fade;
        gl_FragColor = vec4(mix(vec3(.60,.78,1.), vec3(1.), scan*.5), a);
      }`,
  });
  const m = new THREE.Mesh(g, mat);
  m.renderOrder = 2;
  return m;
}

function glow(color, size, opacity) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,.4)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { tex: t, mat: new THREE.SpriteMaterial({ map: t, color, transparent: true, opacity, depthWrite: false, toneMapped: false }), size };
}

// ------------------------------------------------------------------ Escena completa
export function tissueView(canvas) {
  const { renderer, scene, camera } = studio(canvas, { exposure: 1 });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  scene.environmentIntensity = 0.55;
  scene.children.filter((o) => o.isLight).forEach((l) => scene.remove(l));
  const key = new THREE.DirectionalLight('#fff6ec', 2.6);
  key.position.set(-3.2, 6.5, 6);
  key.castShadow = true;
  const sm = innerWidth < 768 ? 1024 : 2048;
  key.shadow.mapSize.set(sm, sm);
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 18 });
  key.shadow.radius = 3;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight('#9fc0ff', 1.3);
  rim.position.set(5, 3, -4);
  scene.add(key, rim, new THREE.HemisphereLight('#f2f6ff', '#7d8aa5', 0.75));

  const root = new THREE.Group();
  const uniforms = { uTip: { value: TIP }, uEntry: { value: ENTRY }, uPoint: { value: TIP.clone() } };
  NAMES.forEach((_, i) => root.add(layerGroup(i, uniforms)));

  // Sonda, gel y haz
  const probe = linearProbe();
  probe.position.set(PROBE.x, SURF[0](PROBE.x, PROBE.z) - 0.005, PROBE.z);
  root.add(probe);
  const gel = new THREE.Mesh(
    loft([[0.07, 0.9, 0.16, 3], [0.05, 1.02, 0.23, 3], [0.02, 1.08, 0.29, 2.8], [-0.02, 1.11, 0.32, 2.6]]),
    new THREE.MeshPhysicalMaterial({ color: '#dcebfa', roughness: 0.06, transparent: true, opacity: 0.42, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })
  );
  gel.position.copy(probe.position);
  root.add(gel);
  const scan = beam();
  root.add(scan);

  // Aguja en el plano de la sonda
  const axis = ENTRY.clone().sub(TIP).normalize();
  const inside = ENTRY.distanceTo(TIP);
  const nd = steelNeedle(inside + 0.75);
  nd.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis);
  root.add(nd);
  const gl = glow('#ffd9b8', 0.5, 0.9);
  const tipGlow = new THREE.Sprite(gl.mat);
  tipGlow.position.set(TIP.x, TIP.y, 0.05);
  tipGlow.renderOrder = 3;
  root.add(tipGlow);

  // Sombra de apoyo
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 4.6), new THREE.MeshBasicMaterial({ map: gl.tex, color: '#13213d', transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -2.16, -D / 2);
  floor.renderOrder = -1;
  root.add(floor);

  root.position.set(-0.05, 0, D / 2);
  const pivot = new THREE.Group();
  pivot.add(root);
  pivot.position.set(-0.6, 0.02, 0);
  scene.add(pivot);

  camera.fov = 26;
  camera.position.set(0, 0.06, 12.3);
  camera.lookAt(0, 0.06, 0);

  // Puntos de anclaje de los rótulos: cara frontal, junto al escalón de cada capa
  const anchors = NAMES.map((_, i) => {
    const x = RIGHT[i] - 0.1;
    return new THREE.Vector3(x, (SURF[i](x, 0) + SURF[i + 1](x, 0)) / 2, 0.01);
  });

  const point = new THREE.Vector3();
  return {
    THREE,
    renderer,
    scene,
    camera,
    ready: () => (renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve()),
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    // ins: 0 = la punta sobre la piel, 1 = la punta en la lesión
    render({ yaw, pitch, ins = 1, t = 0 }) {
      pivot.rotation.set(pitch, yaw, 0);
      point.copy(TIP).addScaledVector(axis, (1 - ins) * (inside + 0.12));
      nd.position.copy(point);
      nd.position.z = 0.006;
      uniforms.uPoint.value.copy((1 - ins) * (inside + 0.12) > inside ? ENTRY : point);
      scan.material.uniforms.uT.value = t;
      const on = Math.max(0, (ins - 0.9) / 0.1);
      tipGlow.material.opacity = on * (0.75 + Math.sin(t * 3) * 0.15);
      tipGlow.scale.setScalar(0.34 + Math.sin(t * 3) * 0.03);
      renderer.render(scene, camera);
    },
    // Posición de cada capa en pantalla, en fracciones del lienzo (0..1)
    labels() {
      return anchors.map((a) => {
        const v = root.localToWorld(a.clone()).project(camera);
        return [(v.x + 1) / 2, (1 - v.y) / 2];
      });
    },
  };
}

export const POSE = { yaw: -0.3, pitch: 0.24 };
