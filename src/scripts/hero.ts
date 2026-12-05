import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  LineSegments, Points, ShaderMaterial, AdditiveBlending, Color, Vector2,
} from 'three';

type Tower = { x: number; z: number; nx: number; nz: number; nf: number; bay: number; fh: number; brace: boolean };

const TOWERS: Tower[] = [
  { x: 0.6, z: -0.4, nx: 4, nz: 3, nf: 22, bay: 0.62, fh: 0.36, brace: true },
  { x: -2.4, z: 0.6, nx: 3, nz: 3, nf: 13, bay: 0.62, fh: 0.36, brace: false },
  { x: 3.6, z: 1.0, nx: 3, nz: 2, nf: 9, bay: 0.62, fh: 0.36, brace: true },
  { x: -5.0, z: -1.6, nx: 3, nz: 2, nf: 17, bay: 0.62, fh: 0.36, brace: true },
  { x: 6.4, z: -2.2, nx: 2, nz: 2, nf: 15, bay: 0.62, fh: 0.36, brace: false },
];

function build() {
  const pos: number[] = []; const yN: number[] = []; const rnd: number[] = [];
  const nodes: number[] = []; const nodeY: number[] = []; const nodeR: number[] = [];
  const maxH = Math.max(...TOWERS.map((t) => t.nf * t.fh));
  const seg = (a: number[], b: number[], r: number) => {
    pos.push(...a, ...b); yN.push(a[1] / maxH, b[1] / maxH); rnd.push(r, r);
  };
  TOWERS.forEach((t, ti) => {
    const ox = t.x - (t.nx * t.bay) / 2, oz = t.z - (t.nz * t.bay) / 2;
    const P = (i: number, k: number, f: number) => [ox + i * t.bay, f * t.fh, oz + k * t.bay];
    for (let f = 0; f <= t.nf; f++) {
      for (let i = 0; i <= t.nx; i++) for (let k = 0; k <= t.nz; k++) {
        const r = Math.random();
        const edge = i === 0 || k === 0 || i === t.nx || k === t.nz;
        if (f < t.nf && (edge || f % 2 === 0)) seg(P(i, k, f), P(i, k, f + 1), r);
        if (i < t.nx && (edge || f % 3 === 0)) seg(P(i, k, f), P(i + 1, k, f), r);
        if (k < t.nz && (edge || f % 3 === 0)) seg(P(i, k, f), P(i, k + 1, f), r);
        if (edge && Math.random() < 0.35) { nodes.push(...P(i, k, f)); nodeY.push((f * t.fh) / maxH); nodeR.push(Math.random()); }
      }
      if (t.brace && f < t.nf && f % 2 === ti % 2) {
        const i = Math.floor(t.nx / 2);
        seg(P(i, 0, f), P(i + 1, 0, f + 1), 0.5); seg(P(i + 1, 0, f), P(i, 0, f + 1), 0.5);
        const k = Math.floor(t.nz / 2);
        seg(P(t.nx, k, f), P(t.nx, k + 1, f + 1), 0.5); seg(P(t.nx, k + 1, f), P(t.nx, k, f + 1), 0.5);
      }
    }
  });
  // ground survey grid
  const G = 14, step = 0.62;
  for (let i = -G; i <= G; i++) {
    seg([i * step, 0, -G * step], [i * step, 0, G * step], -1);
    seg([-G * step, 0, i * step], [G * step, 0, i * step], -1);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('aY', new Float32BufferAttribute(yN, 1));
  g.setAttribute('aR', new Float32BufferAttribute(rnd, 1));
  const n = new BufferGeometry();
  n.setAttribute('position', new Float32BufferAttribute(nodes, 3));
  n.setAttribute('aY', new Float32BufferAttribute(nodeY, 1));
  n.setAttribute('aR', new Float32BufferAttribute(nodeR, 1));
  return { g, n, maxH };
}

const common = /* glsl */ `
  uniform float uT; uniform float uP; uniform vec3 uCu; uniform vec3 uBone;
  attribute float aY; attribute float aR;
  varying float vA; varying vec3 vC; varying float vFog;
`;

export function mountHero(host: HTMLElement, still: boolean) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch { return () => {}; }
  const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const cam = new PerspectiveCamera(38, 1, 0.1, 100);
  const { g, n, maxH } = build();
  const uniforms = { uT: { value: 0 }, uP: { value: still ? 1.2 : 0 }, uCu: { value: new Color('#d27c42') }, uBone: { value: new Color('#e9e3d8') } };

  const lineMat = new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: common + /* glsl */ `
      void main() {
        vec3 p = position;
        float ground = step(aR, -0.5);
        float front = uP * 1.08;
        float vis = ground > 0.5 ? 1.0 : smoothstep(front, front - 0.06, aY);
        float drop = (1.0 - vis) * 0.6;
        p.y += drop * (1.0 - ground);
        float edge = ground > 0.5 ? 0.0 : exp(-pow((front - aY) * 26.0, 2.0));
        float scan = ground > 0.5 ? 0.0 : exp(-pow((fract(uT * 0.06 + aR * 0.02) * 1.4 - 0.2 - aY) * 18.0, 2.0)) * step(1.0, uP);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vFog = smoothstep(26.0, 6.0, -mv.z);
        float d = length(position.xz) / 9.0;
        vA = ground > 0.5 ? 0.11 * (1.0 - smoothstep(0.2, 1.0, d)) : vis * (0.22 + 0.18 * aR) + edge * 0.9 + scan * 0.55;
        vC = mix(uBone, uCu, clamp(edge + scan, 0.0, 1.0));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying vec3 vC; varying float vFog;
      void main() { gl_FragColor = vec4(vC, vA * vFog); }`,
  });
  const ptsMat = new ShaderMaterial({
    uniforms: { ...uniforms, uDpr: { value: dpr } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: common + /* glsl */ `
      uniform float uDpr;
      void main() {
        float vis = smoothstep(uP * 1.08, uP * 1.08 - 0.04, aY);
        float tw = 0.5 + 0.5 * sin(uT * (0.6 + aR) + aR * 40.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFog = smoothstep(26.0, 6.0, -mv.z);
        vA = vis * (0.25 + 0.75 * tw * step(0.55, aR));
        vC = mix(uBone, uCu, step(0.8, aR));
        gl_PointSize = (2.0 + 3.0 * step(0.8, aR)) * uDpr * (8.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying vec3 vC; varying float vFog;
      void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(vC, vA * vFog * smoothstep(0.5, 0.1, d)); }`,
  });
  scene.add(new LineSegments(g, lineMat));
  scene.add(new Points(n, ptsMat));

  const ptr = new Vector2(0, 0), cur = new Vector2(0, 0);
  const onMove = (e: PointerEvent) => { ptr.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1); };
  window.addEventListener('pointermove', onMove, { passive: true });

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = w < 768 ? 52 : 38;
    cam.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize); ro.observe(host);

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(host);

  const t0 = performance.now();
  let raf = 0;
  const mobile = window.innerWidth < 768;
  const frame = () => {
    const t = (performance.now() - t0) / 1000;
    uniforms.uT.value = t;
    if (!still) uniforms.uP.value = Math.min(1.2, Math.pow(Math.min(t / 4.2, 1), 0.85) * 1.2);
    cur.lerp(ptr, 0.04);
    const sy = Math.min(window.scrollY / window.innerHeight, 1.2);
    const a = (still ? 0.6 : t * 0.045 + 0.6) + cur.x * 0.18;
    const r = (mobile ? 15 : 13.5) - sy * 2.5;
    cam.position.set(Math.sin(a) * r, maxH * 0.42 + 1.4 - cur.y * 0.6 + sy * 2.2, Math.cos(a) * r);
    cam.lookAt(mobile ? 0 : -1.6, maxH * 0.42 + sy * 1.4, 0);
    renderer.render(scene, cam);
  };
  const loop = () => { raf = requestAnimationFrame(loop); if (visible && !document.hidden) frame(); };
  if (still) frame(); else loop();
  host.classList.add('is-on');

  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    window.removeEventListener('pointermove', onMove);
    g.dispose(); n.dispose(); lineMat.dispose(); ptsMat.dispose(); renderer.dispose();
    renderer.domElement.remove();
  };
}
