import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import gsap from 'gsap';
import title from './title.json';
import { steps } from './ikat.js';
import { REALMS } from './config.js';

const OBSIDIAN = new THREE.Color('#0c0d10'), GOLD = new THREE.Color('#c8a45c');
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = THREE.MathUtils.smoothstep;

/* ---------- textures made in code ---------- */
function noiseTexture(n = 256) {
  const f = new Float32Array(n * n);
  for (let o = 0, cells = 4, amp = .5; o < 5; o++, cells *= 2, amp /= 2) {
    const g = Float32Array.from({ length: cells * cells }, Math.random);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * cells, v = y / n * cells, i = u | 0, j = v | 0, a = u - i, b = v - j;
      const s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), at = (p, q) => g[(q % cells) * cells + p % cells];
      f[y * n + x] += amp * lerp(lerp(at(i, j), at(i + 1, j), s), lerp(at(i, j + 1), at(i + 1, j + 1), s), t);
    }
  }
  const d = new Uint8Array(n * n * 4);
  f.forEach((v, i) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = clamp(v, 0, 1) * 255; d[i * 4 + 3] = 255; });
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,236,190,1)'); g.addColorStop(.18, 'rgba(240,190,100,.65)'); g.addColorStop(.5, 'rgba(200,140,60,.14)'); g.addColorStop(1, 'rgba(200,140,60,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

export function createStage(canvas, { still }) {
  const phone = matchMedia('(max-width:700px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(OBSIDIAN); renderer.autoClear = false;
  const noise = noiseTexture(), glow = glowTexture();
  const state = { hero: 0, map: 0, reveal: still ? 1.6 : 0, titleIn: still ? 1 : 0, inMap: false, focus: 0, realm: -1, visible: true };
  const mouse = new THREE.Vector2(), eased = new THREE.Vector2(); let W = 1, H = 1, time = 0;

  /* ---------- hero ---------- */
  const hero = new THREE.Scene(), D = 10, cam = new THREE.PerspectiveCamera(35, 1, .1, 60);
  const loader = new THREE.TextureLoader(), art = {};
  const useArt = k => { if (!art[k]) { art[k] = loader.load(`/castle-${k}.webp`, () => still && draw(0)); art[k].colorSpace = THREE.SRGBColorSpace; } return art[k]; };
  const paint = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, vertexShader: VERT,
    uniforms: { map: { value: null }, m: { value: eased }, beacon: { value: new THREE.Vector2() }, reveal: { value: 0 }, ratio: { value: 1.5 }, tall: { value: 0 }, t: { value: 0 } },
    // Nearer rock (low and towards the castle) shifts more than sky, so the painting gains depth.
    fragmentShader: `uniform sampler2D map;uniform vec2 m,beacon;uniform float reveal,ratio,tall,t;varying vec2 vUv;
    void main(){float near=mix(smoothstep(.25,.75,vUv.x)*smoothstep(1.,.3,vUv.y),smoothstep(1.,.4,vUv.y)*(1.-abs(vUv.x-.5)),tall);
    vec2 uv=clamp(vUv-m*near*vec2(.012,.008),0.,1.);vec3 c=texture2D(map,uv).rgb;
    float d=length((vUv-beacon)*vec2(ratio,1.));float lit=smoothstep(d-.35,d+.1,reveal);float flick=1.+.05*sin(t*9.)+.04*sin(t*23.);
    c*=mix(.05,1.,lit);c+=vec3(.55,.36,.14)*exp(-d*9.)*min(reveal*3.,1.)*.35*flick;
    c=mix(c,c*vec3(1.5,1.22,.85),exp(-d*4.)*lit*flick);
    float a=smoothstep(1.,.93,vUv.y)*mix(1.,smoothstep(.04,.4,vUv.y),tall)*mix(smoothstep(.0,.12,vUv.x)*smoothstep(1.,.97,vUv.x),1.,tall);
    gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
    }` }));
  paint.position.z = -6; hero.add(paint);

  const fogs = [];
  (phone ? [-4, -1.5] : [-4.5, -2.8, -1.2]).forEach((z, i) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, vertexShader: VERT, uniforms: { n: { value: noise }, t: { value: 0 }, s: { value: i * .37 }, a: { value: .34 } },
      fragmentShader: `uniform sampler2D n;uniform float t,s,a;varying vec2 vUv;void main(){vec2 u=vUv*vec2(1.6,.7);
      float f=texture2D(n,u+vec2(t*.012*(1.+s),s)).r*texture2D(n,u*1.9-vec2(t*.008,s)).r*2.4;
      gl_FragColor=vec4(.36,.41,.47,smoothstep(.45,1.1,f)*a*smoothstep(.62,.1,vUv.y)*smoothstep(0.,.15,vUv.y));}` }));
    f.position.z = z; hero.add(f); fogs.push(f);
  });

  const metal = new THREE.MeshStandardMaterial({ color: '#dfe5ea', metalness: .35, roughness: .38, transparent: true });
  const side = new THREE.MeshStandardMaterial({ color: '#8b7446', metalness: .6, roughness: .45, transparent: true });
  const letters = [], word = new THREE.Group(); hero.add(word);
  {
    const loaderSvg = new SVGLoader();
    title.glyphs.forEach((g, i) => {
      const { paths } = loaderSvg.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${g.d}"/></svg>`);
      const geo = new THREE.ExtrudeGeometry(paths.flatMap(p => p.toShapes()), { depth: 16, bevelEnabled: true, bevelThickness: 2, bevelSize: .9, bevelSegments: 2, curveSegments: phone ? 5 : 8 });
      geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(new THREE.Vector3()); geo.translate(-c.x, -c.y, -c.z);
      geo.rotateX(Math.PI); // SVG y runs down; a half turn keeps faces outward
      const mesh = new THREE.Mesh(geo, [metal, side]); mesh.userData = { x: c.x, y: -c.y, i, r: Math.random() - .5 }; letters.push(mesh); word.add(mesh);
    });
  }
  hero.add(new THREE.HemisphereLight('#dfe9f2', '#3a3126', 2.1));
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(-3, 4, 9); hero.add(key);
  const fire = new THREE.PointLight('#ffb45a', 0, 0, 1.4); hero.add(fire);
  const torch = new THREE.PointLight('#ffd9a0', still || phone ? 0 : 14, 0, 1.8); torch.position.z = 2; hero.add(torch);

  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); hero.add(flame);
  const EN = phone ? 50 : 110, seeds = new Float32Array(EN * 3).map(() => Math.random());
  const emberGeo = new THREE.BufferGeometry(); emberGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(EN * 3), 3)); emberGeo.setAttribute('seed', new THREE.BufferAttribute(seeds, 3));
  const embers = new THREE.Points(emberGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0 }, px: { value: 1 } },
    vertexShader: `attribute vec3 seed;uniform float t,px;varying float o;void main(){float l=fract(seed.x+t*(.05+seed.y*.06));vec3 p=vec3((seed.z-.5)*.2-l*(2.+seed.y*3.)+sin(t+seed.x*20.)*.15*l,l*(1.2+seed.z*1.6)-l*l*2.2*seed.y,l*seed.y*4.);
    o=smoothstep(0.,.08,l)*(1.-l);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(16.+22.*seed.z)/-v.z;}`,
    fragmentShader: `uniform float a;varying float o;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.68,.3,smoothstep(.5,.0,d)*o*a);}` }));
  embers.frustumCulled = false; hero.add(embers);

  /* ---------- kingdom ---------- */
  const land = new THREE.Scene(); land.fog = new THREE.Fog(OBSIDIAN, 17, 34);
  const mcam = new THREE.PerspectiveCamera(38, 1, .1, 80);
  const wakes = REALMS.map(r => new THREE.Vector3(r.x, r.z, 0));
  const hills = (x, z) => {
    let h = Math.sin(x * .55 + 1.3) * Math.cos(z * .6 - .4) * .7 + Math.sin(x * 1.3 - z * .9) * .32 + Math.sin(x * 2.7 + z * 2.1) * .13 + Math.cos(z * 3.1 - x * 1.7) * .1;
    h = Math.max(h + .35, 0) * (1 + smooth(Math.hypot(x, z), 7, 13) * 2.2);
    let flat = 1; for (const r of REALMS) flat = Math.min(flat, smooth(Math.hypot(x - r.x, z - r.z), 1.7, 3.6)); return h * flat;
  };
  const seg = phone ? 110 : 170, ground = new THREE.PlaneGeometry(34, 30, seg, seg).rotateX(-Math.PI / 2);
  { const p = ground.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hills(p.getX(i), p.getZ(i))); ground.computeVertexNormals(); }
  const groundMat = new THREE.ShaderMaterial({ uniforms: { wake: { value: wakes }, n: { value: noise }, far: { value: new THREE.Vector2(18, 36) } },
    vertexShader: 'varying vec3 p,nn;varying float dist;void main(){p=position;nn=normal;vec4 v=modelViewMatrix*vec4(position,1.);dist=-v.z;gl_Position=projectionMatrix*v;}',
    // Engraved contour lines: silver while asleep, gold where a realm is awake.
    fragmentShader: `uniform vec3 wake[${REALMS.length}];uniform sampler2D n;uniform vec2 far;varying vec3 p,nn;varying float dist;
    void main(){float l=0.;for(int i=0;i<${REALMS.length};i++){float d=distance(p.xz,wake[i].xy);l+=smoothstep(wake[i].z*5.2,wake[i].z*1.2-1.,d)*step(.001,wake[i].z);}l=min(l,1.);
    float g=texture2D(n,p.xz*.18).r;float sh=max(dot(normalize(nn),normalize(vec3(-.5,.8,.35))),0.);
    vec3 c=mix(vec3(.004,.005,.0065),vec3(.036,.043,.054),sh*sh)*(.45+g*.9);c=mix(c,c*vec3(2.3,1.65,.95),l);
    float h=p.y*5.;float w=fwidth(h)*1.1;float line=(1.-smoothstep(0.,w,abs(fract(h-.5)-.5)))*step(.03,p.y)*smoothstep(1.,.35,fwidth(h));
    c+=line*mix(vec3(.05,.06,.072),vec3(.42,.29,.11),l);c=mix(c,vec3(.0037,.004,.0052),smoothstep(far.x,far.y,dist));gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` });
  land.add(new THREE.Mesh(ground, groundMat));
  land.add(new THREE.HemisphereLight('#a9bccd', '#15171c', .7)); const moonless = new THREE.DirectionalLight('#c9d3dc', 1.25); moonless.position.set(-8, 10, 5); land.add(moonless);

  const place = (g, x, y, z, ry = 0) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
  const box = (w, h, d, x, y, z, ry) => place(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, ry);
  const cyl = (a, b, h, n, x, y, z, ry) => place(new THREE.CylinderGeometry(a, b, h, n), x, y + h / 2, z, ry);
  const crown = (r, n, x, y, z) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return box(.09, .12, .09, x + Math.cos(a) * r, y, z + Math.sin(a) * r, -a); });
  const terrace = (r, u, h) => { const s = new THREE.Shape(steps(r).map(([x, y]) => new THREE.Vector2(x * u, y * u))); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2); };
  const towers = {
    spire: () => [cyl(.28, .42, 2.1, 6, 0, 0, 0), cyl(.38, .3, .16, 6, 0, 2.1, 0), cyl(.02, .27, .95, 6, 0, 2.26, 0), ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(a) * .72, z = Math.sin(a) * .72; return [cyl(.1, .16, 1.15 + i % 2 * .3, 6, x, 0, z), cyl(.01, .14, .42, 6, x, 1.15 + i % 2 * .3, z)]; })],
    pavilion: () => [...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return cyl(.06, .08, 1, 8, Math.cos(a) * .82, 0, Math.sin(a) * .82); }), cyl(.98, .98, .14, 24, 0, 1, 0), cyl(.62, .8, .3, 24, 0, 1.14, 0), place(new THREE.SphereGeometry(.62, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, 1.44, 0), cyl(.02, .1, .55, 8, 0, 2.02, 0), cyl(.3, .36, 1, 16, 0, 0, 0)],
    keep: () => [box(.95, 1.25, .95, 0, 0, 0), ...crown(.52, 8, 0, 1.25, 0), box(.5, .75, .5, 0, 1.25, 0), ...crown(.27, 6, 0, 2, 0), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([x, z]) => [cyl(.2, .24, 1.05, 10, x * .6, 0, z * .6), ...crown(.17, 6, x * .6, 1.05, z * .6)])],
  };
  const beaconY = { spire: 3.3, pavilion: 2.65, keep: 2.25 }, LEVELS = 5, LH = .2;
  const realms = REALMS.map((r, i) => {
    const g = new THREE.Group(); g.position.set(r.x, 0, r.z); land.add(g);
    const stone = new THREE.MeshStandardMaterial({ color: '#59616b', roughness: .82, metalness: .1, flatShading: true });
    const lines = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0 });
    const parts = Array.from({ length: LEVELS }, (_, k) => {
      const geo = terrace(9 - k, .19, LH), m = new THREE.Mesh(geo, stone); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), lines)); m.userData.top = k * LH; g.add(m); return m;
    });
    const tower = new THREE.Mesh(mergeGeometries(towers[r.kind]()), stone); tower.add(new THREE.LineSegments(new THREE.EdgesGeometry(tower.geometry, 40), lines)); tower.scale.setScalar(.95); tower.userData.top = LEVELS * LH; g.add(tower); parts.push(tower);
    let ring = null;
    if (r.kind === 'spire') { ring = new THREE.Group(); [1.05, .85].forEach((q, k) => { const t = new THREE.Mesh(new THREE.TorusGeometry(q, .022, 6, 56), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0 })); t.rotation.x = Math.PI / 2 + (k ? .5 : -.35); ring.add(t); }); ring.position.y = LEVELS * LH + 1.75; g.add(ring); }
    const light = new THREE.PointLight('#ffae55', 0, 9, 1.5); light.position.y = beaconY[r.kind] + 1.1; g.add(light);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); fl.position.y = beaconY[r.kind] + LEVELS * LH; g.add(fl);
    const mist = Array.from({ length: 6 }, (_, k) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: VERT, uniforms: { n: { value: noise }, t: { value: 0 }, s: { value: k * .17 + i * .31 }, a: { value: 1 } },
      fragmentShader: `uniform sampler2D n;uniform float t,s,a;varying vec2 vUv;void main(){float d=length((vUv-.5)*2.);float f=texture2D(n,vUv*.5+vec2(t*.01+s,s)).r;gl_FragColor=vec4(.2,.235,.28,smoothstep(1.,.15,d)*smoothstep(.25,.75,f)*.6*a);}` }));
      const a = k / 6 * Math.PI * 2; s.userData.a = a; s.position.set(Math.cos(a) * .9, .8 + k % 2 * .5, Math.sin(a) * .9); g.add(s); return s; });
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2, 4, 8), new THREE.MeshBasicMaterial()); hit.position.set(r.x, 2, r.z); hit.updateMatrixWorld(); hit.userData.i = i; // tested by the raycaster only, never drawn
    return { g, parts, lines, ring, light, fl, mist, hit, rise: { v: 0 }, awake: false };
  });
  function applyRise(i) {
    const R = realms[i], v = R.rise.v; wakes[i].z = v; R.lines.opacity = v * .75;
    R.parts.forEach((m, k) => { const e = gsap.parseEase('back.out(1.2)')(clamp(v * 1.9 - k * .15, 0, 1)), tower = k === LEVELS; m.position.y = m.userData.top - (1 - e) * (tower ? 3.6 : m.userData.top + LH + .04); m.visible = e > .001; });
    if (R.ring) R.ring.children.forEach(t => t.material.opacity = smooth(v, .7, 1));
    R.mist.forEach(m => { const q = 1 + v * 2; m.position.x = Math.cos(m.userData.a) * .9 * q; m.position.z = Math.sin(m.userData.a) * .9 * q; m.material.uniforms.a.value = 1 - v * .92; });
  }
  realms.forEach((_, i) => applyRise(i));
  function wake(i, on = true) {
    const R = realms[i]; if (R.awake === on) return false; R.awake = on;
    if (still) { R.rise.v = on ? 1 : 0; applyRise(i); draw(0); } else gsap.to(R.rise, { v: on ? 1 : 0, duration: on ? 1.7 : .8, ease: 'power2.out', overwrite: true, onUpdate: () => applyRise(i) });
    return true;
  }
  function focus(i) {
    if (i >= 0) state.realm = i;
    const done = () => { if (i < 0) state.realm = -1; };
    if (still) { state.focus = i >= 0 ? 1 : 0; done(); draw(0); } else gsap.to(state, { focus: i >= 0 ? 1 : 0, duration: 1.3, ease: 'power3.inOut', overwrite: 'auto', onComplete: done });
    if (i >= 0) gsap.to(look, { x: REALMS[i].x, z: REALMS[i].z, duration: still || state.focus < .05 ? 0 : 1.3, ease: 'power3.inOut', overwrite: true, onUpdate: () => still && draw(0) });
  }
  const look = { x: 0, z: 0 };

  /* ---------- veil between scenes ---------- */
  const veilScene = new THREE.Scene(), ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', uniforms: { n: { value: noise }, a: { value: 0 }, t: { value: 0 } },
    fragmentShader: `uniform sampler2D n;uniform float a,t;varying vec2 vUv;void main(){float f=texture2D(n,vUv*.8+vec2(t*.015,a*.3)).r;float k=smoothstep(1.-a*1.35,1.35-a*1.35,f);gl_FragColor=vec4(mix(vec3(.16,.185,.215),vec3(.047,.051,.063),smoothstep(.5,1.,a)),k);}` })); veilScene.add(veil);

  /* ---------- layout ---------- */
  let mapEnd = 0, unit = 1, base = { x: 0, y: 0, s: 1 };
  function layout() {
    W = innerWidth; H = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75)); renderer.setSize(W, H, false);
    const tall = W / H < .9; cam.aspect = mcam.aspect = W / H; cam.position.z = D; cam.updateProjectionMatrix(); mcam.updateProjectionMatrix();
    unit = 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / H;
    const k = (D + 6) / D, vw = W * unit * k, vh = H * unit * k, u = paint.material.uniforms, ratio = tall ? 864 / 1536 : 1.5;
    let w = vw * 1.05, h = w / ratio; if (!tall && h < vh * 1.12) { h = vh * 1.12; w = h * ratio; }
    paint.scale.set(w, h, 1); paint.position.set(tall ? 0 : (vw * 1.03 - w) / 2, tall ? vh / 2 - h / 2 : vh / 2 - h / 2 - vh * .07, -6);
    u.map.value = useArt(tall ? 'mobile' : 'desktop'); u.ratio.value = ratio; u.tall.value = tall ? 1 : 0; u.beacon.value.set(tall ? .5625 : .773, tall ? .942 : .917);
    const b = u.beacon.value; flame.position.set(paint.position.x + (b.x - .5) * w, paint.position.y + (b.y - .5) * h, -5.9); embers.position.copy(flame.position); fire.position.copy(flame.position).setZ(1); embers.material.uniforms.px.value = renderer.getPixelRatio() * (phone ? 3 : 4);
    fogs.forEach(f => { const q = (D - f.position.z) / D; f.scale.set(W * unit * q * 1.25, H * unit * q * 1.1, 1); f.position.y = tall ? H * unit * .04 : -H * unit * .06; });
    const r = document.getElementById('title-art').getBoundingClientRect(), sticky = document.querySelector('.hero .sticky').getBoundingClientRect(), s = r.width / title.w * unit;
    base = { s, x: (r.left - W / 2) * unit, y: (H / 2 - (r.top - sticky.top)) * unit }; word.scale.setScalar(s); word.position.set(base.x, base.y, 0);
    const k3 = document.querySelector('.kingdom').getBoundingClientRect(); mapEnd = k3.bottom + scrollY - H;
    if (still) draw(0);
  }

  /* ---------- frame ---------- */
  const v3 = new THREE.Vector3(), a3 = new THREE.Vector3(), ray = new THREE.Raycaster(), labels = [];
  function drawHero() {
    const p = state.hero, u = paint.material.uniforms, on = Math.min(state.reveal * 3, 1), fl = 1 + .07 * Math.sin(time * 9) + .05 * Math.sin(time * 23);
    cam.position.set(eased.x * .28, eased.y * .16, D - p * 3.4); cam.lookAt(p * W * unit * .1, p * .3, -6);
    u.reveal.value = state.reveal; u.t.value = time; flame.scale.setScalar(1.5 * fl); flame.material.opacity = on * .85; fire.intensity = on * 26 * fl;
    embers.material.uniforms.t.value = time; embers.material.uniforms.a.value = still ? 0 : on; fogs.forEach((f, i) => { f.material.uniforms.t.value = time; f.material.uniforms.a.value = .34 + p * .5; f.position.x = -eased.x * .12 * (i + 1); });
    torch.position.x = mouse.x * W * unit / 2; torch.position.y = mouse.y * H * unit / 2;
    for (const m of letters) { const d = m.userData, e = clamp(state.titleIn * 1.8 - d.i * .035, 0, 1), k = 1 - Math.pow(1 - e, 3), o = Math.max(p * 1.5 - .08 - (d.i % 7) * .02, 0);
      m.position.set(d.x + d.r * o * 260, d.y - (1 - k) * 30, (1 - k) * -260 + o * o * 1100); m.rotation.set((1 - k) * -.9 + d.r * o * 1.4, eased.x * .06 + d.r * o * 2, 0); m.visible = e > 0; }
    metal.opacity = side.opacity = clamp(state.titleIn * 2.2, 0, 1) * (1 - smooth(p, .3, .62)); word.visible = metal.opacity > .01;
    renderer.render(hero, cam);
  }
  function drawMap(dt) {
    const p = state.map, tall = W / H < .9, f = state.focus, ang = lerp(.55, -.45, p) + eased.x * .05, dist = lerp(20, 17, p) * (tall ? 1.3 + (.9 - W / H) * 2.9 : 1);
    v3.set(Math.sin(ang) * dist, lerp(14, 10.5, p) * (tall ? 1.25 + (.9 - W / H) * 2.7 : 1) + eased.y * .4, Math.cos(ang) * dist); a3.set(tall ? 0 : -1.7, tall ? .6 : 2, tall ? .4 : -.4);
    if (f > 0) { const near = tall ? 13 : 8, fa = ang * .6; v3.lerp(new THREE.Vector3(look.x + Math.sin(fa) * near, tall ? 6.5 : 4.6, look.z + Math.cos(fa) * near), f); a3.lerp(new THREE.Vector3(look.x - (tall ? 0 : 1.6), tall ? 1.1 : 2.3, look.z), f); }
    mcam.position.copy(v3); mcam.lookAt(a3); mcam.updateMatrixWorld();
    land.fog.near = tall ? 40 : 18; groundMat.uniforms.far.value.set(land.fog.near, tall ? 66 : 38); land.fog.far = tall ? 66 : 38;
    realms.forEach((R, i) => { const v = R.rise.v, fl = 1 + .1 * Math.sin(time * 8 + i * 2) + .06 * Math.sin(time * 19 + i); R.light.intensity = v * 9 * fl; R.fl.material.opacity = smooth(v, .55, .9); R.fl.scale.setScalar(1.35 * fl * (state.hover === i ? 1.35 : 1)); if (R.ring) { R.ring.children[0].rotation.z += dt * .3; R.ring.rotation.y += dt * .35; }
      R.mist.forEach(m => { m.quaternion.copy(mcam.quaternion); m.material.uniforms.t.value = time; });
      const L = labels[i]; if (L) { const past = Math.max(0, scrollY - mapEnd); v3.set(REALMS[i].x, beaconY[REALMS[i].kind] + 1.75, REALMS[i].z).project(mcam); const lw = L.offsetWidth; L.style.transform = `translate(${clamp((v3.x + 1) / 2 * W - lw / 2, 8, W - lw - 8)}px,${(1 - v3.y) / 2 * H - 24 + past}px)`; L.style.opacity = smooth(v, .6, 1) * (state.realm >= 0 && f > .3 ? 0 : 1); } });
    renderer.render(land, mcam);
  }
  function draw(dt) {
    time += dt; eased.lerp(mouse, still ? 0 : 1 - Math.exp(-dt * 4)); renderer.clear();
    state.inMap ? drawMap(dt) : drawHero();
    const a = still ? 0 : state.inMap ? 1 - smooth(state.map, 0, .1) : smooth(state.hero, .5, .98); veil.material.uniforms.a.value = a; veil.material.uniforms.t.value = time;
    if (a > .001) renderer.render(veilScene, ortho);
  }
  let last = 0; const tick = () => { const now = performance.now(), dt = Math.min((now - last) / 1000, .05); last = now; if (state.visible && !document.hidden) draw(dt); };
  addEventListener('resize', layout);
  layout(); if (!still) gsap.ticker.add(tick);

  return { state, labels, wake, focus, layout, draw, renderer, realms,
    pointer(x, y) { mouse.set(x / W * 2 - 1, 1 - y / H * 2); },
    pick(x, y) { ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, 1 - y / H * 2), mcam); const h = ray.intersectObjects(realms.map(r => r.hit))[0]; return h ? h.object.userData.i : -1; } };
}
