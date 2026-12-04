# Docker pas à pas

**Un cours interactif sur Docker, en français, où chaque idée est une maquette 3D animée qu'on fait avancer étape par étape.**

Conçu, écrit et construit par **[Sohayb](https://github.com/Sohayb05)**.

👉 **Le cours en ligne : https://sohayb05.github.io/docker-pas-a-pas/**

![Aperçu : un load balancer nginx et deux workers en maquette isométrique](og.png)

## Ce que contient le cours

| # | Chapitre | Ce qu'on y voit |
|---|---|---|
| 1 | Pourquoi Docker | « ça marche sur ma machine », VM contre conteneur, image contre conteneur |
| 2 | Sous le capot | installation, CLI, daemon, registry, PID 1, `docker exec` |
| 3 | Images & couches | Dockerfile, couches, cache de build, push |
| 4 | Cycle de vie | create, start, stop, kill, pause, rm |
| 5 | Volumes | bind mount d'un dossier, d'un fichier, volume nommé |
| 6 | Réseaux | bridge par défaut, réseau perso et son DNS, host, none |
| 7 | Ports, NAT & socat | le trajet complet d'une requête, du Mac jusqu'au worker |
| 8 | Load balancer | **les 7 algorithmes de nginx en démo** : round-robin, weight, least_conn, ip_hash, hash, random, backup |
| 9 | Enquêter & dépanner | méthode, logs, inspect, diagnostic réseau, aide-mémoire |

Chaque commande est affichée dans un terminal expliqué : chaque option est traduite en clair, avec une phrase sur son rôle dans le TP.

## Lancer le site

Aucune installation : ouvre `index.html` dans un navigateur.
Pour le publier, le dossier se déploie tel quel (Vercel, GitHub Pages, Netlify…).

## Organisation du code

```
index.html            la page (et les simulateurs)
css/base.css          styles du site
css/ui.css            narration, terminal expliqué, pages À propos et Fin
css/iso.css           style des maquettes 3D
js/iso.js             moteur isométrique : machines, câbles, paquets, caméra
js/scenes.js          position des machines dans chaque chapitre
js/content.js         textes du cours : chapitres, étapes, encadrés
js/commandes.js       terminal expliqué et glossaire des options docker
js/app.js             navigation, accueil, À propos, fin du cours
js/lab-*.js           simulateurs (cache de build, cycle de vie, load balancer…)
outils/og.html        génère l'image d'aperçu og.png
```

**Modifier le cours** : le texte est dans `js/content.js`. Une ligne de commande s'écrit `commande  ## explication`, une sortie `> texte`.
**Déplacer une machine** : `js/scenes.js`, par exemple `w1: { x: 19, y: 5, h: 42 }`.

## Licence

© 2026 Sohayb. Code sous licence MIT, contenu du cours sous licence CC BY 4.0 : tu peux le réutiliser et le modifier, **à condition de citer l'auteur**. Voir [LICENSE](LICENSE).
