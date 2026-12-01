/* BREEZi · amostra da Kinora. Comportamento da página (kit: GSAP, ScrollTrigger, rolagem macia). A bandeja 3D fica em bandeja.js. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const R = matchMedia("(prefers-reduced-motion: reduce)").matches, TOQUE = matchMedia("(hover: none)").matches;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  if (window.KIT) KIT.iniciar();
  const G = !!window.gsap;

  /* títulos: palavras sobem com salto */
  if (!R && G) $$("h2").forEach((el) => {
    const corta = (no) => [...no.childNodes].forEach((c) => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((p) => { if (!p) return; if (/^\s+$/.test(p)) return f.append(" "); const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true"); const i = document.createElement("span"); i.className = "wi"; i.textContent = p; w.append(i); f.append(w); }); c.replaceWith(f); } else if (c.nodeType === 1) corta(c); });
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim()); corta(el);
    gsap.from($$(".wi", el), { yPercent: 110, rotate: 6, duration: .8, ease: "back.out(1.8)", stagger: .05, scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reset" } });
  });
  if (!R && G) $$(".prato, .voz, .af-maquina, .hist-img, .tela, details, .rede").forEach((el, i) => gsap.from(el, { y: 50, opacity: 0, duration: .8, ease: "back.out(1.4)", delay: (i % 3) * .07, clearProps: "opacity", scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none reset" } }));

  /* menu */
  { const topo = $(".topo"), hamb = $(".hamb"), gav = $("#gaveta"); let y0 = scrollY;
    const fecha = () => { if (gav.hidden) return; gav.classList.remove("aberta"); hamb.setAttribute("aria-expanded", "false"); document.documentElement.style.overflow = ""; setTimeout(() => { gav.hidden = true; }, 300); };
    hamb.addEventListener("click", () => { if (!gav.hidden) return fecha(); gav.hidden = false; requestAnimationFrame(() => gav.classList.add("aberta")); hamb.setAttribute("aria-expanded", "true"); document.documentElement.style.overflow = "hidden"; });
    $$("a", gav).forEach((a) => a.addEventListener("click", fecha)); addEventListener("keydown", (e) => e.key === "Escape" && fecha());
    addEventListener("scroll", () => { const y = scrollY; if (gav.hidden) topo.classList.toggle("some", y > y0 && y > innerHeight * .8); y0 = y; }, { passive: true });
    const links = $$(".nav a"); if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("aqui", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-45% 0px -50% 0px" }); links.forEach((a) => { const s = $(a.getAttribute("href")); if (s) io.observe(s); }); } }

  /* ---------- TOPO: o queijo real (recortado do fundo) estica e inclina em 3D; o PUXA estica junto ---------- */
  { const hero = $(".hero"), palco = $("#cena"), obj = $("#obj"), cv = $("#queijo"), ctx = cv.getContext("2d"), sb = $("#sombra"), sc = sb.getContext("2d"), mg = $("#migalhas"), mc = mg.getContext("2d"), letras = $$(".hero-palavra .l"), N = 45, fr = new Array(N);
    let p = 0, alvo = 0, mexeu = 0, W = 0, H = 0, ult = null, mx = 0, my = 0, tx = 0, ty = 0, MW = 0, MH = 0, dpr = 1;
    /* carrega um quadro em cada quatro primeiro, depois os outros (o topo aparece logo) */
    const ordem = []; for (const passo of [4, 2, 1]) for (let i = 0; i < N; i += passo) if (!ordem.includes(i)) ordem.push(i);
    /* ecrã de alta densidade (telemóvel, Mac retina): quadros HD 900×1080; ecrã comum: 680×816 */
    const HD = (devicePixelRatio || 1) >= 1.5, PASTA = HD ? "quadros-hd" : "quadros";
    let fila = 0; const proximo = () => { if (fila >= ordem.length) return; const i = ordem[fila++], im = new Image(); im.decoding = "async"; im.onload = im.onerror = () => { if (i === 0) desenha(true); proximo(); }; im.src = PASTA + "/q" + String(i + 1).padStart(3, "0") + ".webp"; fr[i] = im; };
    for (let k = 0; k < 4; k++) proximo();
    const pronto = (im) => im && im.complete && im.naturalWidth;
    const mede = () => { dpr = Math.min(devicePixelRatio || 1, 3); const r = cv.getBoundingClientRect(); W = cv.width = sb.width = Math.round(r.width * dpr); H = cv.height = sb.height = Math.round(r.height * dpr); const q = palco.getBoundingClientRect(); MW = mg.width = Math.round(q.width * dpr); MH = mg.height = Math.round(q.height * dpr); ult = null; };
    function desenha(forca) { const k = Math.round(p * (N - 1)); let im = fr[k]; if (!pronto(im)) { for (let d = 1; d < N; d++) { if (pronto(fr[k - d])) { im = fr[k - d]; break; } if (pronto(fr[k + d])) { im = fr[k + d]; break; } } } if (!pronto(im) || (!forca && im === ult)) return; ult = im;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.clearRect(0, 0, W, H); ctx.drawImage(im, 0, 0, W, H); sc.globalCompositeOperation = "source-over"; sc.clearRect(0, 0, W, H); sc.drawImage(im, 0, 0, W, H); sc.globalCompositeOperation = "source-in"; sc.fillStyle = "#7a1f00"; sc.fillRect(0, 0, W, H); cv.dataset.pronto = "1"; }
    mede(); addEventListener("resize", () => { mede(); desenha(true); });
    /* migalhas douradas e gotas de queijo a flutuar em camadas (as de perto passam à frente, maiores e desfocadas) */
    const mig = []; for (let i = 0; i < (innerWidth < 760 ? 22 : 40); i++) { const z = Math.random(); mig.push({ x: Math.random(), y: Math.random(), z, r: (z < .82 ? 2 + z * 7 : 14 + Math.random() * 16), q: Math.random() < .22, a: Math.random() * 6.28, v: .00005 + Math.random() * .00012, f: Math.random() * 6.28, pts: Array.from({ length: 7 }, () => .7 + Math.random() * .5) }); }
    const pintaMig = (t) => { mc.clearRect(0, 0, MW, MH); for (const m of mig) { m.y -= m.v * (1 + m.z); if (m.y < -.08) { m.y = 1.08; m.x = Math.random(); }
        const x = (m.x + tx * m.z * .045 + Math.sin(t / 2400 + m.f) * .006) * MW, y = (m.y + ty * m.z * .03) * MH, r = m.r * dpr, perto = m.z > .82;
        mc.save(); mc.translate(x, y); mc.rotate(m.a + t / 5000 * (m.z - .5)); mc.globalAlpha = perto ? .55 : .5 + m.z * .5; if (perto) mc.filter = "blur(" + Math.round(4 * dpr) + "px)";
        mc.beginPath(); m.pts.forEach((k, i) => { const an = i / m.pts.length * 6.283, px = Math.cos(an) * r * k, py = Math.sin(an) * r * k * .8; if (i) mc.lineTo(px, py); else mc.moveTo(px, py); }); mc.closePath();
        const g = mc.createRadialGradient(-r * .3, -r * .3, 0, 0, 0, r * 1.2); if (m.q) { g.addColorStop(0, "#fff8e6"); g.addColorStop(1, "#f6dca0"); } else { g.addColorStop(0, "#ffd27a"); g.addColorStop(.6, "#e39a3a"); g.addColorStop(1, "#b5651d"); } mc.fillStyle = g; mc.fill(); mc.restore(); } };
    const deY = (e) => { const r = palco.getBoundingClientRect(); return lim((e.clientY - r.top - r.height * .18) / (r.height * .62)); };
    hero.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; alvo = deY(e); mexeu = performance.now(); });
    hero.addEventListener("pointerleave", () => { mx = my = 0; mexeu = performance.now() - 1600; });
    let toque = null; palco.addEventListener("touchstart", (e) => { toque = { y: e.touches[0].clientY, x: e.touches[0].clientX, p: alvo }; mexeu = performance.now(); }, { passive: true });
    palco.addEventListener("touchmove", (e) => { if (!toque) return; alvo = lim(toque.p + (e.touches[0].clientY - toque.y) / (palco.clientHeight * .6)); mx = lim((e.touches[0].clientX - toque.x) / 160, -1, 1); mexeu = performance.now(); }, { passive: true });
    palco.addEventListener("touchend", () => { toque = null; mx = 0; });
    let rolagem = 0; addEventListener("scroll", () => { rolagem = lim(scrollY / (innerHeight * .5)); }, { passive: true });
    let vis = true; if ("IntersectionObserver" in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(hero);
    const t0 = performance.now();
    const laco = (t) => { requestAnimationFrame(laco); if (!vis) return;
      if (t - mexeu > 2200) { const c = ((t - t0) / 1000) % 5.4, auto = c < 2.7 ? Math.sin(c / 2.7 * Math.PI / 2) : Math.cos((c - 2.7) / 2.7 * Math.PI / 2); alvo = Math.max(rolagem, .06 + auto * .92); if (!toque) { mx = Math.sin(t / 2600) * .35; my = Math.cos(t / 3100) * .2; } }
      p += (alvo - p) * .14; tx += (mx - tx) * .07; ty += (my - ty) * .07;
      obj.style.transform = "rotateY(" + (tx * -14).toFixed(2) + "deg) rotateX(" + (ty * 7 + (p - .5) * -4).toFixed(2) + "deg) translateZ(" + (20 + p * 40).toFixed(1) + "px) translateX(" + (tx * 12).toFixed(1) + "px)";
      sb.style.transform = "translate3d(" + (5 + tx * -4).toFixed(2) + "%, " + (3 + ty * -2).toFixed(2) + "%, -80px) scale(" + (1 + p * .03).toFixed(3) + ")";
      /* PUXA: cada letra estica para baixo como o queijo, as do meio mais */
      letras.forEach((l, i) => { const peso = [.55, 1, .9, .5][i] || .7, onda = Math.sin(t / 380 + i * .9) * .015; l.style.transform = "translate3d(" + (tx * (i - 1.5) * -6).toFixed(1) + "px, " + (ty * -10).toFixed(1) + "px, 0) scaleY(" + (1 + p * .42 * peso + onda).toFixed(3) + ") scaleX(" + (1 - p * .07 * peso).toFixed(3) + ")"; });
      palco.dataset.p = p.toFixed(3); desenha(false); pintaMig(t); };
    if (TOQUE) { const pt = $(".puxe-t"); if (pt) pt.textContent = "Arraste pra puxar"; }
    if (R) { p = alvo = .85; desenha(true); } else requestAnimationFrame(laco);
    if (!R && G) { gsap.from(".hero h1", { y: 60, opacity: 0, duration: .9, ease: "back.out(1.6)" }); gsap.from(obj, { y: 140, opacity: 0, duration: 1.3, ease: "back.out(1.2)", delay: .1, clearProps: "opacity" });
      gsap.from(letras, { yPercent: -120, rotate: () => (Math.random() - .5) * 30, opacity: 0, duration: 1.1, ease: "bounce.out", stagger: .09, delay: .2, clearProps: "opacity,rotate" });
      gsap.to(".hero-fundo", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } }); } }

  /* faixa que acelera com a rolagem */
  if (G && !R) { const fi = $(".faixa-in"); fi.style.animation = "none"; const fx = gsap.to(fi, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => fx.timeScale(1 + Math.min(Math.abs(s.getVelocity()) / 220, 8)) }); gsap.ticker.add(() => { const t = fx.timeScale(); if (t > 1) fx.timeScale(Math.max(1, t * .94)); }); }

  /* ---------- AIRFRYER: do congelado ao crocante ---------- */
  { const jan = $("#janela"), reg = $("#af-regua"), gel = $("#gelo"), vap = $("#vapor"), g = gel.getContext("2d"), v = vap.getContext("2d"), tempo = $("#af-tempo"), de = $("#af-de"), graus = $("#af-graus"), dica = $("#af-dica"), passos = $$(".af-passos li");
    let modo = "air", p = 0, alvo = 0, W = 0, H = 0, tocou = false, vis = false; const MIN = { air: 8, forno: 20 }, cristais = [], fumo = [];
    const mede = () => { const d = Math.min(devicePixelRatio || 1, 2), r = jan.getBoundingClientRect(); W = gel.width = vap.width = Math.round(r.width * d); H = gel.height = vap.height = Math.round(r.height * d); cristais.length = 0; for (let i = 0; i < 260; i++) cristais.push({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * 2.4, a: Math.random() * 6.28, b: Math.random() }); };
    mede(); addEventListener("resize", mede);
    const fase = (q) => q < .34 ? 0 : q < .8 ? 1 : 2, DICAS = ["❄️ Direto do freezer — não precisa descongelar", "🔥 Dourando… chacoalhe na metade", "🤤 Crocante por fora, cremoso por dentro"];
    const atual = () => { const min = MIN[modo], s = Math.round(p * min * 60); tempo.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; de.textContent = modo === "air" ? "/ 7–8 min" : "/ 15–20 min"; graus.textContent = Math.round(mix(-18, 200, lim(p * 1.6)));
      jan.style.setProperty("--sat", mix(.15, 1.08, lim(p * 1.4)).toFixed(2)); jan.style.setProperty("--bri", mix(1.12, 1.02, p).toFixed(2)); jan.style.setProperty("--con", mix(.82, 1.04, lim(p * 1.4)).toFixed(2));
      const f = fase(p); passos.forEach((l, i) => l.classList.toggle("on", i === f)); dica.textContent = DICAS[f]; reg.style.setProperty("--v", p * 100 + "%"); };
    const pinta = (t) => { const gelo = lim(1 - p * 2.2); g.clearRect(0, 0, W, H);
      if (gelo > 0) { const gr = g.createRadialGradient(W / 2, H / 2, W * .2, W / 2, H / 2, W * .75); gr.addColorStop(0, `rgba(205,228,250,${.28 * gelo})`); gr.addColorStop(1, `rgba(190,220,250,${.82 * gelo})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.strokeStyle = `rgba(255,255,255,${.85 * gelo})`; g.lineWidth = Math.max(1, W / 600); for (const c of cristais) { const x = c.x * W, y = c.y * H, r = c.r * W / 260 * (c.b < .15 ? 3 : 1); if (c.b < .15) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = c.a + k * Math.PI / 3; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); } else { g.fillStyle = `rgba(255,255,255,${.7 * gelo * (.4 + c.b * .6)})`; g.fillRect(x, y, r, r); } } }
      v.clearRect(0, 0, W, H); const quente = lim((p - .45) * 2.2);
      if (quente > 0 && !R) { if (fumo.length < 46 && Math.random() < .5 * quente) fumo.push({ x: .25 + Math.random() * .5, y: 1.02, r: .06 + Math.random() * .08, vx: (Math.random() - .5) * .0015, vy: .0022 + Math.random() * .002, a: 0, vida: 1 });
        for (let i = fumo.length - 1; i >= 0; i--) { const s = fumo[i]; s.x += s.vx + Math.sin(t / 900 + i) * .0006; s.y -= s.vy; s.r *= 1.006; s.vida -= .006; if (s.vida <= 0) { fumo.splice(i, 1); continue; } const a = Math.sin(s.vida * Math.PI) * .22 * quente, rg = v.createRadialGradient(s.x * W, s.y * H, 0, s.x * W, s.y * H, s.r * W); rg.addColorStop(0, `rgba(255,248,240,${a})`); rg.addColorStop(1, "rgba(255,248,240,0)"); v.fillStyle = rg; v.beginPath(); v.arc(s.x * W, s.y * H, s.r * W, 0, 6.3); v.fill(); } } };
    const laco = (t) => { requestAnimationFrame(laco); if (!vis) return; if (!tocou && !R) { alvo = Math.min(1, alvo + 1 / (60 * 7)); } p += (alvo - p) * .2; atual(); pinta(t); };
    reg.addEventListener("input", () => { tocou = true; alvo = +reg.value / 100; });
    $$(".af-modos button").forEach((b) => b.addEventListener("click", () => { modo = b.dataset.modo; $$(".af-modos button").forEach((x) => x.setAttribute("aria-pressed", x === b)); atual(); }));
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis && !tocou && p > .99) { alvo = 0; p = 0; } }, { threshold: .25 }).observe(jan); else vis = true;
    if (R) { alvo = p = 1; } atual(); requestAnimationFrame(laco);
    addEventListener("input", () => {}); setInterval(() => { if (!tocou) reg.value = Math.round(p * 100); }, 200); }

  /* ---------- CARDÁPIO: tamanho → preço e link do carrinho ---------- */
  $$(".prato").forEach((pr) => { const bts = $$(".tam button", pr), preco = $(".preco b", pr), link = $(".comprar", pr);
    const escolhe = (b, foco) => { bts.forEach((x) => { const on = x === b; x.setAttribute("aria-checked", on); x.tabIndex = on ? 0 : -1; }); preco.textContent = b.dataset.p; preco.classList.remove("pula"); void preco.offsetWidth; preco.classList.add("pula"); link.href = `https://breezi.ch/cart/add?id=${b.dataset.id}&quantity=1`; link.setAttribute("aria-label", `Adicionar ${b.textContent} unidades ao carrinho, CHF ${b.dataset.p}`); if (foco) b.focus(); };
    bts.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener("click", () => escolhe(b)); b.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); escolhe(bts[(i + (e.key === "ArrowRight" ? 1 : bts.length - 1)) % bts.length], true); } }); });
    escolhe(bts[0]); });

  /* ---------- KITS: escolha (a cena 3D ouve o evento "kit") ---------- */
  { const KITS = [{ id: "56142110654844", p: "99.95", n: 100, s: "Serve 6–10 pessoas" }, { id: "56142110687612", p: "169.95", n: 200, s: "Serve 12–18 pessoas" }, { id: "56142110720380", p: "249.95", n: 300, s: "Serve 18–25 pessoas" }];
    const bts = $$(".kit-bts button"), preco = $("#kit-preco"), link = $("#kit-comprar"), serve = $("#kit-serve"), nn = $("#kit-n"), qs = $$(".kit-lista [data-q]"), dica = $("#kit-dica");
    const conta = (el, de, para) => { if (R || !G) { el.textContent = para; return; } const o = { v: de }; gsap.to(o, { v: para, duration: .9, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(o.v); } }); };
    let atual = 0; const escolhe = (i) => { const k = KITS[i], antes = KITS[atual]; bts.forEach((b, j) => b.setAttribute("aria-checked", j === i)); preco.textContent = k.p; preco.classList.remove("pula"); void preco.offsetWidth; preco.classList.add("pula"); link.href = `https://breezi.ch/cart/add?id=${k.id}&quantity=1`; serve.textContent = k.s; dica.hidden = i !== 1;
      conta(nn, antes.n, k.n); qs.forEach((q) => conta(q, antes.n / 4, k.n / 4)); atual = i; window.dispatchEvent(new CustomEvent("kit", { detail: k.n })); };
    bts.forEach((b, i) => b.addEventListener("click", () => escolhe(i))); window.FI_KIT = () => KITS[atual].n; }

  /* ---------- vídeos: carregam e tocam só quando aparecem ---------- */
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { const vd = e.target; if (e.isIntersecting) { if (!vd.src) vd.src = vd.dataset.src; if (!R) vd.play().catch(() => {}); } else vd.pause(); }), { threshold: .4 }); $$(".tela video").forEach((vd) => io.observe(vd)); }

  /* ---------- ENTREGA: a caixa viaja de hoje até amanhã ---------- */
  if (G && window.ScrollTrigger) { const rota = $("#rota"); ScrollTrigger.create({ trigger: rota, start: "top 75%", end: "bottom 45%", scrub: .6, onUpdate: (s) => rota.querySelector(".rota-linha").style.setProperty("--p", s.progress.toFixed(3)) }); if (R) rota.querySelector(".rota-linha").style.setProperty("--p", 1); }

  /* motor 3D só quando a pessoa se aproxima dos kits (poupa ~700 KB na primeira visita) */
  { const k = $("#kits"); let foi = false; const carrega = () => { if (foi) return; foi = true; const s1 = document.createElement("script"); s1.src = "kit/three-0.181.2.min.js"; s1.onload = () => { const s2 = document.createElement("script"); s2.src = "bandeja.js"; document.body.append(s2); }; s1.onerror = () => { const c = $("#bandeja"); if (c) c.remove(); $(".kits-reserva").hidden = false; }; document.body.append(s1); };
    if ("IntersectionObserver" in window) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { carrega(); o.disconnect(); } }, { rootMargin: "900px 0px" }).observe(k); else carrega(); }

  if (window.ScrollTrigger) addEventListener("load", () => ScrollTrigger.refresh());
})();
