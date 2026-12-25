/* juanesq.com guide hub — finder (2026-12-25). See css/hub.css.
   The hub's markup is left as generated (tools/gen-guide-hub.mjs): every guide link stays in the page.
   This script only decides what is on screen: one language, one topic, or the search results.
   /guide/ carries the three languages grouped by topic. /guide/es/ and /guide/pt/ list their cards flat,
   so they are grouped here from /guide/groups.json (written by the same generator). */
(function () {
  var D = document, H = D.documentElement;
  var T = {
    en: { ph: function (n) { return 'Search ' + n + ' guides — visa, deposit, police…'; }, topics: 'Topics', all: 'All topics', n: function (n) { return n + (n === 1 ? ' guide' : ' guides'); }, none: 'No guide on that yet.', ask: 'Don’t see your situation here?', askS: 'Thirty minutes with me, in English, on your own facts.', clear: 'Clear', label: 'Search the guides', other: 'More' },
    es: { ph: function (n) { return 'Buscar en ' + n + ' guías — visa, fianza, policía…'; }, topics: 'Temas', all: 'Todos los temas', n: function (n) { return n + (n === 1 ? ' guía' : ' guías'); }, none: 'Todavía no hay una guía sobre eso.', ask: '¿No encuentra aquí su situación?', askS: 'Treinta minutos conmigo, en español, sobre su caso.', clear: 'Borrar', label: 'Buscar en las guías', other: 'Más' },
    pt: { ph: function (n) { return 'Buscar em ' + n + ' guias — visto, caução, polícia…'; }, topics: 'Temas', all: 'Todos os temas', n: function (n) { return n + (n === 1 ? ' guia' : ' guias'); }, none: 'Ainda não há um guia sobre isso.', ask: 'Não encontrou aqui a sua situação?', askS: 'Trinta minutos comigo, em português, sobre o seu caso.', clear: 'Limpar', label: 'Buscar nos guias', other: 'Mais' }
  };
  var BOOK = { en: ['/book/', 'Book a consultation'], es: ['/es/book/', 'Reservar una consulta'], pt: ['/pt/book/', 'Agendar uma consulta'] };
  var pageLang = (H.lang || 'en').slice(0, 2);
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function start() {
    var sections = [].slice.call(D.querySelectorAll('section.hub-lang'));
    if (!sections.length) return;
    var hero = D.querySelector('.guide-hero'), sub = D.querySelector('.guide-sub');
    var S = sections.map(function (sec) {
      var lang = sec.id.replace('lang-', ''), t = T[lang] || T.en, groups = [];
      [].forEach.call(sec.querySelectorAll('.hub-group-title'), function (h) {
        var grid = h.nextElementSibling, cards = [].slice.call(grid.querySelectorAll('.guide-card'));
        cards.forEach(function (c) { c._k = norm(c.textContent); });
        groups.push({ id: h.id, h: h, grid: grid, cards: cards, name: h.firstChild.textContent, cnt: h.querySelector('span') });
      });
      var total = groups.reduce(function (a, g) { return a + g.cards.length; }, 0);
      var toc = el('nav', 'hub-toc'); toc.setAttribute('aria-label', t.topics);
      toc.appendChild(el('p', 'hub-toc-h', t.topics));
      var ol = el('ol');
      groups.forEach(function (g) { var li = el('li'); g.a = el('a', '', esc(g.name) + ' <i>' + g.cards.length + '</i>'); g.a.href = '#' + g.id; li.appendChild(g.a); ol.appendChild(li); });
      toc.appendChild(ol);
      var bar = el('p', 'hub-bar'), none = el('p', 'hub-none', t.none);
      var b = BOOK[lang] || BOOK.en;
      var ask = el('aside', 'hub-ask', '<p>' + t.ask + '<small>' + t.askS + '</small></p><a href="' + b[0] + '">' + b[1] + ' <span aria-hidden="true">→</span></a>');
      ask.setAttribute('data-pos', 'guide_hub');
      var first = sec.querySelector('.hub-group-title');
      sec.insertBefore(toc, first); sec.insertBefore(bar, first); sec.appendChild(none); sec.appendChild(ask);
      return { lang: lang, t: t, sec: sec, groups: groups, total: total, bar: bar };
    });
    var byLang = {}, byId = {};
    S.forEach(function (s) { byLang[s.lang] = s; s.groups.forEach(function (g) { byId[g.id] = [s, g]; }); });

    var find = el('form', 'hub-find', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/></svg><input type="search" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button"></button>');
    find.setAttribute('role', 'search');
    var input = find.querySelector('input'), clear = find.querySelector('button');
    (sub || hero.querySelector('.guide-title')).insertAdjacentElement('afterend', find);
    H.classList.add('hubx');

    var cur = null, q = '';
    function setLang(s) {
      if (cur === s) return; cur = s;
      S.forEach(function (x) { x.sec.classList.toggle('on', x === s); });
      input.placeholder = window.matchMedia('(max-width:760px)').matches ? s.t.ph(s.total).split(' — ')[0] : s.t.ph(s.total); input.setAttribute('aria-label', s.t.label); input.lang = s.lang; clear.textContent = s.t.clear;
    }
    function showCat(s, g, view) {
      setLang(s); s.sec.classList.remove('empty');
      s.groups.forEach(function (x) {
        var on = x === g; x.h.classList.toggle('on', on); x.grid.classList.toggle('on', on);
        if (on) x.a.setAttribute('aria-current', 'true'); else x.a.removeAttribute('aria-current');
        x.a.classList.remove('none'); x.cnt.textContent = x.cards.length;
        x.cards.forEach(function (c) { c.hidden = false; });
      });
      s.bar.innerHTML = '<a href="#lang-' + s.lang + '">← ' + s.t.all + '</a>';
      H.setAttribute('data-hubview', view);
    }
    function showSearch(s) {
      var toks = norm(q).split(/\s+/).filter(Boolean), n = 0;
      s.groups.forEach(function (x) {
        var m = 0;
        x.cards.forEach(function (c) { var ok = toks.every(function (k) { return c._k.indexOf(k) >= 0; }); c.hidden = !ok; if (ok) m++; });
        n += m; x.h.classList.toggle('on', m > 0); x.grid.classList.toggle('on', m > 0); x.cnt.textContent = m;
        x.a.removeAttribute('aria-current'); x.a.classList.toggle('none', m === 0);
      });
      s.sec.classList.toggle('empty', n === 0);
      s.bar.innerHTML = '<span>“' + esc(q) + '” · ' + s.t.n(n) + '</span><a href="#lang-' + s.lang + '">← ' + s.t.all + '</a>';
      H.setAttribute('data-hubview', 'search');
    }
    function route(scroll) {
      var id = decodeURIComponent(location.hash.slice(1)), hit = byId[id], s;
      if (q) { showSearch(cur || byLang[pageLang] || S[0]); return; }
      if (hit) { showCat(hit[0], hit[1], 'cat'); }
      else { s = byLang[id.replace('lang-', '')] || cur || byLang[pageLang] || S[0]; showCat(s, s.groups[0], 'toc'); }
      if (scroll) { var top = cur.sec.getBoundingClientRect().top + window.scrollY - 68; if (hit || window.scrollY > top) window.scrollTo(0, top); }
    }
    input.addEventListener('input', function () {
      q = input.value.trim(); find.classList.toggle('has-q', !!q);
      if (!cur) setLang(byLang[pageLang] || S[0]);
      route(false);
    });
    find.addEventListener('submit', function (e) { e.preventDefault(); input.blur(); var top = cur.sec.getBoundingClientRect().top + window.scrollY - 68; window.scrollTo({ top: top, behavior: 'smooth' }); });
    function reset() { q = ''; input.value = ''; find.classList.remove('has-q'); }
    clear.addEventListener('click', function () { reset(); route(false); input.focus(); });
    D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.hub-toc a, .hub-bar a'); if (a && q) { reset(); if (a.getAttribute('href') === location.hash) route(true); } });
    window.addEventListener('hashchange', function () { route(true); });
    if ('scrollRestoration' in history && location.hash) history.scrollRestoration = 'manual';
    route(false);
    if (location.hash && byId[decodeURIComponent(location.hash.slice(1))]) requestAnimationFrame(function () { route(true); });
  }

  /* /guide/es/, /guide/pt/: one flat list → the same sections the main hub has */
  function regroup(data) {
    var flat = D.querySelector('section.guide-grid'); if (!flat) return;
    var groups = data[pageLang]; if (!groups) return;
    var bySlug = {};
    [].forEach.call(flat.querySelectorAll('.guide-card'), function (c) { var m = c.getAttribute('href').match(/([^\/]+)\.html$/); if (m) bySlug[m[1]] = c; });
    var sec = el('section', 'hub-lang'); sec.id = 'lang-' + pageLang;
    function add(id, name, cards) {
      if (!cards.length) return;
      var h = el('h3', 'hub-group-title', esc(name) + '<span>' + cards.length + '</span>'); h.id = id;
      var grid = el('div', 'guide-grid'); cards.forEach(function (c) { grid.appendChild(c); });
      sec.appendChild(h); sec.appendChild(grid);
    }
    groups.forEach(function (g) { var cs = []; g.slugs.forEach(function (s) { if (bySlug[s]) { cs.push(bySlug[s]); delete bySlug[s]; } }); add(g.id, g.name, cs); });
    add(pageLang + '-more', (T[pageLang] || T.en).other, Object.keys(bySlug).map(function (k) { return bySlug[k]; }));
    flat.parentNode.replaceChild(sec, flat);
  }

  if (D.querySelector('section.hub-lang')) start();
  else if (window.fetch) fetch('/guide/groups.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) { regroup(d); start(); } }).catch(function () {});
})();
