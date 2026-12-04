/* Docker pas à pas · © 2026 Sohayb · https://github.com/Sohayb05 */
(function () {
  const H = [
    "<b>Navigateur du Mac.</b> Il envoie <code>GET /</code> à <code>127.0.0.1:8080</code>. Rien n'est traduit pour l'instant : il croit parler à un serveur sur le Mac.",
    "<b>Traduction 1 · socat (relais).</b> socat accepte la connexion sur 127.0.0.1:8080, puis en ouvre une <b>nouvelle</b> vers <code>192.168.64.5:8080</code> et recopie les octets dans les deux sens. Destination : <code>127.0.0.1:8080</code> → <code>192.168.64.5:8080</code>.",
    "<b>Arrivée dans la VM.</b> La VM reçoit une connexion sur son port 8080. Aucun programme de la VM n'écoute vraiment ce port : c'est une règle du pare-feu qui va la détourner.",
    "<b>Traduction 2 · NAT Docker.</b> La règle DNAT créée par <code>-p 8080:80</code> réécrit la destination : <code>192.168.64.5:8080</code> → <code>172.18.0.4:80</code> (l'IP de nginx-lb sur net-lb). Même connexion, en-tête modifié. La réponse est réécrite dans l'autre sens automatiquement.",
    "<b>Traduction 3 · reverse proxy.</b> nginx-lb lit la requête HTTP, choisit un serveur du bloc <code>upstream backend</code>, résout son nom via le DNS de net-lb et ouvre une <b>nouvelle</b> connexion vers <code>172.18.0.2:80</code> (worker-1) ou <code>172.18.0.3:80</code> (worker-2).",
    "<b>Le worker répond.</b> nginx du worker lit <code>/usr/share/nginx/html/index.html</code> (ton dossier monté) et renvoie « WELCOME TO WORKER-1 » ou « WELCOME TO WORKER-2 ». La réponse refait tout le chemin à l'envers : nginx-lb → NAT → VM → socat → navigateur."
  ];
  const chain = document.getElementById("chain"), out = document.getElementById("hopExplain");
  function show(i) {
    chain.querySelectorAll(".hop").forEach((b) => { const on = +b.dataset.h === i; b.style.boxShadow = on ? "0 0 0 3px var(--accent-soft), var(--shadow)" : ""; b.setAttribute("aria-pressed", on ? "true" : "false"); });
    out.innerHTML = H[i];
  }
  chain.querySelectorAll(".hop").forEach((b) => { b.style.cursor = "pointer"; b.style.textAlign = "left"; b.style.color = "var(--ink)"; b.style.font = "inherit"; b.addEventListener("click", () => show(+b.dataset.h)); });
  show(1);
})();
