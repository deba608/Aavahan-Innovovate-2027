import * as THREE from 'three';
import { clamp, lerp, smooth, glowSprite, flicker } from './shared.js';
import { KINGDOMS, TOWERS } from '../data.js';

const FOV = 40, K = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)), loader = new THREE.TextureLoader();
/** Loads a scene picture. Computers get the 3072 px copy (-xl), phones the smaller one. Smaller stored sizes keep it clean when it is drawn small. */
export const load = (n, small) => new Promise((ok, no) => loader.load(`/scenes/${n}${small ? '' : '-xl'}.webp`, t => { t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; ok(t); }, undefined, no));

/** A flat, steady photo. Only its light changes: `front` sweeps colour across from the outer edges while `sleep` is on. */
export function photo(map, noise, { w, h }) {
  const u = { map: { value: map }, noise: { value: noise }, t: { value: 0 }, alpha: { value: 1 }, light: { value: 1 }, front: { value: 1 }, heat: { value: 0 }, sleep: { value: 0 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: true,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map,noise;uniform float t,alpha,light,front,heat,sleep;varying vec2 vUv;
    void main(){
      vec3 c=texture2D(map,vUv,-.5).rgb;
      float side=smoothstep(.38,.62,vUv.x),x=abs(vUv.x-.5),edge=mix(.66,-.1,front),nz=texture2D(noise,vUv*2.4+t*.02).r,lit=smoothstep(edge-.02,edge+.09,x+(nz-.5)*.12);
      vec3 asleep=vec3(dot(c,vec3(.3,.55,.15)))*vec3(.55,.68,.86)*.95,tone=mix(vec3(1.,.5,.16),vec3(.45,.78,1.),side);
      c=mix(mix(c,asleep,sleep),c,lit);c+=tone*exp(-abs(x-edge)*26.)*heat*(.35+nz)*(.35+c.g*2.6);
      gl_FragColor=vec4(c*light,alpha);
    }` })); return { mesh, u };
}

/** Embers and snow that surround the camera wherever it goes. */
export function weather(count) {
  const g = new THREE.BufferGeometry(), s = new Float32Array(count * 4).map(() => Math.random()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 4));
  const u = { t: { value: 0 }, eye: { value: new THREE.Vector3() }, px: { value: 1 }, lean: { value: 0 }, amount: { value: 1 } };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 seed;uniform float t,px,lean;uniform vec3 eye;varying float ice,o;void main(){vec3 box=vec3(18.,11.,13.);vec3 base=seed.xyz*box;float side=base.x+lean*18.-9.;ice=step(0.,side);
      base.y+=ice>.5?-t*(.2+seed.w*.3):t*(.15+seed.w*.4);base.x+=sin(t*(.2+seed.w*.4)+seed.y*30.)*.3;vec3 r=vec3(base.x-9.,mod(base.y-eye.y,box.y)-5.5,-mod(base.z+eye.z,box.z)-.6);
      vec4 v=viewMatrix*vec4(vec3(eye.x,eye.y,eye.z)+r,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(px*(ice>.5?18.+30.*seed.w:12.+30.*seed.w)/-v.z,px*22.);o=smoothstep(.6,2.,-v.z)*smoothstep(13.,8.,-v.z)*(.5+.5*sin(t*(1.+seed.x*4.)+seed.z*20.)*(1.-ice)+ice*.1);}`,
    fragmentShader: 'uniform float amount;varying float ice,o;void main(){float d=length(gl_PointCoord-.5);vec3 c=mix(mix(vec3(1.,.36,.06),vec3(1.,.8,.45),smoothstep(.3,0.,d)),vec3(.78,.88,1.),ice);gl_FragColor=vec4(c,smoothstep(.5,.06,d)*o*amount*mix(.95,.55,ice));}' })); pts.frustumCulled = false; pts.renderOrder = 9; return { pts, u };
}

/** Scene 1 and 2 in one shot: the Wall, through its gate, and out to the bridge between the kingdoms. */
export async function createFilm({ noise, glow, phone, tall }) {
  const W = 16, H = 9, px = (x, y) => new THREE.Vector2((x / 1536 - .5) * W, (.5 - y / 864) * H), [wm, bm] = await Promise.all([load('wall', phone), load(tall ? 'bridge-tall' : 'bridge', phone)]);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, .05, 80);
  const left = [[620, 760], [624, 640], [627, 510], [635, 400], [660, 322], [705, 273], [766, 243]], right = [[766, 243], [825, 274], [869, 322], [893, 400], [903, 510], [907, 640], [910, 760]];
  const curve = pts => new THREE.SplineCurve(pts.map(p => px(...p))).getPoints(18), L = curve(left), R = curve(right), arch = [...L, ...R.slice(1)];
  const base = photo(wm, noise, { w: W, h: H }); // the doorway is cut out in the shader
  const mask = (() => { const c = document.createElement('canvas'); c.width = 3072; c.height = 1728; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); arch.forEach((p, i) => x[i ? 'lineTo' : 'moveTo']((p.x / W + .5) * 3072, (.5 - p.y / H) * 1728)); x.closePath(); x.fill(); const t = new THREE.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; })();
  base.u.cut = { value: mask }; base.mesh.material.fragmentShader = base.mesh.material.fragmentShader.replace('uniform sampler2D map', 'uniform sampler2D cut,map').replace('void main(){', 'void main(){float hole=texture2D(cut,vUv).r;if(hole>.5)discard;'); scene.add(base.mesh);

  // Dark stone passage behind the arch gives the wall its thickness. The last strip is its floor.
  const tube = new THREE.BufferGeometry(), tv = [], ti = []; [...arch, arch[0]].forEach((p, i) => { tv.push(p.x, p.y, .02, p.x, p.y, -1.7); if (i) { const a = i * 2; ti.push(a - 2, a - 1, a, a - 1, a + 1, a); } }); tube.setAttribute('position', new THREE.Float32BufferAttribute(tv, 3)); tube.setIndex(ti);
  const passage = new THREE.Mesh(tube, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { n: { value: noise }, open: { value: 0 } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform sampler2D n;uniform float open;varying vec3 p;void main(){float k=texture2D(n,p.zy*.35+p.x*.1).r;vec3 w=mix(vec3(1.,.55,.25),vec3(.5,.75,1.),smoothstep(-1.,1.,p.x));gl_FragColor=vec4(vec3(.035,.037,.045)*k*2.+w*pow(k*1.35,3.)*open*.5*smoothstep(0.,-1.7,p.z),1.);}' })); scene.add(passage);
  const doors = [L, R].map((side, i) => { const d = i ? 1 : -1, sh = new THREE.Shape([...side, px(766, 760)]), g = new THREE.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }), p = g.attributes.position, uv = g.attributes.uv; for (let q = 0; q < p.count; q++) uv.setXY(q, p.getX(q) / W + .5, p.getY(q) / H + .5);
    const hinge = (i ? px(910, 0) : px(620, 0)).x; g.translate(-hinge, 0, -.12); const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: wm }, open: { value: 0 }, light: { value: 1 }, d: { value: d } }, vertexShader: 'varying vec2 vUv;varying vec3 n;void main(){vUv=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D map;uniform float open,light,d;varying vec2 vUv;void main(){vec3 c=texture2D(map,vUv).rgb;float seam=smoothstep(.09,0.,abs(vUv.x-.5));vec3 w=mix(vec3(1.,.55,.22),vec3(.5,.78,1.),step(0.,d));gl_FragColor=vec4(c*light+w*(c*2.2*open+seam*open*(1.-open)*.7),1.);}' });
    const pivot = new THREE.Group(); pivot.position.set(hinge, 0, 0); pivot.add(new THREE.Mesh(g, m)); scene.add(pivot); return { pivot, m, d }; });
  const doorY = px(0, 530).y, slit = glowSprite(glow, '#ffd9a0', 1, 0); slit.position.set(0, doorY, .3); const spill = glowSprite(glow, '#ffcf94', 1, 0); spill.position.set(0, doorY - .8, -.6); scene.add(spill, slit);

  const D = 18.5, r = tall ? 9 / 16 : 16 / 9, far = photo(bm, noise, { w: r, h: 1 }); far.mesh.position.set(0, doorY, -D); far.u.sleep.value = 1; scene.add(far.mesh);
  const beaconV = tall ? .37 : .335, flare = glowSprite(glow, '#fff1da', 1, 0), S = phone ? 260 : 620, sp = new Float32Array(S * 3), sd = new Float32Array(S * 4).map(() => Math.random()), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('seed', new THREE.BufferAttribute(sd, 4)); scene.add(flare);
  const sparks = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, px: { value: 1 }, o: { value: new THREE.Vector3() } }, vertexShader: 'attribute vec4 seed;uniform float k,px;uniform vec3 o;varying vec3 c;varying float a;void main(){float s=seed.x<.5?-1.:1.,e=1.-pow(1.-k,3.);vec3 p=o+vec3(s*seed.y*seed.y*8.*e,(seed.z-.35)*7.*e-3.2*k*k,seed.w*5.*e);c=s<0.?vec3(1.,.5,.16):vec3(.58,.84,1.);a=smoothstep(0.,.05,k)*(1.-smoothstep(.4,1.,k));vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(22.+40.*seed.z)/-v.z*1.5;}', fragmentShader: 'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.2,0.,d)),smoothstep(.5,.03,d)*a);}' })); sparks.frustumCulled = false; scene.add(sparks);
  const air = weather(phone ? 70 : 140); scene.add(air.pts);

  let aspect = 1, full = 13; const bell = (p, a, b, c) => smooth(p, a, b) * (1 - smooth(p, b, c)), look = new THREE.Vector3();
  return { scene, cam, resize(a, pxr) { aspect = a; cam.aspect = a; cam.updateProjectionMatrix(); air.u.px.value = sparks.material.uniforms.px.value = pxr; const h = Math.max(12.7, 12.7 * a / r); full = h; const y = doorY + (.5 - beaconV) * h; sparks.material.uniforms.o.value.set(0, y, -D + .3); },
    /** g: progress at the wall, l: progress at the bridge, dive: how far the camera has pushed into a kingdom. */
    update(g, l, t, intro, dive, side) {
      const start = Math.min(H, W / aspect) * .93 / K, open = smooth(g, .16, .62), e = smooth(g, .06, 1), go = lerp(e, e * e, .55), z = lerp(start + (1 - intro) * .5, -1.75, go), push = smooth(l, 0, 1) * .9, s = side ? 1 : -1;
      cam.position.set(dive * s * 2, lerp(0, doorY, smooth(g, .05, .55)), z - push - dive * 2.5); const hit = bell(l, .33, .39, .55);
      cam.lookAt(look.set(cam.position.x, cam.position.y, cam.position.z - 14)); const near = z > -1.72, h = full * lerp(1.6, 1, smooth(g, 0, .9)); // seen through the gate the picture is a little larger, so its edges never show
      far.mesh.scale.set(h, h, 1); flare.position.set(0, doorY + (.5 - beaconV) * h, -D + .3);
      base.mesh.visible = passage.visible = near; base.u.t.value = far.u.t.value = air.u.t.value = t; base.u.light.value = intro * (1 - open * .15); air.u.eye.value.copy(cam.position); air.u.amount.value = intro;
      doors.forEach(({ pivot, m: mat, d }) => { pivot.visible = near; pivot.rotation.y = -d * open * 1.62; mat.uniforms.open.value = open; mat.uniforms.light.value = intro; }); passage.material.uniforms.open.value = open;
      slit.material.opacity = near ? intro * (.32 + .07 * Math.sin(t * 1.6)) * (1 - smooth(open, .2, .75)) : 0; slit.scale.set(.5 + open * 3, 5.6, 1); spill.material.opacity = near ? bell(open, 0, .4, 1) * .55 : 0; spill.scale.set(6, 7, 1);
      const wave = smooth(l, .03, .37); far.u.front.value = wave; far.u.heat.value = smooth(l, .02, .06) * (1 - smooth(l, .36, .44)); far.u.light.value = .8 + .2 * smooth(l, 0, .2) + hit * .5 + bell(open, 0, .5, 1) * .3; far.u.sleep.value = .75 + .25 * smooth(go, .6, 1);
      flare.material.opacity = hit * .95 + (.2 + smooth(l, .45, .55) * .22) * flicker(t); flare.scale.set(1.6 + hit * 13, 1.8 + hit * 11, 1); sparks.material.uniforms.k.value = clamp((l - .35) / .3, 0, 1); sparks.visible = l > .34 && l < .66;
    } };
}

/** Close views of the two kingdoms, shown when one is chosen. */
export async function createKingdoms({ noise, phone }) {
  const tex = await Promise.all(KINGDOMS.map(k => load(k.id, phone))), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, .05, 60), W = 16, H = 9;
  const views = KINGDOMS.map((k, i) => { const v = photo(tex[i], noise, { w: W, h: H }); v.mesh.visible = false; scene.add(v.mesh); return v; }), air = weather(phone ? 60 : 120); scene.add(air.pts);
  const at = new THREE.Vector3(0, 0, 12), goal = new THREE.Vector3(), v = new THREE.Vector3(), spots = TOWERS.map(q => new THREE.Vector3((q.at[0] / 960 - .5) * W, (.5 - q.at[1] / 540) * H, 0)); let aspect = 1, shown = null, focus = { side: null, tower: null };
  return { scene, cam, alpha: 0, get side() { return shown; }, setFocus(f) { if (f.side != null && f.side !== shown) { shown = f.side; at.z = 0; } focus = f; }, resize(a, px) { aspect = a; cam.aspect = a; cam.updateProjectionMatrix(); air.u.px.value = px; },
    project: () => spots.map(s => { v.copy(s).project(cam); return [v.x * .5 + .5, .5 - v.y * .5]; }),
    update(t, dt) {
      const on = focus.side != null; this.alpha += ((on ? 1 : 0) - this.alpha) * (1 - Math.exp(-dt * (on ? 3.2 : 5))); if (!on && this.alpha < .004) this.alpha = 0; if (shown == null || !this.alpha) return; const tall = aspect < .9, close = focus.tower != null, q = close ? spots[focus.tower] : v.set(.9, 0, 0); let vis, x, y;
      if (tall) { vis = close ? 14 : 17.4; x = q.x; y = close ? q.y - vis * .25 : 4.45 - vis / 2; const lim = 8 - vis * aspect / 2 - .2; x = clamp(x, -lim, lim); y = clamp(y, close ? -9 : -9, 4.45 - vis / 2); }
      else { vis = Math.min(H, W / aspect) * (close ? .72 : .84); const wide = vis * aspect, lx = Math.max(0, 8 - wide / 2 - .3), ly = 4.5 - vis / 2 - .2; x = clamp(q.x + (shown ? -1 : 1) * wide * .17, -lx, lx); y = clamp(close ? q.y : 0, -ly, ly); }
      goal.set(x, y, vis / K); if (!at.z) at.set(x, y, goal.z * 1.05); at.lerp(goal, 1 - Math.exp(-dt * 2)); cam.position.copy(at); cam.lookAt(at.x, at.y, at.z - 12);
      views.forEach((w, i) => { w.mesh.visible = i === shown; w.u.t.value = t; w.u.alpha.value = this.alpha; }); air.u.t.value = t; air.u.eye.value.copy(at); air.u.lean.value = shown ? 1 : -1; air.u.amount.value = this.alpha;
    } };
}
