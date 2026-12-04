/* =====================================================================
   scenes.js — géométrie isométrique de chaque chapitre (auteur : Sohayb)
   Les identifiants sont ceux de content.js : le texte et les étapes
   restent là-bas, ici on dit seulement OÙ et COMMENT dessiner.
   Coordonnées au sol : +x vers le bas-droite, +y vers le haut-droite.
   Options : type (box | db | laptop), sx, sy, h, z, color, glyph, ghost, flat
   Zones (groupes) : { x0, x1, y0, y1 }
   edges : { id: [[x, y], …] } trajet explicite, ou { bend: "y" | "mid" }
   ===================================================================== */
const Z = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });

const ISO_SCENES = {
  /* 1 · Pourquoi Docker ------------------------------------------- */
  pourquoi: {
    gdev: Z(-3.5, 3.5, -3.5, 3.5), gsrv: Z(8.5, 15.5, -3.5, 3.5),
    app1: { x: 0, y: 0, sx: 3.6, sy: 3.6, h: 34, glyph: "file" },
    app2: { x: 12, y: 0, sx: 3.6, sy: 3.6, h: 34, glyph: "file" },
    box1: { x: 0, y: 0, sx: 4.6, sy: 4.6, h: 48 },
    box2: { x: 12, y: 0, sx: 4.6, sy: 4.6, h: 48 },
    /* VM : une pile lourde */
    gvm: Z(25, 35, -4, 4),
    vh: { x: 30, y: 0, sx: 8, sy: 5, h: 18, onFace: true },
    vy: { x: 30, y: 0, sx: 8, sy: 5, h: 18, z: 18, glyph: "chip" },
    vo1: { sideSub: false, x: 28, y: 0, sx: 3.8, sy: 5, h: 30, z: 36, glyph: "cpu" },
    vo2: { sideSub: false, x: 32, y: 0, sx: 3.8, sy: 5, h: 30, z: 36, glyph: "cpu" },
    va1: { sideSub: false, x: 28, y: 0, sx: 3.8, sy: 5, h: 22, z: 66, glyph: "file" },
    va2: { sideSub: false, x: 32, y: 0, sx: 3.8, sy: 5, h: 22, z: 66, glyph: "file" },
    /* Conteneurs : une pile fine */
    gct: Z(37.5, 50.5, -4.5, 4.5),
    ch: { x: 44, y: 0, sx: 11, sy: 5, h: 18, onFace: true },
    co: { x: 44, y: 0, sx: 11, sy: 5, h: 18, z: 18 },
    ce: { x: 44, y: 0, sx: 11, sy: 5, h: 18, z: 36, glyph: "gear" },
    ca: { sideSub: false, x: 40.4, y: 0, sx: 3.2, sy: 3.4, h: 28, z: 54 },
    cb: { sideSub: false, x: 44, y: 0, sx: 3.2, sy: 3.4, h: 28, z: 54 },
    cc: { sideSub: false, x: 47.6, y: 0, sx: 3.2, sy: 3.4, h: 28, z: 54 },
    /* Une image, trois conteneurs */
    img: { x: 58, y: 0, sx: 5, sy: 5, h: 30 },
    k1: { x: 68, y: 6, sx: 4.6, sy: 3.6, h: 34 },
    k2: { x: 68, y: 0, sx: 4.6, sy: 3.6, h: 34 },
    k3: { x: 68, y: -6, sx: 4.6, sy: 3.6, h: 34 },
    edges: { i1: { bend: "mid" }, i3: { bend: "mid" } }
  },

  /* 2 · Sous le capot ---------------------------------------------- */
  moteur: {
    ghost: Z(4.5, 29, -13, 13),
    cli: { x: 0, y: 0 },
    sock: { x: 8, y: 0, sx: 3, sy: 3, h: 22, glyph: "socket" },
    d: { x: 16, y: 0, glyph: "gear", h: 44 },
    run: { x: 25, y: 0, glyph: "cpu" },
    hub: { x: 16, y: 9, glyph: "cloud", h: 36 },
    cache: { x: 25, y: 9, r: 2, h: 40 },
    br: { x: 16, y: -9, sx: 4.6, sy: 3.6, h: 20 },
    ctr: { x: 25, y: -9, sx: 4.4, sy: 4.4, h: 42 }
  },

  /* 3 · Images & couches : la pile de couches en relief ------------ */
  images: {
    gimg: Z(-7.5, 7.5, -6, 6),
    l1: { x: 0, y: 0, sx: 9, sy: 6, h: 20, z: 0, onFace: true },
    l2: { x: 0, y: 0, sx: 9, sy: 6, h: 20, z: 20 },
    l3: { x: 0, y: 0, sx: 9, sy: 6, h: 20, z: 40 },
    l4: { x: 0, y: 0, sx: 9, sy: 6, h: 20, z: 60 },
    lm: { x: 0, y: 0, sx: 9, sy: 6, h: 16, z: 80 },
    rw: { x: 0, y: 0, sx: 9, sy: 6, h: 20, z: 96, color: "blue" },
    rw2: { x: 0, y: 12, sx: 7, sy: 4.4, h: 20, z: 96, color: "blue", sideSub: false },
    hub: { x: 0, y: -13, r: 2.4, h: 44 },
    edges: { sh: [[0, 12], [0, 0]], push: [[0, 0], [0, -13]] }
  },

  /* 4 · Cycle de vie : les états comme des socles ------------------- */
  cycle: {
    none: { x: 0, y: 0, sx: 4, sy: 4, h: 18, glyph: "ghost" },
    cr: { x: 8, y: 12, sx: 4.4, sy: 4.4, h: 26, glyph: "package" },
    up: { x: 18, y: 0, sx: 4.6, sy: 4.6, h: 34, color: "green", glyph: "play" },
    pa: { x: 27, y: 12, sx: 4.4, sy: 4.4, h: 26, glyph: "pause" },
    ex: { x: 18, y: -12, sx: 4.4, sy: 4.4, h: 26, glyph: "stop" },
    edges: {
      create: [[0, 0], [0, 12], [8, 12]],
      start: [[8, 12], [13, 12], [13, 0.9], [18, 0.9]],
      run: [[0, -0.9], [18, -0.9]],
      pause: [[18, 0], [27, 0], [27, 12]],
      unpause: [[27, 12], [19.2, 12], [19.2, 0]],
      stop: [[17, 0], [17, -12]],
      restart: [[19.2, -12], [19.2, 0]],
      rm: [[18, -12], [0, -12], [0, 0]]
    }
  },

  /* 5 · Volumes : la VM à gauche, le conteneur à droite ------------- */
  volumes: {
    gh: Z(-4, 4, -15, 15), gc: Z(11, 19, -25, 15),
    hdir: { x: 0, y: 10, sx: 4.4, sy: 5, h: 30, glyph: "folder" },
    hfile: { x: 0, y: 0, sx: 4.4, sy: 5, h: 30, glyph: "file" },
    hvol: { x: 0, y: -10, r: 2.2, h: 38 },
    chtml: { x: 15, y: 10, sx: 4.4, sy: 5.4, h: 34, glyph: "folder" },
    cconf: { x: 15, y: 0, sx: 4.4, sy: 5.4, h: 34, glyph: "file" },
    cdata: { x: 15, y: -10, sx: 4.4, sy: 5.4, h: 34, glyph: "database" },
    crw: { x: 15, y: -20, sx: 4.4, sy: 5, h: 22, glyph: "layers" }
  },

  /* 6 · Réseaux : deux quartiers, et les cas extrêmes --------------- */
  reseaux: {
    gbr: Z(-3, 11, -4, 12), gnet: Z(15, 31, -3, 13),
    ghost: Z(-3, 11, -16, -5), gnone: Z(15, 31, -16, -6),
    blb: { x: 1.5, y: 8.5, sx: 3.8, sy: 3.8, h: 36 },
    bw1: { x: 7.5, y: 8.5, sx: 3.8, sy: 3.8, h: 36 },
    bno: { x: 4.5, y: -1, sx: 9, sy: 2.4, h: 14 },
    dns: { x: 19, y: 10, r: 2, h: 34, glyph: "book" },
    nlb: { x: 19, y: 3, sx: 3.8, sy: 3.8, h: 36 },
    nw1: { x: 27.5, y: 6.5, sx: 3.8, sy: 3.8, h: 36 },
    nw2: { x: 27.5, y: -0.5, sx: 3.8, sy: 3.8, h: 36 },
    hh: { x: 4, y: -10.5, sx: 10, sy: 4, h: 24, glyph: "server" },
    nn: { x: 23, y: -11, sx: 10, sy: 4, h: 22, glyph: "ghost" },
    edges: {
      qd: [[19, 3], [19, 10]],
      n1: [[19, 3], [23.2, 3], [23.2, 6.5], [27.5, 6.5]],
      n2: [[19, 3], [23.2, 3], [23.2, -0.5], [27.5, -0.5]],
      x: [[7.5, 8.5], [13, 8.5], [13, 3], [19, 3]]
    }
  },

  /* 7 · Ports, NAT & socat : du Mac jusqu'aux workers ---------------- */
  nat: {
    gmac: Z(-3, 9.5, -3.5, 4), gvm: Z(11, 33, -10, 10), gnet: Z(18, 32, -9, 9),
    mac: { x: 0, y: 0 },
    so: { x: 6.5, y: 0, sx: 3.4, sy: 3.4, h: 26, glyph: "plug" },
    nat: { x: 14, y: 0, sx: 3.8, sy: 3.8, h: 30, glyph: "shield" },
    lb: { x: 21.5, y: 0, sx: 4, sy: 4, h: 40 },
    w1: { x: 29, y: 5.5, sx: 3.6, sy: 3.6, h: 38 },
    w2: { x: 29, y: -5.5, sx: 3.6, sy: 3.6, h: 38 },
    edges: { e4: { bend: "mid" }, e5: { bend: "mid" } }
  },

  /* 8 · Load balancer : le TP ---------------------------------------- */
  lb: {
    gnet: Z(4, 23, -10, 9),
    cl: { x: 0, y: 0 },
    cl2: { x: 5, y: 13 },
    lb: { x: 9, y: 0, sx: 4.4, sy: 4.4, h: 44 },
    w1: { x: 19, y: 5, sx: 4, sy: 4, h: 42 },
    w2: { x: 19, y: -5, sx: 4, sy: 4, h: 42 },
    conf: { x: 9, y: -7, sx: 4.4, sy: 3, h: 16, glyph: "file" },
    edges: { e1: { bend: "mid" }, e2: { bend: "mid" }, ef: [[9, -7], [9, 0]], ec2: [[5, 13], [9, 13], [9, 0]] }
  },

  /* 9 · Enquêter : la chaîne de tests, puis le trajet des logs ------- */
  enquete: {
    gm: Z(-3, 33, 2, 9), gl: Z(-3, 33, -13, -5),
    m1: { x: 0, y: 5.5, sx: 3.6, sy: 3.6, h: 34, glyph: "search" },
    m2: { x: 6, y: 5.5, sx: 3.6, sy: 3.6, h: 34, glyph: "log" },
    m3: { x: 12, y: 5.5, sx: 3.6, sy: 3.6, h: 34, glyph: "terminal" },
    m4: { x: 18, y: 5.5, sx: 3.6, sy: 3.6, h: 34, glyph: "network" },
    m5: { x: 24, y: 5.5, sx: 3.6, sy: 3.6, h: 34, glyph: "server" },
    m6: { x: 30, y: 5.5, type: "laptop" },
    p1: { x: 0, y: -9, sx: 3.6, sy: 3.6, h: 34, glyph: "container" },
    p2: { x: 7.5, y: -9, sx: 3.2, sy: 3.2, h: 22, glyph: "terminal" },
    p3: { x: 15, y: -9, sx: 3.6, sy: 3.6, h: 40, glyph: "gear" },
    p4: { x: 22.5, y: -9, r: 1.8, h: 34, glyph: "file" },
    p5: { x: 30, y: -9, type: "laptop" }
  }
};
