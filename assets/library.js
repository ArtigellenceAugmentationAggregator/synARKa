/* synARKa Library tools. Everything runs in this page. Nothing is stored and nothing is sent. */
(function () {
  function $(id) { return document.getElementById(id); }
  function put(id, t) { var e = $(id); if (e) e.textContent = t; }
  function num(id) { var v = parseFloat(String($(id).value).replace(/[, $]/g, '')); return isFinite(v) ? v : NaN; }
  function money(n) { return 'A$' + Math.round(n).toLocaleString('en-AU'); }
  var DAY = 864e5;
  function nice(ms) { return new Date(ms).toLocaleDateString('en-AU', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }); }
  function iso(ms) { return new Date(ms).toISOString().slice(0, 10); }
  // Today's date in the visitor's own time zone, held as midnight UTC so whole days add up.
  var n0 = new Date(), TODAY = Date.UTC(n0.getFullYear(), n0.getMonth(), n0.getDate());
  function away(ms) { var d = Math.round((ms - TODAY) / DAY); return d === 0 ? 'today' : d === 1 ? 'tomorrow' : d + ' days away'; }
  function on(ids, f) { ids.forEach(function (i) { $(i).addEventListener('input', f); }); f(); }

  /* 1. Gap check */
  var gap = {}, FIX = [
    'Start with question 1: ask us what is moving on your route or rule right now.',
    'Start with question 2: ask us to name your weakest link.',
    'Start with question 3: list who gets the call at 2 am, before you pay anyone.',
    'Start with question 4: ask your current source for its old calls, misses included.',
    'Start with question 5: use the satellite tool on this page, free.',
    'Start with question 6: ask us one question and hand the page to your board.'];
  function gapShow() {
    var done = 0, no = 0, first = -1;
    for (var i = 0; i < 6; i++) { if (gap[i]) { done++; if (gap[i] === 'no') { no++; if (first < 0) first = i; } } }
    put('gap-big', done < 6 ? done + ' of 6 answered' : no === 0 ? 'You’re covered' : no + (no === 1 ? ' gap' : ' gaps') + ' in 6');
    put('gap-say', done < 6 ? 'Answer all six to see where to start.' : no === 0 ? 'Six yeses. You don’t need us today.' : FIX[first]);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.yn'), function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      gap[g.getAttribute('data-q')] = b.getAttribute('data-a');
      Array.prototype.forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      gapShow();
    });
  });
  gapShow();

  /* 2. One buyer */
  on(['b-sales', 'b-share', 'b-cost', 'b-cash'], function () {
    var s = num('b-sales'), p = num('b-share'), c = num('b-cost'), k = num('b-cash');
    if (![s, p, c, k].every(function (x) { return x >= 0; }) || p > 100) { put('b-big', 'Check the numbers'); put('b-say', 'Use figures of zero or more, and a share of up to 100.'); return; }
    var left = s * (1 - p / 100), gapM = c - left;
    if (gapM <= 0) { put('b-big', 'You still cover your costs'); put('b-say', 'The other buyers bring in ' + money(left) + ' a month, against ' + money(c) + ' of costs.'); return; }
    var m = k / gapM;
    put('b-big', m < 1 ? 'Less than one month' : 'About ' + (m < 10 ? m.toFixed(1) : Math.round(m)) + ' months');
    put('b-say', 'You would be short ' + money(gapM) + ' a month. Your cash covers that for this long, if costs stay the same.');
  });

  /* 3. Fuel */
  on(['f-l', 'f-p', 'f-r', 'f-s'], function () {
    var l = num('f-l'), p = num('f-p'), r = num('f-r'), s = num('f-s');
    put('f-rv', r + '%');
    if (![l, p, s].every(function (x) { return x >= 0; }) || s > 100) { put('f-big', 'Check the numbers'); put('f-say', 'Use figures of zero or more, and a share of up to 100.'); return; }
    var now = l * p, extra = now * r / 100, own = extra * (1 - s / 100);
    put('f-big', money(own) + ' a month');
    put('f-say', 'That is what stays with you. The bill goes from ' + money(now) + ' to ' + money(now + extra) + ' a month. Over a year you carry ' + money(own * 12) + '.');
  });

  /* 4. The satellite tool lives in pass.js, because Start here uses it too. */

  /* 5. Order-by date */
  $('o-need').value = iso(TODAY + 120 * DAY);
  on(['o-need', 'o-make', 'o-sea', 'o-port', 'o-safe'], function () {
    var need = Date.parse($('o-need').value + 'T00:00Z'), v = ['o-make', 'o-sea', 'o-port', 'o-safe'].map(num), warn = $('o-warn');
    warn.textContent = '';
    if (!isFinite(need) || !v.every(function (x) { return x >= 0; })) { put('o-big', 'Check the dates'); put('o-say', 'Pick a date and use days of zero or more.'); return; }
    var ship = need - (v[1] + v[2] + v[3]) * DAY, order = ship - v[0] * DAY;
    put('o-big', order < TODAY ? 'That date has passed' : 'Order by ' + nice(order));
    put('o-say', order < TODAY ? 'You needed to order by ' + nice(order) + '. Ask for a faster factory slot, or air freight for part of it.' : 'The goods then leave the factory by ' + nice(ship) + '. The order date is ' + away(order) + '.');
    function add(t) { var li = document.createElement('li'); li.textContent = t; warn.appendChild(li); }
    if (order <= Date.UTC(2027, 1, 13) && ship >= Date.UTC(2027, 1, 5)) add('China’s Lunar New Year holiday, 5 to 13 February 2027, falls in your factory time. Add those days if your supplier is there.');
    var m = new Date(ship).getUTCMonth(); if (m >= 8 || m <= 3) add('It ships in stink bug season, 1 September to 30 April. Some goods from listed countries need treatment.');
  });
})();
