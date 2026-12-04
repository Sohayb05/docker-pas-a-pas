/* Docker pas à pas · © 2026 Sohayb · https://github.com/Sohayb05 */
/* ============ Contenu : chapitres, schémas, étapes ============ */
const N = (id, x, y, w, h, t, s, k) => ({ id, x, y, w, h, t, s, k });
const G = (id, x, y, w, h, label) => ({ id, x, y, w, h, label });
const E = (id, a, b, o) => Object.assign({ id, a, b }, o || {});

const CHAPTERS = [
/* ---------------------------------------------------------------- 1 */
{ id: "pourquoi", n: 1, title: "Pourquoi Docker", blurb: "Le problème du « ça marche sur ma machine », VM contre conteneur, image contre conteneur.", tags: ["conteneur", "VM", "image"],
  scene: {
    groups: [G("gdev", 30, 50, 330, 170, "Ton ordinateur"), G("gsrv", 440, 50, 330, 170, "Le serveur"),
             G("gvm", 30, 262, 350, 200, "Machines virtuelles"), G("gct", 420, 262, 350, 200, "Conteneurs")],
    nodes: [
      N("app1", 55, 95, 280, 60, "app.py", "Python 3.12 · flask 3", "w1"),
      N("app2", 465, 95, 280, 60, "app.py", "Python 3.8 · flask 1", "w2"),
      N("box1", 55, 95, 280, 100, "conteneur « mon-app »", "app + Python 3.12 + flask 3", "ctr"),
      N("box2", 465, 95, 280, 100, "conteneur « mon-app »", "exactement la même image", "ctr"),
      N("vh", 50, 420, 310, 30, "Matériel", "", "host"), N("vy", 50, 384, 310, 30, "Hyperviseur", "", "lb"),
      N("vo1", 50, 336, 150, 42, "OS invité", "noyau + système", "w2"), N("vo2", 210, 336, 150, 42, "OS invité", "noyau + système", "w2"),
      N("va1", 50, 290, 150, 40, "App A", "", "w1"), N("va2", 210, 290, 150, 40, "App B", "", "w1"),
      N("ch", 440, 420, 310, 30, "Matériel ou VM", "", "host"), N("co", 440, 384, 310, 30, "Linux : un seul noyau partagé", "", "w2"),
      N("ce", 440, 348, 310, 30, "Docker Engine", "", "lb"),
      N("ca", 440, 290, 98, 52, "App A", "+ libs", "ctr"), N("cb", 546, 290, 98, 52, "App B", "+ libs", "ctr"), N("cc", 652, 290, 98, 52, "App C", "+ libs", "ctr"),
      N("img", 40, 160, 250, 110, "Image nginx:alpine", "lecture seule · 48 Mo", "img"),
      N("k1", 500, 70, 260, 60, "web-1", "Up · sa couche RW", "ctr"), N("k2", 500, 185, 260, 60, "web-2", "Up · sa couche RW", "ctr"), N("k3", 500, 300, 260, 60, "web-3", "Up · sa couche RW", "ctr")
    ],
    edges: [E("e12", "app1", "app2", { label: "copie" }), E("eb", "box1", "box2", { label: "docker push / pull" }),
            E("i1", "img", "k1", { label: "docker run" }), E("i2", "img", "k2"), E("i3", "img", "k3")]
  },
  steps: [
    { t: "« Ça marche sur ma machine »", show: "gdev gsrv app1 app2 e12", err: "app2", seq: [["e12", "a", "app.py"]],
      h: "<p>Ton application tourne sur ton ordinateur. Tu la copies sur le serveur… et elle plante : pas la même version de Python, pas la même bibliothèque.</p><p>Le code n'est pas en cause. C'est <b>l'environnement</b> autour qui change d'une machine à l'autre.</p>" },
    { t: "Emporter l'environnement avec l'application", show: "gdev gsrv box1 box2 eb", ok: "box2", hi: "box1 box2", seq: [["eb", "a", "image"]],
      h: "<p>Docker emballe l'application <b>et</b> tout ce dont elle a besoin (Python, bibliothèques, fichiers de config) dans une <b>image</b>.</p><p>Cette image tourne de la même façon partout où Docker est installé : ton PC, la VM du TP, un serveur dans le cloud.</p>" },
    { t: "Une machine virtuelle embarque un système entier", show: "gvm vh vy vo1 vo2 va1 va2", hi: "vo1 vo2",
      h: "<p>Avant Docker, on isolait les applications dans des <b>machines virtuelles</b>. Chaque VM simule un ordinateur complet, avec son propre système et son propre noyau.</p><p>C'est solide, mais lourd : des Go par VM, et des minutes pour démarrer.</p>" },
    { t: "Un conteneur partage le noyau de l'hôte", show: "gvm vh vy vo1 vo2 va1 va2 gct ch co ce ca cb cc", dim: "gvm vh vy vo1 vo2 va1 va2", hi: "ca cb cc",
      h: "<p>Un conteneur n'est <b>qu'un processus</b> de la machine, enfermé grâce à deux fonctions du noyau Linux :</p><ul><li><b>namespaces</b> : il a sa propre vue des fichiers, du réseau et des processus ;</li><li><b>cgroups</b> : on peut limiter son CPU et sa mémoire.</li></ul><p>Pas d'OS invité : ça démarre en une seconde et ça pèse quelques Mo.</p>" },
    { t: "Une image, plusieurs conteneurs", show: "img k1 k2 k3 i1 i2 i3", hi: "img", seq: [["i1", "a", "run"], ["i2", "a", "run"], ["i3", "a", "run"]],
      h: "<p>L'<b>image</b> est un modèle figé, en lecture seule. Le <b>conteneur</b> est une instance qui tourne à partir de ce modèle, avec une fine couche modifiable par-dessus.</p><p>Avec l'analogie de l'immeuble : l'image est le <b>plan</b> de l'appartement, chaque conteneur est un <b>appartement construit et habité</b>.</p>",
      cmd: "docker run -d --name web-1 nginx:alpine  ## Premier conteneur créé à partir de l'image.\ndocker run -d --name web-2 nginx:alpine  ## Deuxième conteneur, même image : il a sa propre couche modifiable.\ndocker ps  ## Les deux sont « Up » : même colonne IMAGE, mais des noms et des ID différents." },
    { t: "Le vocabulaire en un coup d'œil", widget: "#bases .vocab", h: "<p>Les huit mots qui reviennent dans tout le cours, chacun avec son équivalent dans l'analogie de l'immeuble.</p>" }
  ] },

/* ---------------------------------------------------------------- 2 */
{ id: "moteur", n: 2, title: "Sous le capot", blurb: "Ce qui se passe vraiment pendant un docker run : CLI, daemon, registry, réseau, PID 1.", tags: ["dockerd", "registry", "docker run"],
  scene: {
    groups: [G("ghost", 220, 30, 570, 440, "Hôte Linux (la VM)")],
    nodes: [
      N("cli", 20, 205, 160, 74, "docker", "ton terminal (CLI)", "user"),
      N("sock", 240, 205, 140, 74, "API", "docker.sock", "net"),
      N("d", 430, 205, 150, 74, "dockerd", "le daemon", "lb"),
      N("run", 625, 205, 150, 74, "containerd", "+ runc", "lb"),
      N("hub", 430, 60, 150, 70, "Registry", "Docker Hub", "img"),
      N("cache", 625, 60, 150, 70, "Images locales", "/var/lib/docker", "store"),
      N("br", 400, 360, 170, 80, "docker0", "bridge 172.17.0.1", "net"),
      N("ctr", 610, 360, 165, 80, "conteneur web", "Created", "ctr")
    ],
    edges: [E("c1", "cli", "sock"), E("c2", "sock", "d"), E("c3", "d", "hub", { label: "pull" }), E("c4", "hub", "cache"),
            E("c5", "d", "run"), E("c6", "run", "ctr", { label: "crée" }), E("c7", "br", "ctr", { label: "veth" }), E("c8", "cache", "run")]
  },
  steps: [
    { t: "Installer Docker sur la VM", show: "ghost cli sock d hub cache c1 c2 c3 c4", hi: "cache", seq: [["c1", "a", "pull"], ["c2", "a", ""], ["c3", "w2", "nginx:alpine", true], ["c4", "w2", "couches"]], h: "<p>Tout le TP se passe dans une VM Ubuntu. On y installe Docker : le paquet <code>docker.io</code> apporte le client <code>docker</code> et le daemon <code>dockerd</code>.</p><p>Puis on récupère l'image utilisée partout dans le cours : <code>nginx:alpine</code>. Elle est téléchargée couche par couche depuis Docker Hub et rangée dans les images locales.</p>", cmd: "cloud-init status --wait  ## Attend que la VM ait fini sa configuration de premier démarrage. Sinon apt peut être verrouillé (« Could not get lock »).\nsudo apt update  ## Met à jour la liste des paquets. Attention à la casse : « Sudo » avec une majuscule n'existe pas.\nsudo apt install -y docker.io docker-compose-v2 docker-buildx  ## Installe le moteur Docker, le plugin « docker compose » (avec un espace) et buildx pour construire des images. -y répond oui à tout.\nsudo docker pull nginx:alpine  ## Télécharge l'image. nginx = nom, alpine = tag : la variante légère basée sur Alpine Linux.\nsudo docker image ls  ## Vérifie que l'image est bien là.\n> REPOSITORY   TAG      IMAGE ID       SIZE\n> nginx        alpine   …              ≈ 50 Mo" },
    { t: "Tu tapes une commande", show: "cli", hi: "cli",
      h: "<p>La commande <code>docker</code> n'est qu'un <b>client</b>. Elle ne crée rien elle-même : elle traduit ta ligne en requête et l'envoie à quelqu'un d'autre.</p>",
      cmd: "docker run -d --name web -p 8080:80 nginx:alpine  ## La commande qu'on va suivre de bout en bout dans ce chapitre." },
    { t: "Le client parle au daemon", show: "ghost cli sock d c1 c2", hi: "d", seq: [["c1", "a", "POST /containers"], ["c2", "a", ""]],
      h: "<p>La requête passe par un socket Unix, <code>/var/run/docker.sock</code>, jusqu'à <b>dockerd</b>, le daemon qui tourne en permanence sur l'hôte. C'est lui qui fait tout le travail.</p>" },
    { t: "L'image manque : on la télécharge", show: "ghost cli sock d hub cache c1 c2 c3 c4", hi: "hub", seq: [["c3", "w2", "nginx:alpine", true], ["c4", "w2", "couches"]],
      h: "<p>dockerd cherche <code>nginx:alpine</code> dans les images locales. Si elle n'y est pas, il la <b>pull</b> depuis le registry (Docker Hub par défaut), couche par couche.</p>",
      cmd: "> Unable to find image 'nginx:alpine' locally\n> alpine: Pulling from library/nginx\n> Pull complete\n# Ce que docker run affiche quand l'image n'est pas encore sur la VM : il fait un pull automatique." },
    { t: "Création du conteneur", show: "ghost cli sock d hub cache run ctr c1 c2 c3 c4 c5 c6 c8", hi: "ctr", lab: { ctr: "Created" }, seq: [["c5", "lb", ""], ["c6", "lb", "couche RW"]],
      h: "<p>containerd et runc préparent le conteneur : une <b>couche modifiable</b> vide posée sur les couches de l'image, la config (nom, ports, volumes) et un ID.</p><p>État : <b>Created</b>. Rien ne tourne encore.</p>" },
    { t: "Branchement au réseau", show: "ghost cli sock d hub cache run ctr br c1 c2 c3 c4 c5 c6 c7 c8", hi: "br ctr", lab: { ctr: "IP 172.17.0.2" }, seq: [["c7", "a", "172.17.0.2"]],
      h: "<p>Sans <code>--network</code>, le conteneur reçoit une carte réseau virtuelle (une paire <i>veth</i>) branchée sur le bridge par défaut <code>docker0</code>, et une IP en 172.17.0.x.</p><p>Pour <code>-p 8080:80</code>, Docker ajoute une règle NAT sur l'hôte (chapitre 7).</p>" },
    { t: "Démarrage : le processus PID 1", show: "ghost cli sock d hub cache run ctr br c1 c2 c3 c4 c5 c6 c7 c8", hi: "ctr", ok: "ctr", lab: { ctr: "Up · PID 1 nginx" },
      h: "<p>runc lance la commande de l'image : <code>nginx -g 'daemon off;'</code>. Dans le conteneur, ce processus a le <b>PID 1</b>.</p><p>Règle clé : <b>quand le PID 1 s'arrête, le conteneur s'arrête</b>. Grâce à <code>-d</code>, Docker te rend la main et affiche l'ID.</p>",
      cmd: "docker ps  ## Le conteneur est « Up ». La colonne PORTS affiche 0.0.0.0:8080->80/tcp.\ncurl localhost:8080  ## Interroge nginx à travers le port publié : la page « Welcome to nginx! » répond." },
    { t: "Regarder dedans : docker exec", show: "ghost cli sock d hub cache run ctr br c1 c2 c3 c4 c5 c6 c7 c8", hi: "ctr", dim: "hub cache br c3 c4 c7 c8", ok: "ctr", lab: {"ctr": "Up · + un shell sh"}, seq: [["c1", "a", "exec"], ["c2", "a", ""], ["c5", "lb", ""], ["c6", "lb", "sh"]], h: "<p><code>docker exec &lt;conteneur&gt; &lt;commande&gt;</code> lance un <b>nouveau processus</b> dans un conteneur qui tourne déjà, à côté du PID 1, avec la même vue des fichiers et du réseau.</p><p>Piège : tout ce qui suit le nom du conteneur forme <b>une seule</b> commande. <code>docker exec web nginx cat …</code> lance nginx avec l'option « cat » : nginx répond <code>invalid option</code>.</p>", cmd: "docker exec web ifconfig  ## Affiche les cartes réseau vues depuis le conteneur : son IP sur le bridge (172.17.0.x).\ndocker exec web nginx -t  ## Vérifie la syntaxe de la config nginx. Réflexe à avoir avant chaque reload.\ndocker exec web cat /etc/nginx/conf.d/default.conf  ## Affiche la config par défaut : c'est ce fichier que lb.conf remplacera au chapitre 8.\ndocker exec -it web sh  ## Ouvre un shell dans le conteneur. Alpine n'a pas bash, seulement sh. On sort avec exit." },
    { t: "Pourquoi « permission denied » ?", show: "ghost cli sock d c1 c2", err: "sock", seq: [["c1", "err", "refusé"]],
      h: "<p>Le socket <code>docker.sock</code> appartient à root et au groupe <code>docker</code>. Si ton utilisateur n'y est pas, le client ne peut pas parler au daemon.</p><p>Solution : <code>sudo</code> devant chaque commande, ou s'ajouter au groupe (équivalent à être root, à réserver à une VM de TP).</p>",
      cmd: "sudo usermod -aG docker $USER  ## Ajoute ton utilisateur au groupe docker. -a = ajouter sans retirer tes autres groupes, -G = le groupe visé.\nnewgrp docker  ## Applique le nouveau groupe dans ce terminal, sans te déconnecter. Ensuite, plus besoin de sudo." }
  ] },

/* ---------------------------------------------------------------- 3 */
{ id: "images", n: 3, title: "Images & couches", blurb: "Le Dockerfile, les couches empilées, le cache de build et le partage via un registry.", tags: ["Dockerfile", "cache", "push"],
  scene: {
    groups: [G("gimg", 60, 196, 370, 258, "Image mon-site:1.0")],
    nodes: [
      N("l1", 80, 400, 330, 42, "FROM nginx:alpine", "≈ 48 Mo · couches de base", "img"),
      N("l2", 80, 352, 330, 42, "RUN apk add curl", "≈ 3 Mo", "img"),
      N("l3", 80, 304, 330, 42, "COPY nginx.conf", "≈ 1 Ko", "img"),
      N("l4", 80, 256, 330, 42, "COPY site/", "≈ 20 Ko", "img"),
      N("lm", 80, 210, 330, 38, "EXPOSE · CMD", "métadonnées, 0 octet", "meta"),
      N("rw", 80, 130, 330, 46, "Conteneur web-1", "couche RW (lecture-écriture)", "ctr"),
      N("rw2", 470, 130, 300, 46, "Conteneur web-2", "sa propre couche RW", "ctr"),
      N("hub", 500, 330, 260, 80, "Registry", "docker push / pull", "store")
    ],
    edges: [E("sh", "rw2", "l4", { pts: [[470, 153], [440, 153], [440, 277], [410, 277]], label: "partage" }),
            E("push", "l2", "hub", { pts: [[410, 373], [500, 373]], label: "push" })]
  },
  steps: [
    { t: "Une image est une pile de couches", show: "gimg l1", hi: "l1",
      h: "<p>Tout commence par <code>FROM</code> : on hérite d'une image existante. Ses couches deviennent le socle de la nôtre.</p>",
      cmd: "FROM nginx:alpine  ## Première ligne du Dockerfile : on hérite de toutes les couches de nginx:alpine.\ndocker image history nginx:alpine  ## Montre les couches d'une image existante, une par instruction, avec leur taille." },
    { t: "Chaque instruction qui touche aux fichiers ajoute une couche", show: "gimg l1 l2 l3 l4", hi: "l2 l3 l4",
      h: "<p><code>RUN</code>, <code>COPY</code> et <code>ADD</code> produisent chacune une nouvelle couche : seulement les fichiers ajoutés ou modifiés par cette étape.</p><p>Les couches sont en <b>lecture seule</b> et identifiées par une empreinte (hash).</p>",
      cmd: "RUN apk add --no-cache curl  ## Installe curl dans l'image. --no-cache évite de garder l'index des paquets : image plus légère.\nCOPY nginx.conf /etc/nginx/conf.d/default.conf  ## Copie un fichier du dossier de build dans l'image.\nCOPY site/ /usr/share/nginx/html/  ## Copie tout le dossier du site là où nginx le sert." },
    { t: "Les métadonnées ne pèsent rien", show: "gimg l1 l2 l3 l4 lm", hi: "lm",
      h: "<p><code>EXPOSE</code>, <code>CMD</code>, <code>ENV</code>, <code>LABEL</code> décrivent l'image sans créer de fichiers.</p><p>Piège classique : <code>EXPOSE 80</code> <b>n'ouvre rien</b>. C'est de la documentation ; seul <code>-p</code> publie un port.</p>",
      cmd: "EXPOSE 80  ## Documente le port écouté. N'ouvre rien : seul -p publie.\nCMD [\"nginx\", \"-g\", \"daemon off;\"]  ## Commande lancée au démarrage. « daemon off; » garde nginx au premier plan pour qu'il reste le PID 1." },
    { t: "Le conteneur ajoute une couche modifiable", show: "gimg l1 l2 l3 l4 lm rw rw2 sh", hi: "rw rw2", seq: [["sh", "a", ""]],
      h: "<p>Au <code>docker run</code>, Docker pose une couche <b>RW</b> au-dessus. Tout ce que le conteneur écrit va là.</p><p>Deux conteneurs de la même image <b>partagent</b> les couches en lecture seule : 10 conteneurs nginx ne prennent pas 10 × 48 Mo.</p><p>Et au <code>docker rm</code>, la couche RW disparaît avec ses données (chapitre 5).</p>" },
    { t: "Le cache de build", show: "gimg l1 l2 l3 l4 lm", ok: "l1 l2 l3", err: "l4", lab: { l1: "CACHED", l2: "CACHED", l3: "CACHED", l4: "refaite : site/ a changé" },
      h: "<p>Au rebuild, Docker réutilise une couche si l'instruction et ses fichiers n'ont pas changé. Dès qu'une couche change, <b>toutes celles du dessus</b> sont refaites.</p><p>D'où la règle : ce qui change rarement (paquets) en haut du Dockerfile, ce qui change souvent (ton code) en bas.</p>",
      cmd: "docker build -t mon-site:1.0 .  ## Construit l'image à partir du Dockerfile du dossier courant (le point) et la nomme mon-site:1.0.\n> => CACHED [2/4] RUN apk add --no-cache curl\n> => [4/4] COPY site/ /usr/share/nginx/html/\n# CACHED = couche réutilisée. La 4e est refaite parce que site/ a changé." },
    { t: "Partager l'image", show: "gimg l1 l2 l3 l4 lm hub push", hi: "hub", seq: [["push", "ok", "couches"]],
      h: "<p>Un registry stocke les images. Au <code>push</code>, seules les couches absentes du registry sont envoyées ; au <code>pull</code>, seules celles qui te manquent sont téléchargées.</p><p>Nom complet : <code>registry/compte/nom:tag</code>. Sans tag, c'est <code>latest</code>, à éviter en production.</p>",
      cmd: "docker tag mon-site:1.0 pseudo/mon-site:1.0  ## Ajoute un second nom qui contient ton compte Docker Hub (même image, rien n'est copié).\ndocker login  ## Se connecte au registry (Docker Hub par défaut).\ndocker push pseudo/mon-site:1.0  ## Envoie l'image : seules les couches absentes du registry partent." },
    { t: "Simulateur : le cache de build", widget: "#images", h: "<p>Clique sur une ligne du Dockerfile, puis simule une modification pour voir quelles étapes Docker refait. En dessous : CMD vs ENTRYPOINT, bonnes pratiques et le piège arm64/amd64 des Mac Apple Silicon.</p>" }
  ] },

/* ---------------------------------------------------------------- 4 */
{ id: "cycle", n: 4, title: "Cycle de vie", blurb: "create, start, stop, kill, pause, rm : les états d'un conteneur et les codes de sortie.", tags: ["ps -a", "stop", "rm -f"],
  scene: {
    groups: [],
    nodes: [
      N("none", 30, 212, 140, 56, "n'existe pas", "", "meta"),
      N("cr", 230, 70, 140, 56, "Created", "docker ps -a", "host"),
      N("up", 430, 212, 140, 56, "Up", "docker ps", "ctr"),
      N("pa", 630, 70, 140, 56, "Paused", "processus gelés", "lb"),
      N("ex", 430, 380, 140, 56, "Exited (code)", "docker ps -a", "w2")
    ],
    edges: [
      E("create", "none", "cr", { label: "create" }), E("start", "cr", "up", { label: "start" }),
      E("run", "none", "up", { pts: [[170, 240], [430, 240]], label: "run = create + start" }),
      E("pause", "up", "pa", { pts: [[540, 212], [640, 126]], label: "pause" }),
      E("unpause", "pa", "up", { pts: [[670, 126], [565, 212]], label: "unpause" }),
      E("stop", "up", "ex", { pts: [[480, 268], [480, 380]], label: "stop / kill" }),
      E("restart", "ex", "up", { pts: [[520, 380], [520, 268]], label: "start" }),
      E("rm", "ex", "none", { pts: [[430, 408], [100, 408], [100, 268]], label: "rm" })
    ]
  },
  steps: [
    { t: "docker run : créer et démarrer", show: "none up run", hi: "up", seq: [["run", "a", ""]],
      h: "<p>La plupart du temps, on passe directement de « n'existe pas » à « Up » avec <code>docker run</code>.</p>",
      cmd: "docker run -d --name web nginx:alpine  ## Crée et démarre en une seule commande.\ndocker ps  ## STATUS « Up … » : il tourne." },
    { t: "En deux temps : create puis start", show: "none cr up run create start", dim: "run", hi: "cr", seq: [["create", "a", ""], ["start", "a", ""]],
      h: "<p><code>docker create</code> prépare le conteneur sans le lancer (état <b>Created</b>). <code>docker start</code> le lance.</p><p><code>start</code> relance toujours <b>avec la même config</b> : pour changer un port ou un volume, il faut recréer le conteneur.</p>",
      cmd: "docker create --name web nginx:alpine  ## Prépare le conteneur sans le lancer : état Created.\ndocker ps -a  ## Il n'apparaît qu'avec -a, STATUS « Created ».\ndocker start web  ## Le démarre : état Up." },
    { t: "Arrêter : stop ou kill", show: "none cr up ex run create start stop restart", dim: "run create start", hi: "ex", seq: [["stop", "w2", "SIGTERM"], ["restart", "a", ""]],
      h: "<ul><li><code>docker stop</code> envoie SIGTERM, attend 10 s, puis SIGKILL. Code de sortie souvent <b>0</b>.</li><li><code>docker kill</code> envoie SIGKILL tout de suite. Code <b>137</b> (128 + 9).</li></ul><p>Un conteneur arrêté <b>existe toujours</b> : <code>docker ps</code> ne le montre plus, <code>docker ps -a</code> oui. C'est là qu'on voit un conteneur qui a planté.</p>",
      cmd: "docker stop web  ## Arrêt propre : SIGTERM, puis SIGKILL si nginx n'a pas fini au bout de 10 s.\ndocker ps -a  ## Le conteneur existe toujours, il est juste arrêté.\n> STATUS : Exited (0) 3 seconds ago\ndocker start web  ## Relance le même conteneur, avec la même config.\ndocker restart web  ## stop puis start en une seule commande." },
    { t: "Mettre en pause", show: "none cr up ex pa run create start stop restart pause unpause", dim: "run create start stop restart", hi: "pa", seq: [["pause", "lb", ""], ["unpause", "lb", ""]],
      h: "<p><code>docker pause</code> gèle les processus en mémoire. Le port reste ouvert mais plus rien ne répond. <code>unpause</code> reprend exactement où on en était.</p>",
      cmd: "docker pause web  ## Gèle tous ses processus : ils restent en mémoire mais ne reçoivent plus de CPU.\ndocker ps  ## STATUS « Up … (Paused) ».\ndocker unpause web  ## Ils repartent exactement là où ils en étaient." },
    { t: "Supprimer", show: "none cr up ex pa run create start stop restart pause unpause rm", dim: "run create start pause unpause", hi: "none", seq: [["stop", "w2", ""], ["rm", "err", "rm"]],
      h: "<p><code>docker rm</code> supprime un conteneur <b>arrêté</b> (sinon refus). <code>docker rm -f</code> arrête et supprime d'un coup.</p><p>Ce qui disparaît : la couche RW et les logs. Ce qui reste : l'image et les volumes.</p><p>Astuce : on peut viser un conteneur par le début de son ID (<code>docker rm -f 3c</code>).</p>",
      cmd: "docker rm web  ## Supprime un conteneur arrêté. Refusé s'il tourne encore.\ndocker rm -f 3c  ## On peut désigner un conteneur par le début de son ID. -f arrête puis supprime d'un coup.\ndocker ps -a  ## Il a disparu, avec sa couche modifiable." },
    { t: "Simulateur : le cycle de vie", widget: "#cycle", h: "<p>Clique sur les commandes : le simulateur répond comme le vrai Docker, y compris quand il refuse (<code>rm</code> d'un conteneur qui tourne, <code>unpause</code> d'un conteneur qui n'est pas en pause…), et montre <code>docker ps</code> et <code>docker ps -a</code>.</p>" }
  ] },

/* ---------------------------------------------------------------- 5 */
{ id: "volumes", n: 5, title: "Volumes", blurb: "Garder ses données : couche RW éphémère, bind mounts de dossier ou de fichier, volumes nommés.", tags: ["-v", "bind mount", "volume"],
  scene: {
    groups: [G("gh", 30, 40, 330, 420, "VM (hôte)"), G("gc", 440, 40, 330, 420, "Conteneur")],
    nodes: [
      N("hdir", 55, 80, 280, 64, "~/worker-1/", "index.html", "host"),
      N("hfile", 55, 190, 280, 64, "~/lb/lb.conf", "un seul fichier", "host"),
      N("hvol", 55, 300, 280, 64, "volume « donnees »", "géré par Docker", "store"),
      N("chtml", 465, 80, 280, 64, "/usr/share/nginx/html", "dossier remplacé", "ctr"),
      N("cconf", 465, 190, 280, 64, "/etc/nginx/conf.d/default.conf", "fichier remplacé", "ctr"),
      N("cdata", 465, 300, 280, 64, "/var/lib/postgresql/data", "données de la base", "ctr"),
      N("crw", 465, 390, 280, 52, "Couche RW", "perdue au docker rm", "w2")
    ],
    edges: [E("vd", "hdir", "chtml", { label: "-v dossier" }), E("vf", "hfile", "cconf", { label: "-v fichier" }), E("vv", "hvol", "cdata", { label: "-v volume" })]
  },
  steps: [
    { t: "Sans volume, les données meurent avec le conteneur", show: "gc crw", err: "crw",
      h: "<p>Tout ce qu'un conteneur écrit va dans sa couche RW. Au <code>docker rm</code>, elle est supprimée.</p><p>Pour garder des données, ou pour fournir des fichiers au conteneur, on <b>monte</b> un stockage extérieur avec <code>-v</code>.</p>" },
    { t: "Bind mount d'un dossier", show: "gh gc hdir chtml vd crw", dim: "crw", hi: "hdir chtml", seq: [["vd", "w1", "index.html"]],
      h: "<p><code>-v chemin_hôte:chemin_conteneur</code>. Le dossier <code>html/</code> de nginx est <b>remplacé</b> par ton dossier : le conteneur voit tes fichiers, pas une copie.</p><p>Tu modifies <code>index.html</code> sur la VM ? C'est visible tout de suite, sans redémarrer.</p>",
      cmd: "mkdir -p lb worker-1 worker-2  ## Un dossier par conteneur sur la VM. -p ne râle pas s'ils existent déjà.\nnano worker-1/index.html  ## Écrit la page de worker-1, par exemple « WELCOME TO WORKER-1 ».\ndocker run -d --name worker-1 -v $(pwd)/worker-1:/usr/share/nginx/html nginx:alpine  ## Le dossier de la VM remplace le dossier html du conteneur : modifier index.html sur la VM change la page tout de suite." },
    { t: "Bind mount d'un fichier, et son piège", show: "gh gc hdir chtml hfile cconf vd vf crw", dim: "hdir chtml vd crw", hi: "hfile cconf", seq: [["vf", "lb", "lb.conf"]],
      h: "<p>On peut monter un seul fichier : le reste de <code>/etc/nginx</code> reste celui de l'image.</p><p><b>Piège :</b> certains éditeurs enregistrent en créant un nouveau fichier ; le conteneur garde alors l'ancien. Si la config ne change pas : <code>docker restart nginx-lb</code>, ou monter le dossier entier.</p><p>Le chemin source doit être <b>absolu</b> : d'où <code>$(pwd)</code>. Ajoute <code>:ro</code> pour la lecture seule.</p>",
      cmd: "nano lb/lb.conf  ## La config du load balancer, détaillée au chapitre 8.\ndocker run -d --network net-lb --name nginx-lb -v $(pwd)/lb/lb.conf:/etc/nginx/conf.d/default.conf:ro -p 8080:80 nginx:alpine  ## Monte UN fichier à la place de la config par défaut. Le réseau net-lb est expliqué au chapitre 6.\ndocker exec nginx-lb nginx -t  ## Teste la config montée.\ndocker exec nginx-lb nginx -s reload  ## Recharge la config sans arrêter le conteneur." },
    { t: "Volume nommé : Docker gère le stockage", show: "gh gc hdir chtml hfile cconf hvol cdata vd vf vv crw", dim: "hdir chtml hfile cconf vd vf crw", hi: "hvol cdata", ok: "hvol", seq: [["vv", "ok", "données"]],
      h: "<p>Pour les données d'une base, on préfère un <b>volume nommé</b>. Docker le range dans <code>/var/lib/docker/volumes/</code> et il survit à <code>docker rm</code>.</p><p>Bind mount : tu choisis le chemin, idéal pour du code ou de la config. Volume : Docker choisit, idéal pour des données.</p>",
      cmd: "docker volume create donnees  ## Crée un volume géré par Docker (rangé dans /var/lib/docker/volumes).\ndocker run -d --name db -v donnees:/var/lib/postgresql/data postgres:16  ## Un nom sans / à gauche = volume nommé. Les données survivent au docker rm.\ndocker volume ls  ## Liste les volumes." },
    { t: "Récapitulatif des volumes", widget: "#volumes", h: "<p>Les deux formes utilisées dans le TP (dossier pour les workers, fichier pour le load balancer), le piège du montage de fichier et les volumes nommés.</p>" }
  ] },

/* ---------------------------------------------------------------- 6 */
{ id: "reseaux", n: 6, title: "Réseaux", blurb: "Bridge par défaut, réseau personnalisé avec DNS, host et none, expliqués avec un immeuble.", tags: ["bridge", "DNS", "net-lb"],
  scene: {
    groups: [G("gbr", 30, 40, 350, 270, "bridge par défaut · 172.17.0.0/16"), G("gnet", 420, 40, 350, 270, "réseau perso net-lb · 172.18.0.0/16"),
             G("ghost", 30, 340, 350, 120, "--network host"), G("gnone", 420, 340, 350, 120, "--network none")],
    nodes: [
      N("blb", 50, 110, 145, 64, "nginx-lb", "172.17.0.2", "lb"), N("bw1", 215, 110, 145, 64, "worker-1", "172.17.0.3", "w1"),
      N("bno", 50, 220, 310, 64, "Pas d'annuaire", "ping worker-1 → bad address", "err"),
      N("dns", 440, 70, 310, 54, "DNS intégré 127.0.0.11", "worker-1 → 172.18.0.2", "store"),
      N("nlb", 440, 190, 135, 64, "nginx-lb", "172.18.0.4", "lb"), N("nw1", 615, 160, 135, 56, "worker-1", "172.18.0.2", "w1"), N("nw2", 615, 238, 135, 56, "worker-2", "172.18.0.3", "w2"),
      N("hh", 50, 378, 310, 60, "nginx = un processus de la VM", "port 80 de la VM, pas de -p", "host"),
      N("nn", 440, 378, 310, 60, "conteneur isolé", "seulement lo (127.0.0.1)", "meta")
    ],
    edges: [E("bp", "blb", "bw1"), E("qd", "nlb", "dns", { pts: [[507, 190], [507, 124]], label: "worker-1 ?" }),
            E("n1", "nlb", "nw1"), E("n2", "nlb", "nw2"), E("x", "bw1", "nlb", { pts: [[360, 160], [440, 222]] })]
  },
  steps: [
    { t: "Le bridge par défaut : un immeuble numéroté", show: "gbr blb bw1",
      h: "<p>Sans <code>--network</code>, chaque conteneur est branché sur <code>docker0</code> et reçoit une IP en 172.17.0.x.</p><p>Analogie : un <b>immeuble</b> où chaque conteneur est un <b>appartement</b> avec un numéro de porte.</p>",
      cmd: "docker network ls  ## Les trois réseaux créés par Docker : bridge, host, none.\ndocker network inspect bridge  ## Sous-réseau 172.17.0.0/16, passerelle 172.17.0.1 et les conteneurs branchés avec leur IP.\ndocker inspect nginx-lb | grep -i net  ## Confirme sur quel réseau est nginx-lb." },
    { t: "Par IP, ça marche", show: "gbr blb bw1 bp", ok: "bw1", seq: [["bp", "ok", "ping 172.17.0.3"]],
      h: "<p>Les deux conteneurs sont dans le même immeuble : si tu connais le numéro, tu peux sonner. C'est ce qu'on observe au TP.</p>",
      cmd: "docker exec nginx-lb ping -c 2 172.17.0.3  ## Ping de nginx-lb vers l'IP de worker-1 : ça répond." },
    { t: "Par nom, ça échoue", show: "gbr blb bw1 bp bno", err: "bw1", seq: [["bp", "err", "ping worker-1 ?"]],
      h: "<p>Le bridge par défaut n'a <b>pas d'annuaire</b> : personne ne sait à quelle porte habite « worker-1 ».</p><p>Conséquence au TP : nginx-lb refuse de démarrer avec <code>[emerg] host not found in upstream \"worker-1:80\"</code>.</p>",
      cmd: "docker exec nginx-lb ping worker-1  ## Même test, mais par le nom.\n> ping: bad address 'worker-1'" },
    { t: "Un réseau perso : l'immeuble avec annuaire", show: "gbr blb bw1 bno gnet dns nlb nw1 nw2 qd n1", dim: "gbr blb bw1 bno", hi: "dns", ok: "nw1", seq: [["qd", "w1", "worker-1 ?"], ["qd", "w1", "172.18.0.2", true], ["n1", "ok", "ping worker-1"]],
      h: "<p>Un réseau créé avec <code>docker network create</code> fournit un <b>DNS intégré</b> (127.0.0.11) : chaque conteneur trouve les autres par leur <code>--name</code>.</p><p>C'est ce qui a débloqué le TP.</p>",
      cmd: "docker network create net-lb  ## Crée un bridge personnalisé, avec son DNS intégré (127.0.0.11).\ndocker rm -f nginx-lb worker-1  ## On repart de zéro : un conteneur ne change pas de réseau tout seul.\ndocker run -d --network net-lb --name worker-1 nginx:alpine  ## worker-1 est branché sur net-lb : son nom est inscrit dans l'annuaire.\ndocker exec nginx-lb nslookup worker-1  ## Depuis un autre conteneur de net-lb, le nom donne l'IP." },
    { t: "Chaque réseau est isolé", show: "gbr blb bw1 gnet dns nlb nw1 nw2 n1 n2 x", dim: "dns", bad: "x", seq: [["x", "err", "bloqué"]],
      h: "<p>Deux immeubles différents ne communiquent pas : un conteneur du bridge par défaut ne joint pas net-lb.</p><p>Pour brancher un conteneur existant sur un autre réseau, sans le recréer :</p>",
      cmd: "docker network connect net-lb worker-1  ## Branche un conteneur existant sur un réseau, sans le recréer.\ndocker network inspect net-lb  ## Liste les conteneurs de net-lb et leurs IP." },
    { t: "host et none : les deux cas extrêmes", show: "ghost gnone hh nn", hi: "hh nn",
      h: "<ul><li><b>host</b> : le conteneur <b>habite directement dans la maison</b>. Il partage les ports et l'IP de la VM ; <code>-p</code> est ignoré. Deux conteneurs ne peuvent pas prendre le même port.</li><li><b>none</b> : une <b>pièce fermée à clé</b>. Seulement l'interface locale, aucun réseau.</li></ul>",
      cmd: "docker run -d --network host nginx:alpine  ## nginx écoute directement sur le port 80 de la VM. Un -p serait ignoré.\ndocker run --rm --network none alpine ip addr  ## Seulement lo. --rm supprime le conteneur à la fin." },
    { t: "Comparer les quatre modes", widget: "#reseaux", h: "<p>Choisis un mode : l'immeuble, les tests (ping par IP, par nom, accès depuis la VM) et les commandes correspondantes.</p>" }
  ] },

/* ---------------------------------------------------------------- 7 */
{ id: "nat", n: 7, title: "Ports, NAT & socat", blurb: "Du navigateur du Mac jusqu'au worker : trois traductions d'adresse, pas à pas.", tags: ["-p 8080:80", "DNAT", "socat"],
  scene: {
    groups: [G("gmac", 12, 150, 300, 160, "Mac"), G("gvm", 325, 40, 465, 420, "VM Ubuntu · 192.168.64.5"), G("gnet", 492, 75, 288, 360, "net-lb")],
    nodes: [
      N("mac", 25, 200, 130, 64, "Navigateur", "localhost:8080", "user"),
      N("so", 172, 200, 128, 64, "socat", "relais :8080", "net"),
      N("nat", 340, 200, 138, 64, "iptables", "DNAT 8080 → :80", "lb"),
      N("lb", 508, 200, 130, 64, "nginx-lb", "172.18.0.4:80", "lb"),
      N("w1", 660, 110, 110, 58, "worker-1", ".2:80", "w1"),
      N("w2", 660, 300, 110, 58, "worker-2", ".3:80", "w2")
    ],
    edges: [E("e1", "mac", "so"), E("e2", "so", "nat"), E("e3", "nat", "lb"), E("e4", "lb", "w1"), E("e5", "lb", "w2")]
  },
  steps: [
    { t: "Le trajet complet d'une requête", show: "gmac gvm gnet mac so nat lb w1 w2 e1 e2 e3 e4 e5", seq: [["e1", "a", ""], ["e2", "a", ""], ["e3", "lb", ""], ["e4", "w1", ""], ["e4", "w1", "", true], ["e3", "w1", "", true], ["e2", "w1", "", true], ["e1", "w1", "WELCOME", true]],
      h: "<p>Ubuntu tourne dans une VM sur le Mac. Pour que <code>http://localhost:8080</code> dans le navigateur du Mac atteigne un worker, la requête change <b>trois fois</b> d'adresse.</p><p>Avance pour voir chaque traduction.</p>" },
    { t: "Traduction 1 : socat, un coursier", show: "gmac gvm gnet mac so nat lb w1 w2 e1 e2 e3 e4 e5", dim: "nat lb w1 w2 e3 e4 e5", hi: "so", seq: [["e1", "a", "→ 127.0.0.1:8080"], ["e2", "a", "→ 192.168.64.5:8080"]],
      h: "<p>socat écoute sur le port 8080 du Mac et, pour chaque connexion, en ouvre une <b>nouvelle</b> vers la VM, puis recopie les données dans les deux sens.</p><p>Analogie : un <b>coursier posté devant ta porte</b> qui reprend chaque colis et le livre lui-même.</p>",
      cmd: "brew install socat  ## Installe socat sur le Mac.\nsocat TCP-LISTEN:8080,bind=127.0.0.1,fork,reuseaddr TCP:192.168.64.5:8080  ## Écoute le port 8080 du Mac et relaie chaque connexion vers le port 8080 de la VM. fork = un sous-processus par connexion (sans lui, le 2e curl échoue), reuseaddr = relançable tout de suite, bind=127.0.0.1 = réservé au Mac lui-même.\ncurl localhost:8080  ## Depuis le Mac : la requête traverse socat, la VM, puis le LB." },
    { t: "Traduction 2 : le NAT de Docker", show: "gmac gvm gnet mac so nat lb w1 w2 e1 e2 e3 e4 e5", dim: "mac so w1 w2 e1 e4 e5", hi: "nat", seq: [["e2", "a", "dst :8080"], ["e3", "lb", "dst 172.18.0.4:80"]],
      h: "<p><code>-p 8080:80</code> ajoute une règle <b>DNAT</b> dans le pare-feu de la VM : la destination <code>:8080</code> est réécrite en <code>172.18.0.4:80</code>. C'est la <b>même</b> connexion, seul l'en-tête change.</p><p>Analogie : la <b>réception de l'immeuble</b> qui corrige l'adresse sur l'enveloppe et note l'échange pour la réponse.</p>",
      cmd: "sudo iptables -t nat -L DOCKER -n  ## Affiche la table NAT : on y voit la règle DNAT créée par -p 8080:80. -n = adresses en chiffres.\ndocker port nginx-lb  ## Résumé côté Docker des ports publiés.\n> 80/tcp -> 0.0.0.0:8080" },
    { t: "Traduction 3 : le reverse proxy", show: "gmac gvm gnet mac so nat lb w1 w2 e1 e2 e3 e4 e5", dim: "mac so nat e1 e2", hi: "lb", seq: [["e3", "lb", ""], ["e4", "w1", "→ worker-1:80"], ["e3", "lb", ""], ["e5", "w2", "→ worker-2:80"]],
      h: "<p>nginx-lb lit la requête HTTP, choisit un worker dans <code>upstream backend</code>, résout son nom via le DNS de net-lb et ouvre une <b>nouvelle</b> connexion vers lui.</p><p>Conséquence : le worker voit l'IP du LB comme client, pas la tienne (d'où <code>X-Real-IP</code>).</p>" },
    { t: "Le retour et les pièges", show: "gmac gvm gnet mac so nat lb w1 w2 e1 e2 e3 e4 e5", hi: "mac", seq: [["e4", "w1", "200 OK", true], ["e3", "w1", "", true], ["e2", "w1", "", true], ["e1", "w1", "WELCOME TO WORKER-1", true]],
      h: "<p>La réponse refait le chemin à l'envers, chaque traduction étant défaite dans l'ordre inverse.</p><ul><li>socat sans <code>fork</code> : une seule connexion puis il s'arrête.</li><li><code>Address already in use</code> : un vieux socat tourne encore (<code>lsof -nP -iTCP:8080</code>).</li><li>Ça marchait hier : l'IP de la VM a changé (<code>multipass list</code>).</li></ul>" },
    { t: "Le schéma détaillé et les alternatives", widget: "#socat", h: "<p>Clique sur chaque étape du trajet, compare socat, NAT et proxy, et vois les autres façons d'aller du Mac à la VM (port forwarding, tunnel SSH).</p>" }
  ] },

/* ---------------------------------------------------------------- 8 */
{ id: "lb", n: 8, title: "Cas pratique : load balancer", blurb: "Un nginx qui répartit le trafic entre deux workers. Les 7 algorithmes de répartition en démo, la panne, et la version Compose.", tags: ["upstream", "least_conn", "ip_hash"],
  scene: {
    groups: [G("gnet", 210, 40, 575, 410, "net-lb (bridge perso)")],
    nodes: [
      N("cl", 20, 200, 160, 74, "curl", "localhost:8080", "user"),
      N("cl2", 20, 60, 160, 74, "client B", "10.0.5.7", "user"),
      N("lb", 250, 197, 170, 80, "nginx-lb", "-p 8080:80", "lb"),
      N("w1", 580, 90, 185, 70, "worker-1", "WELCOME TO WORKER-1", "w1"),
      N("w2", 580, 310, 185, 70, "worker-2", "WELCOME TO WORKER-2", "w2"),
      N("conf", 250, 340, 170, 80, "upstream backend", "server worker-1:80; …", "meta")
    ],
    edges: [E("ec", "cl", "lb"), E("ec2", "cl2", "lb"),
            E("e1", "lb", "w1", { pts: [[420, 237], [500, 237], [500, 125], [580, 125]] }),
            E("e2", "lb", "w2", { pts: [[420, 237], [500, 237], [500, 345], [580, 345]] }),
            E("ef", "conf", "lb", { pts: [[335, 340], [335, 277]] })]
  },
  steps: [
    { t: "L'architecture du TP", show: "gnet cl lb w1 w2 ec e1 e2", h: "<p>Trois conteneurs <code>nginx:alpine</code> sur le réseau <code>net-lb</code> :</p><ul><li><b>worker-1</b> et <b>worker-2</b> servent chacun leur <code>index.html</code> (monté en volume) ;</li><li><b>nginx-lb</b> reçoit tout le trafic sur le port 8080 et le répartit.</li></ul><p>L'ordre compte : le réseau, puis les workers, puis le LB en dernier (on verra pourquoi à l'étape « L'ordre de démarrage compte »).</p>", cmd: "docker network create net-lb  ## Le réseau perso : il fournit l'annuaire (DNS) dont le LB a besoin pour trouver les workers par leur nom.\ndocker run -d --network net-lb --name worker-1 -v $(pwd)/worker-1:/usr/share/nginx/html nginx:alpine  ## Worker 1. Pas de -p : on ne le joint que par le LB.\ndocker run -d --network net-lb --name worker-2 -v $(pwd)/worker-2:/usr/share/nginx/html nginx:alpine  ## Worker 2, même chose avec sa propre page.\ndocker run -d --network net-lb --name nginx-lb -v $(pwd)/lb/lb.conf:/etc/nginx/conf.d/default.conf -p 8080:80 nginx:alpine  ## Le LB, en dernier. Sa config remplace celle par défaut, et lui seul est publié sur le port 8080.\ndocker ps  ## Trois conteneurs « Up »." },
    { t: "La config du load balancer", show: "gnet cl lb w1 w2 conf ec e1 e2 ef", hi: "conf", seq: [["ef", "lb", "lb.conf"]], h: "<p>Le bloc <code>upstream</code> déclare le groupe de serveurs ; <code>proxy_pass</code> y envoie les requêtes. C'est <b>dans</b> le bloc upstream qu'on choisira l'algorithme de répartition (étapes suivantes).</p><p>Chaque ligne commence par le mot-clé <code>server</code> : l'oublier donne <code>[emerg] unknown directive</code>.</p>", cmd: "upstream backend {  ## Déclare un groupe de serveurs nommé « backend ».\n    server worker-1:80;  ## Un membre du groupe : nom du conteneur (résolu par le DNS de net-lb) et port.\n    server worker-2:80;  ## Le second membre.\n}\nserver {  ## Le site que sert nginx-lb.\n    listen 80;  ## Port écouté dans le conteneur (publié en 8080 sur la VM).\n    location / { proxy_pass http://backend; }  ## Toute requête est transmise au groupe backend.\n}\ndocker exec nginx-lb nginx -t  ## Vérifie la config.\ndocker exec nginx-lb nginx -s reload  ## Applique une config modifiée sans couper le LB." },
    { t: "Algo 1 · Round-robin : chacun son tour", show: "gnet cl lb w1 w2 ec e1 e2", seq: [["ec", "a", "#1"], ["e1", "w1", "#1 → worker-1"], ["ec", "a", "#2"], ["e2", "w2", "#2 → worker-2"], ["ec", "a", "#3"], ["e1", "w1", "#3 → worker-1"], ["ec", "a", "#4"], ["e2", "w2", "#4 → worker-2"]], h: "<p>C'est l'algorithme <b>par défaut</b> : sans rien écrire, nginx envoie chaque requête au serveur suivant de la liste : 1, 2, 1, 2…</p><p>Simple et équitable tant que les serveurs se valent et que les requêtes durent à peu près pareil.</p>", cmd: "upstream backend {  ## Aucune directive d'algorithme : round-robin.\n    server worker-1:80;\n    server worker-2:80;\n}\nfor i in $(seq 1 8); do curl -s localhost:8080 | grep -o 'WORKER-[12]'; done  ## Envoie 8 requêtes et ne garde que le nom du worker qui a répondu.\n> WORKER-1\n> WORKER-2\n> WORKER-1\n> WORKER-2" },
    { t: "Algo 2 · Poids : weight", show: "gnet cl lb w1 w2 ec e1 e2", hi: "w1", lab: {"w1": "weight=3"}, seq: [["ec", "a", "#1"], ["e1", "w1", "#1"], ["ec", "a", "#2"], ["e1", "w1", "#2"], ["ec", "a", "#3"], ["e2", "w2", "#3"], ["ec", "a", "#4"], ["e1", "w1", "#4"]], h: "<p>Toujours du round-robin, mais <b>pondéré</b> : avec <code>weight=3</code>, worker-1 reçoit 3 requêtes quand worker-2 en reçoit 1.</p><p>nginx mélange les tours au lieu d'envoyer 3 requêtes d'affilée : sur 4 requêtes, l'ordre est 1, 1, 2, 1.</p><p>Usage : un serveur plus puissant que l'autre, ou une nouvelle version qu'on ne veut exposer qu'à une petite part du trafic.</p>", cmd: "upstream backend {\n    server worker-1:80 weight=3;  ## 3 parts du trafic pour worker-1.\n    server worker-2:80;  ## Sans weight, le poids vaut 1.\n}\nfor i in $(seq 1 8); do curl -s localhost:8080 | grep -o 'WORKER-[12]'; done  ## Sur 8 requêtes : 6 pour worker-1, 2 pour worker-2.\n> WORKER-1\n> WORKER-1\n> WORKER-2\n> WORKER-1" },
    { t: "Algo 3 · Le moins occupé : least_conn", show: "gnet cl lb w1 w2 ec e1 e2", hi: "w2", lab: {"w2": "3 requêtes lentes en cours", "w1": "0 en cours"}, seq: [["ec", "a", "#1"], ["e1", "w1", "#1 → libre"], ["ec", "a", "#2"], ["e1", "w1", "#2 → libre"], ["ec", "a", "#3"], ["e1", "w1", "#3 → libre"]], h: "<p>nginx compte les requêtes <b>en cours</b> sur chaque serveur et envoie la nouvelle à celui qui en a le moins.</p><p>Ici worker-2 traite trois requêtes lentes (un export, un upload…). En round-robin, il en recevrait une de plus sur deux et les clients attendraient. Avec <code>least_conn</code>, le trafic part vers worker-1, qui est libre.</p><p>À charge égale, il se comporte comme le round-robin. Il tient compte de <code>weight</code>.</p>", cmd: "upstream backend {\n    least_conn;  ## Choisit le serveur qui a le moins de connexions actives.\n    server worker-1:80;\n    server worker-2:80;\n}\ndocker exec nginx-lb nginx -s reload  ## Applique le changement d'algorithme sans couper le LB." },
    { t: "Algo 4 · Toujours le même client : ip_hash", show: "gnet cl cl2 lb w1 w2 ec ec2 e1 e2", lab: {"cl": "client A · 192.168.1.10", "cl2": "client B · 10.0.5.7"}, seq: [["ec", "a", "A"], ["e1", "w1", "A → worker-1"], ["ec2", "lb", "B"], ["e2", "w2", "B → worker-2"], ["ec", "a", "A"], ["e1", "w1", "A → worker-1"]], h: "<p>nginx calcule une empreinte (hash) de l'<b>adresse IP du client</b> : un même client tombe <b>toujours</b> sur le même worker. On parle de session « collante ».</p><p>Utile quand le serveur garde des données de session en mémoire (panier, connexion) : le client ne doit pas changer de serveur à chaque clic.</p><p>Détail : pour l'IPv4, seuls les <b>3 premiers octets</b> comptent. 192.168.1.10 et 192.168.1.23 vont donc au même endroit. Et depuis ta seule VM, tu verras toujours le même worker : c'est normal.</p>", cmd: "upstream backend {\n    ip_hash;  ## Le serveur est choisi d'après l'IP du client.\n    server worker-1:80;\n    server worker-2:80;\n}\nfor i in $(seq 1 8); do curl -s localhost:8080 | grep -o 'WORKER-[12]'; done  ## Depuis la même machine : toujours le même worker.\n> WORKER-1\n> WORKER-1\n> WORKER-1" },
    { t: "Algo 5 · Même URL, même serveur : hash", show: "gnet cl lb w1 w2 ec e1 e2", seq: [["ec", "a", "?page=1"], ["e1", "w1", "page 1"], ["ec", "a", "?page=2"], ["e2", "w2", "page 2"], ["ec", "a", "?page=1"], ["e1", "w1", "page 1"]], h: "<p><code>hash</code> fonctionne comme ip_hash, mais sur la <b>clé de ton choix</b>. Avec <code>$request_uri</code> (le chemin et les paramètres), une même URL revient toujours au même serveur.</p><p>Usage : des serveurs qui gardent un <b>cache</b>. Chaque page n'est mise en cache que sur un seul worker, au lieu d'être dupliquée partout.</p><p><code>consistent</code> active le hachage cohérent : si on ajoute ou retire un serveur, seule une petite partie des URL change de place.</p>", cmd: "upstream backend {\n    hash $request_uri consistent;  ## La clé de répartition est l'URL demandée.\n    server worker-1:80;\n    server worker-2:80;\n}\nfor p in 1 2 1 2; do curl -s \"localhost:8080/?page=$p\" | grep -o 'WORKER-[12]'; done  ## La même page revient toujours au même worker.\n> WORKER-1\n> WORKER-2\n> WORKER-1\n> WORKER-2" },
    { t: "Algo 6 · Au hasard : random", show: "gnet cl lb w1 w2 ec e1 e2", hi: "lb", seq: [["ec", "a", "#1"], ["e2", "w2", "tirage → 2"], ["ec", "a", "#2"], ["e1", "w1", "tirage → 1"], ["ec", "a", "#3"], ["e1", "w1", "tirage → 1"]], h: "<p><code>random</code> tire un serveur au hasard (en tenant compte des poids). Sur beaucoup de requêtes, la répartition est équilibrée, mais pas dans un ordre prévisible.</p><p>La variante <code>random two least_conn</code> tire <b>deux</b> serveurs au hasard et garde le moins occupé des deux. C'est utile quand <b>plusieurs</b> load balancers partagent les mêmes serveurs : chacun ne connaît que ses propres connexions, et le hasard évite qu'ils se ruent tous sur le même serveur.</p>", cmd: "upstream backend {\n    random two least_conn;  ## Tire deux serveurs au hasard, garde celui qui a le moins de connexions.\n    server worker-1:80;\n    server worker-2:80;\n}\nfor i in $(seq 1 8); do curl -s localhost:8080 | grep -o 'WORKER-[12]'; done  ## Ordre imprévisible, mais à peu près moitié-moitié sur beaucoup de requêtes.\n> WORKER-2\n> WORKER-1\n> WORKER-1\n> WORKER-2" },
    { t: "Algo 7 · Le remplaçant : backup", show: "gnet cl lb w1 w2 ec e1 e2", err: "w1", bad: "e1", lab: {"w2": "backup · prend le relais"}, seq: [["ec", "a", "#1"], ["e1", "err", "worker-1 KO"], ["e2", "w2", "backup répond"]], h: "<p>Un serveur marqué <code>backup</code> ne reçoit <b>rien</b> tant que les serveurs principaux répondent. Il ne sert que si <b>tous</b> les principaux sont indisponibles.</p><p>Ici worker-1 est arrêté : nginx bascule sur worker-2. Quand worker-1 revient, le trafic repart vers lui.</p><p>Usage : une page de maintenance, ou un serveur de secours moins puissant. <code>backup</code> ne se combine pas avec <code>ip_hash</code>, <code>hash</code> ni <code>random</code>.</p>", cmd: "upstream backend {\n    server worker-1:80;  ## Le serveur principal.\n    server worker-2:80 backup;  ## Utilisé seulement si worker-1 est indisponible.\n}\ndocker stop worker-1  ## Simule la panne du principal.\nfor i in $(seq 1 8); do curl -s localhost:8080 | grep -o 'WORKER-[12]'; done  ## Toutes les réponses viennent maintenant de worker-2.\n> WORKER-2\n> WORKER-2\ndocker start worker-1  ## Le principal revient : le trafic repart vers lui." },
    { t: "Un worker tombe en panne", show: "gnet cl lb w1 w2 ec e1 e2", err: "w2", bad: "e2", seq: [["ec", "a", ""], ["e2", "err", "échec"], ["e1", "w1", "nginx réessaie"]], h: "<p>Quel que soit l'algorithme, si worker-2 ne répond plus, nginx renvoie la requête sur worker-1 et le marque indisponible pendant un moment. Le client ne voit rien.</p><p>Par défaut : <b>1 échec</b> suffit, et le serveur est écarté <b>10 secondes</b>. On règle ça avec <code>max_fails</code> et <code>fail_timeout</code>.</p><p>Si <b>tous</b> les workers sont tombés : <b>502 Bad Gateway</b>.</p>", cmd: "upstream backend {\n    server worker-1:80;\n    server worker-2:80 max_fails=3 fail_timeout=30s;  ## Écarté 30 s après 3 échecs (par défaut : 1 échec, 10 s).\n}\ndocker stop worker-2  ## Simule la panne.\ndocker logs nginx-lb 2>&1 | tail -3  ## Les dernières lignes du LB montrent l'erreur de connexion.\n> [error] connect() failed (111: Connection refused) while connecting to upstream" },
    { t: "L'ordre de démarrage compte", show: "gnet cl lb ec", err: "lb", lab: {"lb": "Exited (1)"}, h: "<p>nginx résout les noms de l'upstream <b>au démarrage</b>. Si le LB démarre avant les workers, ou sur le bridge par défaut, il quitte aussitôt.</p><p>Donc : réseau perso, workers d'abord, LB ensuite. Avec Compose : <code>depends_on</code>.</p>", cmd: "docker ps -a  ## nginx-lb apparaît « Exited (1) » : il a démarré puis s'est arrêté.\ndocker logs nginx-lb  ## La raison est écrite en clair.\n> [emerg] host not found in upstream \"worker-1:80\"\ndocker start nginx-lb  ## Une fois les workers lancés, il suffit de le redémarrer." },
    { t: "Quel algorithme choisir ?", show: "gnet cl lb w1 w2 ec e1 e2", h: "<table class=\"algos\"><thead><tr><th>Algorithme</th><th>Directive</th><th>Quand l'utiliser</th></tr></thead><tbody><tr><td>Round-robin</td><td><code>(rien)</code></td><td>Serveurs identiques, requêtes courtes. Le défaut.</td></tr><tr><td>Poids</td><td><code>weight=3</code></td><td>Serveurs de puissance différente, mise en production progressive.</td></tr><tr><td>Moins occupé</td><td><code>least_conn</code></td><td>Requêtes de durée très variable (uploads, exports).</td></tr><tr><td>IP du client</td><td><code>ip_hash</code></td><td>Sessions gardées en mémoire sur le serveur.</td></tr><tr><td>Clé au choix</td><td><code>hash $request_uri</code></td><td>Serveurs avec cache : une URL, un serveur.</td></tr><tr><td>Hasard</td><td><code>random two least_conn</code></td><td>Plusieurs load balancers devant les mêmes serveurs.</td></tr><tr><td>Secours</td><td><code>backup</code></td><td>Serveur de réserve, page de maintenance.</td></tr></tbody></table><p>Tous se règlent dans le bloc <code>upstream</code>, puis <code>nginx -t</code> et <code>nginx -s reload</code>.</p>" },
    { t: "Simulateur du load balancer", h: "<p>Envoie des requêtes, change d'algorithme, arrête un worker ou ralentis-en un, et regarde la répartition.</p>", widget: "#sim" },
    { t: "La même chose avec Docker Compose", h: "<p>Les fichiers du TP (<code>lb.conf</code>, <code>index.html</code>), le <code>docker-compose.yml</code> qui remplace toutes les commandes <code>docker run</code>, les tests curl, et la correspondance entre options de <code>docker run</code> et clés Compose.</p>", widget: "#fichiers" }
  ] },

/* ---------------------------------------------------------------- 9 */
{ id: "enquete", n: 9, title: "Enquêter & dépanner", blurb: "La méthode, les logs, inspect, exec, le diagnostic réseau, les ressources et l'aide-mémoire.", tags: ["logs", "inspect", "debug"],
  scene: {
    groups: [G("gm", 12, 30, 776, 150, "Tester de l'intérieur vers l'extérieur"), G("gl", 12, 250, 776, 170, "Où vont les logs")],
    nodes: [
      N("m1", 25, 70, 115, 84, "1. Existe ?", "ps -a", "host"),
      N("m2", 152, 70, 115, 84, "2. Logs", "logs --tail", "w2"),
      N("m3", 279, 70, 115, 84, "3. Dedans", "exec wget", "ctr"),
      N("m4", 406, 70, 115, 84, "4. Voisin", "exec nslookup", "w1"),
      N("m5", 533, 70, 115, 84, "5. Hôte", "curl :8080", "lb"),
      N("m6", 660, 70, 115, 84, "6. Dehors", "Mac, cloud", "user"),
      N("p1", 25, 300, 130, 84, "nginx", "PID 1", "ctr"),
      N("p2", 180, 300, 130, 84, "stdout", "stderr", "net"),
      N("p3", 335, 300, 135, 84, "dockerd", "pilote json-file", "lb"),
      N("p4", 495, 300, 135, 84, "fichier", "…-json.log", "store"),
      N("p5", 655, 300, 120, 84, "docker logs", "relit", "user")
    ],
    edges: [E("a1", "m1", "m2"), E("a2", "m2", "m3"), E("a3", "m3", "m4"), E("a4", "m4", "m5"), E("a5", "m5", "m6"),
            E("b1", "p1", "p2"), E("b2", "p2", "p3"), E("b3", "p3", "p4"), E("b4", "p4", "p5")]
  },
  steps: [
    { t: "La méthode : une couche à la fois", show: "gm m1 m2 m3 m4 m5 m6 a1 a2 a3 a4 a5", seq: [["a1", "a", ""], ["a2", "a", ""], ["a3", "a", ""], ["a4", "a", ""], ["a5", "a", ""]],
      h: "<p>Quand ça ne marche pas, on ne devine pas : on teste de proche en proche. Le <b>premier maillon qui casse</b> est le coupable.</p><ol style=\"margin:0;padding-left:18px\"><li>Le conteneur existe-t-il, quel est son STATUS ?</li><li>Que disent les logs ?</li><li>Le service répond-il <b>dans</b> le conteneur ?</li><li>Depuis un autre conteneur ?</li><li>Depuis l'hôte, par le port publié ?</li><li>Depuis le Mac ou Internet ?</li></ol>" },
    { t: "D'où viennent les logs", show: "gl p1 p2 p3 p4 p5 b1 b2 b3 b4", seq: [["b1", "w2", "GET /"], ["b2", "w2", ""], ["b3", "w2", ""], ["b4", "w2", ""]],
      h: "<p>Docker enregistre ce que le PID 1 écrit sur <b>stdout</b> et <b>stderr</b>, dans un fichier JSON par conteneur. <code>docker logs</code> relit ce fichier.</p><ul><li>L'image nginx envoie access.log sur stdout et error.log sur stderr : tout apparaît.</li><li>Les logs <b>disparaissent</b> au <code>docker rm</code> : lis-les avant.</li><li>Ils grossissent sans limite : <code>--log-opt max-size=10m</code>.</li></ul>",
      cmd: "docker logs -f --tail 20 nginx-lb  ## Les 20 dernières lignes, puis la suite en direct. Ctrl+C pour sortir.\ndocker logs nginx-lb 2>&1 | grep emerg  ## nginx écrit ses erreurs sur stderr : 2>&1 les fusionne dans stdout pour que grep les voie." },
    { t: "Arbre de diagnostic", widget: "#debug", h: "<p>Réponds aux questions : l'arbre te mène à la cause probable et aux commandes à taper.</p>" },
    { t: "Lire les logs", widget: "#logs", h: "<p>Les options de <code>docker logs</code>, les niveaux d'erreur nginx, une ligne d'access.log décodée morceau par morceau et les codes HTTP.</p>" },
    { t: "docker inspect et docker exec", widget: "#inspect", h: "<p>Clique sur une valeur du JSON pour obtenir la commande <code>inspect -f</code> exacte. Puis : entrer dans un conteneur, un conteneur de dépannage, et que faire quand il ne reste pas debout.</p>" },
    { t: "Diagnostic réseau en 10 questions", widget: "#debug-reseau", h: "<p>Du plus simple au plus fin : même réseau, DNS, ping, port en écoute, HTTP, port publié, NAT, accès extérieur, paquets.</p>" },
    { t: "Ressources, événements, santé", widget: "#ressources", h: "<p><code>docker stats</code>, <code>top</code>, <code>events</code>, limites, politiques de redémarrage, healthcheck, disque plein et codes de sortie.</p>" },
    { t: "Aide-mémoire des commandes", widget: "#memo", h: "<p>Environ 80 commandes classées. Tape un mot pour filtrer.</p>" }
  ] }
];

/* ============ Encadrés « À retenir » / « Piège » par étape (chapitre-numéro) ============ */
const TIPS = {
  "pourquoi-2": ["tip", "Même image ⇒ même comportement, sur ton Mac comme sur le serveur."],
  "pourquoi-4": ["tip", "Conteneur = un processus isolé (namespaces) et limité (cgroups). Pas d'OS invité."],
  "images-3": ["warn", "<code>EXPOSE</code> n'ouvre aucun port. Seul <code>-p</code> (ou <code>ports:</code> en Compose) publie."],
  "images-5": ["tip", "Ce qui change rarement en haut du Dockerfile, ton code en bas : les rebuilds restent rapides."],
  "cycle-3": ["tip", "<code>stop</code> envoie SIGTERM puis SIGKILL après 10 s ; <code>kill</code> envoie SIGKILL tout de suite."],
  "volumes-1": ["warn", "<code>docker rm</code> efface la couche RW : tout ce qui n'est pas dans un volume est perdu."],
  "reseaux-3": ["warn", "Sur le bridge par défaut, pas de résolution par nom. Crée un réseau : <code>docker network create</code>."],
  "reseaux-4": ["tip", "Sur un réseau perso, Docker fournit un DNS interne : le nom du conteneur suffit."],
  "nat-3": ["tip", "<code>-p 8080:80</code> = « ce qui arrive sur le port 8080 de l'hôte est réécrit vers le port 80 du conteneur »."],
  "enquete-1": ["tip", "Pars de l'extérieur (le client) et avance d'un saut à la fois jusqu'au processus."],
  "moteur-3": ["tip", "La commande <code>docker</code> est un simple client : tout le travail est fait par <b>dockerd</b>."],
  "moteur-7": ["warn", "Quand le PID 1 s'arrête, le conteneur s'arrête. Une commande qui rend la main = conteneur <code>Exited</code>."],
  "moteur-8": ["warn", "<code>docker -exec</code> (avec un tiret) n'existe pas : les sous-commandes s'écrivent sans tiret."],
  "lb-3": ["tip", "Round-robin = l'algorithme par défaut. Rien à écrire pour l'avoir."],
  "lb-4": ["tip", "Les poids s'appliquent aussi à least_conn, hash et random."],
  "lb-5": ["tip", "least_conn regarde les requêtes <b>en cours</b>, pas le nombre total déjà servi."],
  "lb-6": ["warn", "Derrière un proxy ou un NAT, tous les clients ont la même IP : ip_hash les envoie tous au même worker."],
  "lb-7": ["tip", "<code>consistent</code> limite les déménagements d'URL quand on ajoute ou retire un serveur."],
  "lb-8": ["tip", "<code>random</code> seul = pur hasard. <code>two least_conn</code> = le moins occupé de deux tirés au sort."],
  "lb-9": ["warn", "<code>backup</code> est interdit avec <code>ip_hash</code>, <code>hash</code> et <code>random</code> : nginx refuse la config."],
  "lb-10": ["tip", "nginx marque le worker en échec et renvoie la requête vers l'autre : le client ne voit rien."],
  "lb-11": ["warn", "nginx résout les noms au démarrage : workers d'abord, LB ensuite."]
};

