/* Docker pas à pas · © 2026 Sohayb · https://github.com/Sohayb05 */
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ===== Thème ===== */
  const themeBtn = $("#themeBtn");
  const MODES = ["auto", "light", "dark"], LABEL = { auto: "automatique", light: "clair", dark: "sombre" };
  let mode = "auto";
  try { mode = localStorage.getItem("docker-cours-theme") || "auto"; } catch (e) {}
  function applyTheme() {
    if (mode === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", mode);
    const ICON = {
      auto: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>',
      light: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
      dark: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/></svg>'
    };
    themeBtn.innerHTML = ICON[mode];
    themeBtn.title = "Thème : " + LABEL[mode] + " (clic pour changer)";
    themeBtn.setAttribute("aria-label", "Thème : " + LABEL[mode]);
  }
  themeBtn.addEventListener("click", () => {
    mode = MODES[(MODES.indexOf(mode) + 1) % 3];
    try { localStorage.setItem("docker-cours-theme", mode); } catch (e) {}
    applyTheme();
  });
  applyTheme();

  /* ===== Navigation active ===== */
  const links = [...document.querySelectorAll("#nav a")];
  const byId = {}; links.forEach((a) => (byId[a.getAttribute("href").slice(1)] = a));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (e.isIntersecting && byId[e.target.id]) {
          links.forEach((l) => l.classList.remove("active"));
          const a = byId[e.target.id]; a.classList.add("active");
          if (window.matchMedia("(max-width: 960px)").matches) {
            const nav = $("#nav"); nav.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
          }
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
  }

  /* ===== docker run, étape par étape ===== */
  const RUN = [
    ["Le client parle au daemon", "La commande <code>docker</code> transforme ta ligne en requête API et l'envoie à <code>dockerd</code> par le socket <code>/var/run/docker.sock</code>. C'est le daemon qui fait tout le travail."],
    ["L'image est-elle là ?", "dockerd cherche <code>nginx:alpine</code> dans les images locales (<code>docker image ls</code>). Si elle manque, il la télécharge depuis Docker Hub, couche par couche : <code>Unable to find image 'nginx:alpine' locally … Pull complete</code>."],
    ["Création du conteneur", "Docker empile une <b>couche modifiable</b> vide au-dessus des couches de l'image, enregistre la config (nom <code>web</code>, ports, volumes) et donne un ID. À ce stade le conteneur est « Created » : rien ne tourne encore."],
    ["Montage du volume", "Le dossier <code>./site</code> de l'hôte est monté par-dessus <code>/usr/share/nginx/html</code>. Dans le conteneur, ce chemin montre désormais tes fichiers, pas ceux de l'image."],
    ["Branchement réseau", "Pas de <code>--network</code> : le conteneur reçoit une interface virtuelle branchée sur le bridge par défaut (<code>docker0</code>) et une IP en 172.17.0.x. Pour <code>-p 8080:80</code>, Docker ajoute une règle NAT sur l'hôte : tout ce qui arrive sur 8080 part vers 172.17.0.x:80."],
    ["Démarrage du processus", "runc crée les namespaces et les cgroups, puis lance la commande de l'image (<code>CMD</code>) : <code>nginx -g 'daemon off;'</code>. Ce processus a le PID 1 dans le conteneur : s'il s'arrête, le conteneur s'arrête."],
    ["Retour au terminal", "Grâce à <code>-d</code>, Docker te rend la main et affiche l'ID complet du conteneur. Sans <code>-d</code>, ton terminal resterait attaché aux logs de nginx. Vérifie : <code>docker ps</code> puis <code>curl localhost:8080</code>."]
  ];
  let ri = 0;
  const runBar = $("#runBar");
  runBar.innerHTML = RUN.map(() => "<i></i>").join("");
  function renderRun() {
    [...runBar.children].forEach((b, j) => b.classList.toggle("on", j <= ri));
    $("#runExplain").innerHTML = "<b>" + (ri + 1) + ". " + RUN[ri][0] + "</b><br>" + RUN[ri][1];
    $("#runProg").textContent = "étape " + (ri + 1) + " / " + RUN.length;
    $("#runPrev").disabled = ri === 0; $("#runNext").disabled = ri === RUN.length - 1;
  }
  $("#runPrev").addEventListener("click", () => { if (ri > 0) { ri--; renderRun(); } });
  $("#runNext").addEventListener("click", () => { if (ri < RUN.length - 1) { ri++; renderRun(); } });
  renderRun();

  /* ===== Dockerfile & cache ===== */
  const DF = [
    { k: "FROM", a: " nginx:alpine", t: "base", size: "48 Mo", d: "Point de départ : on hérite de toutes les couches de l'image nginx:alpine. Chaque Dockerfile commence par un FROM." },
    { k: "LABEL", a: ' maintainer="moi"', t: "meta", size: "0 o", d: "Métadonnée (auteur, version…). Ne crée pas de fichiers, donc pas de vraie couche." },
    { k: "RUN", a: " apk add --no-cache curl", t: "layer", size: "≈ 3 Mo", d: "Exécute une commande pendant la construction et enregistre les fichiers créés dans une nouvelle couche. <code>--no-cache</code> évite de garder l'index apk dans l'image.", dep: null },
    { k: "COPY", a: " nginx.conf /etc/nginx/conf.d/default.conf", t: "layer", size: "≈ 1 Ko", d: "Copie un fichier du dossier de build dans l'image. Docker calcule une empreinte du fichier : s'il change, la couche est refaite.", dep: "conf" },
    { k: "COPY", a: " site/ /usr/share/nginx/html/", t: "layer", size: "≈ 20 Ko", d: "Copie ton site. C'est ce qui change le plus souvent, donc on le met en dernier pour profiter du cache au-dessus.", dep: "html" },
    { k: "EXPOSE", a: " 80", t: "meta", size: "0 o", d: "Documente le port utilisé. N'ouvre rien : il faudra toujours <code>-p 8080:80</code> au <code>docker run</code>." },
    { k: "CMD", a: ' ["nginx", "-g", "daemon off;"]', t: "meta", size: "0 o", d: "Commande lancée au démarrage du conteneur. <code>daemon off;</code> garde nginx au premier plan pour que le conteneur reste en vie." }
  ];
  let dfSel = 0, dfMode = "first";
  function dfStatus(i) {
    const L = DF[i];
    if (L.t === "meta") return "meta";
    if (dfMode === "first") return "run";
    if (dfMode === "again") return "cached";
    const changed = DF.findIndex((x) => x.dep === dfMode);
    return i >= changed ? "run" : "cached";
  }
  function renderDf() {
    $("#df").innerHTML = DF.map((L, i) => {
      const s = dfStatus(i);
      const tag = s === "meta" ? '<span class="tag meta">métadonnée</span>' : s === "cached" ? '<span class="tag cached">CACHED</span>' : '<span class="tag run">exécutée</span>';
      return '<button type="button" data-i="' + i + '" class="' + (i === dfSel ? "sel" : "") + '"><span class="ln">' + (i + 1) + '</span><span><span class="kw">' + L.k + "</span>" + esc(L.a) + "</span>" + tag + "</button>";
    }).join("");
    $("#df").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { dfSel = +b.dataset.i; renderDf(); }));
    const L = DF[dfSel];
    $("#dfExplain").innerHTML = "<b>" + L.k + "</b> · couche : " + L.size + "<br>" + L.d;
    const steps = DF.map((x, i) => ({ x, i })).filter((o) => o.x.t !== "meta");
    let n = 0;
    const out = ['<span class="p">$</span> docker build -t mon-site:1.0 .'];
    steps.forEach((o) => {
      n++;
      const s = dfStatus(o.i);
      const line = "[" + n + "/" + steps.length + "] " + o.x.k + esc(o.x.a);
      out.push(s === "cached" || (o.x.t === "base" && dfMode !== "first") ? '<span class="g">=&gt; CACHED ' + line + "</span>" : '<span class="y">=&gt; ' + line + "</span>");
    });
    out.push('<span class="c">=&gt; naming to docker.io/library/mon-site:1.0</span>');
    $("#dfOut").innerHTML = out.join("\n");
  }
  $("#dfFirst").addEventListener("click", () => { dfMode = "first"; renderDf(); });
  $("#dfHtml").addEventListener("click", () => { dfMode = "html"; dfSel = 4; renderDf(); });
  $("#dfConf").addEventListener("click", () => { dfMode = "conf"; dfSel = 3; renderDf(); });
  $("#dfAgain").addEventListener("click", () => { dfMode = "again"; renderDf(); });
  renderDf();

  /* ===== Arbre de diagnostic ===== */
  const T = {
    start: { q: "Le conteneur apparaît-il dans docker ps ?", h: "<code>docker ps</code> (sans <code>-a</code>) ne montre que les conteneurs qui tournent.", a: [["Oui, il est « Up »", "resp"], ["Non", "psa"]] },
    psa: { q: "Apparaît-il dans docker ps -a ?", h: "<code>docker ps -a</code> montre aussi les conteneurs arrêtés.", a: [["Oui, il est arrêté ou redémarre", "status"], ["Non, il n'existe pas", "never"]] },
    status: { q: "Que dit la colonne STATUS ?", h: "Le code entre parenthèses est le code de sortie du processus principal.", a: [["Exited (0)", "exit0"], ["Exited (1) ou autre", "exit1"], ["Exited (137)", "exit137"], ["Restarting", "restart"]] },
    resp: { q: "Le service répond-il à l'intérieur du conteneur ?", h: "On teste sans passer par le réseau : <code>docker exec nginx-lb wget -qO- http://localhost</code>", a: [["Oui", "host"], ["Non", "app"]] },
    host: { q: "Répond-il depuis l'hôte, par le port publié ?", h: "<code>curl -v localhost:8080</code> sur la machine qui fait tourner Docker.", a: [["Oui", "other"], ["Non", "port"]] },
    other: { q: "Où est le problème alors ?", h: "Le conteneur fonctionne et il est joignable sur l'hôte.", a: [["Entre deux conteneurs", "dns"], ["Depuis mon Mac / l'extérieur", "ext"], ["Il répond, mais mal (502, 404…)", "http"]] },
    never: { leaf: "La création a échoué", p: "Le <code>docker run</code> s'est arrêté avant de créer le conteneur. Relis le message juste après ta commande.", ul: ["<code>requires at least 1 argument</code> : l'image manque à la fin.", "<code>Unable to find image … pull access denied</code> : nom d'image ou tag faux, ou image privée (<code>docker login</code>).", "<code>Conflict. The container name is already in use</code> : <code>docker rm -f nom</code> ou autre nom.", "<code>port is already allocated</code> : un autre conteneur utilise déjà ce port hôte."], c: "docker run … 2>&1 | tail -5\ndocker ps -a --filter name=nginx-lb" },
    exit0: { leaf: "Le processus a fini normalement", p: "Code 0 = « terminé sans erreur ». Un conteneur vit tant que son processus principal vit.", ul: ["Image sans service (<code>ubuntu</code>, <code>alpine</code>) lancée sans commande : elle exécute un shell qui se ferme tout de suite.", "Programme lancé en arrière-plan dans le conteneur (nginx sans <code>daemon off;</code>) : PID 1 rend la main et le conteneur s'arrête.", "Pour garder un conteneur de test vivant : <code>docker run -d alpine sleep infinity</code>."], c: "docker logs nom\ndocker inspect -f '{{.Config.Cmd}} {{.Config.Entrypoint}}' nom" },
    exit1: { leaf: "L'application a planté au démarrage", p: "La réponse est presque toujours dans les logs.", ul: ["nginx : <code>[emerg]</code> = config invalide (directive inconnue, <code>host not found in upstream</code>).", "Fichier de config monté au mauvais endroit ou chemin source relatif (utilise <code>$(pwd)</code>).", "Tester la config sans lancer le service : <code>docker run --rm -v …:/etc/nginx/conf.d/default.conf nginx:alpine nginx -t</code>."], c: "docker logs --tail 30 nom\ndocker inspect -f '{{.State.ExitCode}} {{.State.Error}}' nom" },
    exit137: { leaf: "Le processus a été tué (SIGKILL)", p: "137 = 128 + 9 (signal 9). Soit quelqu'un a fait <code>docker kill</code> / <code>stop</code> qui a expiré, soit le noyau l'a tué faute de mémoire.", ul: ["Vérifier <code>OOMKilled</code> dans inspect.", "Si <code>true</code> : augmenter <code>--memory</code> ou corriger l'application.", "<code>docker events</code> montre un événement <code>oom</code>."], c: "docker inspect -f '{{.State.OOMKilled}}' nom\ndocker stats --no-stream" },
    restart: { leaf: "Crash en boucle", p: "Une politique <code>--restart</code> relance le conteneur à chaque plantage. Le relancer encore ne sert à rien : il faut la cause.", ul: ["Lire les logs des dernières tentatives.", "Compter les redémarrages : <code>RestartCount</code>.", "Le temps de corriger : <code>docker update --restart no nom</code> puis <code>docker stop nom</code>."], c: "docker logs --tail 50 nom\ndocker inspect -f '{{.RestartCount}}' nom" },
    app: { leaf: "Le service ne tourne pas ou écoute ailleurs", p: "Le conteneur est vivant, mais l'application dedans ne répond pas sur le port attendu.", ul: ["Quels ports écoutent ? <code>docker exec nom netstat -tlnp</code>.", "Le service écoute sur <code>127.0.0.1</code> au lieu de <code>0.0.0.0</code> ?", "Le processus est-il là ? <code>docker top nom</code>.", "Lire les logs : erreur de démarrage tardive, fichier manquant."], c: "docker exec nom netstat -tlnp\ndocker exec nom ps aux\ndocker logs nom" },
    port: { leaf: "Problème de port publié", p: "Le service marche dedans, mais l'hôte ne l'atteint pas.", ul: ["<code>docker port nom</code> vide : tu as oublié <code>-p</code>. Il faut recréer le conteneur (on ne peut pas ajouter un port à un conteneur existant).", "Mauvais ordre : <code>-p HÔTE:CONTENEUR</code>. <code>-p 80:8080</code> n'est pas <code>-p 8080:80</code>.", "Tu testes le mauvais port (<code>curl localhost</code> au lieu de <code>localhost:8080</code>)."], c: "docker port nom\nss -tlnp | grep 8080\ncurl -v localhost:8080" },
    dns: { leaf: "Communication entre conteneurs", p: "C'est le cas du TP load balancer.", ul: ["Même réseau ? <code>docker network inspect net-lb</code> doit lister les deux.", "Le bridge par défaut n'a pas de DNS : utilise un réseau perso.", "Entre conteneurs, on utilise le port <b>interne</b> (80), pas le port publié (8080).", "nginx résout les noms au démarrage : lance les cibles d'abord, ou <code>docker restart nginx-lb</code>."], c: "docker network inspect net-lb\ndocker exec nginx-lb nslookup worker-1\ndocker exec nginx-lb wget -qO- http://worker-1" },
    ext: { leaf: "Accès depuis l'extérieur de la machine Docker", p: "Tout marche sur la VM, pas depuis le Mac ou Internet.", ul: ["Bonne IP ? <code>multipass list</code> ou <code>ip -4 addr</code> dans la VM.", "socat lancé, avec <code>fork</code> et la bonne IP ? (section <a href=\"#socat\">Ports, NAT &amp; socat</a>)", "Pare-feu de la VM : <code>sudo ufw status</code>.", "VM dans le cloud : ouvrir le port dans le groupe de sécurité."], c: "curl -v http://IP_VM:8080\nsudo tcpdump -i any -n port 8080" },
    http: { leaf: "Le service répond avec une erreur", p: "Le réseau marche : c'est l'application ou la config qui répond mal.", ul: ["<b>502 Bad Gateway</b> : le LB n'atteint aucun worker. Logs du LB : <code>connect() failed</code>.", "<b>504 Gateway Timeout</b> : le worker répond trop lentement.", "<b>404</b> : le fichier n'est pas dans le volume monté (<code>docker exec worker-1 ls /usr/share/nginx/html</code>).", "<b>403</b> : droits de lecture du fichier sur l'hôte."], c: "docker logs nginx-lb 2>&1 | grep error\ndocker exec worker-1 ls -l /usr/share/nginx/html" }
  };
  let path = ["start"];
  function renderTree() {
    const id = path[path.length - 1], n = T[id];
    $("#treeCrumbs").innerHTML = path.map((p, i) => "<span>" + (i + 1) + ". " + (T[p].q || T[p].leaf) + "</span>").join("");
    let h = "";
    if (n.leaf) {
      h = '<div class="leaf"><h4>' + n.leaf + "</h4><p>" + n.p + "</p><ul>" + n.ul.map((x) => "<li>" + x + "</li>").join("") + '</ul><pre class="term">' + n.c.split("\n").map((l) => '<span class="p">$</span> ' + esc(l)).join("\n") + "</pre></div>";
    } else {
      h = '<p class="tree-q">' + n.q + '</p><p class="tree-hint">' + n.h + '</p><div class="tree-ans">' + n.a.map((a) => '<button class="btn primary" type="button" data-go="' + a[1] + '">' + a[0] + "</button>").join("") + "</div>";
    }
    h += '<div class="row" style="margin-top:12px">' + (path.length > 1 ? '<button class="btn" type="button" data-back="1">← Retour</button><button class="btn" type="button" data-reset="1">Recommencer</button>' : "") + "</div>";
    $("#treeBody").innerHTML = h;
    $("#treeBody").querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => { path.push(b.dataset.go); renderTree(); }));
    const back = $("#treeBody").querySelector("[data-back]"); if (back) back.addEventListener("click", () => { path.pop(); renderTree(); });
    const rs = $("#treeBody").querySelector("[data-reset]"); if (rs) rs.addEventListener("click", () => { path = ["start"]; renderTree(); });
  }
  renderTree();

  /* ===== Décodeur de log ===== */
  const LOG = [
    ["172.18.0.4", "<b>IP du client</b> vue par worker-1. C'est l'IP de <b>nginx-lb</b>, pas celle de ton navigateur : le load balancer ouvre sa propre connexion. Pour transmettre la vraie IP : <code>proxy_set_header X-Real-IP $remote_addr;</code>"],
    ["- -", "Identité et utilisateur HTTP. Un tiret = information absente (pas d'authentification)."],
    ["[03/Dec/2026:11:58:02 +0000]", "<b>Date et heure</b> de la requête. <code>+0000</code> : le conteneur est en UTC, d'où un décalage avec ton heure locale."],
    ['"GET / HTTP/1.1"', "<b>La requête</b> : méthode (GET), chemin demandé (/), version du protocole."],
    ["200", "<b>Code de statut</b> : 200 = OK. Voir les codes plus bas."],
    ["27", "<b>Taille de la réponse</b> en octets (le corps seulement). Ici « WELCOME TO WORKER-1 » et un peu de HTML."],
    ['"-"', "<b>Referer</b> : la page d'où venait le visiteur. Vide pour un curl."],
    ['"curl/8.5.0"', "<b>User-Agent</b> : le logiciel client. Un navigateur afficherait <code>Mozilla/5.0 …</code>."],
    ['"-"', "<b>X-Forwarded-For</b> : la chaîne d'IP d'origine si un proxy l'a renseignée. Vide ici car lb.conf ne l'envoie pas."]
  ];
  $("#logline").innerHTML = LOG.map((p, i) => '<button type="button" data-i="' + i + '">' + esc(p[0]) + "</button>").join(" ");
  function selLog(i) {
    $("#logline").querySelectorAll("button").forEach((b) => b.classList.toggle("sel", +b.dataset.i === i));
    $("#logExplain").innerHTML = '<code>' + esc(LOG[i][0]) + "</code> · " + LOG[i][1];
  }
  $("#logline").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => selLog(+b.dataset.i)));
  selLog(0);

  const HTTP = [["200", "OK, tout va bien."], ["301 / 302", "Redirection vers une autre URL."], ["304", "Pas modifié : le navigateur utilise son cache."], ["403", "Interdit : souvent des droits de fichier."], ["404", "Introuvable : fichier absent du dossier servi."], ["499", "(nginx) Le client a fermé avant la réponse."], ["500", "Erreur interne de l'application."], ["502", "Bad Gateway : le proxy n'a pas atteint le serveur derrière."], ["503 / 504", "Service indisponible / le serveur derrière a mis trop de temps."]];
  $("#httpCodes").innerHTML = HTTP.map((c) => '<div class="code-c"><b>' + c[0] + "</b>" + c[1] + "</div>").join("");
  const EXIT = [["0", "Fin normale. Le processus n'avait plus rien à faire."], ["1", "Erreur de l'application (config invalide…). Lire les logs."], ["125", "Docker lui-même a échoué (option invalide au run)."], ["126", "La commande existe mais n'est pas exécutable (droits)."], ["127", "Commande introuvable (ex. <code>bash</code> dans alpine)."], ["137", "Tué par SIGKILL : <code>docker kill</code> ou manque de mémoire (OOM)."], ["139", "Segfault : l'application a planté (bug, mauvaise architecture)."], ["143", "Arrêté par SIGTERM : un <code>docker stop</code> normal pour certaines applis."], ["255", "Code hors limites, souvent une erreur au démarrage."]];
  $("#exitCodes").innerHTML = EXIT.map((c) => '<div class="code-c"><b>' + c[0] + "</b>" + c[1] + "</div>").join("");

  /* ===== Explorateur inspect ===== */
  const INS = [{
    Id: "a41f9c2e7b0d…",
    Created: "2026-12-03T11:41:12Z",
    State: { Status: "running", Running: true, Paused: false, Restarting: false, OOMKilled: false, Pid: 4127, ExitCode: 0, StartedAt: "2026-12-03T11:41:13Z" },
    Name: "/nginx-lb",
    RestartCount: 0,
    LogPath: "/var/lib/docker/containers/a41f…/a41f…-json.log",
    Config: { Image: "nginx:alpine", Cmd: ["nginx", "-g", "daemon off;"], Env: ["PATH=/usr/local/sbin:…", "NGINX_VERSION=1.27.3"], ExposedPorts: { "80/tcp": {} } },
    HostConfig: { PortBindings: { "80/tcp": [{ HostIp: "", HostPort: "8080" }] }, RestartPolicy: { Name: "no" }, Memory: 0 },
    Mounts: [{ Type: "bind", Source: "/home/ubuntu/lb/lb.conf", Destination: "/etc/nginx/conf.d/default.conf", RW: true }],
    NetworkSettings: { Networks: { "net-lb": { IPAddress: "172.18.0.4", Gateway: "172.18.0.1", MacAddress: "02:42:ac:12:00:04", DNSNames: ["nginx-lb", "a41f9c2e7b0d"] } } }
  }];
  const TIPS = {
    "State.Status": "État courant : created, running, paused, restarting, exited.",
    "State.OOMKilled": "true si le noyau a tué le conteneur faute de mémoire.",
    "State.ExitCode": "Code de sortie du dernier arrêt (0 si encore en marche).",
    "State.Pid": "PID du processus principal vu depuis l'hôte. <code>ps -fp 4127</code> sur la VM le montre.",
    "RestartCount": "Nombre de redémarrages automatiques. S'il grimpe, c'est un crash en boucle.",
    "LogPath": "Fichier où Docker stocke les logs de ce conteneur.",
    "Config.Image": "Image à partir de laquelle le conteneur a été créé.",
    "Config.Env": "Variables d'environnement visibles par l'application.",
    "HostConfig.PortBindings": "Les ports publiés avec <code>-p</code>. Vide = rien n'est joignable depuis l'hôte.",
    "HostConfig.RestartPolicy.Name": "Politique <code>--restart</code>.",
    "Mounts": "Tous les volumes et bind mounts : source sur l'hôte, destination dans le conteneur, lecture seule ou non.",
    "NetworkSettings.Networks": "Les réseaux du conteneur et son IP sur chacun.",
    "IPAddress": "L'IP du conteneur sur ce réseau.",
    "DNSNames": "Les noms sous lesquels les autres conteneurs du réseau le trouvent."
  };
  let idc = 0; const PATHS = {};
  function render(v, pth, ind) {
    const pad = "  ".repeat(ind);
    if (Array.isArray(v)) {
      if (v.every((x) => typeof x !== "object")) return leaf(v, pth);
      return "[\n" + v.map((x, i) => pad + "  " + render(x, pth + "[" + i + "]", ind + 1)).join(",\n") + "\n" + pad + "]";
    }
    if (v && typeof v === "object") {
      const ks = Object.keys(v);
      if (!ks.length) return "{}";
      return "{\n" + ks.map((k) => pad + '  <span class="k">"' + esc(k) + '"</span>: ' + render(v[k], pth ? pth + "." + k : k, ind + 1)).join(",\n") + "\n" + pad + "}";
    }
    return leaf(v, pth);
  }
  function leaf(v, pth) {
    const id = "j" + idc++; PATHS[id] = { p: pth, v };
    const txt = typeof v === "string" ? '"' + esc(v) + '"' : esc(JSON.stringify(v));
    return '<span class="v" data-j="' + id + '" tabindex="0">' + txt + "</span>";
  }
  $("#json").innerHTML = render(INS, "", 0);
  function goTpl(p) {
    const clean = p.replace(/^\[0\]\.?/, "");
    const m = clean.match(/^NetworkSettings\.Networks\.([^.]+)\.(\w+)/);
    if (m) return ["{{(index .NetworkSettings.Networks \"" + m[1] + "\")." + m[2] + "}}", "{{range .NetworkSettings.Networks}}{{." + m[2] + "}}{{end}}", m[2]];
    const arr = clean.match(/^(.*?)\[(\d+)\]\.?(.*)$/);
    if (arr) return ["{{json ." + arr[1] + "}}", null, arr[1]];
    return ["{{." + clean + "}}", null, clean];
  }
  function selJson(el) {
    $("#json").querySelectorAll(".v").forEach((x) => x.classList.toggle("sel", x === el));
    const o = PATHS[el.dataset.j], t = goTpl(o.p);
    const key = Object.keys(TIPS).find((k) => t[2] === k || t[2].endsWith(k) || o.p.includes(k + ".")) ;
    $("#jsonExplain").innerHTML = "<b>" + esc(t[2]) + "</b><br>" + (TIPS[key] || "Valeur de configuration du conteneur.");
    let cmd = '<span class="p">$</span> docker inspect -f \'' + esc(t[0]) + "' nginx-lb\n" + esc(typeof o.v === "string" ? o.v : JSON.stringify(o.v));
    if (t[1]) cmd += '\n\n<span class="c"># sans connaître le nom du réseau</span>\n<span class="p">$</span> docker inspect -f \'' + esc(t[1]) + "' nginx-lb";
    $("#jsonCmd").innerHTML = cmd;
  }
  $("#json").querySelectorAll(".v").forEach((el) => {
    el.addEventListener("click", () => selJson(el));
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selJson(el); } });
  });
  const firstStatus = [...$("#json").querySelectorAll(".v")].find((el) => PATHS[el.dataset.j].p.endsWith("State.Status"));
  if (firstStatus) selJson(firstStatus);

  /* ===== Aide-mémoire complet + recherche ===== */
  const CHEAT = [
    ["Images"],
    ["docker pull nginx:alpine", "Télécharger une image"],
    ["docker image ls", "Lister les images locales"],
    ["docker image history IMAGE", "Voir les couches d'une image"],
    ["docker build -t nom:tag .", "Construire une image depuis le Dockerfile du dossier courant"],
    ["docker buildx build --platform linux/amd64 -t nom .", "Construire pour une autre architecture (Mac M1 → serveur)"],
    ["docker tag SOURCE CIBLE", "Donner un autre nom à une image"],
    ["docker login / docker push compte/nom:tag", "Publier sur un registry"],
    ["docker rmi IMAGE", "Supprimer une image"],
    ["docker image prune -a", "Supprimer les images non utilisées"],
    ["Conteneurs"],
    ["docker run -d --name X -p 8080:80 IMAGE", "Créer et démarrer en arrière-plan"],
    ["docker run --rm -it alpine sh", "Conteneur jetable et interactif, supprimé à la sortie"],
    ["docker run -e VAR=valeur IMAGE", "Passer une variable d'environnement"],
    ["docker create / start / stop / restart X", "Gérer le cycle de vie"],
    ["docker pause / unpause X", "Geler / reprendre les processus"],
    ["docker kill X", "Tuer immédiatement (SIGKILL)"],
    ["docker rm X / docker rm -f X", "Supprimer (forcer si en marche)"],
    ["docker ps / docker ps -a", "Conteneurs actifs / tous"],
    ["docker ps --filter status=exited", "Filtrer par état"],
    ["docker container prune", "Supprimer tous les conteneurs arrêtés"],
    ["docker update --restart unless-stopped X", "Changer la politique de redémarrage"],
    ["Investigation"],
    ["docker logs [-f] [--tail 50] [--since 10m] X", "Lire / suivre la sortie du conteneur"],
    ["docker logs X 2>&1 | grep error", "Chercher dans les logs (stderr compris)"],
    ["docker inspect X", "Toute la config et l'état en JSON"],
    ["docker inspect -f '{{.State.Status}}' X", "Extraire une valeur"],
    ["docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' X", "IP du conteneur"],
    ["docker exec -it X sh", "Shell dans un conteneur qui tourne"],
    ["docker exec X cat /chemin/fichier", "Lire un fichier dans le conteneur"],
    ["docker cp X:/chemin ./", "Copier un fichier du conteneur vers l'hôte"],
    ["docker diff X", "Fichiers ajoutés / modifiés / supprimés"],
    ["docker top X", "Processus du conteneur"],
    ["docker stats [--no-stream]", "CPU, mémoire, réseau en direct"],
    ["docker events", "Journal des événements Docker en direct"],
    ["docker port X", "Ports publiés"],
    ["docker system df", "Espace disque utilisé par Docker"],
    ["docker run --rm -it --network container:X nicolaka/netshoot", "Boîte à outils réseau dans le réseau de X"],
    ["docker run --rm -it --entrypoint sh IMAGE", "Explorer une image qui ne démarre pas"],
    ["Volumes"],
    ["-v $(pwd)/dossier:/chemin", "Bind mount d'un dossier de l'hôte"],
    ["-v $(pwd)/fichier:/chemin:ro", "Bind mount d'un fichier, en lecture seule"],
    ["docker volume create / ls / inspect / rm", "Gérer les volumes nommés"],
    ["-v donnees:/var/lib/postgresql/data", "Utiliser un volume nommé"],
    ["docker volume prune", "Supprimer les volumes inutilisés (données perdues !)"],
    ["Réseaux"],
    ["docker network ls", "Lister les réseaux"],
    ["docker network create net-lb", "Créer un bridge perso avec DNS"],
    ["docker network inspect net-lb", "Sous-réseau, passerelle, conteneurs branchés"],
    ["docker network connect / disconnect net-lb X", "Brancher / débrancher un conteneur existant"],
    ["--network host | none | net-lb", "Choisir le réseau au docker run"],
    ["docker exec X nslookup nom", "Tester la résolution DNS"],
    ["docker exec X ping -c 2 nom", "Tester la connectivité"],
    ["docker exec X netstat -tlnp", "Ports en écoute dans le conteneur"],
    ["docker exec X wget -qO- http://nom", "Requête HTTP depuis un conteneur alpine"],
    ["Hôte et NAT"],
    ["curl -v localhost:8080", "Tester un port publié, en détail"],
    ["ss -tlnp | grep 8080", "Qui écoute sur le port 8080 de l'hôte"],
    ["sudo iptables -t nat -L DOCKER -n", "Voir les règles DNAT créées par -p"],
    ["sudo tcpdump -i any -n port 8080", "Voir passer les paquets"],
    ["Mac → VM"],
    ["brew install socat", "Installer socat sur le Mac"],
    ["socat TCP-LISTEN:8080,bind=127.0.0.1,fork,reuseaddr TCP:IP_VM:8080", "Faire suivre localhost:8080 du Mac vers la VM"],
    ["lsof -nP -iTCP:8080 -sTCP:LISTEN", "Qui occupe le port 8080 sur le Mac"],
    ["ssh -L 8080:localhost:8080 ubuntu@IP_VM", "Tunnel SSH, alternative à socat"],
    ["nginx dans un conteneur"],
    ["docker exec X nginx -t", "Tester la config"],
    ["docker exec X nginx -s reload", "Recharger la config sans couper"],
    ["Compose"],
    ["docker compose up -d", "Tout créer et démarrer"],
    ["docker compose ps", "État des services"],
    ["docker compose logs -f [service]", "Logs de tous les services ou d'un seul"],
    ["docker compose exec service sh", "Shell dans un service"],
    ["docker compose restart service", "Redémarrer un service"],
    ["docker compose down [-v]", "Tout arrêter et supprimer (-v : volumes compris)"],
    ["docker compose config", "Afficher le fichier final, après validation"],
    ["Installation"],
    ["sudo usermod -aG docker $USER", "Utiliser docker sans sudo (se reconnecter ensuite)"],
    ["docker version / docker info", "Versions client/serveur, état du daemon"]
  ];
  const tb = $("#cheat"), search = $("#cheatSearch");
  function renderCheat() {
    const q = (search.value || "").toLowerCase().trim();
    let html = "", grp = null, grpShown = false, count = 0;
    CHEAT.forEach((r) => {
      if (r.length === 1) { grp = r[0]; grpShown = false; return; }
      if (q && !(r[0] + " " + r[1] + " " + grp).toLowerCase().includes(q)) return;
      if (!grpShown) { html += '<tr class="grp"><td colspan="2">' + grp + "</td></tr>"; grpShown = true; }
      html += "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + "</td></tr>";
      count++;
    });
    tb.innerHTML = count ? html : '<tr><td colspan="2" class="empty">Aucune commande ne correspond à « ' + esc(q) + " ».</td></tr>";
  }
  search.addEventListener("input", renderCheat);
  renderCheat();
})();
