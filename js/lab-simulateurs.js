/* Docker pas à pas · © 2026 Sohayb · https://github.com/Sohayb05 */
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* =================== SIMULATEUR =================== */
  const NOTES = {
    rr: { t: "Chaque requête va au serveur suivant dans la liste : 1, 2, 1, 2… C'est ce que fait ta config telle quelle.", c: "upstream backend {\n    server worker-1:80;\n    server worker-2:80;\n}" },
    weight: { t: "worker-1 reçoit 3 requêtes pour 1 à worker-2. Utile si un serveur est plus puissant.", c: "upstream backend {\n    server worker-1:80 weight=3;\n    server worker-2:80;\n}" },
    least: { t: "Envoie au serveur qui a le moins de requêtes en cours. Coche « worker-2 répond lentement » puis curl × 10 : worker-1 prend plus de travail.", c: "upstream backend {\n    least_conn;\n    server worker-1:80;\n    server worker-2:80;\n}" },
    iphash: { t: "Un même client tombe toujours sur le même worker (utile pour garder une session). nginx ne regarde que les 3 premiers octets de l'IPv4 : 192.168.1.10 et 192.168.1.23 vont au même endroit.", c: "upstream backend {\n    ip_hash;\n    server worker-1:80;\n    server worker-2:80;\n}" }
  };
  NOTES.random = { t: "Tire deux workers au hasard et garde le moins occupé. Répartition imprévisible mais équilibrée sur beaucoup de requêtes.", c: "upstream backend {\n    random two least_conn;\n    server worker-1:80;\n    server worker-2:80;\n}" };
  NOTES.backup = { t: "worker-2 ne reçoit rien tant que worker-1 répond. Coche « Arrêter worker-1 » : tout bascule sur worker-2.", c: "upstream backend {\n    server worker-1:80;\n    server worker-2:80 backup;\n}" };
  const IPS = { "192.168.1.10": 1, "192.168.1.23": 1, "10.0.5.7": 2, "172.16.3.9": 2 };
  const ipList = Object.keys(IPS);
  const st = { rrIdx: 0, wrr: { 1: 0, 2: 0 }, active: { 1: 0, 2: 0 }, count: { 1: 0, 2: 0 }, n: 0 };
  const algo = $("#algo"), note = $("#algoNote"), log = $("#log");

  function renderNote() {
    const n = NOTES[algo.value];
    note.innerHTML = esc(n.t) + "<pre>" + esc(n.c) + "</pre>";
  }
  algo.addEventListener("change", renderNote);
  renderNote();

  const up = (w) => !$("#down" + w).checked;
  function setDown() {
    [1, 2].forEach((w) => $("#n" + w).classList.toggle("node-down", !up(w)));
  }
  $("#down1").addEventListener("change", setDown);
  $("#down2").addEventListener("change", setDown);

  function choose(ip) {
    const a = algo.value;
    if (a === "rr") { const w = (st.rrIdx % 2) + 1; st.rrIdx++; return w; }
    if (a === "weight") {
      const W = { 1: 3, 2: 1 };
      st.wrr[1] += W[1]; st.wrr[2] += W[2];
      const w = st.wrr[1] >= st.wrr[2] ? 1 : 2;
      st.wrr[w] -= 4; return w;
    }
    if (a === "least") {
      if (st.active[1] === st.active[2]) { const w = (st.rrIdx % 2) + 1; st.rrIdx++; return w; }
      return st.active[1] < st.active[2] ? 1 : 2;
    }
    if (a === "random") {
      if (st.active[1] === st.active[2]) return Math.random() < 0.5 ? 1 : 2;
      return st.active[1] < st.active[2] ? 1 : 2;
    }
    if (a === "backup") return up(1) ? 1 : 2;
    return IPS[ip];
  }

  function addLog(html, cls) {
    const d = document.createElement("div");
    if (cls) d.className = cls;
    d.innerHTML = html;
    log.appendChild(d);
    while (log.children.length > 60) log.removeChild(log.firstChild);
    log.scrollTop = log.scrollHeight;
  }

  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PATH = {
    in: [[164, 180], [340, 180]],
    1: [[500, 180], [580, 180], [580, 105], [660, 105]],
    2: [[500, 180], [580, 180], [580, 255], [660, 255]]
  };
  function animate(pts, color, ms) {
    return new Promise((res) => {
      if (reduce) { setTimeout(res, ms / 3); return; }
      const g = $("#packets");
      const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      c.setAttribute("r", "7"); c.setAttribute("fill", color); c.setAttribute("stroke", "var(--surface)"); c.setAttribute("stroke-width", "2");
      g.appendChild(c);
      const segs = []; let total = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]); segs.push(l); total += l; }
      const t0 = performance.now();
      function frame(t) {
        let p = Math.min(1, (t - t0) / ms), d = p * total, i = 0;
        while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
        const f = segs[i] ? d / segs[i] : 0;
        c.setAttribute("cx", pts[i][0] + (pts[i+1][0] - pts[i][0]) * f);
        c.setAttribute("cy", pts[i][1] + (pts[i+1][1] - pts[i][1]) * f);
        if (p < 1) requestAnimationFrame(frame); else { c.remove(); res(); }
      }
      requestAnimationFrame(frame);
    });
  }
  const rev = (a) => a.slice().reverse();
  const color = (w) => getComputedStyle(document.documentElement).getPropertyValue(w === 1 ? "--w1" : "--w2").trim();

  function updActive() { $("#a1").textContent = "actives : " + st.active[1]; $("#a2").textContent = "actives : " + st.active[2]; }

  async function request() {
    const id = ++st.n;
    const ip = algo.value === "iphash" ? ipList[Math.floor(Math.random() * ipList.length)] : "client";
    const who = ip === "client" ? "" : ip + " ";
    await animate(PATH.in, "var(--accent)", 380);
    if (!up(1) && !up(2)) {
      addLog("#" + id + " " + who + "→ 502 Bad Gateway (aucun worker joignable)", "le");
      await animate(rev(PATH.in), "var(--err)", 380);
      return;
    }
    let w = choose(ip);
    if (!up(w)) {
      const other = w === 1 ? 2 : 1;
      addLog("#" + id + " worker-" + w + " ne répond pas → nginx réessaie sur worker-" + other, "lc");
      w = other;
    }
    st.active[w]++; updActive();
    const dur = (w === 2 && $("#slow2").checked) ? 1900 : 520;
    await animate(PATH[w], color(w), 360);
    await new Promise((r) => setTimeout(r, dur - 360 > 0 ? dur - 360 : 0));
    await animate(rev(PATH[w]), color(w), 360);
    st.active[w]--; updActive();
    st.count[w]++;
    $("#c" + w).textContent = st.count[w];
    await animate(rev(PATH.in), color(w), 340);
    addLog("#" + id + " " + who + "→ worker-" + w + " · WELCOME TO WORKER-" + w, w === 1 ? "l1" : "l2");
  }
  $("#send1").addEventListener("click", () => { addLog("$ curl localhost:8080", "lc"); request(); });
  $("#send10").addEventListener("click", () => {
    addLog("$ for i in $(seq 10); do curl -s localhost:8080; done", "lc");
    for (let i = 0; i < 10; i++) setTimeout(request, i * 230);
  });
  $("#reset").addEventListener("click", () => {
    st.rrIdx = 0; st.wrr = { 1: 0, 2: 0 }; st.count = { 1: 0, 2: 0 }; st.n = 0;
    $("#c1").textContent = "0"; $("#c2").textContent = "0";
    log.innerHTML = '<div class="lc">$ curl localhost:8080   ← clique sur « curl × 1 »</div>';
  });

  /* =================== RÉSEAUX =================== */
  const NETS = [
    {
      id: "bridge", tab: "bridge par défaut",
      bname: "immeuble « bridge » (docker0)", sub: "172.17.0.0/16",
      analogy: "<b>Un immeuble avec des numéros de porte, mais sans annuaire.</b> Tu peux sonner au 172.17.0.3 si tu connais le numéro. Si tu demandes « où habite worker-1 ? », personne ne sait répondre.",
      apts: [["nginx-lb", "172.17.0.2"], ["worker-1", "172.17.0.3"], ["web-server", "172.17.0.4"]],
      dns: false,
      tests: [
        ["ping 172.17.0.3", "ok", "marche"],
        ["ping worker-1", "err", "bad address 'worker-1'"],
        ["proxy_pass vers worker-1", "err", "nginx refuse de démarrer : host not found in upstream"],
        ["accès depuis la VM", "info", "seulement via -p"]
      ],
      when: "C'est le réseau utilisé quand tu ne mets pas <code>--network</code>. Bien pour un conteneur seul, pas pour des conteneurs qui doivent se parler par leur nom.",
      cmd: "docker run -d --name worker-1 nginx:alpine\ndocker network inspect bridge"
    },
    {
      id: "perso", tab: "réseau perso (net-lb)",
      bname: "immeuble « net-lb »", sub: "probablement 172.18.0.0/16",
      analogy: "<b>Le même immeuble, avec un annuaire à l'entrée.</b> Docker tient à jour un petit serveur DNS (127.0.0.11) : chaque conteneur peut trouver les autres par leur nom (<code>--name</code>). C'est ce qui a débloqué ton TP.",
      apts: [["nginx-lb", "172.18.0.4"], ["worker-1", "172.18.0.2"], ["worker-2", "172.18.0.3"]],
      dns: true,
      tests: [
        ["ping worker-1", "ok", "marche, le nom est résolu"],
        ["proxy_pass vers worker-1", "ok", "nginx trouve worker-1:80 et worker-2:80"],
        ["joindre un conteneur du bridge par défaut", "err", "isolé : autre immeuble"],
        ["accès depuis la VM", "info", "seulement via -p (8080 pour le LB)"]
      ],
      when: "Le bon choix dès que plusieurs conteneurs travaillent ensemble. <code>docker compose</code> en crée un automatiquement. Astuce : <code>docker network connect net-lb nom</code> branche un conteneur déjà lancé, sans le recréer.",
      cmd: "docker network create net-lb\ndocker run -d --network net-lb --name worker-1 nginx:alpine\ndocker network inspect net-lb"
    },
    {
      id: "host", tab: "host",
      bname: "pas d'immeuble : la maison de la VM", sub: "même IP que la VM",
      analogy: "<b>Le conteneur habite directement dans la maison (la VM).</b> Il n'a pas d'appartement à lui : il partage les adresses et les ports de la VM. nginx écoute alors directement sur le port 80 de la VM.",
      apts: [["nginx", "IP de la VM"], ["—", ""], ["—", ""]],
      dns: null,
      tests: [
        ["curl localhost:80 sur la VM", "ok", "répond directement"],
        ["-p 8080:80", "info", "ignoré : il n'y a rien à rediriger"],
        ["deux conteneurs sur le port 80", "err", "conflit : un seul peut écouter sur un port"],
        ["isolation réseau", "err", "aucune"]
      ],
      when: "Pour des besoins de performance ou des outils réseau (supervision). À éviter pour ce TP : les deux workers voudraient le même port 80.",
      cmd: "docker run -d --network host --name web nginx:alpine\ncurl localhost:80"
    },
    {
      id: "none", tab: "none",
      bname: "une pièce fermée à clé", sub: "uniquement 127.0.0.1",
      analogy: "<b>Une pièce sans porte ni fenêtre.</b> Le conteneur n'a que son interface <code>lo</code> (127.0.0.1). Il ne parle à personne et personne ne lui parle.",
      apts: [["conteneur", "127.0.0.1"], ["—", ""], ["—", ""]],
      dns: null,
      tests: [
        ["ping 8.8.8.8", "err", "Network unreachable"],
        ["ping worker-1", "err", "aucun réseau"],
        ["-p 8080:80", "err", "inutile, aucune interface"],
        ["ip addr", "info", "affiche seulement lo"]
      ],
      when: "Pour un traitement qui ne doit surtout pas toucher au réseau (calcul sur des fichiers sensibles, par exemple).",
      cmd: "docker run --rm --network none alpine ip addr"
    }
  ];
  const netTabs = $("#netTabs"), netPanel = $("#netPanel");
  function renderNet(i) {
    const n = NETS[i];
    [...netTabs.children].forEach((b, j) => b.setAttribute("aria-selected", j === i ? "true" : "false"));
    const apts = n.apts.map((a) => '<div class="apt"><b>' + a[0] + '</b><span class="ip">' + a[1] + "</span></div>").join("");
    const dns = n.dns === true ? '<div class="annuaire">📒 annuaire DNS : worker-1 → 172.18.0.2, worker-2 → 172.18.0.3</div>'
      : n.dns === false ? '<div class="noannuaire">pas d\'annuaire : seules les IP fonctionnent</div>' : "";
    const tests = n.tests.map((t) => "<tr><td>" + t[0] + '</td><td><span class="pill ' + t[1] + '">' + (t[1] === "ok" ? "OK" : t[1] === "err" ? "NON" : "INFO") + "</span> " + t[2] + "</td></tr>").join("");
    netPanel.innerHTML =
      '<div><div class="building"><div class="bname"><span>' + n.bname + "</span><span>" + n.sub + '</span></div><div class="apts">' + apts + "</div>" + dns + "</div>" +
      '<pre class="term" style="margin-top:12px">' + n.cmd.split("\n").map((l) => '<span class="p">$</span> ' + esc(l)).join("\n") + "</pre></div>" +
      '<div><div class="analogy">' + n.analogy + '</div><table class="tests"><tbody>' + tests + '</tbody></table><p style="font-size:14px">' + n.when + "</p></div>";
  }
  NETS.forEach((n, i) => {
    const b = document.createElement("button");
    b.className = "tab"; b.type = "button"; b.setAttribute("role", "tab"); b.textContent = n.tab;
    b.addEventListener("click", () => renderNet(i));
    netTabs.appendChild(b);
  });
  renderNet(0);

  /* =================== CYCLE DE VIE =================== */
  let ls = "none", code = 0;
  const lifeTerm = $("#lifeTerm"), lifeExplain = $("#lifeExplain");
  let lines = [];
  const CMDS = ["docker run -d", "docker create", "docker start", "docker stop", "docker restart", "docker pause", "docker unpause", "docker kill", "docker rm", "docker rm -f"];
  const N = "web-server";
  function act(c) {
    let out = "", ok = true, ex = "";
    const exists = ls !== "none";
    const noSuch = "Error: No such container: " + N;
    switch (c) {
      case "docker run -d":
        if (exists) { ok = false; out = 'docker: Error response from daemon: Conflict. The container name "/' + N + '" is already in use.'; ex = "Un nom ne peut servir qu'une fois. Supprime l'ancien (<code>docker rm -f</code>) ou choisis un autre nom."; }
        else { ls = "running"; out = "3c9f1e…(ID du conteneur)"; ex = "<code>run</code> = <code>create</code> + <code>start</code>. Le conteneur tourne."; }
        break;
      case "docker create":
        if (exists) { ok = false; out = 'Error response from daemon: Conflict. The container name "/' + N + '" is already in use.'; ex = "Le nom est déjà pris."; }
        else { ls = "created"; out = "3c9f1e…"; ex = "Le conteneur existe (config, couche modifiable) mais aucun processus ne tourne."; }
        break;
      case "docker start":
        if (!exists) { ok = false; out = noSuch; ex = "Il faut d'abord le créer."; }
        else if (ls === "paused") { ok = false; out = "Error response from daemon: cannot start a paused container, try unpause instead"; ex = "Un conteneur en pause se reprend avec <code>unpause</code>."; }
        else { ls = "running"; out = N; ex = "Relancé avec la même configuration qu'au <code>run</code> (ports, volumes, réseau). Pour changer une option, il faut recréer le conteneur."; }
        break;
      case "docker stop":
        if (!exists) { ok = false; out = noSuch; }
        else { const was = ls; if (was === "running" || was === "paused") { ls = "exited"; code = 0; } out = N; ex = was === "running" || was === "paused" ? "SIGTERM : nginx s'arrête proprement. Code de sortie 0. Le conteneur existe toujours (<code>ps -a</code>)." : "Déjà arrêté : rien ne change."; }
        break;
      case "docker restart":
        if (!exists) { ok = false; out = noSuch; }
        else { ls = "running"; out = N; ex = "Stop puis start. Pratique après avoir changé un fichier de config monté."; }
        break;
      case "docker pause":
        if (ls !== "running") { ok = false; out = exists ? "Error response from daemon: Container " + N + " is not running" : noSuch; ex = "On ne peut mettre en pause qu'un conteneur qui tourne."; }
        else { ls = "paused"; out = N; ex = "Les processus sont gelés en mémoire (cgroup freezer). Le port reste ouvert mais plus rien ne répond."; }
        break;
      case "docker unpause":
        if (ls !== "paused") { ok = false; out = exists ? "Error response from daemon: Container " + N + " is not paused" : noSuch; }
        else { ls = "running"; out = N; ex = "Les processus reprennent exactement où ils étaient."; }
        break;
      case "docker kill":
        if (ls !== "running") { ok = false; out = exists ? "Error response from daemon: Cannot kill container: " + N + ": container is not running" : noSuch; }
        else { ls = "exited"; code = 137; out = N; ex = "SIGKILL immédiat, sans laisser nginx finir proprement. Code 137 = 128 + 9 (signal 9)."; }
        break;
      case "docker rm":
        if (!exists) { ok = false; out = noSuch; }
        else if (ls === "running" || ls === "paused") { ok = false; out = "Error response from daemon: cannot remove container \"/" + N + "\": container is running: stop the container before removing or force remove"; ex = "Sécurité : Docker refuse de supprimer un conteneur actif sans <code>-f</code>."; }
        else { ls = "none"; out = N; ex = "Supprimé, avec sa couche modifiable. L'image nginx:alpine reste. Les fichiers montés avec <code>-v</code> restent sur la VM."; }
        break;
      case "docker rm -f":
        if (!exists) { ok = false; out = noSuch; ex = "Docker ne trouve aucun conteneur de ce nom : rien à supprimer."; }
        else { ls = "none"; out = N; ex = "Arrêt forcé + suppression en une commande."; }
        break;
    }
    lines.push('<span class="p">$</span> ' + c + (c === "docker run -d" ? " --name " + N + " nginx:alpine" : c === "docker create" ? " --name " + N + " nginx:alpine" : " " + N));
    lines.push(ok ? out : '<span class="e">' + esc(out) + "</span>");
    lines = lines.slice(-8);
    lifeExplain.innerHTML = (ok ? '<span class="pill ok">OK</span> ' : '<span class="pill err">REFUSÉ</span> ') + (ex || "");
    renderLife();
  }
  function statusTxt() {
    return { created: "Created", running: "Up 4 seconds", paused: "Up 9 seconds (Paused)", exited: "Exited (" + code + ") 2 seconds ago" }[ls];
  }
  function renderLife() {
    document.querySelectorAll("#states .state").forEach((s) => s.classList.toggle("on", s.dataset.s === ls));
    const hdr = "CONTAINER ID   IMAGE          STATUS                       NAMES";
    const row = ls === "none" ? "" : "3c9f1e8a2b41   nginx:alpine   " + statusTxt().padEnd(29) + N;
    const ps = (ls === "running" || ls === "paused") ? row : "";
    lifeTerm.innerHTML = lines.join("\n") + (lines.length ? "\n\n" : "") +
      '<span class="c"># docker ps</span>\n' + hdr + (ps ? "\n" + '<span class="g">' + ps + "</span>" : "") +
      '\n\n<span class="c"># docker ps -a</span>\n' + hdr + (row ? "\n" + '<span class="y">' + row + "</span>" : "");
  }
  const lb = $("#lifeBtns");
  CMDS.forEach((c) => {
    const b = document.createElement("button");
    b.className = "btn"; b.type = "button"; b.textContent = c;
    b.addEventListener("click", () => act(c));
    lb.appendChild(b);
  });
  renderLife();

  /* =================== FICHIERS =================== */
  const FILES = [
    { tab: "lb/lb.conf", code:
`upstream backend {
    server worker-1:80;     # nom du conteneur = nom DNS sur net-lb
    server worker-2:80;
}

server {
    listen 80;

    location / {
        proxy_pass http://backend;           # "backend" = nom du bloc upstream
        proxy_set_header Host $host;          # optionnel : transmet l'en-tête d'origine
        proxy_set_header X-Real-IP $remote_addr;  # optionnel : vraie IP du client
    }
}`, note: "Le fichier remplace <code>/etc/nginx/conf.d/default.conf</code> dans le conteneur nginx-lb. Les deux lignes <code>proxy_set_header</code> ne sont pas obligatoires pour le TP, mais sans elles les workers voient toutes les requêtes venir de l'IP du LB." },
    { tab: "worker-1/index.html", code:
`<!doctype html>
<html>
  <body>
    <h1>WELCOME TO WORKER-1</h1>
  </body>
</html>`, note: "Même fichier dans <code>worker-2/</code> avec « WELCOME TO WORKER-2 ». La structure HTML exacte de ton fichier peut différer : l'important est que les deux pages se distinguent." },
    { tab: "docker-compose.yml", code:
`services:
  worker-1:
    image: nginx:alpine
    volumes:
      - ./worker-1:/usr/share/nginx/html:ro
    networks: [net-lb]

  worker-2:
    image: nginx:alpine
    volumes:
      - ./worker-2:/usr/share/nginx/html:ro
    networks: [net-lb]

  nginx-lb:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - ./lb/lb.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on: [worker-1, worker-2]   # démarre les workers avant le LB
    networks: [net-lb]

networks:
  net-lb: {}`, note: "À placer dans le dossier qui contient <code>lb/</code>, <code>worker-1/</code>, <code>worker-2/</code>. Puis <code>docker compose up -d</code>, <code>docker compose ps</code>, <code>docker compose logs nginx-lb</code>, <code>docker compose down</code>. Les chemins relatifs (<code>./</code>) remplacent <code>$(pwd)</code>. Compose crée le réseau tout seul : le nom de chaque service (worker-1, worker-2) devient un nom DNS, même si le conteneur s'appelle par exemple <code>tp-worker-1-1</code>." },
    { tab: "Tests curl", code:
`# 6 requêtes d'affilée : WORKER-1, WORKER-2, WORKER-1…
for i in $(seq 1 6); do curl -s localhost:8080 | grep -o 'WORKER-[12]'; done

# Compter la répartition sur 100 requêtes
for i in $(seq 1 100); do curl -s localhost:8080 | grep -o 'WORKER-[12]'; done | sort | uniq -c

# Panne d'un worker : le LB bascule sur l'autre
sudo docker stop worker-2
for i in $(seq 1 4); do curl -s localhost:8080 | grep -o 'WORKER-[12]'; done
sudo docker start worker-2

# Voir ce qui passe par le LB et par chaque worker
sudo docker logs -f nginx-lb
sudo docker logs worker-1 | tail

# Vérifier le réseau
sudo docker network inspect net-lb
sudo docker exec nginx-lb ping -c 2 worker-1`, note: "Si le navigateur semble toujours afficher la même page, c'est souvent le cache ou une connexion réutilisée (keep-alive). curl, lui, ouvre une nouvelle connexion à chaque fois. Quand un worker est arrêté, nginx le marque indisponible pendant 10 s (<code>max_fails=1 fail_timeout=10s</code> par défaut) et envoie tout à l'autre." }
  ];
  const fileTabs = $("#fileTabs"), filePanel = $("#filePanel");
  function renderFile(i) {
    const f = FILES[i];
    [...fileTabs.children].forEach((b, j) => b.setAttribute("aria-selected", j === i ? "true" : "false"));
    filePanel.innerHTML = '<div class="filebox"><button class="copy" type="button">Copier</button><pre class="term" id="fileCode">' + esc(f.code) + '</pre></div><p class="file-note">' + f.note + "</p>";
    const btn = filePanel.querySelector(".copy");
    btn.addEventListener("click", () => {
      const done = () => { btn.textContent = "Copié"; setTimeout(() => (btn.textContent = "Copier"), 1400); };
      try {
        navigator.clipboard.writeText(f.code).then(done, () => selectCode());
      } catch (e) { selectCode(); }
    });
  }
  function selectCode() {
    const el = $("#fileCode"); const r = document.createRange(); r.selectNodeContents(el);
    const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  FILES.forEach((f, i) => {
    const b = document.createElement("button");
    b.className = "tab"; b.type = "button"; b.setAttribute("role", "tab"); b.textContent = f.tab;
    b.addEventListener("click", () => renderFile(i));
    fileTabs.appendChild(b);
  });
  renderFile(0);

})();
