// Shared links carry their content after "#": keep it, and leave right away.
var target = 'https://myopenflux.github.io/';
if (/^#\/[^?]*\?./.test(location.hash)) location.replace(target + location.hash);
