// Black-In – kleine Helfer: Menü, Jahreszahl, Checklisten
(function () {
  // Mobiles Menü
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    var menueSetzen = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.firstElementChild.textContent = open ? '✕' : '☰';
    };
    toggle.addEventListener('click', function () { menueSetzen(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { menueSetzen(false); toggle.focus(); }
    });
  }

  // Themenleiste (Vorsorge-Wissen): zeigt, bei welchem Thema man gerade ist
  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        var link = toc.querySelector('a[href="#' + e.target.id + '"]');
        if (!link) return;
        if (e.isIntersecting) {
          link.setAttribute('aria-current', 'true');
          toc.scrollLeft = link.offsetLeft - 20;
        } else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-30% 0px -69% 0px' });
    document.querySelectorAll('.topic[id]').forEach(function (t) { beobachter.observe(t); });
  }

  // Jahreszahl im Footer
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Checklisten: Häkchen werden nur im eigenen Browser gespeichert
  var boxes = document.querySelectorAll('.cl-list input[type="checkbox"]');
  if (!boxes.length) return;
  var KEY = 'blackin-checkliste-v1';
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { state = {}; }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignorieren */ }
  }
  function update() {
    var done = 0;
    boxes.forEach(function (b) { if (b.checked) done++; });
    var pct = Math.round((done / boxes.length) * 100);
    var bar = document.querySelector('.progress-bar span');
    var label = document.getElementById('progress-label');
    if (bar) bar.style.width = pct + '%';
    if (label) label.textContent = done + ' von ' + boxes.length + ' erledigt (' + pct + ' %)';

    // Ampel (Blackout-Checkliste): rot unter 50 %, orange 50–90 %, grün über 90 %
    var check = document.querySelector('.bereit-check');
    if (check) {
      var anteil = (done / boxes.length) * 100;
      var stufe = anteil > 90 ? 'gruen' : (anteil >= 50 ? 'orange' : 'rot');
      var urteile = {
        rot: 'Ampel rot: Da fehlt noch einiges.',
        orange: 'Ampel orange: Auf gutem Weg, es fehlt noch etwas.',
        gruen: 'Ampel grün: Gut vorbereitet!'
      };
      check.setAttribute('data-stufe', stufe);
      var prozent = document.getElementById('bereit-prozent');
      var urteil = document.getElementById('bereit-urteil');
      if (prozent) prozent.textContent = pct + ' %';
      if (urteil && urteil.textContent !== urteile[stufe]) urteil.textContent = urteile[stufe];
    }
    document.querySelectorAll('.cl-group').forEach(function (g) {
      var all = g.querySelectorAll('input[type="checkbox"]');
      var d = 0; all.forEach(function (b) { if (b.checked) d++; });
      var s = g.querySelector('h3 small');
      if (s) s.textContent = d + '/' + all.length;
    });
  }

  boxes.forEach(function (b) {
    if (state[b.id]) b.checked = true;
    b.addEventListener('change', function () { state[b.id] = b.checked; save(); update(); });
  });

  var reset = document.getElementById('cl-reset');
  // Zurücksetzen mit Bestätigung direkt am Button (zweiter Klick innerhalb von 4 Sekunden)
  if (reset) {
    var armed = false, timer, original = reset.textContent;
    reset.addEventListener('click', function () {
      if (!armed) {
        armed = true; reset.textContent = 'Wirklich alles zurücksetzen?';
        timer = setTimeout(function () { armed = false; reset.textContent = original; }, 4000);
        return;
      }
      clearTimeout(timer); armed = false; reset.textContent = original;
      boxes.forEach(function (b) { b.checked = false; });
      state = {}; save(); update();
    });
  }
  // Drucken geht nur, wenn die Seite nicht in einem fremden Rahmen (z. B. Vorschau) läuft
  var print = document.getElementById('cl-print');
  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (print) {
    if (framed) print.hidden = true;
    else print.addEventListener('click', function () { window.print(); });
  }

  update();
})();
