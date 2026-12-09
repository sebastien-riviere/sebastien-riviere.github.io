/* Tableau de bord des marchés publics IA — vanilla SVG, sans bibliothèque.
   Source : /outils/observatoire-ia/historique.json (cumul dédoublonné, mis à jour
   par .github/workflows/obs-history.yml) + data.json (consultations ouvertes).
   Deux modes :
     <div data-obs-dash="full">    tableau complet (page /marches-publics/)
     <div data-obs-dash="counter"> rangée de compteurs (accueil)                */
(function () {
  "use strict";
  var HIST = "/outils/observatoire-ia/historique.json";
  var LIVE = "/outils/observatoire-ia/data.json";
  var TH = [ // stack order bottom → top; colours come from CSS variables
    { k: "numerique", l: "Numérique", v: "--obs-num" },
    { k: "data", l: "Données", v: "--obs-data" },
    { k: "ia", l: "IA", v: "--obs-ia" }
  ];
  var MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var DAILY_FROM = "2026-06";  // collecte quotidienne depuis le 20/06/2026
  var WIDEN_AT = "2026-10";    // alertes e-mail : la collecte s'élargit

  var REG = {
    "Auvergne-Rhône-Alpes": "01 03 07 15 26 38 42 43 63 69 73 74",
    "Bourgogne-Franche-Comté": "21 25 39 58 70 71 89 90",
    "Bretagne": "22 29 35 56",
    "Centre-Val de Loire": "18 28 36 37 41 45",
    "Corse": "2A 2B 20",
    "Grand Est": "08 10 51 52 54 55 57 67 68 88",
    "Hauts-de-France": "02 59 60 62 80",
    "Île-de-France": "75 77 78 91 92 93 94 95",
    "Normandie": "14 27 50 61 76",
    "Nouvelle-Aquitaine": "16 17 19 23 24 33 40 47 64 79 86 87",
    "Occitanie": "09 11 12 30 31 32 34 46 48 65 66 81 82",
    "Pays de la Loire": "44 49 53 72 85",
    "Provence-Alpes-Côte d'Azur": "04 05 06 13 83 84",
    "Guadeloupe": "971", "Martinique": "972", "Guyane": "973",
    "La Réunion": "974", "Mayotte": "976"
  };
  var DEP2REG = {};
  Object.keys(REG).forEach(function (r) { REG[r].split(" ").forEach(function (d) { DEP2REG[d] = r; }); });

  function region(dep) {
    if (!dep) return null;
    var rs = {};
    String(dep).split(",").forEach(function (d) { var r = DEP2REG[d.trim()]; if (r) rs[r] = 1; });
    var k = Object.keys(rs);
    return k.length === 1 ? k[0] : (k.length ? "Plusieurs régions" : null);
  }
  function proc(p) { return p ? p.replace(/^Procédure\s+/i, "").replace(/^NC$/, "Non précisée") : null; }
  function nf(n) { return n.toLocaleString("fr-FR"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function monthLabel(m, long) { var p = m.split("-"); return MOIS[+p[1] - 1] + (long ? " " + p[0] : ""); }
  function el(tag, attrs, html) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    if (html != null) e.textContent = html;
    return e;
  }
  function nowMonth() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }

  function load() {
    return Promise.all([
      fetch(HIST + "?v=" + Date.now()).then(function (r) { return r.json(); }),
      fetch(LIVE + "?v=" + Date.now()).then(function (r) { return r.json(); }).catch(function () { return { items: [] }; })
    ]).then(function (r) {
      // Lignes marquées hors-sujet / doublon : conservées dans le fichier, exclues des chiffres.
      var keep = function (x) { return !(window.OBS_RULES ? OBS_RULES.noise(x) : x.x); };
      r[0].items = (r[0].items || []).filter(keep);
      r[1].items = (r[1].items || []).filter(keep);
      return r;
    });
  }
  function openCount(live) {
    var now = new Date();
    return (live.items || []).filter(function (x) { return x.dl && new Date(x.dl) >= now; }).length;
  }

  /* ── Compteurs ─────────────────────────────────────────── */
  function counters(items, live, compact) {
    var y = String(new Date().getFullYear()), m = nowMonth();
    var cY = items.filter(function (x) { return x.dp.slice(0, 4) === y; }).length;
    var cM = items.filter(function (x) { return x.dp.slice(0, 7) === m; }).length;
    var first = items.length ? items[0].dp.slice(0, 7) : m;
    var tiles = [
      [nf(openCount(live)), "consultations ouvertes", "en ce moment"],
      [nf(cM), "avis publiés", "en " + monthLabel(m, true)],
      [nf(cY), "avis publiés", "en " + y],
      [nf(items.length), "avis recensés", "depuis " + monthLabel(first, true)]
    ];
    return '<div class="obs-kpis' + (compact ? " compact" : "") + '">' + tiles.map(function (t) {
      return '<div class="obs-kpi"><b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[2] + '</small></div>';
    }).join("") + "</div>";
  }

  /* ── Barres mensuelles empilées ────────────────────────── */
  function topRounded(x, y, w, h, r) {
    r = Math.min(r, h, w / 2);
    return "M" + x + "," + (y + h) + "V" + (y + r) + "Q" + x + "," + y + " " + (x + r) + "," + y +
      "H" + (x + w - r) + "Q" + (x + w) + "," + y + " " + (x + w) + "," + (y + r) + "V" + (y + h) + "Z";
  }
  function monthly(host, items, tip) {
    var by = {};
    items.forEach(function (x) {
      var m = x.dp.slice(0, 7);
      by[m] = by[m] || { numerique: 0, data: 0, ia: 0, t: 0 };
      var k = by[m][x.th] != null ? x.th : "numerique";
      by[m][k]++; by[m].t++;
    });
    var months = [], first = items.length ? items[0].dp.slice(0, 7) : nowMonth(), cur = nowMonth();
    for (var d = new Date(first + "-01T00:00:00"); ; d.setMonth(d.getMonth() + 1)) {
      var mm = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
      months.push(mm); by[mm] = by[mm] || { numerique: 0, data: 0, ia: 0, t: 0 };
      if (mm >= cur) break;
    }
    var W = Math.max(300, Math.round(host.clientWidth || 760)), H = W < 520 ? 260 : 300, L = 30, R = 6, T = 48, B = 34;
    var max = Math.max.apply(null, months.map(function (m) { return by[m].t; })) || 1;
    var step = max > 100 ? 50 : max > 40 ? 20 : 10, top = Math.ceil(max / step) * step;
    var bw = (W - L - R) / months.length, gap = Math.max(2, bw * 0.28);
    var Y = function (v) { return T + (H - T - B) * (1 - v / top); };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "obs-svg", role: "img",
      "aria-label": "Avis publiés par mois et par thème, de " + monthLabel(months[0], true) + " à " + monthLabel(cur, true) });
    for (var g = 0; g <= top; g += step) {
      svg.appendChild(el("line", { x1: L, x2: W - R, y1: Y(g), y2: Y(g), class: g ? "grid" : "base" }));
      svg.appendChild(el("text", { x: L - 6, y: Y(g) + 4, class: "ax", "text-anchor": "end" }, g));
    }
    function marker(m, label, row) {
      var i = months.indexOf(m); if (i < 0) return;
      var x = L + i * bw, ty = 14 + row * 15;
      var end = x > W - 120;  // flip the label left of the line near the right edge
      svg.appendChild(el("line", { x1: x, x2: x, y1: ty - 10, y2: H - B, class: "mark" }));
      svg.appendChild(el("text", { x: x + (end ? -5 : 5), y: ty, class: "note", "text-anchor": end ? "end" : "start" }, label));
    }
    months.forEach(function (m, i) {
      var x = L + i * bw + gap / 2, w = bw - gap, y0 = H - B, o = by[m], partial = m < DAILY_FROM;
      var segs = TH.filter(function (t) { return o[t.k] > 0; });
      segs.forEach(function (t, j) {
        var h = (H - T - B) * o[t.k] / top, y = y0 - h;
        var isTop = j === segs.length - 1;
        var hh = Math.max(0, h - (isTop ? 0 : 2));
        var p = el("path", { d: isTop ? topRounded(x, y, w, hh, 4) : "M" + x + "," + (y + 2) + "h" + w + "v" + hh + "h" + (-w) + "Z",
          style: "fill:var(" + t.v + ")", class: partial ? "partial" : "" });
        svg.appendChild(p); y0 = y;
      });
      if (i % Math.max(1, Math.ceil(34 / bw)) === 0)
        svg.appendChild(el("text", { x: x + w / 2, y: H - B + 16, class: "ax", "text-anchor": "middle" }, monthLabel(m)));
      if (m.slice(5) === "01" || i === 0)
        svg.appendChild(el("text", { x: x + w / 2, y: H - B + 30, class: "ax yr", "text-anchor": "middle" }, m.slice(0, 4)));
      var hit = el("rect", { x: L + i * bw, y: T - 10, width: bw, height: H - T - B + 10, class: "hit" });  // pointer only: keyboard and screen readers get the table below
      var show = function (ev) {
        tip.show(ev, "<b>" + monthLabel(m, true) + "</b> · " + o.t + " avis" +
          TH.slice().reverse().map(function (t) { return '<span class="tr"><i style="background:var(' + t.v + ')"></i>' + t.l + "<em>" + o[t.k] + "</em></span>"; }).join("") +
          (partial ? '<span class="tn">Mois reconstitué, partiel</span>' : ""));
      };
      hit.addEventListener("mousemove", show); hit.addEventListener("mouseleave", tip.hide);
      svg.appendChild(hit);
    });
    marker(DAILY_FROM, "Collecte quotidienne", 0);
    marker(WIDEN_AT, "+ alertes e-mail", 1);
    host.appendChild(svg);

    var rows = months.slice().reverse().map(function (m) {
      var o = by[m];
      return "<tr><th scope=\"row\">" + monthLabel(m, true) + "</th><td>" + o.ia + "</td><td>" + o.data + "</td><td>" + o.numerique + "</td><td><b>" + o.t + "</b></td></tr>";
    }).join("");
    var det = document.createElement("details");
    det.className = "obs-table";
    det.innerHTML = "<summary>Voir les chiffres en tableau</summary><div class=\"tw\"><table><thead><tr><th scope=\"col\">Mois</th><th scope=\"col\">IA</th><th scope=\"col\">Données</th><th scope=\"col\">Numérique</th><th scope=\"col\">Total</th></tr></thead><tbody>" + rows + "</tbody></table></div>";
    host.appendChild(det);
  }

  /* ── Barres horizontales (région, procédure, type) ─────── */
  function hbars(host, items, fn, opts) {
    var c = {}, none = 0;
    items.forEach(function (x) { var k = fn(x); if (k) c[k] = (c[k] || 0) + 1; else none++; });
    var keys = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
    var lim = opts.limit || keys.length, shown = keys.slice(0, lim);
    if (opts.keep && c[opts.keep] && shown.indexOf(opts.keep) < 0) shown.push(opts.keep);
    var rest = keys.filter(function (k) { return shown.indexOf(k) < 0; }).reduce(function (s, k) { return s + c[k]; }, 0);
    var max = Math.max.apply(null, shown.map(function (k) { return c[k]; }).concat([1]));
    var html = '<ul class="obs-hb">' + shown.map(function (k) {
      var hl = k === opts.keep;
      return '<li' + (hl ? ' class="hl"' : "") + '><span class="lb">' + esc(k) + '</span><span class="tr"><i style="width:' +
        Math.max(2, 100 * c[k] / max).toFixed(1) + '%"></i></span><b>' + c[k] + "</b></li>";
    }).join("") + "</ul>";
    var known = items.length - none;
    html += '<p class="obs-src">' + (rest ? "Autres : " + rest + " · " : "") + "Renseigné pour " + known + " avis sur " + items.length +
      " (" + Math.round(100 * known / (items.length || 1)) + " %).</p>";
    host.innerHTML = html;
  }

  function tooltip(root) {
    var t = document.createElement("div");
    t.className = "obs-tip"; t.setAttribute("role", "status"); root.appendChild(t);
    return {
      show: function (ev, html) {
        t.innerHTML = html; t.style.display = "block";
        var r = root.getBoundingClientRect(), b = ev.target.getBoundingClientRect();
        var x = (ev.clientX || b.left + b.width / 2) - r.left, y = (ev.clientY || b.top + 40) - r.top;
        var tw = t.offsetWidth;
        t.style.left = Math.max(0, Math.min(r.width - tw, x + 14 > r.width - tw ? x - tw - 14 : x + 14)) + "px";
        t.style.top = Math.max(0, y - 20) + "px";
      },
      hide: function () { t.style.display = "none"; }
    };
  }

  function full(root, h, live) {
    var all = h.items || [];
    var years = Array.from(new Set(all.map(function (x) { return x.dp.slice(0, 4); }))).sort().reverse();
    var flt = "all";
    root.innerHTML =
      '<div class="obs-kpis-h"></div>' +
      '<div class="obs-filters" role="group" aria-label="Période"><span>Période</span>' +
      ['<button type="button" data-f="all" aria-pressed="true">Tout</button>'].concat(years.map(function (y) {
        return '<button type="button" data-f="' + y + '" aria-pressed="false">' + y + "</button>";
      })).join("") + "</div>" +
      '<div class="obs-card"><div class="obs-ch"><h3>Avis publiés par mois</h3><ul class="obs-leg">' +
      TH.slice().reverse().map(function (t) { return '<li><i style="background:var(' + t.v + ')"></i>' + t.l + "</li>"; }).join("") +
      '<li class="pt"><i></i>Partiel</li></ul></div><div class="obs-m"></div>' +
      '<p class="obs-src">Avant le 20 juin 2026, seuls les avis encore ouverts à cette date sont comptés (barres pâles). Les alertes e-mail ne comptent que si leur objet relève de l’IA, des données ou du numérique ; téléphonie et doublons sont écartés.</p></div>' +
      '<div class="obs-grid"><div class="obs-card"><h3>Par région</h3><div class="obs-r"></div></div>' +
      '<div class="obs-card"><h3>Par procédure</h3><div class="obs-p"></div><h3 class="sp">Par type de marché</h3><div class="obs-t"></div></div></div>' +
      '<p class="obs-src obs-meth"><b>Méthode.</b> Avis « intelligence artificielle, données, numérique » publiés en France (BOAMP, PLACE, alertes), captés chaque jour, filtrés et dédoublonnés. Un avis = une consultation, quel que soit son nombre de lots. Mise à jour : ' + esc(h.maj || "—") + ".</p>";
    var tip = tooltip(root);
    function draw() {
      var it = flt === "all" ? all : all.filter(function (x) { return x.dp.slice(0, 4) === flt; });
      root.querySelector(".obs-kpis-h").innerHTML = counters(all, live, false);
      var m = root.querySelector(".obs-m"); m.innerHTML = ""; lastW = m.clientWidth; monthly(m, it, tip);
      hbars(root.querySelector(".obs-r"), it, function (x) { return region(x.dep); }, { limit: 8, keep: "La Réunion" });
      hbars(root.querySelector(".obs-p"), it, function (x) { return proc(x.proc); }, {});
      hbars(root.querySelector(".obs-t"), it, function (x) { return x.tm || null; }, {});
    }
    var lastW = 0, rt;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { var w = root.querySelector(".obs-m").clientWidth; if (Math.abs(w - lastW) > 8) draw(); }, 150);
    });
    root.querySelectorAll(".obs-filters button").forEach(function (b) {
      b.addEventListener("click", function () {
        flt = b.getAttribute("data-f");
        root.querySelectorAll(".obs-filters button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        draw();
      });
    });
    draw();
  }

  function init() {
    var nodes = document.querySelectorAll("[data-obs-dash]");
    if (!nodes.length) return;
    load().then(function (r) {
      nodes.forEach(function (n) {
        if (n.getAttribute("data-obs-dash") === "counter") n.innerHTML = counters(r[0].items || [], r[1], true);
        else full(n, r[0], r[1]);
      });
    }).catch(function () {
      nodes.forEach(function (n) { n.innerHTML = '<p class="obs-src">Chiffres indisponibles pour le moment.</p>'; });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
