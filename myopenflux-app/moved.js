// People who used the app here still have local data on this origin: let them export it first.
(async function () {
  if (/^#\/[^?]*\?./.test(location.hash)) return;
  if (!/^fr/i.test(navigator.language)) {
    document.documentElement.lang = 'en';
    document.getElementById('title').textContent = 'MyOpenFlux has a new address';
    document.getElementById('text').textContent = 'Your playlists are still here. Save a backup, then import it at the new address.';
    document.getElementById('save').textContent = 'Get my playlists';
    document.getElementById('go').textContent = 'Go to the new address';
  }
  var used = false;
  try { used = localStorage.getItem('mof-welcome-seen') === '1' || (await indexedDB.databases()).some(function (db) { return db.name === 'myopenflux-local'; }); }
  catch (e) { used = true; }
  if (used) document.querySelector('main').hidden = false;
  else location.replace(target + location.hash);
})();
