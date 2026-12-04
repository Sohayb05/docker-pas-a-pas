/* =====================================================================
   commandes.js — terminal expliqué (auteur : Sohayb)
   Format d'un bloc de commandes dans content.js, une ligne par entrée :
     commande  ## explication en clair
     > sortie affichée par la commande
     # remarque
   Les lignes docker sont en plus découpées en « pastilles » :
   chaque option reçoit sa signification, tirée du glossaire ci-dessous.
   ===================================================================== */
const COMMANDES = (() => {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* Sous-commandes docker */
  const SUB = {
    run: "crée et démarre un conteneur", create: "crée un conteneur sans le démarrer", start: "démarre un conteneur arrêté",
    stop: "arrêt propre (SIGTERM, puis SIGKILL après 10 s)", restart: "stop puis start", kill: "arrêt immédiat (SIGKILL)",
    pause: "gèle ses processus", unpause: "dégèle ses processus", rm: "supprime un conteneur", ps: "liste les conteneurs",
    exec: "lance une commande dans un conteneur qui tourne", logs: "affiche ce que le conteneur écrit (stdout + stderr)",
    inspect: "tous les détails, en JSON", port: "affiche les ports publiés", pull: "télécharge une image", push: "envoie une image au registry",
    build: "construit une image depuis un Dockerfile", tag: "donne un nom de plus à une image", login: "se connecte au registry",
    "network create": "crée un réseau", "network ls": "liste les réseaux", "network inspect": "détails d'un réseau : sous-réseau, conteneurs, IP",
    "network connect": "branche un conteneur existant sur un réseau", "volume create": "crée un volume nommé", "volume ls": "liste les volumes",
    "image ls": "liste les images locales", "image history": "montre les couches d'une image"
  };
  /* Options : « sous-commande option » d'abord, puis l'option seule. v = l'option attend une valeur. */
  const OPT = {
    "-d": { m: "en arrière-plan : te rend la main" },
    "--name": { v: 1, m: (x) => "nom du conteneur : " + x },
    "-p": { v: 1, m: (x) => { const p = x.split(":"); return p.length >= 2 ? "port " + p[p.length - 2] + " de la VM → port " + p[p.length - 1] + " du conteneur" : "publie un port"; } },
    "-v": { v: 1, m: (x) => {
      const p = x.split(":"); const ro = p[2] === "ro";
      const named = p[0] && !p[0].includes("/");
      const file = /\.[a-z0-9]+$/i.test(p[0].split("/").pop() || "");
      return (named ? "volume nommé « " + p[0] + " »" : (file ? "le fichier " : "le dossier ") + p[0].replace("$(pwd)", ".") + " de la VM") + " monté sur " + (p[1] || "?") + " dans le conteneur" + (ro ? " · lecture seule" : "");
    } },
    "--network": { v: 1, m: (x) => x === "host" ? "partage le réseau de la VM" : x === "none" ? "aucun réseau" : "branché sur le réseau " + x },
    "--rm": { m: "supprimé automatiquement à l'arrêt" },
    "-it": { m: "terminal interactif (-i entrée ouverte, -t terminal)" },
    "ps -a": { m: "aussi les conteneurs arrêtés" },
    "rm -f": { m: "force : arrête puis supprime" },
    "logs -f": { m: "suit en direct (Ctrl+C pour sortir)" },
    "--tail": { v: 1, m: (x) => "seulement les " + x + " dernières lignes" },
    "build -t": { v: 1, m: (x) => "nom:tag de l'image : " + x }
  };
  const IMAGE_SUBS = new Set(["run", "create", "pull", "push", "image history"]);
  const CTR_SUBS = new Set(["exec", "logs", "stop", "start", "restart", "kill", "pause", "unpause", "rm", "inspect", "port"]);

  function tokens(s) {
    const out = []; let cur = "", q = null;
    for (const ch of s) {
      if (q) { cur += ch; if (ch === q) q = null; continue; }
      if (ch === "'" || ch === '"') { q = ch; cur += ch; continue; }
      if (/\s/.test(ch)) { if (cur) out.push(cur); cur = ""; continue; }
      cur += ch;
    }
    if (cur) out.push(cur);
    return out;
  }

  /* Découpe une ligne docker en pastilles [texte, sens]. */
  function chips(line) {
    let t = tokens(line);
    const res = [];
    if (t[0] === "sudo") { res.push(["sudo", "en administrateur"]); t = t.slice(1); }
    if (t[0] !== "docker") return res.length ? res : null;
    let i = 1, sub = t[1] || "";
    if (["network", "volume", "image", "container"].includes(sub) && t[2]) { sub += " " + t[2]; i = 3; } else i = 2;
    if (!SUB[sub]) return null;
    res.push(["docker " + sub, SUB[sub]]);
    let positional = 0;
    for (; i < t.length; i++) {
      const tok = t[i];
      if (tok === "|" || tok === "2>&1") {
        if (tok === "2>&1") { res.push(["2>&1", "fusionne les erreurs (stderr) avec la sortie normale"]); continue; }
        const rest = t.slice(i + 1).join(" ");
        if (/^grep/.test(rest)) res.push(["| " + rest, "ne garde que les lignes qui contiennent ce texte"]);
        else if (/^tail/.test(rest)) res.push(["| " + rest, "ne garde que les dernières lignes"]);
        else res.push(["| " + rest, "passe le résultat à une autre commande"]);
        break;
      }
      if (tok.startsWith("-")) {
        const o = OPT[sub + " " + tok] || OPT[tok];
        if (o && o.v) { const val = t[++i] || ""; res.push([tok + " " + val, typeof o.m === "function" ? o.m(val) : o.m]); }
        else if (o) res.push([tok, typeof o.m === "function" ? o.m("") : o.m]);
        else res.push([tok, "option"]);
        continue;
      }
      positional++;
      if (IMAGE_SUBS.has(sub) && positional === 1) { res.push([tok, tok.includes(":") ? "image (nom:tag)" : "image"]); continue; }
      if (sub === "exec" && positional === 1) { res.push([tok, "le conteneur visé"]); res.push([t.slice(i + 1).join(" "), "la commande lancée dedans"]); break; }
      if ((sub === "run" || sub === "create") && positional === 2) { res.push([t.slice(i).join(" "), "remplace la commande par défaut de l'image"]); break; }
      if (CTR_SUBS.has(sub)) { res.push([tok, "conteneur (nom ou début d'ID)"]); continue; }
      if (sub.startsWith("network") || sub.startsWith("volume")) { res.push([tok, sub.startsWith("network") ? "réseau ou conteneur" : "volume"]); continue; }
      if (sub === "build" && tok === ".") { res.push([".", "le dossier de build (avec le Dockerfile)"]); continue; }
      res.push([tok, ""]);
    }
    return res;
  }

  const IS_CMD = /^(sudo |docker|curl|brew|socat|for |newgrp|multipass|lsof|cloud-init|mkdir|nano|cp |ping|ls )/;

  function render(src) {
    const rows = src.split("\n").map((raw) => {
      if (/^> ?/.test(raw)) return '<div class="tx-out">' + esc(raw.replace(/^> ?/, "")) + "</div>";
      if (/^# /.test(raw)) return '<div class="tx-note">' + esc(raw.slice(2)) + "</div>";
      const k = raw.indexOf("  ## ");
      const code = k >= 0 ? raw.slice(0, k) : raw;
      const why = k >= 0 ? raw.slice(k + 5) : "";
      const isCmd = IS_CMD.test(code.trim());
      let h = '<div class="tx-row' + (isCmd ? " cmd" : " code") + '"><div class="tx-line">' + (isCmd ? '<span class="tx-p">$</span>' : "") + "<code>" + esc(code) + "</code></div>";
      const ch = isCmd ? chips(code.trim()) : null;
      if (ch && ch.length) h += '<div class="tx-chips">' + ch.map((c) => '<span class="tx-chip"><code>' + esc(c[0]) + "</code>" + (c[1] ? "<em>" + esc(c[1]) + "</em>" : "") + "</span>").join("") + "</div>";
      if (why) h += '<div class="tx-why">' + esc(why) + "</div>";
      return h + "</div>";
    });
    return '<div class="termx"><div class="tx-head"><span></span><span></span><span></span><b>Commandes expliquées</b></div>' + rows.join("") + "</div>";
  }
  return { render, chips };
})();
