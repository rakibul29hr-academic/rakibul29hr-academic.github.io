/* UML Diagram Masterclass — navigation, progress and diagram rendering */
(function () {
  'use strict';

  var LESSONS = [
    { id: 'home', title: 'Start Here' },
    { id: 'sequence-theory', d: 'sequence', s: 'theory' },
    { id: 'sequence-diagram', d: 'sequence', s: 'diagram' },
    { id: 'sequence-example', d: 'sequence', s: 'example' },
    { id: 'class-theory', d: 'class', s: 'theory' },
    { id: 'class-diagram', d: 'class', s: 'diagram' },
    { id: 'class-example', d: 'class', s: 'example' },
    { id: 'package-theory', d: 'package', s: 'theory' },
    { id: 'package-diagram', d: 'package', s: 'diagram' },
    { id: 'package-example', d: 'package', s: 'example' },
    { id: 'references', title: 'References & Further Reading' }
  ];
  var DNAME = { sequence: 'Sequence Diagram', 'class': 'Class Diagram', 'package': 'Package Diagram' };
  var SNAME = { theory: 'Theory', diagram: 'Diagram', example: 'Real-World Example' };
  LESSONS.forEach(function (l) { l.label = l.d ? DNAME[l.d] + ' · ' + SNAME[l.s] : l.title; });
  var TRACKED = LESSONS.filter(function (l) { return l.d; });

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- storage (safe) ---------- */
  var memory = {};
  var KEY = 'uml-masterclass-progress-v1';
  function loadDone() {
    try { var v = localStorage.getItem(KEY); if (v) return JSON.parse(v); } catch (e) { /* ignore */ }
    return memory.done || {};
  }
  function saveDone(o) {
    memory.done = o;
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* ignore */ }
  }
  var done = loadDone();
  var lastSection = { sequence: 'theory', 'class': 'theory', 'package': 'theory' };
  var current = 'home';

  /* ---------- navigation ---------- */
  function find(id) { for (var i = 0; i < LESSONS.length; i++) if (LESSONS[i].id === id) return i; return -1; }

  function show(id) {
    var idx = find(id);
    if (idx < 0) { id = 'home'; idx = 0; }
    current = id;
    var lesson = LESSONS[idx];
    $$('.panel').forEach(function (p) { p.hidden = p.id !== id; });
    var panel = document.getElementById(id);
    document.body.setAttribute('data-diagram', lesson.d || 'none');
    if (lesson.d) lastSection[lesson.d] = lesson.s;

    $('#tabsPrimary').hidden = !lesson.d;
    $('#tabsSecondary').hidden = !lesson.d;
    $$('#tabsPrimary button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.diagram === lesson.d)); });
    $$('#tabsSecondary button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.section === lesson.s)); });
    $$('.side-link').forEach(function (a) {
      var on = a.dataset.lesson === id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var crumb = $('#crumb');
    crumb.innerHTML = lesson.d
      ? 'You are here: <strong>' + DNAME[lesson.d] + '</strong> › <strong>' + SNAME[lesson.s] + '</strong> (lesson ' + (TRACKED.indexOf(lesson) + 1) + ' of ' + TRACKED.length + ')'
      : 'You are here: <strong>' + lesson.title + '</strong>';
    document.title = lesson.label + ' — UML Diagram Masterclass';

    var prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
    var pb = $('#prevBtn'), nb = $('#nextBtn');
    pb.disabled = !prev; nb.disabled = !next;
    pb.innerHTML = prev ? '<small>← Previous</small>' + prev.label : '<small>← Previous</small>—';
    nb.innerHTML = next ? '<small>Next →</small>' + next.label : '<small>Next →</small>—';
    $('#completeBtn').hidden = !lesson.d;
    refreshProgress();

    renderPanel(panel);
    window.scrollTo({ top: 0 });
    closeMenu();
  }

  function go(id) {
    if (location.hash.slice(1) === id) show(id); else location.hash = id;
  }

  function refreshProgress() {
    var n = TRACKED.filter(function (l) { return done[l.id]; }).length;
    var bar = $('#progressBar');
    bar.max = TRACKED.length; bar.value = n;
    $('#progressText').textContent = n + ' of ' + TRACKED.length + ' lessons completed';
    $$('.side-link').forEach(function (a) { a.parentElement.classList.toggle('done', !!done[a.dataset.lesson]); });
    var cb = $('#completeBtn'), isDone = !!done[current];
    cb.classList.toggle('is-done', isDone);
    cb.textContent = isDone ? '✓ Completed (click to undo)' : 'Mark lesson as complete';
    cb.setAttribute('aria-pressed', String(isDone));
  }

  function openMenu() { $('#sidebar').classList.add('open'); $('#menuBtn').setAttribute('aria-expanded', 'true'); }
  function closeMenu() { $('#sidebar').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }

  function initNav() {
    $$('#tabsPrimary button').forEach(function (b) {
      b.addEventListener('click', function () { go(b.dataset.diagram + '-' + lastSection[b.dataset.diagram]); });
    });
    $$('#tabsSecondary button').forEach(function (b) {
      b.addEventListener('click', function () { go(LESSONS[find(current)].d + '-' + b.dataset.section); });
    });
    $('#prevBtn').addEventListener('click', function () { var i = find(current); if (i > 0) go(LESSONS[i - 1].id); });
    $('#nextBtn').addEventListener('click', function () { var i = find(current); if (i < LESSONS.length - 1) go(LESSONS[i + 1].id); });
    $('#completeBtn').addEventListener('click', function () {
      if (done[current]) delete done[current]; else done[current] = true;
      saveDone(done); refreshProgress();
    });
    $('#resetProgress').addEventListener('click', function () { done = {}; saveDone(done); refreshProgress(); });
    $('#menuBtn').addEventListener('click', function () { $('#sidebar').classList.contains('open') ? closeMenu() : openMenu(); });
    $$('[data-goto]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); go(a.dataset.goto); });
    });
    window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    var tt = $('#toTop');
    window.addEventListener('scroll', function () { tt.classList.toggle('show', window.scrollY > 400); }, { passive: true });
    tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    // in-page table-of-contents links must not trigger lesson routing
    $$('.toc a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var t = document.getElementById(a.getAttribute('href').slice(1));
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ---------- diagrams ---------- */
  var uid = 0;
  var queue = Promise.resolve();
  var mermaidReady = false;

  function initMermaid() {
    if (!window.mermaid) return;
    try {
      window.mermaid.initialize({
        startOnLoad: false, securityLevel: 'strict', theme: 'base', htmlLabels: false,
        fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif',
        themeVariables: {
          fontSize: '14px', primaryColor: '#eef3ff', primaryBorderColor: '#2b5cd9', primaryTextColor: '#0f172a',
          lineColor: '#334155', secondaryColor: '#f5f3ff', tertiaryColor: '#ffffff',
          actorBkg: '#eef3ff', actorBorder: '#2b5cd9', actorTextColor: '#0f172a', actorLineColor: '#64748b',
          signalColor: '#1e293b', signalTextColor: '#0f172a', labelBoxBkgColor: '#e0e7ff', labelBoxBorderColor: '#2b5cd9',
          labelTextColor: '#0f172a', loopTextColor: '#0f172a', noteBkgColor: '#fff8e1', noteBorderColor: '#b7791f',
          noteTextColor: '#3b2f05', activationBkgColor: '#dbeafe', activationBorderColor: '#2b5cd9',
          classText: '#0f172a'
        },
        sequence: { useMaxWidth: false, mirrorActors: false, actorMargin: 50, messageMargin: 34, boxMargin: 8, wrap: false },
        'class': { useMaxWidth: false, htmlLabels: false }
      });
      mermaidReady = true;
    } catch (e) { mermaidReady = false; }
  }

  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  function buildCard(fig) {
    var title = fig.dataset.title || 'Diagram';
    fig.innerHTML =
      '<div class="dg-head"><span class="dg-title"></span><div class="dg-tools" role="toolbar" aria-label="Diagram tools">' +
      '<button type="button" data-a="out" aria-label="Zoom out">− Zoom</button>' +
      '<button type="button" data-a="in" aria-label="Zoom in">+ Zoom</button>' +
      '<button type="button" data-a="fit" aria-label="Fit to width">Fit</button>' +
      '<button type="button" data-a="copy">Copy source</button>' +
      '<button type="button" data-a="svg">Download SVG</button>' +
      '<button type="button" data-a="png">Download PNG</button></div></div>' +
      '<div class="dg-view" tabindex="0" role="group"><div class="dg-msg">Rendering diagram…</div></div>' +
      '<details><summary>Show diagram source</summary><pre><code></code></pre></details>';
    $('.dg-title', fig).textContent = title;
    $('.dg-view', fig).setAttribute('aria-label', title + ' (scroll to pan)');
    return fig;
  }

  function natural(svg) {
    var vb = svg.getAttribute('viewBox');
    if (vb) { var p = vb.trim().split(/[\s,]+/).map(Number); if (p.length === 4 && p[2] > 0) return { w: p[2], h: p[3] }; }
    var w = parseFloat(svg.getAttribute('width')), h = parseFloat(svg.getAttribute('height'));
    if (w > 0 && h > 0) return { w: w, h: h };
    try { var b = svg.getBBox(); return { w: b.width + 20, h: b.height + 20 }; } catch (e) { return { w: 800, h: 400 }; }
  }

  function setupZoom(fig) {
    var view = $('.dg-view', fig), svg = $('svg', view);
    if (!svg) return;
    var n = natural(svg);
    if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', '0 0 ' + n.w + ' ' + n.h);
    svg.removeAttribute('style');
    var fit = Math.max(0.5, Math.min(1, (view.clientWidth - 30) / n.w));
    var z = fit;
    function apply() {
      svg.setAttribute('width', Math.round(n.w * z)); svg.setAttribute('height', Math.round(n.h * z));
      svg.style.maxWidth = 'none';
    }
    apply();
    fig._zoom = {
      step: function (f) { z = Math.max(0.3, Math.min(3, z * f)); apply(); },
      fit: function () { z = Math.max(0.3, Math.min(1, (view.clientWidth - 30) / n.w)); apply(); },
      size: n
    };
  }

  function svgString(fig) {
    var svg = $('.dg-view svg', fig);
    var c = svg.cloneNode(true), n = fig._zoom ? fig._zoom.size : natural(svg);
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    c.setAttribute('width', n.w); c.setAttribute('height', n.h);
    c.removeAttribute('style');
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(c);
  }

  function download(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function copyText(text, btn) {
    var ok = function () { var t = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = t; }, 1500); };
    var fallback = function () {
      var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { btn.textContent = 'Copy failed'; }
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  }

  function pngExport(fig, btn) {
    try {
      var n = fig._zoom.size, scale = 2;
      var img = new Image();
      var data = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString(fig));
      img.onload = function () {
        try {
          var cv = document.createElement('canvas');
          cv.width = Math.round(n.w * scale); cv.height = Math.round(n.h * scale);
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          cv.toBlob(function (b) { if (b) download(slug(fig.dataset.title) + '.png', b); else btn.textContent = 'PNG failed'; }, 'image/png');
        } catch (e) { alert('PNG export is blocked by this browser for this diagram. Please use “Download SVG” instead.'); }
      };
      img.onerror = function () { alert('PNG export failed. Please use “Download SVG” instead.'); };
      img.src = data;
    } catch (e) { alert('PNG export failed. Please use “Download SVG” instead.'); }
  }

  function wireTools(fig) {
    $$('.dg-tools button', fig).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.a;
        if (a === 'copy') return copyText(fig._src, b);
        if (!fig._zoom) return;
        if (a === 'in') fig._zoom.step(1.2);
        else if (a === 'out') fig._zoom.step(1 / 1.2);
        else if (a === 'fit') fig._zoom.fit();
        else if (a === 'svg') download(slug(fig.dataset.title) + '.svg', new Blob([svgString(fig)], { type: 'image/svg+xml' }));
        else if (a === 'png') pngExport(fig, b);
      });
    });
  }

  function renderFigure(fig) {
    if (fig._done) return Promise.resolve();
    fig._done = true;
    buildCard(fig);
    var view = $('.dg-view', fig), kind = fig.dataset.kind, srcEl = $('script.src', fig);
    var raw = fig._rawSrc;
    wireTools(fig);
    if (kind === 'pkg') {
      var spec = window.UMLPackage && window.UMLPackage.specs[fig.dataset.spec];
      if (!spec) { view.innerHTML = '<div class="dg-err">Missing package-diagram specification.</div>'; return Promise.resolve(); }
      var svg = window.UMLPackage.build(spec, 'pk' + (++uid));
      fig._src = svg; $('pre code', fig).textContent = svg;
      view.innerHTML = svg; setupZoom(fig);
      return Promise.resolve();
    }
    fig._src = raw; $('pre code', fig).textContent = raw;
    if (!mermaidReady) {
      view.innerHTML = '<div class="dg-err"><strong>The diagram library (Mermaid) could not be loaded.</strong> Check your internet connection (it is loaded from a CDN). The diagram source is available below.</div>';
      $('details', fig).open = true;
      return Promise.resolve();
    }
    return window.mermaid.render('mmd' + (++uid), raw).then(function (r) {
      view.innerHTML = r.svg; setupZoom(fig);
    }).catch(function (err) {
      view.innerHTML = '<div class="dg-err"><strong>This diagram could not be rendered.</strong><br>' + String(err && err.message || err).replace(/</g, '&lt;') + '</div>';
      $('details', fig).open = true;
      var junk = document.getElementById('dmmd' + uid); if (junk) junk.remove();
    });
  }

  function renderPanel(panel) {
    if (!panel) return;
    $$('figure.diagram', panel).forEach(function (fig) {
      if (fig._done) return;
      var s = $('script.src', fig);
      if (s && fig._rawSrc === undefined) { fig._rawSrc = s.textContent.replace(/^\n+/, '').replace(/\s+$/, ''); s.remove(); }
      queue = queue.then(function () { return renderFigure(fig); });
    });
  }

  /* ---------- start ---------- */
  function start() {
    initMermaid();
    initNav();
    show(location.hash.slice(1) || 'home');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
