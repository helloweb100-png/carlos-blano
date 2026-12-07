/* ==========================================================
   Carlos Blano · «El Sendero a Casa» — motor de la landing
   Un solo archivo, sin librerías. Todo el contenido es visible
   sin JS; aquí solo se mejora (revelados, scrub, partículas…).
   ========================================================== */
const WHATSAPP_NUMBER = "525625761742"; // única fuente del número (formato 52 + 10 dígitos)
const HORARIO = { abre: 10, cierra: 22, zona: "America/Mexico_City" };

(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const body = document.body;
  const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = window.matchMedia("(pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const vh = () => window.innerHeight;
  const vw = () => window.innerWidth;

  /* ---------- Hora en Ciudad de México ---------- */
  function horaMx() {
    try {
      const f = new Intl.DateTimeFormat("en-GB", { timeZone: HORARIO.zona, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
      const p = {};
      f.formatToParts(new Date()).forEach((x) => (p[x.type] = x.value));
      return { h: +p.hour % 24, m: +p.minute, s: +p.second };
    } catch (e) {
      const d = new Date();
      return { h: d.getHours(), m: d.getMinutes(), s: d.getSeconds() };
    }
  }
  const abierto = () => { const t = horaMx(); return t.h >= HORARIO.abre && t.h < HORARIO.cierra; };

  /* ---------- WhatsApp ---------- */
  const waUrl = (msg) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
  function initWhatsApp() {
    const links = $$("a[data-wa]");
    if (!WHATSAPP_NUMBER) {
      links.forEach((a) => (a.hidden = true));
      const fl = $("#waFlot"); if (fl) fl.hidden = true;
      const sub = $("#fEnviar"); if (sub) sub.hidden = true;
      $$("[data-wa-tel]").forEach((a) => (a.hidden = true));
      return;
    }
    links.forEach((a) => {
      a.href = waUrl(a.getAttribute("data-wa-msg") || "Hola Carlos, vi tu página y quiero información");
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ---------- Estado vivo (chip, punto verde) ---------- */
  function initEstado() {
    const chip = $("#chipTxt");
    const on = abierto();
    if (chip) chip.textContent = on ? "Disponible ahora · atiendo hasta las 22:00 h" : "Te respondo a partir de las 10:00 h";
    $$(".pulso-v").forEach((p) => p.classList.toggle("off", !on));
  }

  /* ---------- Cargador ---------- */
  const cargador = $("#cargador");
  let loaded = document.readyState === "complete";
  window.addEventListener("load", () => (loaded = true));
  function iniciarCargador() {
    const num = $("#cargNum");
    const t0 = performance.now();
    let cerrado = false;
    function abrir() {
      if (cerrado) return; cerrado = true;
      if (num) num.textContent = "100";
      if (cargador) {
        cargador.classList.add("abierto");
        setTimeout(() => cargador.classList.add("fuera"), 900);
      }
      body.classList.add("listo");
    }
    function tick(now) {
      const el = now - t0;
      const v = Math.round(ease(clamp(el / 1400)) * 100);
      if (num) num.textContent = String(v);
      if (el >= 1400 && (loaded || el >= 2000)) { setTimeout(abrir, 150); return; }
      requestAnimationFrame(tick);
    }
    if (!cargador) { body.classList.add("listo"); return; }
    requestAnimationFrame(tick);
    setTimeout(abrir, 2300); // red de seguridad
  }

  /* ---------- Revelados .rv (IntersectionObserver + geometría) ---------- */
  const rvs = $$(".rv");
  function revelar(el) { el.classList.add("is-in"); }
  function iniciarRevelados() {
    if (RM || !("IntersectionObserver" in window)) { rvs.forEach(revelar); return; }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    rvs.forEach((el) => io.observe(el));
  }
  function revelarGeo() {
    const h = vh() * 0.95;
    rvs.forEach((el) => {
      if (el.classList.contains("is-in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < h && r.bottom > 0) revelar(el);
    });
  }

  /* ---------- Menú móvil ---------- */
  function initMenu() {
    const b = $(".burger"); const m = $("#menu");
    if (!b || !m) return;
    const set = (open) => {
      root.classList.toggle("menu-open", open);
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      m.setAttribute("aria-hidden", open ? "false" : "true");
    };
    b.addEventListener("click", () => set(!root.classList.contains("menu-open")));
    $$("a", m).forEach((a) => a.addEventListener("click", () => set(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", () => { if (vw() >= 1024) set(false); });
  }

  /* ---------- Acordeón ---------- */
  function initFaq() {
    const items = $$(".ac");
    items.forEach((ac) => {
      const btn = $(".ac__b", ac);
      btn.addEventListener("click", () => {
        const abre = !ac.classList.contains("is-open");
        items.forEach((o) => { o.classList.remove("is-open"); $(".ac__b", o).setAttribute("aria-expanded", "false"); });
        if (abre) { ac.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
      });
    });
  }

  /* ---------- Manifiesto: separar palabras ---------- */
  const palabras = [];
  function initManifiesto() {
    const p = $("#manifT");
    if (!p) return;
    const frag = document.createDocumentFragment();
    function envolver(nodo, destino) {
      nodo.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach((tk) => {
            if (!tk) return;
            if (/^\s+$/.test(tk)) { destino.appendChild(document.createTextNode(" ")); return; }
            const s = document.createElement("span"); s.className = "w"; s.textContent = tk; destino.appendChild(s); palabras.push(s);
          });
        } else if (n.nodeType === 1) {
          const c = n.cloneNode(false); envolver(n, c); destino.appendChild(c);
        }
      });
    }
    envolver(p, frag);
    p.textContent = ""; p.appendChild(frag);
  }

  /* ---------- Scrub con inercia (bucle único) ---------- */
  const scr = [];
  let pinned = false;
  function registrarScrub() {
    $$("[data-scrub]").forEach((el) => {
      scr.push({ el, tipo: el.getAttribute("data-scrub"), cur: -1, tgt: 0, paso: -1 });
    });
  }
  const casas = { sec: $("#casas"), tr: $("#casasTr"), vp: $("#casasVp"), n: $("#casasN"), b: $("#casasB"), dist: 0, cards: [] };
  function medirCasas() {
    if (!casas.sec || !casas.tr) return;
    const debe = !RM && root.classList.contains("anim") && vw() >= 1024;
    casas.sec.classList.toggle("h-pin", debe);
    pinned = debe;
    casas.cards = $$(".cc", casas.tr);
    if (debe) {
      casas.dist = Math.max(0, casas.tr.scrollWidth - vw());
      casas.sec.style.setProperty("--ch", casas.dist + vh() + "px");
    } else {
      casas.sec.style.removeProperty("--ch");
      casas.tr.style.removeProperty("--tx");
      casas.cards.forEach((c) => c.style.removeProperty("--ix"));
    }
  }
  function actualizarCasasContador(p) {
    const n = casas.cards.length || 6;
    if (casas.n) casas.n.textContent = String(Math.min(n, Math.round(p * (n - 1)) + 1)).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    if (casas.b) casas.b.style.transform = "scaleX(" + p.toFixed(3) + ")";
  }

  function aplicarScrub(s, p) {
    const el = s.el;
    if (s.tipo === "manifiesto") {
      el.style.setProperty("--p", p.toFixed(4));
      const n = palabras.length;
      const q = clamp((p - 0.08) / 0.78) * n;
      palabras.forEach((w, i) => w.classList.toggle("on", q > i));
    } else if (s.tipo === "camino") {
      const step = Math.min(4, Math.floor(p * 5));
      if (step !== s.paso) {
        s.paso = step;
        $$("[data-from]", el).forEach((c) => c.classList.toggle("is-on", +c.getAttribute("data-from") <= step + 1));
        $$(".paso", el).forEach((li, i) => li.classList.toggle("is-act", i === step));
        const cta = $(".camino__cta", el); if (cta) cta.classList.toggle("is-on", step === 4);
      }
    } else if (s.tipo === "casas") {
      if (pinned) {
        casas.tr.style.setProperty("--tx", (-p * casas.dist).toFixed(1) + "px");
        const vwid = vw();
        casas.cards.forEach((c) => {
          const r = c.getBoundingClientRect();
          c.style.setProperty("--ix", clamp(((r.left + r.width / 2) - vwid / 2) / vwid, -1, 1).toFixed(3));
        });
        actualizarCasasContador(p);
      }
    } else if (s.tipo === "expand") {
      const e = ease(clamp(p * 1.6));
      el.style.setProperty("--e", e.toFixed(4));
      el.classList.toggle("fin", e > 0.8);
    }
  }

  /* ---------- Hero: parallax, scroll, partículas ---------- */
  const hero = $("#inicio");
  const depths = $$(".d[data-depth]");
  const punt = { x: 0, y: 0, lx: 0, ly: 0, px: 0, py: 0, activo: false };
  window.addEventListener("pointermove", (e) => {
    punt.x = (e.clientX / vw()) * 2 - 1; punt.y = (e.clientY / vh()) * 2 - 1;
    punt.px = e.clientX; punt.py = e.clientY; punt.activo = true;
  }, { passive: true });

  let heroVisible = true;
  const cv = $("#particulas");
  const pa = { ctx: null, w: 0, h: 0, dpr: 1, lista: [], n: 0 };
  const COLS = ["244,101,31", "246,212,99", "179,38,46"];
  function rndPart(inicio) {
    return {
      x: Math.random() * pa.w, y: inicio ? Math.random() * pa.h : pa.h + 10,
      r: 1 + Math.random() * 1.6, a: 0.35 + Math.random() * 0.45,
      vy: -(0.15 + Math.random() * 0.35), ph: Math.random() * 6.28, c: COLS[(Math.random() * 3) | 0],
    };
  }
  function medirCanvas() {
    if (!cv || !hero) return;
    pa.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const r = hero.getBoundingClientRect();
    pa.w = Math.max(1, r.width); pa.h = Math.max(1, r.height);
    cv.width = pa.w * pa.dpr; cv.height = pa.h * pa.dpr;
    pa.ctx = cv.getContext("2d");
    pa.ctx.setTransform(pa.dpr, 0, 0, pa.dpr, 0, 0);
    pa.n = Math.round(vw() < 700 ? 30 : Math.min(70, (pa.w * pa.h) / 18000));
    pa.lista = Array.from({ length: pa.n }, () => rndPart(true));
  }
  function dibujarParticulas(t, mover) {
    const c = pa.ctx; if (!c) return;
    c.clearRect(0, 0, pa.w, pa.h);
    const hr = hero.getBoundingClientRect();
    const mx = punt.px - hr.left, my = punt.py - hr.top;
    const L = pa.lista;
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      if (mover) {
        p.y += p.vy; p.x += Math.sin(t * 0.001 + p.ph) * 0.25;
        if (punt.activo) {
          const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
          if (d < 140 && d > 0.1) { const f = (1 - d / 140) * 1.6; p.x += (dx / d) * f; p.y += (dy / d) * f; }
        }
        if (p.y < -10) L[i] = rndPart(false);
      }
      c.beginPath(); c.fillStyle = "rgba(" + p.c + "," + p.a + ")"; c.arc(p.x, p.y, p.r, 0, 6.2832); c.fill();
    }
    c.lineWidth = 1;
    for (let i = 0; i < L.length; i++) {
      for (let j = i + 1; j < L.length; j++) {
        const dx = L[i].x - L[j].x, dy = L[i].y - L[j].y, d = Math.hypot(dx, dy);
        if (d < 110) { c.strokeStyle = "rgba(244,101,31," + ((1 - d / 110) * 0.18).toFixed(3) + ")"; c.beginPath(); c.moveTo(L[i].x, L[i].y); c.lineTo(L[j].x, L[j].y); c.stroke(); }
      }
    }
  }

  /* ---------- Reloj de atención ---------- */
  const manecilla = $("#manecilla");
  const dialEst = $("#dialEst");
  let ultSeg = -1;
  function actualizarReloj() {
    const t = horaMx();
    if (t.s === ultSeg) return; ultSeg = t.s;
    const horas = t.h + t.m / 60 + t.s / 3600;
    if (manecilla) manecilla.style.transform = "rotate(" + (horas * 15).toFixed(2) + "deg)";
    if (dialEst) dialEst.textContent = abierto() ? "Abierto ahora" : "Cerrado ahora";
  }

  /* ---------- Cursor personalizado ---------- */
  const cd = $("#cur-d"), cr = $("#cur-r");
  const cur = { x: -100, y: -100, rx: -100, ry: -100 };
  function initCursor() {
    if (!FINE || RM || !cd || !cr) return;
    root.classList.add("cur");
    window.addEventListener("pointermove", (e) => { cur.x = e.clientX; cur.y = e.clientY; }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest ? e.target.closest("[data-cursor], a, button") : null;
      cr.classList.remove("crece", "mini");
      if (!t) return;
      const txt = t.getAttribute && t.getAttribute("data-cursor");
      if (txt) { cr.firstElementChild.textContent = txt; cr.classList.add("crece"); } else { cr.classList.add("mini"); }
    });
  }

  /* ---------- Botones magnéticos, tilt y spotlight ---------- */
  function initInteracciones() {
    if (!FINE || RM) return;
    $$(".btn--p, .btn--k").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * 0.12, -10, 10);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) * 0.2, -10, 10);
        b.style.setProperty("--tx", dx.toFixed(1) + "px"); b.style.setProperty("--ty", dy.toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); });
    });
    $$(".bc").forEach((c) => {
      const inn = $(".bc__in", c);
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        inn.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); inn.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        inn.style.setProperty("--ry", ((x - 0.5) * 12).toFixed(2) + "deg"); inn.style.setProperty("--rx", ((0.5 - y) * 12).toFixed(2) + "deg");
      });
      c.addEventListener("pointerleave", () => { inn.style.setProperty("--rx", "0deg"); inn.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function initForm() {
    const f = $("#form"); if (!f) return;
    const err = $("#fErr"), nombre = $("#fNombre"), exito = $("#exito");
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = nombre.value.trim();
      if (!n) {
        err.textContent = "Escribe tu nombre para que Carlos sepa cómo llamarte.";
        nombre.parentElement.classList.add("err"); nombre.setAttribute("aria-invalid", "true"); nombre.focus(); return;
      }
      nombre.parentElement.classList.remove("err"); nombre.removeAttribute("aria-invalid"); err.textContent = "";
      if (!WHATSAPP_NUMBER) return;
      const chip = f.querySelector('input[name="busco"]:checked');
      const det = $("#fDetalle").value.trim();
      let msg = "Hola Carlos, soy " + n + ".";
      if (chip) msg += " Estoy buscando: " + chip.value + ".";
      if (det) msg += " " + det;
      msg += " Vi tu página y quiero mi asesoría gratis.";
      window.open(waUrl(msg), "_blank", "noopener");
      if (exito) {
        const l = $(".exito__l", exito); l.textContent = "";
        for (let i = 0; i < 12; i++) {
          const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          s.setAttribute("viewBox", "0 0 200 190");
          s.style.left = Math.round(Math.random() * 90) + "%"; s.style.animationDelay = (-Math.random() * 3.5).toFixed(2) + "s";
          s.innerHTML = '<use href="#g-casa"/>'; l.appendChild(s);
        }
        exito.hidden = false;
        setTimeout(() => (exito.hidden = true), 6000);
      }
    });
    nombre.addEventListener("input", () => { if (nombre.value.trim()) { err.textContent = ""; nombre.parentElement.classList.remove("err"); } });
  }

  /* ---------- Botón flotante: burbuja ---------- */
  function initWaBurbuja() {
    const w = $("#waFlot"); if (!w || !WHATSAPP_NUMBER) return;
    setTimeout(() => { w.classList.add("show"); setTimeout(() => w.classList.remove("show"), 5000); }, 6000);
  }

  /* ---------- Marquee: velocidad ligada al scroll ---------- */
  const mq = { w: $(".mq__w"), anims: [], vel: 0, y: window.scrollY };
  function initMarquee() {
    if (!mq.w || RM || !mq.w.getAnimations) return;
    mq.anims = $$(".mq__row", mq.w).map((r) => r.getAnimations()[0]).filter(Boolean);
  }

  /* ---------- Header, progreso, nav activo ---------- */
  const hd = $(".hd");
  const navLinks = $$(".hd__nav a");
  const secciones = navLinks.map((a) => $(a.getAttribute("href")));
  let ultY = window.scrollY;
  function headerYNav(y) {
    if (hd) {
      hd.classList.toggle("vidrio", y > 20);
      const dy = y - ultY;
      if (!root.classList.contains("menu-open")) hd.classList.toggle("oculto", y > 240 && dy > 4 ? true : (dy < -4 ? false : hd.classList.contains("oculto")));
    }
    ultY = y;
    const mid = vh() * 0.4;
    let act = -1;
    secciones.forEach((s, i) => { if (!s) return; const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) act = i; });
    navLinks.forEach((a, i) => a.classList.toggle("act", i === act));
  }

  /* ---------- Bucle principal ---------- */
  let visible = !document.hidden;
  let t0 = performance.now();
  const fill = $("[data-fill]");
  const arco = $(".arco");
  const arcoImg = $(".arco__img img");

  function frame(now) {
    if (!visible) return;
    const y = window.scrollY, H = vh(), W = vw();
    // --- lecturas ---
    const docH = Math.max(1, document.documentElement.scrollHeight - H);
    const vel = y - mq.y; mq.y = y;
    mq.vel += (vel - mq.vel) * 0.1;
    const heroR = hero ? hero.getBoundingClientRect() : null;
    const lecturas = scr.map((s) => {
      const r = s.el.getBoundingClientRect();
      let p = 0;
      if (s.tipo === "casas" && !pinned) return { s, p: -1 };
      const span = r.height - H;
      p = span > 0 ? clamp(-r.top / span) : 0;
      return { s, p };
    });
    let fp = null;
    if (fill) { const r = fill.getBoundingClientRect(); fp = clamp((H - r.top) / (H * 0.55 + r.height)); }
    let py = null;
    if (arco) { const r = arco.getBoundingClientRect(); py = clamp(((r.top + r.height / 2) - H / 2) / H, -1, 1) * -6; }

    // --- escrituras ---
    root.style.setProperty("--p", clamp(y / docH).toFixed(4));
    if (heroR && heroR.bottom > -50) hero.style.setProperty("--hp", clamp(-heroR.top / Math.max(1, heroR.height)).toFixed(3));
    lecturas.forEach(({ s, p }) => {
      if (p < 0 || RM) return;
      if (s.cur < 0) s.cur = p;
      s.cur += (p - s.cur) * (RM ? 1 : 0.09);
      if (Math.abs(p - s.cur) < 0.0008) s.cur = p;
      aplicarScrub(s, s.cur);
    });
    if (fill && fp !== null) fill.style.setProperty("--fp", fp.toFixed(3));
    if (arcoImg && py !== null) arcoImg.style.setProperty("--py", py.toFixed(2));
    if (mq.w) {
      const sk = clamp(mq.vel * 0.12, -4, 4);
      mq.w.style.setProperty("--sk", sk.toFixed(2));
      const rate = 1 + clamp(Math.abs(mq.vel) * 0.12, 0, 5);
      mq.anims.forEach((a) => { try { a.playbackRate = rate; } catch (e) { /* noop */ } });
    }

    // Hero vivo (parallax del puntero + deriva Lissajous)
    if (heroVisible && !RM) {
      punt.lx += (punt.x - punt.lx) * 0.06; punt.ly += (punt.y - punt.ly) * 0.06;
      const t = now;
      const dx = Math.sin(t * 0.0004) * 8, dy = Math.cos(t * 0.0003) * 6;
      depths.forEach((d) => {
        const k = parseFloat(d.getAttribute("data-depth")) || 1;
        d.style.transform = "translate(" + ((punt.lx * 14 + dx) * k).toFixed(2) + "px," + ((punt.ly * 10 + dy) * k).toFixed(2) + "px)";
      });
      dibujarParticulas(t, true);
    }
    // Cursor
    if (root.classList.contains("cur")) {
      cur.rx += (cur.x - cur.rx) * 0.18; cur.ry += (cur.y - cur.ry) * 0.18;
      cd.style.transform = "translate(" + cur.x + "px," + cur.y + "px)";
      cr.style.transform = "translate(" + cur.rx.toFixed(1) + "px," + cur.ry.toFixed(1) + "px)";
    }
    actualizarReloj();
    requestAnimationFrame(frame);
  }

  // Un solo manejador de scroll/resize (rAF) para header, nav y respaldo de revelados
  let pend = false;
  function alScroll() {
    if (pend) return; pend = true;
    requestAnimationFrame(() => { pend = false; headerYNav(window.scrollY); revelarGeo(); });
  }

  /* ---------- Carrusel móvil: contador/barra ---------- */
  function initCarrusel() {
    if (!casas.vp) return;
    casas.vp.addEventListener("scroll", () => {
      if (pinned) return;
      const m = casas.vp.scrollWidth - casas.vp.clientWidth;
      actualizarCasasContador(m > 0 ? clamp(casas.vp.scrollLeft / m) : 0);
    }, { passive: true });
  }

  /* ---------- Inicio ---------- */
  function init() {
    initWhatsApp();
    initEstado();
    initMenu();
    initFaq();
    initManifiesto();
    registrarScrub();
    medirCasas();
    medirCanvas();
    initCarrusel();
    initCursor();
    initInteracciones();
    initForm();
    initWaBurbuja();
    initMarquee();
    iniciarRevelados();
    iniciarCargador();

    if (RM) {
      // Un solo cuadro estático de partículas; sin bucles
      dibujarParticulas(0, false);
      palabras.forEach((w) => w.classList.add("on"));
    }

    window.addEventListener("scroll", alScroll, { passive: true });
    window.addEventListener("resize", () => { medirCasas(); medirCanvas(); alScroll(); }, { passive: true });
    window.addEventListener("load", () => { medirCasas(); medirCanvas(); alScroll(); });
    setTimeout(() => { revelarGeo(); medirCasas(); }, 2000);
    setTimeout(revelarGeo, 4000);
    headerYNav(window.scrollY);
    revelarGeo();

    if ("IntersectionObserver" in window && hero) {
      new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener("visibilitychange", () => {
      visible = !document.hidden;
      if (visible) requestAnimationFrame(frame);
    });
    if (!RM) requestAnimationFrame(frame);
    else { frame(performance.now()); visible = false; }
  }

  try { init(); } catch (err) {
    // Si algo falla, nada debe quedar oculto: se quita el estado de animación
    console.error(err);
    root.classList.remove("anim");
    if (cargador) cargador.classList.add("fuera");
    body.classList.add("listo");
  }
})();
