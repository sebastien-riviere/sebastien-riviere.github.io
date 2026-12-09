/* Observatoire marchés IA : tri du bruit et repérage IA, côté page.
   Mêmes règles que .github/scripts/obs_history.py (historique) et que le worker brain-os
   (obsBruit / OBS_IA_RX) : garder les trois alignés.
   - ia(it)    : l'avis porte réellement sur l'IA (mot-clé OU classement sémantique ia=1)
   - noise(it) : "hors-sujet" ou "doublon" si l'avis ne doit pas être compté, sinon "" */
(function () {
  var IA = /intelligence artificielle|intelligence a$|intelligence art$|\bias?\b|machine learning|apprentissage automatique|deep learning|modeles? de langage|\bllm|vision par ordinateur|reseaux? de neurones|agent conversationnel|chatbot|callbot|voicebot|prompt engineering/;
  var OFF = /telecommunication|telephonie|voix (et )?donnees|\bvdi\b|services? voix|fixe (et )?mobile|donnees et de voix|titres? restaurant|cheques? dejeuner/;
  var NUM = /donnees|\bdata\b|datalake|datawarehouse|business intelligence|decisionnel|dematerialis|logiciel|numerique|informatique|systemes? d information|digital|cyber|cloud|hebergement (de donnees|informatique|web|des (applications|sites|donnees|serveurs))|site (internet|web)|\bweb\b|application|plateforme (numerique|web|logiciel|de gestion|collaborative|lms)|\bsaas\b|\berp\b|\bged\b|serveurs?|infogerance|tierce maintenance|developpement (logiciel|d (une )?application|informatique|web)|automatisation|\brgpd\b|algorithm/;
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function title(it) { return it.o ? norm(it.o) : norm(String(it.k || "").split("|").slice(1).join("|") || it.k); }
  function ia(it) { return it.ia === 1 || IA.test(title(it)); }
  function noise(it) {
    if (it.x) return it.x;
    if (!it.o) return "";   // ligne d'historique : le marquage x posé par obs_history.py fait foi
    var t = title(it);
    if (ia(it)) return "";
    if (OFF.test(t) || (it.s === "mail" && !NUM.test(t))) return "hors-sujet";
    return "";
  }
  window.OBS_RULES = { ia: ia, noise: noise, norm: norm };
})();
