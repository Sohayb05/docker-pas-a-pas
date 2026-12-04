/* =====================================================================
   iso.js — moteur de schémas isométriques
   Auteur : Sohayb
   ---------------------------------------------------------------------
   Repère au sol (x, y) en unités ; z = hauteur en pixels.
   Projection 2:1 :  écran X = 14 (x + y),  écran Y = 7 (x − y) − z
   +x part vers le bas-droite, +y vers le haut-droite.
   Entités : box (machine / dalle), db (cylindre), laptop (poste client),
   zone (surface au sol). Liens = trajets au sol, paquets = petits cubes.
   ===================================================================== */
const ISO = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const U = 14;
  const P = (x, y, z = 0) => [U * (x + y), (U / 2) * (x - y) - z];
  const r1 = (n) => Math.round(n * 10) / 10;
  const pts = (a) => a.map((p) => r1(p[0]) + "," + r1(p[1])).join(" ");
  const INK = "#1d1b18";
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, a, parent) {
    const e = document.createElementNS(NS, tag);
    if (a) for (const k in a) e.setAttribute(k, a[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- Palette des machines (indépendante du thème : des « jouets » posés sur la table) ---------- */
  const PAL = {
    blue:   { top: "#d6e5f6", left: "#a9c5e8", right: "#8db0dc", ink: "#1f4f86" },
    green:  { top: "#e3f0d3", left: "#b9d99b", right: "#9cc77c", ink: "#24521c" },
    orange: { top: "#fde6cc", left: "#f8c99a", right: "#efae76", ink: "#8a4318" },
    purple: { top: "#ece4f6", left: "#cbbae6", right: "#b19dd8", ink: "#4a3590" },
    yellow: { top: "#fdf0c4", left: "#f6d98a", right: "#e9c25f", ink: "#7a4b08" },
    teal:   { top: "#d9f0ec", left: "#a7d9d0", right: "#84c5ba", ink: "#165a52" },
    gray:   { top: "#f6efe5", left: "#ddd3c5", right: "#c6bbac", ink: "#45403a" },
    red:    { top: "#fbe3df", left: "#f3b8ae", right: "#e6948a", ink: "#8f2a22" },
    paper:  { top: "#fbf6ef", left: "#efe6d9", right: "#e3d8c8", ink: "#6f6961" }
  };
  const TONE = { a: "#2f86ce", ok: "#3fa456", err: "#e5534b", w1: "#3f8f4e", w2: "#e8834d", lb: "#7c63d0" };

  /* Type de machine par défaut selon le « kind » du contenu. */
  const KIND = {
    user:  { type: "laptop", color: "gray" },
    host:  { color: "gray", glyph: "chip" },
    ctr:   { color: "blue", glyph: "container" },
    net:   { color: "teal", glyph: "network", h: 20 },
    lb:    { color: "purple", glyph: "balancer" },
    w1:    { color: "green", glyph: "server" },
    w2:    { color: "orange", glyph: "server" },
    img:   { color: "yellow", glyph: "layers" },
    store: { type: "db", color: "teal", glyph: "database" },
    meta:  { color: "paper", glyph: "tag", ghost: true, h: 18 },
    err:   { color: "red", glyph: "alert" }
  };

  /* ---------- Pictogrammes (traits, repère 24×24) ---------- */
  const GLYPH = {
    server: '<rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.5M8 17.5h.5M12 6.5h5M12 17.5h5"/>',
    container: '<path d="M3 8l9-4 9 4v8l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v8"/>',
    balancer: '<circle cx="5" cy="12" r="2.4"/><circle cx="19" cy="5.5" r="2.4"/><circle cx="19" cy="18.5" r="2.4"/><path d="M7.4 12h3.6l5.6-5.6M11 12l5.6 5.6"/>',
    layers: '<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="2.8"/><path d="M4 5.5v13c0 1.5 3.6 2.8 8 2.8s8-1.3 8-2.8v-13M4 12c0 1.5 3.6 2.8 8 2.8s8-1.3 8-2.8"/>',
    network: '<rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 17h.5M11 17h.5M15 17h.5M12 14V9M6 9h12M6 9V5M18 9V5"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
    alert: '<path d="M12 3l10 17H2z"/><path d="M12 10v4M12 17v.5"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.5 4.3 4.3 0 0 0 7 18z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
    pause: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7M14 8.5v7"/>',
    stop: '<circle cx="12" cy="12" r="9"/><rect x="8.8" y="8.8" width="6.4" height="6.4" rx="1"/>',
    ghost: '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/><path d="M9 12h6"/>',
    package: '<path d="M3 8l9-4 9 4v8l-9 4-9-4z"/><path d="M7.5 6l9 4"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15h4.5"/>',
    log: '<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    socket: '<circle cx="12" cy="12" r="8.5"/><path d="M9 9v3M15 9v3M9 16h6"/>'
  };

  /* ---------- Texte ---------- */
  function wrap(s, max) {
    if (!s || s.length <= max) return [s || ""];
    const cut = (str) => {
      let i = str.lastIndexOf(" ", max);
      const j = str.lastIndexOf("/", max - 1);
      if (j > max * 0.4 && j + 1 > i) i = j + 1;
      if (i <= 0) i = max;
      return [str.slice(0, i).trim(), str.slice(i).trim()];
    };
    const [a, b] = cut(s);
    return b.length > max ? [a, b.slice(0, max - 1) + "…"] : [a, b];
  }
  /* étiquette posée au sol, devant la machine (lisible dans les deux thèmes) */
  function below(parent, x, y, lines, sub) {
    const g = el("g", { class: "lbl below" }, parent);
    let yy = y;
    lines.forEach((ln) => { const t = el("text", { x: r1(x), y: r1(yy), class: "t" }, g); t.textContent = ln; yy += 14; });
    const s = el("text", { x: r1(x), y: r1(yy - 1), class: "s" }, g);
    s.textContent = sub || "";
    return s;
  }
  function label(parent, x, y, lines, sub, c, small) {
    const g = el("g", { class: "lbl" }, parent);
    const lh = small ? 12 : 13.5;
    const total = lines.length * lh + (sub ? 12 : 0);
    let yy = y - total / 2 + lh * 0.78;
    lines.forEach((ln) => {
      const t = el("text", { x: r1(x), y: r1(yy), class: "t" + (small ? " sm" : ""), fill: c.ink, stroke: c.top }, g);
      t.textContent = ln; yy += lh;
    });
    let s = null;
    if (sub != null) {
      s = el("text", { x: r1(x), y: r1(yy - 1), class: "s", fill: c.ink, stroke: c.top }, g);
      s.textContent = sub;
    }
    return s;
  }
  function pill(parent, x, y, text, tone) {
    const g = el("g", { class: "pill " + (tone || "") }, parent);
    const w = Math.max(22, text.length * 6.6 + 14);
    el("rect", { x: r1(x - w / 2), y: r1(y - 10), width: r1(w), height: 20, rx: 10 }, g);
    const t = el("text", { x: r1(x), y: r1(y + 4) }, g); t.textContent = text;
    return g;
  }
  function glyphOnTop(parent, name, cx, cy, size, c) {
    if (!GLYPH[name]) return;
    const g = el("g", { class: "glyph", transform: "matrix(1 .5 -1 .5 " + r1(cx) + " " + r1(cy) + ")" }, parent);
    const k = size / 24;
    const inner = el("g", { transform: "scale(" + k.toFixed(3) + ") translate(-12 -12)", stroke: c.ink, "stroke-width": (1.9 / k).toFixed(2) }, g);
    inner.innerHTML = GLYPH[name];
  }

  /* ---------- Formes ---------- */
  function drawBox(e, body, over) {
    const c = PAL[e.color] || PAL.gray;
    const x0 = e.x - e.sx / 2, x1 = e.x + e.sx / 2, y0 = e.y - e.sy / 2, y1 = e.y + e.sy / 2, z0 = e.z, z1 = e.z + e.h;
    const A = P(x0, y0, z1), B = P(x1, y0, z1), C = P(x1, y1, z1), D = P(x0, y1, z1);
    const Ab = P(x0, y0, z0), Bb = P(x1, y0, z0), Cb = P(x1, y1, z0);
    if (!e.z) el("polygon", { class: "shd", points: pts([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)].map((p) => [p[0] + 3, p[1] + 5])) }, body);
    const sil = [D, A, Ab, Bb, Cb, C];
    el("polygon", { class: "glow", points: pts(sil) }, body);
    const st = { stroke: INK, "stroke-width": 1.5, "stroke-linejoin": "round" };
    const dash = e.ghost ? { "stroke-dasharray": "5 4" } : {};
    el("polygon", Object.assign({ class: "f", points: pts([A, B, Bb, Ab]), fill: c.left }, st, dash), body);
    el("polygon", Object.assign({ class: "f", points: pts([B, C, Cb, Bb]), fill: c.right }, st, dash), body);
    el("polygon", Object.assign({ class: "f", points: pts([A, B, C, D]), fill: c.top }, st, dash), body);
    if (!e.ghost) el("path", { class: "sheen", d: "M" + r1(A[0] + 8) + " " + r1(A[1] - 1) + " L" + r1(D[0] - 4) + " " + r1(D[1] + 5) }, body);
    el("polygon", { class: "tint", points: pts(sil) }, body);
    /* voyants sur la face droite */
    if (e.h >= 24 && !e.ghost) {
      for (let i = 0; i < 3; i++) {
        const p = P(x1, y0 + Math.min(e.sy * 0.22, 0.9) + i * 0.55, z0 + 8);
        el("circle", { class: "led", cx: r1(p[0]), cy: r1(p[1]), r: 2 }, body);
      }
    }
    const T = P(e.x, e.y, z1);
    const topH = 7 * (e.sx + e.sy) / 2;
    if (e.glyph && e.h >= 16 && !e.flat) glyphOnTop(body, e.glyph, T[0], T[1], Math.max(14, Math.min(30, Math.min(e.sx, e.sy) * 6.2)), c);
    /* étiquette : gravée sur la tranche pour une couche empilée, posée au sol devant sinon */
    let sub, lb = Bb[1] + 10;
    let side = null;
    if (e.z > 0 || e.onFace) {
      /* texte incliné comme la face gauche, pour qu'il reste dessus */
      const lf = P(e.x, y0, z0 + e.h / 2);
      const fg = el("g", { class: "lbl face", transform: "matrix(1 .5 0 1 " + r1(lf[0]) + " " + r1(lf[1]) + ")" }, body);
      const ft = el("text", { x: 0, y: 4, class: "t sm", fill: c.ink }, fg);
      ft.textContent = e.title;
      const rp = P(x1, e.y, z0 + e.h / 2);
      side = [rp[0] + 16, rp[1]];
      if (e.sideSub !== false) {
        const g = el("g", { class: "lbl side" }, body);
        sub = el("text", { x: r1(side[0] + 18), y: r1(side[1] + 4) }, g);
        sub.textContent = e.sub || "";
        lb = Math.max(lb, side[1] + 10);
      }
    } else {
      const lines = wrap(e.title, 20);
      sub = below(over, Bb[0], Bb[1] + 17, lines, e.sub);
      lb = Bb[1] + 17 + lines.length * 14 + 8;
    }
    return {
      sub, top: D[1], cx: T[0], side,
      bounds: [Math.min(A[0], Bb[0] - 70) - 6, D[1] - 6, Math.max(C[0], Bb[0] + 70) + (side && e.sideSub !== false ? 190 : 6), lb],
      foot: [x0, x1, y0, y1]
    };
  }
  function drawDb(e, body, over) {
    const c = PAL[e.color] || PAL.teal;
    const r = e.r || 2;
    const [cx, cy] = P(e.x, e.y, e.z);
    const rx = U * r * Math.SQRT2 * 0.82, ry = rx / 2, by = cy, ty = cy - e.h;
    el("ellipse", { class: "shd", cx: cx + 3, cy: by + 5, rx: rx + 2, ry: ry + 1 }, body);
    const bodyD = "M" + r1(cx - rx) + "," + r1(ty) + " V" + r1(by) + " A" + r1(rx) + "," + r1(ry) + " 0 0 0 " + r1(cx + rx) + "," + r1(by) + " V" + r1(ty) + " Z";
    el("path", { class: "glow", d: bodyD + " M" + r1(cx - rx) + "," + r1(ty) + " A" + r1(rx) + "," + r1(ry) + " 0 0 1 " + r1(cx + rx) + "," + r1(ty) }, body);
    el("path", { class: "f", d: bodyD, fill: c.left, stroke: INK, "stroke-width": 1.5 }, body);
    el("path", { d: "M" + r1(cx) + "," + r1(ty + ry) + " V" + r1(by + ry) + " A" + r1(rx) + "," + r1(ry) + " 0 0 0 " + r1(cx + rx) + "," + r1(by) + " V" + r1(ty), fill: c.right, stroke: "none", opacity: .7 }, body);
    [0.38, 0.7].forEach((f) => {
      const yy = ty + e.h * f;
      el("path", { d: "M" + r1(cx - rx) + "," + r1(yy) + " A" + r1(rx) + "," + r1(ry) + " 0 0 0 " + r1(cx + rx) + "," + r1(yy), fill: "none", stroke: INK, "stroke-width": 1.1, opacity: .55 }, body);
    });
    el("ellipse", { class: "f", cx: r1(cx), cy: r1(ty), rx: r1(rx), ry: r1(ry), fill: c.top, stroke: INK, "stroke-width": 1.5 }, body);
    el("path", { class: "tint", d: bodyD + " M" + r1(cx - rx) + "," + r1(ty) + " A" + r1(rx) + "," + r1(ry) + " 0 0 1 " + r1(cx + rx) + "," + r1(ty) }, body);
    if (e.glyph) glyphOnTop(body, e.glyph, cx, ty, Math.min(26, r * 9), c);
    for (let i = 0; i < 3; i++) el("circle", { class: "led", cx: r1(cx + rx * 0.35 + i * 7), cy: r1(by - 6 + i * 1.2), r: 2 }, body);
    const lines = wrap(e.title, 20);
    const sub = below(over, cx, by + ry + 16, lines, e.sub);
    return { sub, top: ty - ry, cx, bounds: [Math.min(cx - rx, cx - 70) - 6, ty - ry - 6, Math.max(cx + rx, cx + 70) + 8, by + ry + 24 + lines.length * 14], foot: [e.x - r, e.x + r, e.y - r, e.y + r] };
  }
  function drawLaptop(e, body, over) {
    const c = PAL[e.color] || PAL.gray;
    const sx = 3.4, sy = 2.6, x0 = e.x - sx / 2, x1 = e.x + sx / 2, y0 = e.y - sy / 2, y1 = e.y + sy / 2, h = 5;
    const A = P(x0, y0, h), B = P(x1, y0, h), C = P(x1, y1, h), D = P(x0, y1, h), Ab = P(x0, y0), Bb = P(x1, y0), Cb = P(x1, y1);
    el("polygon", { class: "shd", points: pts([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)].map((p) => [p[0] + 3, p[1] + 5])) }, body);
    const S0 = P(x0 + 0.15, y1, h), S1 = P(x1 - 0.15, y1, h), S2 = P(x1 - 0.15, y1 + 0.5, h + 30), S3 = P(x0 + 0.15, y1 + 0.5, h + 30);
    el("polygon", { class: "glow", points: pts([S3, S0, A, Ab, Bb, Cb, C, S1, S2]) }, body);
    const st = { stroke: INK, "stroke-width": 1.5, "stroke-linejoin": "round" };
    el("polygon", Object.assign({ points: pts([A, B, Bb, Ab]), fill: c.left }, st), body);
    el("polygon", Object.assign({ points: pts([B, C, Cb, Bb]), fill: c.right }, st), body);
    el("polygon", Object.assign({ points: pts([A, B, C, D]), fill: c.top }, st), body);
    for (let i = 0; i < 3; i++) {
      const k0 = P(x0 + 0.5, y0 + 0.5 + i * 0.45, h), k1 = P(x1 - 0.5, y0 + 0.5 + i * 0.45, h);
      el("line", { x1: r1(k0[0]), y1: r1(k0[1]), x2: r1(k1[0]), y2: r1(k1[1]), stroke: INK, "stroke-width": 1, opacity: .35 }, body);
    }
    el("polygon", Object.assign({ points: pts([S0, S1, S2, S3]), fill: "#2b3445" }, st), body);
    const i0 = P(x0 + 0.45, y1 + 0.05, h + 5), i1 = P(x1 - 0.45, y1 + 0.05, h + 5), i2 = P(x1 - 0.45, y1 + 0.42, h + 26), i3 = P(x0 + 0.45, y1 + 0.42, h + 26);
    el("polygon", { class: "scr", points: pts([i0, i1, i2, i3]) }, body);
    for (let i = 0; i < 3; i++) {
      const a = P(x0 + 0.8, y1 + 0.1 + i * 0.1, h + 10 + i * 5), b = P(x0 + 0.8 + 1.4 - i * 0.35, y1 + 0.1 + i * 0.1, h + 10 + i * 5);
      el("line", { x1: r1(a[0]), y1: r1(a[1]), x2: r1(b[0]), y2: r1(b[1]), stroke: "#1f4f86", "stroke-width": 1.6, "stroke-linecap": "round" }, body);
    }
    el("polygon", { class: "tint", points: pts([S3, S0, A, Ab, Bb, Cb, C, S1, S2]) }, body);
    const lx = Bb[0], ly = Bb[1] + 20;
    const sub = below(over, lx, ly, wrap(e.title, 20), e.sub);
    return { sub, top: S3[1], cx: (A[0] + C[0]) / 2, bounds: [A[0] - 40, S2[1] - 6, C[0] + 40, ly + 20], foot: [x0, x1, y0, y1] };
  }
  function drawZone(z, g) {
    const A = P(z.x0, z.y0), B = P(z.x1, z.y0), C = P(z.x1, z.y1), D = P(z.x0, z.y1);
    el("polygon", { class: "zone-f", points: pts([A, B, C, D]) }, g);
    el("polygon", { class: "zone-b", points: pts([A, B, C, D]) }, g);
    const L = P(z.x0 + 0.6, z.y0);
    const t = el("text", { class: "zone-t", transform: "matrix(1 .5 0 1 " + r1(L[0]) + " " + r1(L[1] + 17) + ")" }, g);
    t.textContent = z.label;
    return { bounds: [A[0] - 4, D[1] - 6, C[0] + 4, B[1] + 26] };
  }

  /* ---------- Trajets ---------- */
  const inside = (f, p, m) => p[0] > f[0] - m && p[0] < f[1] + m && p[1] > f[2] - m && p[1] < f[3] + m;
  function clip(route, fa, fb) {
    const out = route.slice();
    const cut = (a, b, f) => { /* point où le segment a→b sort du rectangle f */
      let lo = 0, hi = 1;
      for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; inside(f, [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m], 0.3) ? (lo = m) : (hi = m); }
      return [a[0] + (b[0] - a[0]) * hi, a[1] + (b[1] - a[1]) * hi];
    };
    if (fa) { while (out.length > 2 && inside(fa, out[1], 0.3)) out.splice(0, 1); out[0] = cut(out[0], out[1], fa); }
    if (fb) { const n = out.length; while (out.length > 2 && inside(fb, out[out.length - 2], 0.3)) out.splice(out.length - 2, 1); const k = out.length; out[k - 1] = cut(out[k - 1], out[k - 2], fb); }
    return out;
  }
  function roundPath(p, r) {
    let d = "M" + r1(p[0][0]) + " " + r1(p[0][1]);
    for (let i = 1; i < p.length - 1; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], [cx, cy] = p[i + 1];
      const l1 = Math.hypot(bx - ax, by - ay), l2 = Math.hypot(cx - bx, cy - by);
      if (l1 < 0.01 || l2 < 0.01) continue;
      const k = Math.min(r, l1 / 2, l2 / 2);
      d += " L" + r1(bx + (ax - bx) / l1 * k) + " " + r1(by + (ay - by) / l1 * k) + " Q" + r1(bx) + " " + r1(by) + " " + r1(bx + (cx - bx) / l2 * k) + " " + r1(by + (cy - by) / l2 * k);
    }
    const q = p[p.length - 1];
    return d + " L" + r1(q[0]) + " " + r1(q[1]);
  }
  function polyMid(p) {
    let L = 0; const seg = [];
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); L += l; }
    let h = L / 2;
    for (let i = 0; i < seg.length; i++) { if (h <= seg[i]) { const t = h / seg[i]; return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]; } h -= seg[i]; }
    return p[0];
  }

  /* =================================================================
     Construction d'une scène : contenu (titres, kinds) + géométrie iso
     ================================================================= */
  function build(content, layout) {
    const svg = el("svg", { class: "iso", role: "img", preserveAspectRatio: "xMidYMid meet" });
    const L = { z: el("g", { class: "Lz" }, svg), e: el("g", { class: "Le" }, svg), n: el("g", { class: "Ln" }, svg), o: el("g", { class: "Lo" }, svg), p: el("g", { class: "Lp" }, svg) };
    const items = {}, ents = {};

    content.groups.forEach((gr) => {
      const z = layout[gr.id]; if (!z) return;
      const g = el("g", { class: "it gz off" }, L.z);
      const r = drawZone(Object.assign({ label: gr.label }, z), g);
      items[gr.id] = { g, over: null, bounds: r.bounds };
    });

    const list = [];
    content.nodes.forEach((n) => {
      const spec = layout[n.id]; if (!spec) return;
      const base = KIND[n.k] || {};
      const e = Object.assign({ type: "box", sx: 4, sy: 4, h: 40, z: 0, color: "gray" }, base, spec, { id: n.id, title: n.t, sub: n.s, kind: n.k });
      if (spec.type == null && base.type) e.type = base.type;
      list.push(e);
    });
    /* du fond vers l'avant : (x − y) croissant, puis la hauteur */
    list.sort((a, b) => (a.x - a.y) - (b.x - b.y) || a.z - b.z);
    /* ce qui est posé sur une autre machine doit être dessiné après elle */
    const half = (e) => e.type === "db" ? [e.r || 2, e.r || 2] : e.type === "laptop" ? [1.7, 1.3] : [e.sx / 2, e.sy / 2];
    const overlap = (a, b) => { const [ax, ay] = half(a), [bx, by] = half(b); return Math.abs(a.x - b.x) < ax + bx - 0.01 && Math.abs(a.y - b.y) < ay + by - 0.01; };
    for (let pass = 0; pass < list.length; pass++) {
      let moved = false;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        if (list[i].z > list[j].z && overlap(list[i], list[j])) { const [m] = list.splice(j, 1); list.splice(i, 0, m); moved = true; }
      }
      if (!moved) break;
    }
    list.forEach((e) => {
      const g = el("g", { class: "it ent off k-" + e.kind }, L.n);
      const body = el("g", { class: "body" }, g);
      const over = el("g", { class: "it over off" }, L.o);
      const r = e.type === "db" ? drawDb(e, body, over) : e.type === "laptop" ? drawLaptop(e, body, over) : drawBox(e, body, over);
      const px = r.side ? r.side[0] : r.cx, py = r.side ? r.side[1] : r.top - 16;
      pill(over, px, py, "✓", "ok-p");
      pill(over, px, py, "✕", "err-p");
      ents[e.id] = e;
      items[e.id] = { g, over, sub: r.sub, def: e.sub || "", bounds: r.bounds, foot: r.foot, ent: e };
    });

    content.edges.forEach((ed) => {
      const A = ents[ed.a], B = ents[ed.b];
      if (!A || !B) return;
      const spec = layout.edges && layout.edges[ed.id];
      let route;
      if (Array.isArray(spec)) route = spec.map((p) => p.slice());
      else {
        const bend = spec && spec.bend;
        if (A.x === B.x || A.y === B.y) route = [[A.x, A.y], [B.x, B.y]];
        else if (bend === "y") route = [[A.x, A.y], [A.x, B.y], [B.x, B.y]];
        else if (bend === "mid") { const mx = (A.x + B.x) / 2; route = [[A.x, A.y], [mx, A.y], [mx, B.y], [B.x, B.y]]; }
        else route = [[A.x, A.y], [B.x, A.y], [B.x, B.y]];
      }
      route = clip(route, items[ed.a].foot, items[ed.b].foot);
      const za = A.z + (A.type === "db" ? 0 : 0), zb = B.z;
      const n = route.length;
      const scr = route.map((p, i) => P(p[0], p[1], za + (zb - za) * (i / (n - 1)) + 1));
      const g = el("g", { class: "it edge off" }, L.e);
      const d = roundPath(scr, 12);
      el("path", { class: "base", d }, g);
      const path = el("path", { class: "line", d }, g);
      const a = scr[n - 1], b = scr[n - 2], ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
      const ah = (dx, dy) => [a[0] + dx * Math.cos(ang) - dy * Math.sin(ang), a[1] + dx * Math.sin(ang) + dy * Math.cos(ang)];
      el("polygon", { class: "ah", points: pts([a, ah(-10, -5.5), ah(-10, 5.5)]) }, g);
      let over = null;
      if (ed.label) { over = el("g", { class: "it over elab off" }, L.o); const m = polyMid(scr); pill(over, m[0], m[1] - 2, ed.label, "lab"); }
      const xs = scr.map((p) => p[0]), ys = scr.map((p) => p[1]);
      items[ed.id] = { g, over, path, a: ed.a, b: ed.b, bounds: [Math.min(...xs) - 10, Math.min(...ys) - 22, Math.max(...xs) + 10, Math.max(...ys) + 10] };
    });

    return { svg, items, L, vb: null };
  }

  /* ---------- Caméra : cadre doucement sur ce qui est visible ---------- */
  function fit(S, ids, instant, small) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    ids.forEach((id) => { const it = S.items[id]; if (!it || !it.bounds) return; const b = it.bounds; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); });
    if (x0 > x1) return;
    /* sur téléphone : cadrage serré, la maquette remplit l'écran */
    const compact = !small && window.matchMedia && window.matchMedia("(max-width: 760px)").matches;
    const px = compact ? 14 : 40, py = compact ? 12 : 30;
    y0 -= py; x0 -= px; x1 += px; y1 += py;
    let w = x1 - x0, h = y1 - y0;
    const minW = small ? 0 : compact ? 340 : 560, minH = small ? 0 : compact ? 230 : 330;
    if (w < minW) { x0 -= (minW - w) / 2; w = minW; }
    if (h < minH) { y0 -= (minH - h) / 2; h = minH; }
    const to = [x0, y0, w, h];
    const from = S.vb || to;
    if (instant || reduce || !S.vb) { S.vb = to; S.svg.setAttribute("viewBox", to.map(r1).join(" ")); return; }
    const t0 = performance.now(), dur = 650, tok = (S.camTok = (S.camTok || 0) + 1);
    (function step(now) {
      if (tok !== S.camTok) return;
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const v = from.map((f, i) => f + (to[i] - f) * e);
      S.vb = v; S.svg.setAttribute("viewBox", v.map(r1).join(" "));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Lecture : pause / vitesse ---------- */
  const playback = { paused: false, speed: 1 };
  let playToken = 0;
  function wait(ms, token) {
    return new Promise((res) => {
      let left = ms, last = performance.now();
      (function tick(now) {
        if (token !== playToken) return res();
        if (!playback.paused) left -= (now - last) * playback.speed;
        last = now;
        if (left <= 0) res(); else requestAnimationFrame(tick);
      })(last);
    });
  }
  function cube(parent, color) {
    const g = el("g", { class: "pk" }, parent);
    const s = 0.55, h = 11;
    const A = P(-s, -s, h), B = P(s, -s, h), C = P(s, s, h), D = P(-s, s, h), Ab = P(-s, -s, 0), Bb = P(s, -s, 0), Cb = P(s, s, 0);
    el("ellipse", { cx: 2, cy: 18, rx: 10, ry: 4, class: "pk-shd" }, g);
    const st = { stroke: INK, "stroke-width": 1.2, "stroke-linejoin": "round" };
    el("polygon", Object.assign({ points: pts([A, B, Bb, Ab]), fill: color }, st), g);
    el("polygon", Object.assign({ points: pts([B, C, Cb, Bb]), fill: color, "fill-opacity": .78 }, st), g);
    el("polygon", Object.assign({ points: pts([A, B, C, D]), fill: "#fff" }, st), g);
    el("polygon", { points: pts([A, B, C, D]), fill: color, "fill-opacity": .45 }, g);
    return g;
  }
  function packet(S, q, token) {
    return new Promise((res) => {
      const it = S.items[q[0]];
      if (!it || !it.path || token !== playToken) return res();
      const path = it.path, len = path.getTotalLength(), rev = !!q[3];
      const color = TONE[q[1]] || TONE.a;
      const g = el("g", {}, S.L.p);
      const trail = [0, 1, 2].map((i) => el("circle", { r: 4 - i, fill: color, opacity: .45 - i * .12 }, g));
      const body = cube(g, color);
      let tag = null;
      if (q[2]) { tag = el("g", {}, g); const p = pill(tag, 0, -30, q[2], "pk-tag"); p.querySelector("rect").style.fill = color; }
      const hist = [];
      const p0 = path.getPointAtLength(rev ? len : 0);
      body.setAttribute("transform", "translate(" + r1(p0.x) + " " + r1(p0.y - 4) + ")");
      if (tag) tag.setAttribute("transform", "translate(" + r1(p0.x) + " " + r1(p0.y - 4) + ")");
      trail.forEach((c) => { c.setAttribute("cx", r1(p0.x)); c.setAttribute("cy", r1(p0.y)); });
      const dur = Math.max(800, Math.min(1800, len * 3.2));
      let t = 0, last = performance.now();
      function frame(now) {
        if (token !== playToken) { g.remove(); return res(); }
        if (!playback.paused) t += (now - last) * playback.speed;
        last = now;
        const k = Math.min(1, t / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const p = path.getPointAtLength(rev ? len * (1 - e) : len * e);
        hist.unshift([p.x, p.y]); if (hist.length > 14) hist.pop();
        trail.forEach((c, i) => { const h = hist[Math.min(hist.length - 1, (i + 1) * 4)]; c.setAttribute("cx", r1(h[0])); c.setAttribute("cy", r1(h[1])); });
        const bob = Math.sin(k * Math.PI) * 6;
        body.setAttribute("transform", "translate(" + r1(p.x) + " " + r1(p.y - 4 - bob) + ")");
        if (tag) tag.setAttribute("transform", "translate(" + r1(p.x) + " " + r1(p.y - 4 - bob) + ")");
        if (k < 1) return requestAnimationFrame(frame);
        const ring = el("ellipse", { class: "ring", cx: r1(p.x), cy: r1(p.y), rx: 6, ry: 3, stroke: color }, S.L.p);
        const r0 = performance.now();
        (function grow(n) { const f = Math.min(1, (n - r0) / 480); ring.setAttribute("rx", r1(6 + f * 30)); ring.setAttribute("ry", r1(3 + f * 15)); ring.setAttribute("opacity", (1 - f).toFixed(2)); if (f < 1) requestAnimationFrame(grow); else ring.remove(); })(r0);
        const dst = S.items[rev ? it.a : it.b];
        if (dst && q[1] !== "err") { dst.g.classList.remove("rx"); void dst.g.getBoundingClientRect(); dst.g.classList.add("rx"); setTimeout(() => dst.g.classList.remove("rx"), 520); }
        if (dst && q[1] === "err") { dst.g.classList.remove("hit"); void dst.g.getBoundingClientRect(); dst.g.classList.add("hit"); setTimeout(() => dst.g.classList.remove("hit"), 520); }
        g.remove();
        wait(160, token).then(res);
      }
      requestAnimationFrame(frame);
    });
  }
  async function play(S, seq, onPacket) {
    const token = ++playToken;
    if (!seq.length || reduce) return;
    await wait(550, token);
    while (token === playToken) {
      for (let i = 0; i < seq.length; i++) {
        if (token !== playToken) return;
        if (onPacket) onPacket(i);
        await packet(S, seq[i], token);
      }
      if (onPacket) onPacket(-1);
      await wait(1000, token);
      if (!document.body.contains(S.svg)) return;
    }
  }
  function stop() { playToken++; }

  /* ---------- Appliquer une étape ---------- */
  const words = (s) => (s ? s.split(/\s+/).filter(Boolean) : []);
  function apply(S, st, opts) {
    opts = opts || {};
    const show = new Set(words(st.show)), hi = new Set(words(st.hi)), dim = new Set(words(st.dim)),
      ok = new Set(words(st.ok)), err = new Set(words(st.err)), bad = new Set(words(st.bad));
    const live = new Set((st.seq || []).map((q) => q[0]));
    const act = new Set();
    live.forEach((id) => { const e = S.items[id]; if (e && e.a) { act.add(e.a); act.add(e.b); } });
    const lab = st.lab || {};
    for (const id in S.items) {
      const it = S.items[id];
      [it.g, it.over].forEach((g) => {
        if (!g) return;
        const c = g.classList;
        c.toggle("off", !show.has(id)); c.toggle("dim", dim.has(id)); c.toggle("hi", hi.has(id));
        c.toggle("ok", ok.has(id)); c.toggle("err", err.has(id));
        c.toggle("live", live.has(id) && !bad.has(id)); c.toggle("bad", bad.has(id));
        c.toggle("act", act.has(id) && !err.has(id));
      });
      if (it.sub) it.sub.textContent = lab[id] != null ? lab[id] : it.def;
    }
    S.lastShow = [...show]; S.lastSmall = opts.still;
    fit(S, S.lastShow, opts.instant, opts.still);
    if (!opts.still) play(S, st.seq || [], opts.onPacket);
  }

  const refit = (S) => { if (S && S.lastShow) fit(S, S.lastShow, true, S.lastSmall); };
  return { build, apply, refit, stop, playback, PAL, GLYPH };
})();
