/* =====================================================================
   app.js — navigation, panneau de narration, accueil (auteur : Sohayb)
   Dépend de : content.js (CHAPTERS, TIPS), iso.js (ISO), scenes.js (ISO_SCENES)
   ===================================================================== */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const COL = { a: "#2f86ce", ok: "#3fa456", err: "#e5534b", w1: "#3f8f4e", w2: "#e8834d", lb: "#7c63d0" };
  const view = $("#view"), toc = $("#toc"), crumb = $("#crumb");
  const byId = {}; CHAPTERS.forEach((c) => (byId[c.id] = c));
  const total = CHAPTERS.reduce((n, c) => n + c.steps.length, 0);
  const playback = ISO.playback;
  const AUTHOR = "Sohayb", GITHUB = "https://github.com/Sohayb05", REPO = "https://github.com/Sohayb05/docker-pas-a-pas";
  /* Pastille de position dans l'en-tête */
  /* Rail des chapitres : un segment par chapitre, rempli selon l'avancement.
     cur = chapitre courant (ou null), si = étape courante, all = tout rempli */
  function rail(cur, si, all) {
    const segs = CHAPTERS.map((c) => {
      let f = 0;
      if (all) f = 1;
      else if (cur) f = c.n < cur.n ? 1 : c.n === cur.n ? (si + 1) / c.steps.length : 0;
      return '<a class="seg' + (cur && c.n === cur.n ? " on" : "") + (f === 1 ? " full" : "") + '" href="#' + c.id + '-1" style="flex:' + c.steps.length + '" title="' + c.n + ". " + esc(c.title) + '"><i style="width:' + (f * 100).toFixed(1) + '%"></i></a>';
    }).join("");
    const label = cur
      ? '<span class="rl-n">' + cur.n + '</span><span class="rl-t">' + esc(cur.title) + '</span><span class="rl-s">' + (si + 1) + " / " + cur.steps.length + "</span>"
      : all ? '<span class="rl-t">Cours terminé · bravo !</span>' : '<span class="rl-t">' + CHAPTERS.length + " chapitres · " + total + " étapes</span>";
    return '<div class="rail-l">' + label + '</div><div class="rail-s">' + segs + "</div>";
  }
  function setCrumb(html, pos) {
    crumb.innerHTML = html;
    const tp = $("#tbPos");
    if (tp) { tp.hidden = !pos; tp.textContent = pos || ""; }
  }
  const SIGN = '<span class="wm" aria-hidden="true">Docker pas à pas · <b>' + AUTHOR + "</b></span>";

  /* ---------- Widgets (labos existants déplacés dans la vue) ---------- */
  let mounted = null;
  function unmount() {
    if (mounted) { mounted.ph.parentNode.insertBefore(mounted.el, mounted.ph); mounted.ph.remove(); mounted = null; }
  }
  function mount(sel, into) {
    const e = document.querySelector(sel);
    if (!e) return;
    const ph = document.createComment("ph"); e.parentNode.insertBefore(ph, e);
    into.appendChild(e); mounted = { el: e, ph };
  }

  /* ---------- Sommaire ---------- */
  function renderToc(cur, si) {
    let h = '<a class="home' + (cur ? "" : " cur") + '" href="#accueil"><span class="ch-n">⌂</span>Accueil</a>';
    CHAPTERS.forEach((c) => {
      const on = cur && cur.id === c.id;
      h += '<div class="ch' + (on ? " cur" : "") + '"><a class="ch-link" href="#' + c.id + '-1"><span class="ch-n">' + c.n + "</span><span>" + c.title + '</span><span class="ch-count">' + c.steps.length + "</span></a>";
      if (on) h += '<ol class="ch-steps">' + c.steps.map((s, i) => '<li><a href="#' + c.id + "-" + (i + 1) + '" class="' + (i === si ? "cur" : "") + '">' + (i + 1) + ". " + s.t + (s.widget ? '<span class="w">labo</span>' : "") + "</a></li>").join("") + "</ol>";
      h += "</div>";
    });
    h += '<a class="home' + (cur === "apropos" ? " cur" : "") + '" href="#apropos" style="margin-top:10px"><span class="ch-n">S</span>À propos de l\'auteur</a>';
    h += '<div class="credit"><b>Sohayb</b>a conçu et construit ce cours interactif.</div>';
    toc.innerHTML = h;
    toc.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  }

  /* ---------- Scènes (une par chapitre, réutilisée d'une étape à l'autre) ---------- */
  const cache = {};
  function sceneFor(c) {
    if (!cache[c.id]) cache[c.id] = ISO.build(c.scene, ISO_SCENES[c.id] || {});
    return cache[c.id];
  }
  const legend =
    '<div class="legend"><span><i class="pk-dot"></i>paquet en transit</span><span><i class="sw hi"></i>en jeu</span><span><i class="sw ok"></i>ça marche</span><span><i class="sw err"></i>en panne</span></div>';

  const cmdBlock = (c) => COMMANDES.render(c);
  function togglePause() {
    playback.paused = !playback.paused;
    const pz = $("#pauseBtn"); if (pz) { pz.setAttribute("aria-pressed", playback.paused); pz.textContent = playback.paused ? "▶ Lecture" : "❚❚ Pause"; }
  }

  /* ---------- Téléphone : glisser sur la maquette pour changer d'étape ---------- */
  let curS = null;
  function swipe(el, prev, next) {
    if (!el) return;
    let x0 = 0, y0 = 0, t0 = 0;
    el.addEventListener("touchstart", (e) => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); }, { passive: true });
    el.addEventListener("touchend", (e) => {
      const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if (Date.now() - t0 < 600 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) location.hash = (dx < 0 ? next : prev).slice(1);
    }, { passive: true });
  }
  let rz = null;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (curS && curS.svg.isConnected) ISO.refit(curS); }, 150); });

  /* ---------- Vue étape ---------- */
  function renderStep(c, si) {
    const st = c.steps[si];
    unmount(); ISO.stop();
    const isW = !!st.widget;
    const prev = si > 0 ? "#" + c.id + "-" + si : (c.n > 1 ? "#" + CHAPTERS[c.n - 2].id + "-" + CHAPTERS[c.n - 2].steps.length : "#accueil");
    const nextC = CHAPTERS[c.n];
    const next = si < c.steps.length - 1 ? "#" + c.id + "-" + (si + 2) : (nextC ? "#" + nextC.id + "-1" : "#fin");
    const nextLabel = si < c.steps.length - 1 ? "Suivant" : (nextC ? "Chapitre " + nextC.n : "Terminer");
    const dots = c.steps.map((s, i) => '<a href="#' + c.id + "-" + (i + 1) + '" class="' + (i === si ? "cur" : i < si ? "done" : "") + '" title="' + esc(s.t) + '" aria-label="Étape ' + (i + 1) + " : " + esc(s.t) + '">' + (s.widget ? "⚙" : i + 1) + "</a>").join("");
    const tip = TIPS[c.id + "-" + (si + 1)];
    const call = tip ? '<div class="callout ' + tip[0] + '"><b class="k">' + (tip[0] === "warn" ? "Piège" : "À retenir") + "</b>" + tip[1] + "</div>" : "";
    const nm = (id) => { const n = c.scene.nodes.find((x) => x.id === id) || c.scene.groups.find((x) => x.id === id); return n ? (n.t || n.label) : id; };
    const seq = st.seq || [];
    const flow = !isW && seq.length ? '<div class="flow"><h4>Ce qui circule</h4><ol>' + seq.map((q) => {
      const e = c.scene.edges.find((x) => x.id === q[0]); if (!e) return "";
      const from = nm(q[3] ? e.b : e.a), to = nm(q[3] ? e.a : e.b);
      return '<li><i style="background:' + (COL[q[1]] || COL.a) + '"></i><span><span class="r">' + esc(from) + " → " + esc(to) + "</span>" + (q[2] ? " <em>· " + esc(q[2]) + "</em>" : "") + "</span></li>";
    }).join("") + "</ol></div>" : "";
    let gi = si + 1; for (const x of CHAPTERS) { if (x === c) break; gi += x.steps.length; }
    const pb = $("#progBar"); if (pb) pb.style.width = (gi / total * 100).toFixed(1) + "%";

    const narr = '<div class="narr"><div class="meta"><span>Chapitre ' + c.n + " · " + c.title + "</span><span>" + (si + 1) + " / " + c.steps.length + '</span></div><h2>' + st.t + '</h2><div class="txt">' + st.h + "</div>" + call + flow + (st.cmd ? cmdBlock(st.cmd) : "") +
      '<div class="dots">' + dots + '</div><div class="pn"><a class="btn" href="' + prev + '">← Précédent</a><a class="btn primary" href="' + next + '">' + nextLabel + ' →</a></div><div class="kbd">Flèches <kbd>←</kbd> <kbd>→</kbd> pour naviguer · <kbd>Espace</kbd> pause</div><div class="kbd touch">Glisse la maquette vers la gauche ou la droite pour changer d\'étape</div></div>';

    const mnav = '<nav class="mnav" aria-label="Navigation entre les étapes"><a class="btn" href="' + prev + '" aria-label="Étape précédente">←</a><div class="mnav-mid"><b>' + (si + 1) + " / " + c.steps.length + "</b><span>" + esc(c.title) + '</span></div><a class="btn primary" href="' + next + '">' + nextLabel + " →</a></nav>";
    if (isW) {
      view.innerHTML = '<div class="stepview widget">' + narr + '<div class="wmount" id="wmount"></div></div>' + mnav;
      mount(st.widget, $("#wmount"));
    } else {
      const ctl = seq.length ? '<div class="stage-ctl"><button class="btn" type="button" id="pauseBtn" aria-pressed="' + playback.paused + '">' + (playback.paused ? "▶ Lecture" : "❚❚ Pause") + '</button><button class="btn" type="button" id="speedBtn" title="Vitesse des paquets">' + playback.speed + '×</button><button class="btn" type="button" id="replay">↺ Rejouer</button></div>' : "";
      view.innerHTML = '<div class="stepview"><div class="stage iso-stage"><span class="stage-tag">Schéma ' + c.n + "." + (si + 1) + "</span>" + ctl + '<div class="iso-box">' + SIGN + '</div>' + legend + "</div>" + narr + "</div>" + mnav;
      const S = sceneFor(c);
      curS = S;
      swipe($(".iso-stage", view), prev, next);
      const fresh = !S.svg.isConnected && !S.vb;
      $(".iso-box", view).appendChild(S.svg);
      const onPacket = (i) => document.querySelectorAll(".flow li").forEach((li, j) => li.classList.toggle("now", j === i));
      requestAnimationFrame(() => ISO.apply(S, st, { onPacket, instant: fresh }));
      const rp = $("#replay"); if (rp) rp.addEventListener("click", () => ISO.apply(S, st, { onPacket }));
      const pz = $("#pauseBtn"); if (pz) pz.addEventListener("click", togglePause);
      const sp = $("#speedBtn"); if (sp) sp.addEventListener("click", () => { const v = [0.5, 1, 2]; playback.speed = v[(v.indexOf(playback.speed) + 1) % v.length]; sp.textContent = playback.speed + "×"; });
    }
    setCrumb(rail(c, si), c.n + " · " + (si + 1) + "/" + c.steps.length);
    document.title = st.t + " · Docker pas à pas · Sohayb";
    renderToc(c, si);
  }

  /* ---------- Accueil ---------- */
  function richest(c) { /* l'étape la plus fournie : sert d'illustration de la carte */
    let best = null, n = -1;
    c.steps.forEach((s) => { if (!s.widget && s.show) { const k = s.show.split(/\s+/).length - (s.dim ? s.dim.split(/\s+/).length : 0); if (k > n) { n = k; best = s; } } });
    return best;
  }
  function renderHome() {
    unmount(); ISO.stop();
    const pb = $("#progBar"); if (pb) pb.style.width = "0";
    view.innerHTML =
      '<section class="hero2"><div class="hero2-txt">' +
      '<p class="kick"><span class="dot"></span>Cours interactif gratuit · en français</p>' +
      '<h1>Comprends Docker <span class="nl">en le <em>voyant</em> tourner.</span></h1>' +
      '<p class="lede">Une idée par étape, une maquette 3D animée pour chaque idée : conteneurs, images, réseaux, NAT, puis un vrai load balancer nginx.</p>' +
      '<div class="cta"><a class="btn primary big" href="#pourquoi-1">Commencer le cours →</a><a class="btn big" href="#lb-3">Voir les 7 algos de load balancing</a></div>' +
      '<div class="stats"><div><b>' + CHAPTERS.length + '</b><span>chapitres</span></div><div><b>' + total + '</b><span>étapes animées</span></div><div><b>7</b><span>algos de load balancing</span></div></div>' +
      '</div><div class="hero2-art"><div class="stage iso-stage hero-stage"><div class="iso-box" id="homeStage">' + SIGN + '</div><span class="live"><i></i>en direct · nginx répartit les requêtes</span></div></div></section>' +
      '<a class="byline" href="#apropos"><span class="av">S</span><span>Un cours conçu, écrit et construit par <b>' + AUTHOR + '</b></span><span class="go">À propos →</span></a>' +
      '<h2 class="home-h">Les chapitres</h2><div class="chapters">' +
      CHAPTERS.map((c) => '<a class="chap" href="#' + c.id + '-1"><div class="thumb" data-ch="' + c.id + '"></div><div class="top"><span class="num">' + String(c.n).padStart(2, "0") + '</span><span class="cnt">' + c.steps.length + " étapes</span></div><b>" + c.title + "</b><p>" + c.blurb + '</p><div class="tags">' + c.tags.map((t) => "<span>" + esc(t) + "</span>").join("") + "</div></a>").join("") +
      '</div><p class="foot">Conçu et construit par <b>Sohayb</b>. Cours construit à partir d\'un vrai TP Docker (nginx:alpine, load balancer, VM Ubuntu sur Mac). Les adresses IP, versions et messages d\'erreur sont des exemples typiques : ils peuvent légèrement différer sur ta machine.</p>';
    const lb = byId.lb;
    const S = ISO.build(lb.scene, ISO_SCENES.lb);
    $("#homeStage").appendChild(S.svg);
    requestAnimationFrame(() => ISO.apply(S, lb.steps[2], { instant: true }));
    /* vignettes : une maquette figée par chapitre */
    view.querySelectorAll(".thumb").forEach((t) => {
      const c = byId[t.dataset.ch], st = richest(c);
      if (!st) return;
      const T = ISO.build(c.scene, ISO_SCENES[c.id] || {});
      t.appendChild(T.svg);
      ISO.apply(T, Object.assign({}, st, { seq: [] }), { instant: true, still: true });
    });
    setCrumb(rail(null, -1), "");
    document.title = "Docker pas à pas · par Sohayb";
    renderToc(null, -1);
  }

  /* ---------- À propos ---------- */
  function renderAbout() {
    unmount(); ISO.stop();
    const pb = $("#progBar"); if (pb) pb.style.width = "0";
    view.innerHTML =
      '<div class="page about"><div class="about-head"><span class="av big">S</span><div><p class="eyebrow">À propos de l\'auteur</p><h1>' + AUTHOR + "</h1>" +
      '<p class="lede">J\'ai conçu, écrit et construit <b>Docker pas à pas</b> : un cours où chaque idée est une petite maquette 3D qu\'on fait avancer étape par étape.</p>' +
      '<div class="cta"><a class="btn primary" href="' + GITHUB + '" target="_blank" rel="noopener">Mon GitHub →</a><a class="btn" href="' + REPO + '" target="_blank" rel="noopener">Le code du cours</a></div></div></div>' +
      '<div class="about-grid">' +
      '<div class="card"><h3>Pourquoi ce cours</h3><p>Le cours est parti d\'un vrai TP : une VM Ubuntu, trois conteneurs nginx, un load balancer, et toutes les erreurs qu\'on rencontre en chemin. Je voulais <b>voir</b> ce qui se passe entre les machines au lieu de seulement lire des commandes.</p></div>' +
      '<div class="card"><h3>Ce qu\'il contient</h3><ul><li>' + CHAPTERS.length + " chapitres et " + total + ' étapes</li><li>des maquettes isométriques animées, dessinées par un moteur maison</li><li>les 7 algorithmes de load balancing de nginx en démo</li><li>chaque commande expliquée option par option</li><li>des simulateurs : cache de build, cycle de vie, load balancer</li></ul></div>' +
      '<div class="card"><h3>Comment il est fait</h3><p>HTML, CSS et JavaScript, sans framework ni dépendance. Les schémas sont du SVG calculé à la volée : projection isométrique, machines, câbles, paquets et caméra.</p><p>Le code est ouvert : réutilise-le librement, en citant l\'auteur (voir la licence).</p></div>' +
      "</div><p class=\"foot\">© " + new Date().getFullYear() + " " + AUTHOR + " · Docker pas à pas</p></div>";
    setCrumb(rail(null, -1), "");
    document.title = "À propos · Docker pas à pas · " + AUTHOR;
    renderToc("apropos", -1);
  }

  /* ---------- Fin du cours ---------- */
  function renderEnd() {
    unmount(); ISO.stop();
    const pb = $("#progBar"); if (pb) pb.style.width = "100%";
    view.innerHTML =
      '<div class="page end"><div class="end-card"><p class="eyebrow">Cours terminé</p><h1>Bravo, tu as fini <em>Docker pas à pas</em> !</h1>' +
      '<p class="lede">' + CHAPTERS.length + " chapitres, " + total + ' étapes : des conteneurs jusqu\'au load balancer, et la méthode pour enquêter quand ça casse.</p>' +
      '<div class="end-list">' + CHAPTERS.map((c) => '<a href="#' + c.id + '-1"><span>' + String(c.n).padStart(2, "0") + "</span>" + c.title + " ✓</a>").join("") + "</div>" +
      '<div class="end-sign"><span class="av">S</span><div>Un cours conçu et construit par <b>' + AUTHOR + '</b><br><a href="' + REPO + '" target="_blank" rel="noopener">github.com/Sohayb05/docker-pas-a-pas</a></div></div>' +
      '<div class="cta"><a class="btn primary" href="#enquete-' + CHAPTERS[CHAPTERS.length - 1].steps.length + '">Revoir l\'aide-mémoire</a><a class="btn" href="#pourquoi-1">Recommencer</a><a class="btn" href="#apropos">À propos de l\'auteur</a></div></div></div>';
    setCrumb(rail(null, -1, true), "Terminé ✓");
    document.title = "Cours terminé · Docker pas à pas · " + AUTHOR;
    renderToc(null, -1);
  }

  /* ---------- Routage ---------- */
  function route() {
    const h = (location.hash || "").slice(1);
    const m = h.match(/^([a-z]+)-(\d+)$/);
    if (m && byId[m[1]]) {
      const c = byId[m[1]], i = Math.min(Math.max(1, +m[2]), c.steps.length) - 1;
      renderStep(c, i);
    } else if (h === "apropos") renderAbout();
    else if (h === "fin") renderEnd();
    else renderHome();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === " " && $("#pauseBtn") && !(t && (t.tagName === "BUTTON" || t.tagName === "A"))) { e.preventDefault(); togglePause(); return; }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const a = view.querySelectorAll(".pn a");
      if (!a.length) { if (e.key === "ArrowRight") location.hash = "pourquoi-1"; return; }
      const target = a[e.key === "ArrowRight" ? 1 : 0];
      if (target) { e.preventDefault(); location.hash = target.getAttribute("href").slice(1); }
    }
  });

  /* ---------- Menu mobile ---------- */
  const menuBtn = $("#menuBtn"), scrim = $("#scrim");
  function closeMenu() { toc.classList.remove("open"); scrim.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", () => {
    const open = !toc.classList.contains("open");
    toc.classList.toggle("open", open); scrim.hidden = !open; menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  scrim.addEventListener("click", closeMenu);

  route();

  /* Signature pour les curieux qui ouvrent la console */
  console.log("%c Docker pas à pas %c conçu et construit par " + AUTHOR + " · " + REPO, "background:#1f63a0;color:#fff;font-weight:700;padding:4px 8px;border-radius:4px 0 0 4px", "background:#1d1b18;color:#f1e8db;padding:4px 8px;border-radius:0 4px 4px 0");
})();
