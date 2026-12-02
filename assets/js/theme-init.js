/* Runs before first paint (loaded synchronously in <head>): applies the saved
   or system theme so the page never flashes the wrong colours, and flags JS. */
(function () {
  var d = document.documentElement;
  var t = null;
  d.classList.add('js');
  try { t = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
  if (t !== 'light' && t !== 'dark') {
    t = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  d.setAttribute('data-theme', t);
})();
