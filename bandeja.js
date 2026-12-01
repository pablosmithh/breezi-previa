/* BREEZi · bandeja em 3D (Three.js do kit). Os salgadinhos caem na bandeja conforme o kit (100/200/300); arrastar gira.
   Formas desenhadas em código (coxinha, bolinha, enroladinho, travesseirinho) com casca dourada procedural. Sem WebGL: mostra a foto real. */
(() => {
  "use strict";
  const cv = document.getElementById("bandeja"), palco = cv && cv.parentElement, reserva = document.querySelector(".kits-reserva");
  const R = matchMedia("(prefers-reduced-motion: reduce)").matches, CEL = innerWidth < 760;
  const falha = () => { cv.remove(); reserva.hidden = false; document.documentElement.classList.add("k-sem3d"); };
  if (!cv || !window.THREE) return cv && falha();
  const T = THREE; let r;
  try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return falha(); }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, CEL ? 1.6 : 2)); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.2;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  cam.position.set(0, 8.6, 10.4); cam.lookAt(0, .6, 0);

  /* luz quente de cozinha */
  cena.add(new T.HemisphereLight(0xfff0d8, 0x5a2e18, 1.1));
  const sol = new T.DirectionalLight(0xffe0b0, 2.6); sol.position.set(4, 9, 4); sol.castShadow = true; sol.shadow.mapSize.set(CEL ? 1024 : 2048, CEL ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sol.shadow.bias = -.0008; sol.shadow.radius = 4; cena.add(sol);
  const contra = new T.DirectionalLight(0xff9a55, 1.4); contra.position.set(-6, 4, -5); cena.add(contra);

  /* casca dourada: textura procedural (migalhas) */
  const casca = (() => { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, "#e9a24a"); g.addColorStop(.5, "#d98a33"); g.addColorStop(1, "#c9772a"); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) { const px = Math.random() * 512, py = Math.random() * 512, s = Math.random() * 3.2 + .6, l = Math.random(); x.fillStyle = l < .45 ? `rgba(120,60,15,${.18 + Math.random() * .3})` : l < .8 ? `rgba(255,214,140,${.2 + Math.random() * .35})` : `rgba(90,40,10,${.25 + Math.random() * .3})`; x.beginPath(); x.ellipse(px, py, s, s * (.5 + Math.random() * .6), Math.random() * 3, 0, 6.3); x.fill(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const mat = (cor, rep = 1) => { const m = new T.MeshStandardMaterial({ map: casca, bumpMap: casca, bumpScale: 1.6, roughness: .82, metalness: 0, color: cor, vertexColors: false }); return m; };

  /* formas */
  const coxinha = (() => { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, y = t * 1.05; let rr = Math.sin(Math.PI * Math.pow(t, .72)) * .36 * (1 - .52 * t); if (t > .9) rr *= (1 - t) / .1 * .9 + .1; pts.push(new T.Vector2(Math.max(rr, .001), y)); } pts[0].x = .001; const g = new T.LatheGeometry(pts, 28); g.translate(0, -.42, 0); g.computeVertexNormals(); return g; })();
  const bolinha = (() => { const g = new T.SphereGeometry(.33, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i), n = 1 + .035 * Math.sin(v.x * 21) * Math.cos(v.y * 17 + v.z * 9); v.multiplyScalar(n); v.y *= .94; p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })();
  const enroladinho = (() => { const g = new T.CapsuleGeometry(.19, .52, 8, 18); g.rotateZ(Math.PI / 2); const p = g.attributes.position, cor = []; for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), ponta = x > .4 && Math.hypot(p.getY(i), p.getZ(i)) < .15; cor.push(...(ponta ? [.82, .36, .34] : [1, 1, 1])); } g.setAttribute("color", new T.Float32BufferAttribute(cor, 3)); return g; })();
  const travesseiro = (() => { const g = new T.BoxGeometry(.7, .24, .48, 14, 6, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const fx = 1 - Math.pow(x / .35, 2), fz = 1 - Math.pow(z / .24, 2); y *= .35 + .65 * Math.sqrt(Math.max(0, fx * fz)) * 1.15; const k = .92 + .08 * Math.sqrt(Math.max(0, 1 - Math.pow(y / .14, 2))); p.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); return g; })();
  const TIPOS = [{ g: coxinha, m: mat(0xffd9b0), h: .42, f: .36 }, { g: enroladinho, m: Object.assign(mat(0xffe2bd), { vertexColors: true }), h: .19, f: .42 }, { g: bolinha, m: mat(0xffe6c4), h: .31, f: .33 }, { g: travesseiro, m: mat(0xfff0d6), h: .12, f: .38 }];
  TIPOS[1].m.vertexColors = true; TIPOS[1].m.needsUpdate = true;

  /* bandeja laranja BREEZi */
  const grupo = new T.Group(); cena.add(grupo); const BW = 6.4, BD = 4.2;
  const forma = (w, d, rr) => { const s = new T.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + rr, y); s.lineTo(x + w - rr, y); s.quadraticCurveTo(x + w, y, x + w, y + rr); s.lineTo(x + w, y + d - rr); s.quadraticCurveTo(x + w, y + d, x + w - rr, y + d); s.lineTo(x + rr, y + d); s.quadraticCurveTo(x, y + d, x, y + d - rr); s.lineTo(x, y + rr); s.quadraticCurveTo(x, y, x + rr, y); return s; };
  const laranja = new T.MeshStandardMaterial({ color: 0xf0531c, roughness: .55 }), creme = new T.MeshStandardMaterial({ color: 0xfff1df, roughness: .9 });
  const aro = forma(BW + .5, BD + .5, .55); aro.holes.push(forma(BW, BD, .4)); const paredes = new T.Mesh(new T.ExtrudeGeometry(aro, { depth: .7, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 10 }), laranja); paredes.rotation.x = -Math.PI / 2; paredes.castShadow = paredes.receiveShadow = true; grupo.add(paredes);
  const fundo = new T.Mesh(new T.ShapeGeometry(forma(BW + .1, BD + .1, .45), 10), creme); fundo.rotation.x = -Math.PI / 2; fundo.position.y = .02; fundo.receiveShadow = true; grupo.add(fundo);
  const chao = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .32 })); chao.rotation.x = -Math.PI / 2; chao.position.y = -.01; chao.receiveShadow = true; cena.add(chao);

  /* peças (instanciadas) */
  const MAX = 300, malhas = TIPOS.map((t) => { const m = new T.InstancedMesh(t.g, t.m, MAX / 4); m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.count = 0; grupo.add(m); return m; });
  let pecas = [], tInicio = 0; const tmp = new T.Object3D(), q = new T.Quaternion(), e = new T.Euler();
  const empilha = (n) => { n = Math.round(n / 2); const C = .2, NX = Math.ceil(BW / C), NZ = Math.ceil(BD / C), alt = new Float32Array(NX * NZ), lista = []; const ordem = [];
    for (let i = 0; i < n; i++) ordem.push(i % 4); for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
    ordem.forEach((tipo, i) => { const T0 = TIPOS[tipo]; let best = null; for (let k = 0; k < 7; k++) { const gx = (Math.random() + Math.random() + Math.random()) / 3, gz = (Math.random() + Math.random() + Math.random()) / 3; const x = (gx - .5) * (BW - .8), z = (gz - .5) * (BD - .8); const ix = Math.min(NX - 1, Math.max(0, Math.floor((x + BW / 2) / C))), iz = Math.min(NZ - 1, Math.max(0, Math.floor((z + BD / 2) / C))); let h = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = ix + a, w = iz + b; if (u >= 0 && w >= 0 && u < NX && w < NZ) h = Math.max(h, alt[w * NX + u]); } if (!best || h < best.h) best = { x, z, h, ix, iz }; }
      const meia = tipo === 0 ? .28 : T0.h, y = Math.max(.02, best.h * .82) + meia, topo = y + meia * .9; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = best.ix + a, w = best.iz + b; if (u >= 0 && w >= 0 && u < NX && w < NZ) alt[w * NX + u] = Math.max(alt[w * NX + u], topo - (a && b ? meia * .9 : a || b ? meia * .45 : 0)); }
      const rot = tipo === 0 ? [Math.PI / 2 * (.85 + Math.random() * .3), Math.random() * 6.28, 0] : [(Math.random() - .5) * .5, Math.random() * 6.28, (Math.random() - .5) * .5];
      lista.push({ tipo, x: best.x, z: best.z, y, rot, giro: [(Math.random() - .5) * 9, (Math.random() - .5) * 9, (Math.random() - .5) * 9], atraso: R ? 0 : i / n * (n > 100 ? 2 : 1.5) + Math.random() * .1, alt0: 5 + Math.random() * 3 }); });
    return lista; };
  const enche = (n) => { pecas = empilha(n); tInicio = performance.now(); malhas.forEach((m) => { m.count = 0; }); sujo = true; };

  /* arrastar para girar, com inércia */
  let ang = -.35, vel = 0, arr = null, sujo = true, vis = false;
  palco.addEventListener("pointerdown", (ev) => { arr = { x: ev.clientX, a: ang, t: performance.now() }; palco.setPointerCapture(ev.pointerId); });
  palco.addEventListener("pointermove", (ev) => { if (!arr) return; const na = arr.a + (ev.clientX - arr.x) * .008, dt = Math.max(1, performance.now() - arr.t); vel = (na - ang) / dt * 16; ang = na; arr.t = performance.now(); sujo = true; });
  const solta = () => { arr = null; }; palco.addEventListener("pointerup", solta); palco.addEventListener("pointercancel", solta);

  const mede = () => { const w = palco.clientWidth, h = palco.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.05 ? 36 : 30; cam.updateProjectionMatrix(); sujo = true; };
  mede(); addEventListener("resize", mede);

  const quadro = (t) => { requestAnimationFrame(quadro); if (!vis) return; const s = (t - tInicio) / 1000; let caindo = false; const cont = [0, 0, 0, 0];
    if (!arr) { if (Math.abs(vel) > .0004) { ang += vel; vel *= .94; sujo = true; } else if (!R) { ang += .0016; sujo = true; } }
    grupo.rotation.y = ang;
    for (const p of pecas) { const u = s - p.atraso; if (u < 0) { caindo = true; continue; } const m = malhas[p.tipo], k = cont[p.tipo]++;
      let y, f = 1; const queda = Math.sqrt(2 * p.alt0 / 22); if (u < queda) { y = p.y + p.alt0 - .5 * 22 * u * u; caindo = true; } else { const b = u - queda, pulo = .22 * Math.exp(-b * 7) * Math.abs(Math.sin(b * 14)); y = p.y + pulo; f = Math.min(1, b * 3); if (b < .6) caindo = true; }
      const gira = Math.max(0, 1 - f); e.set(p.rot[0] + p.giro[0] * gira * .2, p.rot[1] + p.giro[1] * gira * .2, p.rot[2] + p.giro[2] * gira * .2); q.setFromEuler(e);
      tmp.position.set(p.x, y, p.z); tmp.quaternion.copy(q); tmp.scale.setScalar(.95 + (p.tipo === 2 ? .05 : 0)); tmp.updateMatrix(); m.setMatrixAt(k, tmp.matrix); }
    malhas.forEach((m, i) => { m.count = cont[i]; m.instanceMatrix.needsUpdate = true; });
    if (caindo || sujo) { r.render(cena, cam); sujo = false; cv.dataset.pronto = "1"; } };

  window.addEventListener("kit", (ev) => enche(ev.detail));
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { const antes = vis; vis = es[0].isIntersecting; if (vis && !antes && !pecas.length) enche(window.FI_KIT ? window.FI_KIT() : 100); sujo = true; }, { threshold: .2 }).observe(palco);
  else { vis = true; enche(100); }
  r.render(cena, cam); cv.dataset.pronto = "1"; requestAnimationFrame(quadro);
})();
