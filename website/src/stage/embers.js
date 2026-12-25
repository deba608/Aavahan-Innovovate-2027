import * as THREE from 'three';
import { smooth, lerp } from './shared.js';
import { load, relief, weather } from './film.js';
import data from './embers.json';

/** Finale: embers form the AAVAHAN crown, turn into the INNOVOVATE dragon, then the living dragon appears. Both shapes are sampled from the fest logos. */
export async function createEmbers({ phone, noise }) {
  const [dm, dd] = await Promise.all([load('dragon'), load('dragon-depth')]);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 60); cam.position.z = 14;
  const total = data.crown.length / 2, skip = phone ? 2 : 1, n = Math.floor(total / skip), a = new Float32Array(n * 3), b = new Float32Array(n * 3), s = new Float32Array(n * 4);
  const order = Uint32Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  for (let i = 0; i < n; i++) { const p = i * skip, q = order[i] * skip; a.set([data.crown[p * 2], data.crown[p * 2 + 1], (Math.random() - .5) * .05], i * 3); b.set([data.dragon[q * 2], data.dragon[q * 2 + 1], (Math.random() - .5) * .05], i * 3); s.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('dragon', new THREE.BufferAttribute(b, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 4));
  const u = { t: { value: 0 }, form: { value: 0 }, morph: { value: 0 }, breath: { value: 0 }, mouth: { value: new THREE.Vector3() }, px: { value: 1 }, size: { value: new THREE.Vector2(6, 12) }, lift: { value: 1.4 }, m: { value: new THREE.Vector2() } };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: `attribute vec3 dragon;attribute vec4 seed;uniform float t,form,morph,breath,px,lift;uniform vec2 size,m;uniform vec3 mouth;varying vec3 c;varying float o;
    void main(){
      float f=smoothstep(seed.x*.45,seed.x*.45+.55,form),k=smoothstep(seed.y*.4,seed.y*.4+.6,morph);
      vec3 loose=vec3((seed.x-.5)*26.,(fract(seed.y+t*.02*(.5+seed.z))-.5)*15.,(seed.z-.5)*9.);loose.x+=sin(t*.4+seed.w*20.)*.8;
      vec3 crown=position*size.x;crown.y+=lift;
      float ca=sin(t*.35)*.22;crown.xz=mat2(cos(ca),-sin(ca),sin(ca),cos(ca))*crown.xz;
      float body=smoothstep(-.25,.5,dragon.x);
      vec3 d=dragon*size.y;d.y+=lift+sin(dragon.x*7.-t*1.8)*.03*size.y*body+sin(t*1.1)*.012*size.y*(1.-body);d.z+=cos(dragon.x*5.-t*1.3)*.05*size.y;
      d.x+=(1.-smoothstep(.3,1.,morph))*size.y*.35;
      vec3 q=mix(crown,d,k);float ark=sin(k*3.14159);q+=vec3(sin(seed.w*40.),cos(seed.z*40.),sin(seed.x*40.))*ark*2.2;
      q=mix(loose,q,f);q.xy+=m*vec2(.25,.15);
      float isB=step(.955,seed.w)*breath;float l=fract(t*(.35+seed.x*.4)+seed.y);
      vec3 fire=mouth+vec3(-l*6.2,(seed.z-.5)*(l*3.2+.25)-l*l*2.6+sin(t*6.+l*9.+seed.x*6.)*l*.3,seed.x*l*2.);q=mix(q,fire,isB);
      float tw=.7+.3*sin(t*(2.+seed.x*5.)+seed.y*30.);
      c=mix(vec3(1.,.72,.34),vec3(1.,.5,.17),k*seed.z);c=mix(c,vec3(.55,.82,1.),step(.86,seed.z)*(1.-isB)*(.4+.6*(1.-f)));c=mix(c,mix(vec3(1.,.66,.26),vec3(1.,.2,.03),smoothstep(0.,.55,l)),isB);
      o=mix(mix(.35,tw,f),pow(1.-l,1.6)*smoothstep(0.,.05,l),isB);vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*mix(20.+26.*seed.w,mix(30.,28.,k)+26.*seed.w,f)*(1.+isB*.6)/-v.z*1.6;}`,
    fragmentShader: 'varying vec3 c;varying float o;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.05,d)*o);}' })); pts.frustumCulled = false; pts.renderOrder = 5;
  const beast = relief(dm, dd, noise, { w: 16, h: 9, amp: .8 }); beast.u.mist.value = .8; const air = weather(phone ? 160 : 360); 
  // Dragon fire: a cone of rolling noise that leaves the mouth, spreads and breaks into tongues.
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(-.5, 0, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { n: { value: noise }, t: { value: 0 }, a: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D n;uniform float t,a;varying vec2 vUv;void main(){float x=1.-vUv.x,y=vUv.y-.5;float w=texture2D(n,vec2(x*.7-t*.55,y*.8+t*.05)).r-.5;y+=w*.3*x;
      float f=texture2D(n,vec2(x*.9-t*.95,y*1.5)).r*.6+texture2D(n,vec2(x*2.1-t*1.5,y*3.3+.3)).r*.4+texture2D(n,vec2(x*4.6-t*2.3,y*6.7)).r*.18;
      float width=.05+.34*pow(x,.8),core=1.-smoothstep(0.,width,abs(y)),reach=a*1.05;float k=core*1.25+(f-.62)*2.3*(.25+x)-x*.75;k*=1.-smoothstep(reach-.35,reach,x);k=clamp(k*smoothstep(0.,.03,x),0.,1.);
      vec3 c=vec3(1.25,.34,.04)*k+vec3(.2,.5,.08)*pow(k,2.)+vec3(.1,.25,.4)*pow(k,7.);gl_FragColor=vec4(c*smoothstep(0.,.25,k),1.);}` })); fire.renderOrder = 4; fire.rotation.z = .2;
  scene.add(beast.mesh, fire, pts, air.pts); let shift = 0;
  return { scene, cam, resize(aspect, px) { cam.aspect = aspect; cam.updateProjectionMatrix(); u.px.value = air.u.px.value = px; const w = 2 * 14 * Math.tan(Math.PI / 9) * aspect; u.size.value.set(Math.min(w * .7, 6.4), Math.min(w * .94, 12.5)); u.lift.value = aspect < .9 ? 1.5 : 1.35;
      const view = 14 * .728, k = Math.max(view / 9, view * aspect / 16) * 1.05, lim = Math.max(0, 8 * k - view * aspect / 2 - .4); shift = Math.min(lim, 1.3 * k); beast.mesh.scale.set(k, k, 1); const drop = -Math.max(0, 4.5 * k - view / 2 - .1); beast.mesh.position.set(shift, drop, -.6); u.mouth.value.set((365 / 960 - .5) * 16 * k + shift, (.5 - 108 / 540) * 9 * k + drop, .9); fire.position.copy(u.mouth.value).x += .12; fire.scale.set(8 * k, 5 * k, 1); },
    update(p, t, m) { const live = smooth(p, .54, .74), roar = smooth(p, .72, .8); u.t.value = beast.u.t.value = air.u.t.value = t; u.form.value = smooth(p, 0, .24) * (1 - smooth(p, .56, .7)); u.morph.value = smooth(p, .3, .5); u.breath.value = roar; u.m.value.copy(m); beast.mesh.visible = air.pts.visible = live > 0; fire.visible = roar > 0; fire.material.uniforms.t.value = t; fire.material.uniforms.a.value = roar * (.9 + .1 * Math.sin(t * 3.1)); beast.u.light.value = live * (1 + roar * .16 * Math.sin(t * 13) * Math.sin(t * 5.3) + roar * .12); air.u.amount.value = live;
      cam.position.set(m.x * .3 * live, m.y * .16 * live, lerp(15.5, 14, smooth(p, 0, .5)) - live * .5); cam.lookAt(cam.position.x * .8, cam.position.y * .8, 0); air.u.eye.value.copy(cam.position).z -= 2; } };
}
