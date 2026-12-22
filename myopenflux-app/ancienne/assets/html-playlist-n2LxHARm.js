import{preparePublication as e,readMof as t,readPublicLibrary as n}from"./mof-CGTjOfEs.js";import{O as r,_ as i}from"./PlaybackPanel-D5cxh0sR.js";function a(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`).replaceAll(`'`,`&#39;`)}var o={fr:{unavailable:`Lecture indisponible. Essaie le lien vers la source.`,frameTitle:`Lecteur MyOpenFlux`,play:`Lire`,playAria:`Lire : `,source:`Ouvrir à la source`,onlinePlayer:`Ouvrir le lecteur de la playlist`,queue:`Médias de la playlist`,one:`média`,many:`médias`,playlist:`playlist`,library:`médiathèque`,intro:e=>`Copie de la ${e} au moment du partage. La lecture des médias nécessite Internet.`,noscript:`Utilise les liens « Ouvrir à la source » pour accéder aux médias.`},en:{unavailable:`Playback is unavailable. Try the link to the source.`,frameTitle:`MyOpenFlux player`,play:`Play`,playAria:`Play: `,source:`Open at the source`,onlinePlayer:`Open the playlist player`,queue:`Playlist media`,one:`item`,many:`items`,playlist:`playlist`,library:`library`,intro:e=>`Copy of the ${e} as it was when shared. Playing media requires an internet connection.`,noscript:`Use the “Open at the source” links to reach the media.`}},s=e=>`
const collection = document.querySelector('#collection');
const stage = document.querySelector('#stage');
const status = document.querySelector('#status');

function showPlayer(player, button) {
  stage.querySelector('audio,video')?.pause();
  stage.replaceChildren();
  button.closest('.playlist').querySelector('.player').append(stage, status);
  stage.append(player);
}

function select(button) {
  collection.querySelector('button[aria-current]')?.removeAttribute('aria-current');
  button.setAttribute('aria-current', 'true');
}

function play(button) {
  select(button);
  status.textContent = button.dataset.title;
  const media = document.createElement(button.dataset.kind);
  media.controls = true;
  media.addEventListener('error', () => {
    if (!stage.contains(media)) return;
    status.textContent = ${JSON.stringify(e.unavailable)};
  });
  media.addEventListener('ended', () => {
    if (!stage.contains(media)) return;
    const next = button.closest('li').nextElementSibling?.querySelector('button[data-kind]');
    if (next) play(next);
  });
  showPlayer(media, button);
  media.src = button.dataset.url;
  media.play().catch(() => {});
}

function openOnlinePlayer(button) {
  select(button);
  const frame = document.createElement('iframe');
  frame.title = ${JSON.stringify(e.frameTitle)};
  frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  frame.src = button.dataset.url;
  status.textContent = '';
  showPlayer(frame, button);
}

collection.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button?.hasAttribute('data-kind')) play(button);
  if (button?.hasAttribute('data-player')) openOnlinePlayer(button);
});
`;async function c(e,t){let n=`'unsafe-inline'`;if(globalThis.crypto?.subtle){let e=await crypto.subtle.digest(`SHA-256`,new TextEncoder().encode(s(o[t])));n=`'sha256-${btoa(String.fromCharCode(...new Uint8Array(e)))}'`}let r=new URL(`./embed/`,e);return[`default-src 'none'`,`script-src ${n}`,`style-src 'unsafe-inline'`,`media-src https:`,`frame-src ${r.protocol===`https:`?r.origin:`'none'`}`,`base-uri 'none'`,`form-action 'none'`].join(`; `)}async function l(e,n,i=`fr`){let a=await e.arrayBuffer(),{name:o,entries:s,branding:l}=t(a,!0);return p(o,`playlist`,`<div class="playlist">${d(s,r(a,n),i)}</div>`,await c(n,i),i,l)}async function u(t,i,s=`fr`){let{name:l,revision:u,playlists:f,branding:m}=n(await t.arrayBuffer());return p(l,`library`,(await Promise.all(f.map(async t=>{let n=e(t.id,t.name,u,t.entries,t.branding??m),c=n.blob?r(await n.blob.arrayBuffer(),i):``,l=t.entries.length;return`<details class="playlist"><summary>${a(t.name)} <small>· ${l} ${l===1?o[s].one:o[s].many}</small></summary>
    ${d(t.entries,c,s)}</details>`}))).join(`
`),await c(i,s),s,m)}function d(e,t,n){let r=o[n],i=e.map(e=>{if(e.source===`local`)throw Error(`Un fichier local ne peut pas être publié.`);let t=a(e.title),n=a(e.url);return`<li><strong>${t}</strong>
      <div class="actions">${e.source===`native`?`
      <button type="button" class="native" aria-label="${r.playAria}${t}" data-kind="${e.kind}"
        data-title="${t}" data-url="${n}">${r.play}</button>`:``}<a href="${n}" target="_blank" rel="noopener noreferrer">${r.source}</a></div>
    </li>`}).join(`
`);return`${t?`<button data-player type="button" data-url="${a(t)}">${r.onlinePlayer}</button>`:``}
    <div class="player"></div>
    <ol aria-label="${r.queue}">${i}</ol>`}function f(e){let t=i(e,`dark`);if(!t)return``;let n=e=>t.tokens[`--mof-`+e],r=`.brand,a{color:${n(`accent`)}}button,button[aria-current]{background:${n(`accent`)};color:${n(`accent-ink`)}}`;if(!t.theme)return`
    `+r;let a=t.effect===`plain`?`none`:t.effect===`gradient`?`linear-gradient(160deg,${n(`background`)},${n(`skin-tint`)})`:`radial-gradient(60% 40rem at 50% -8rem,${n(`skin-tint`)},${n(`background`)} 70%)`;return`
    :root{color-scheme:${t.theme};background:${n(`background`)};color:${n(`text`)}}
    body{min-height:100vh;background:${a} no-repeat}
    .muted,summary small{color:${n(`text-muted`)}}details.playlist,li{border-color:${n(`border`)}}
    a:focus-visible,button:focus-visible,summary:focus-visible{outline-color:${n(`focus`)}}
    ${r}`}function p(e,t,n,r,i,c){let l=a(e),u=o[i];return new Blob([`<!doctype html>
<html lang="${i}">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="${a(r)}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <title>${l} · MyOpenFlux</title>
  <style>
    :root{color-scheme:dark;font:100%/1.5 system-ui,sans-serif;background:#15191f;color:#f3f5f8}
    body{margin:0}main{max-width:49rem;margin:auto;padding:clamp(1rem,5vw,3rem)}
    h1{font-size:clamp(1.7rem,5vw,3rem);line-height:1.15;overflow-wrap:anywhere;margin:.55em 0}
    .brand,a{color:#93e5c4}.brand{font-weight:750}.muted{color:#b4bfce}
    details.playlist{margin:.75rem 0;padding:.75rem;border:1px solid #39424d;border-radius:.45rem}
    summary{cursor:pointer;font-weight:650;overflow-wrap:anywhere}
    summary small{color:#b4bfce;font-weight:400}
    ol{padding-left:1.6rem}li{padding:.8rem;border-bottom:1px solid #39424d;overflow-wrap:anywhere}
    .actions{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;margin-top:.35rem}
    button{background:#93e5c4;color:#14251e;border:0;border-radius:.45rem;padding:.65rem .95rem;font:inherit;font-weight:650;cursor:pointer}
    button[aria-current]{background:#e8fff5}a:focus-visible,button:focus-visible,summary:focus-visible{outline:2px solid #fff;outline-offset:3px}
    audio,video,iframe{display:block;width:100%;margin-top:1rem}
    video,iframe{background:#0d1014;border:0;border-radius:.45rem}
    video{max-height:70vh}iframe{height:clamp(32rem,75vh,48rem)}
    #status:empty,#stage:empty{display:none}${f(c)}
  </style>
</head>
<body>
  <main>
    <div class="brand">MyOpenFlux</div>
    <h1>${l}</h1>
    <p class="muted">${u.intro(u[t])}</p>
    <div id="stage"></div>
    <p id="status" role="status"></p>
    <div id="collection">${n}</div>
    <noscript><p>${u.noscript}</p></noscript>
  </main>
  <script>${s(u)}<\/script>
</body>
</html>
`],{type:`text/html;charset=utf-8`})}export{u as exportHtmlLibrary,l as exportHtmlPlaylist};