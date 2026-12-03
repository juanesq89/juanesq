/* juanesq.com 예약 날짜·시간 고르기 — 국내 세 사이트(SlotPicker)와 같은 방식.
   한 칸 안에서 달력 → (날짜를 누르면) 시간 화면, ‹ 로 달력에 돌아온다. 시간은 서울 시간 기준이고
   방문자 기기 시간대가 다르면 버튼 아래 "내 시간"을 같이 보여 준다. 간격은 상담 길이(전화·화상 30분, 방문 60분).
   고른 값은 숨은 input[name=times]에 "Fri 4 Dec 2026, 2:00 PM Seoul time (your time: …)" 한 줄로 들어간다.
   열어 둘 시간은 AVAIL만 고친다(서울 시간). */
(function () {
  var AVAIL = { start: 9, end: 21, days: [0, 1, 2, 3, 4, 5, 6], aheadDays: 28, leadHours: 3 };
  var L = {
    en: { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], mo: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], moS: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], parts: ['Morning', 'Afternoon', 'Evening'], seoul: 'Seoul time', yours: 'your time', sel: 'Selected:', change: 'Change date', back: 'Back to calendar', prev: 'Previous month', next: 'Next month', loc: 'en-GB' },
    es: { wd: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], mo: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], moS: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], parts: ['Mañana', 'Tarde', 'Noche'], seoul: 'hora de Seúl', yours: 'tu hora', sel: 'Elegido:', change: 'Cambiar fecha', back: 'Volver al calendario', prev: 'Mes anterior', next: 'Mes siguiente', loc: 'es' },
    pt: { wd: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], mo: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], moS: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], parts: ['Manhã', 'Tarde', 'Noite'], seoul: 'horário de Seul', yours: 'seu horário', sel: 'Escolhido:', change: 'Mudar data', back: 'Voltar ao calendário', prev: 'Mês anterior', next: 'Próximo mês', loc: 'pt-BR' }
  };
  var CSS = '.sp{--sp:var(--seal,#c4552f);margin:6px 0 4px;contain:inline-size;width:100%}' +
    '.sp-box{border:1px solid var(--rule,rgba(255,255,255,.18));border-radius:14px;padding:12px;min-height:330px;overflow:hidden}' +
    '.sp-in{animation:sp-slide .22s ease-out}@keyframes sp-slide{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}' +
    '.sp-mh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.sp-mh b{font-size:15px;font-weight:600}' +
    '.sp-nav{width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:22px;line-height:1;cursor:pointer}.sp-nav:disabled{opacity:.2;cursor:default}' +
    '.sp-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.sp-wd{font-size:11.5px;opacity:.55;padding:4px 0}' +
    '.sp-d{aspect-ratio:1;max-height:44px;border:0;border-radius:50%;background:transparent;color:inherit;font:inherit;font-size:14.5px;font-weight:600;cursor:pointer}' +
    '.sp-d:disabled{opacity:.22;font-weight:400;cursor:default}.sp-d.today{box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}.sp-d.on{background:var(--sp);color:#fff}' +
    '.sp-tabs{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--rule,rgba(255,255,255,.18));border-radius:10px;overflow:hidden;margin-bottom:10px}' +
    '.sp-tab{padding:9px 0;border:0;background:transparent;color:inherit;font:inherit;font-size:13.5px;cursor:pointer}.sp-tab+.sp-tab{border-left:1px solid var(--rule,rgba(255,255,255,.18))}' +
    '.sp-tab.on{background:var(--sp);color:#fff;font-weight:600}.sp-tab:disabled{opacity:.3;cursor:default}' +
    '.sp-times{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}' +
    '.sp-t{padding:8px 0 7px;border:1px solid var(--rule,rgba(255,255,255,.2));border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer;line-height:1.25}' +
    '.sp-t small{display:block;font-size:11px;opacity:.6}.sp-t:disabled{opacity:.3;cursor:default;text-decoration:line-through}' +
    '.sp-t.on{border-color:var(--sp);background:var(--sp);color:#fff;font-weight:600}.sp-t.on small{opacity:.85}' +
    '.sp-note{margin:8px 0 0;font-size:12.5px;opacity:.65}.sp-pick{margin-top:10px;font-size:14px}' +
    '.sp-re{margin-left:6px;border:0;background:none;color:inherit;opacity:.7;text-decoration:underline;font:inherit;font-size:12.5px;cursor:pointer}';

  function kstNow() { var n = new Date(Date.now() + 9 * 3600e3); return { y: n.getUTCFullYear(), m: n.getUTCMonth(), d: n.getUTCDate() }; }
  function at(y, m, d, h, mi) { return Date.UTC(y, m, d, h - 9, mi); } // 서울 시각 → 실제 시점(ms)
  function dow(y, m, d) { return new Date(Date.UTC(y, m, d)).getUTCDay(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  window.JQSlot = function (el, opt) {
    var t = L[opt.lang] || L.en, step = opt.step || 30, value = '';
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var local = tz && tz !== 'Asia/Seoul' && tz !== 'Asia/Pyongyang';
    var K = kstNow(), today = Date.UTC(K.y, K.m, K.d), last = today + (AVAIL.aheadDays - 1) * 864e5;
    var mo = { y: K.y, m: K.m }, sel = null, view = 'cal', part = 0;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    el.classList.add('sp');

    function hh(h, mi) { // 12시간제 표기(en은 AM/PM, es·pt는 24시간)
      if (opt.lang === 'en') return ((h % 12) || 12) + ':' + pad(mi) + ' ' + (h < 12 ? 'AM' : 'PM');
      return h + ':' + pad(mi);
    }
    function localStr(ms, withDay) {
      try { return new Intl.DateTimeFormat(t.loc, withDay ? { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' } : { hour: 'numeric', minute: '2-digit' }).format(new Date(ms)); } catch (e) { return ''; }
    }
    function slots(y, m, d) {
      var out = [], now = Date.now();
      for (var x = AVAIL.start * 60; x < AVAIL.end * 60; x += step) {
        var h = Math.floor(x / 60), mi = x % 60, ms = at(y, m, d, h, mi);
        out.push({ h: h, mi: mi, ms: ms, off: ms < now + AVAIL.leadHours * 3600e3 });
      }
      return out;
    }
    function inPart(i, h) { return i === 0 ? h < 12 : i === 1 ? (h >= 12 && h < 18) : h >= 18; }
    function isOpen(y, m, d) { var u = Date.UTC(y, m, d); return AVAIL.days.indexOf(dow(y, m, d)) >= 0 && u >= today && u <= last && slots(y, m, d).some(function (s) { return !s.off; }); }
    function dayLabel(y, m, d) { return t.wd[dow(y, m, d)] + ' ' + d + ' ' + t.moS[m] + ' ' + y; }
    function set(v) { value = v; if (opt.onChange) opt.onChange(v); render(); }

    function render() {
      var h = '<div class="sp-box">';
      if (view === 'cal' || !sel) {
        var first = dow(mo.y, mo.m, 1), n = new Date(Date.UTC(mo.y, mo.m + 1, 0)).getUTCDate();
        var canPrev = Date.UTC(mo.y, mo.m, 1) > Date.UTC(K.y, K.m, 1), canNext = Date.UTC(mo.y, mo.m + 1, 1) <= last;
        h += '<div class="sp-mh"><button type="button" class="sp-nav" data-a="prev" aria-label="' + t.prev + '"' + (canPrev ? '' : ' disabled') + '>‹</button><b>' + t.mo[mo.m] + ' ' + mo.y + '</b><button type="button" class="sp-nav" data-a="next" aria-label="' + t.next + '"' + (canNext ? '' : ' disabled') + '>›</button></div><div class="sp-grid">';
        t.wd.forEach(function (w) { h += '<span class="sp-wd">' + w + '</span>'; });
        for (var i = 0; i < first; i++) h += '<span></span>';
        for (var d = 1; d <= n; d++) {
          var on = sel && sel.y === mo.y && sel.m === mo.m && sel.d === d, td = Date.UTC(mo.y, mo.m, d) === today;
          h += '<button type="button" class="sp-d' + (on ? ' on' : '') + (td ? ' today' : '') + '" data-d="' + d + '"' + (isOpen(mo.y, mo.m, d) ? '' : ' disabled') + '>' + d + '</button>';
        }
        h += '</div>';
      } else {
        var ss = slots(sel.y, sel.m, sel.d);
        h += '<div class="sp-in"><div class="sp-mh"><button type="button" class="sp-nav" data-a="back" aria-label="' + t.back + '">‹</button><b>' + dayLabel(sel.y, sel.m, sel.d) + '</b><span class="sp-nav"></span></div><div class="sp-tabs" role="tablist">';
        t.parts.forEach(function (p, i) {
          var any = ss.some(function (s) { return inPart(i, s.h) && !s.off; });
          h += '<button type="button" role="tab" class="sp-tab' + (part === i ? ' on' : '') + '" data-p="' + i + '"' + (any ? '' : ' disabled') + '>' + p + '</button>';
        });
        h += '</div><div class="sp-times">';
        ss.filter(function (s) { return inPart(part, s.h); }).forEach(function (s) {
          var v = dayLabel(sel.y, sel.m, sel.d) + ', ' + hh(s.h, s.mi) + ' ' + t.seoul + (local ? ' (' + t.yours + ': ' + localStr(s.ms, true) + ')' : '');
          h += '<button type="button" class="sp-t' + (value === v ? ' on' : '') + '" data-v="' + v.replace(/"/g, '&quot;') + '"' + (s.off ? ' disabled' : '') + '>' + hh(s.h, s.mi) + (local ? '<small>' + localStr(s.ms, false) + '</small>' : '') + '</button>';
        });
        h += '</div><p class="sp-note">' + t.seoul + (local ? ' · <small>' + t.yours + ' (' + tz.replace(/_/g, ' ') + ')</small>' : '') + '</p></div>';
      }
      h += '</div>';
      if (value) h += '<p class="sp-pick">' + t.sel + ' <b>' + value.replace(/</g, '&lt;') + '</b> <button type="button" class="sp-re" data-a="back">' + t.change + '</button></p>';
      el.innerHTML = h;
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var a = b.getAttribute('data-a');
      if (a === 'prev') { mo = mo.m ? { y: mo.y, m: mo.m - 1 } : { y: mo.y - 1, m: 11 }; return render(); }
      if (a === 'next') { mo = mo.m < 11 ? { y: mo.y, m: mo.m + 1 } : { y: mo.y + 1, m: 0 }; return render(); }
      if (a === 'back') { view = 'cal'; return render(); }
      if (b.hasAttribute('data-d')) {
        var d = +b.getAttribute('data-d');
        if (!sel || sel.y !== mo.y || sel.m !== mo.m || sel.d !== d) { value = ''; if (opt.onChange) opt.onChange(''); }
        sel = { y: mo.y, m: mo.m, d: d }; view = 'time';
        var ss = slots(sel.y, sel.m, sel.d); part = 0;
        for (var i = 0; i < 3; i++) if (ss.some(function (s) { return inPart(i, s.h) && !s.off; })) { part = i; break; }
        return render();
      }
      if (b.hasAttribute('data-p')) { part = +b.getAttribute('data-p'); return render(); }
      if (b.hasAttribute('data-v')) set(b.getAttribute('data-v'));
    });
    render();
    return { setStep: function (n) { if (n !== step) { step = n; set(''); view = sel ? 'time' : 'cal'; render(); } }, clear: function () { set(''); sel = null; view = 'cal'; render(); } };
  };
})();
