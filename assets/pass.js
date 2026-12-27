/* When does Landsat next pass over a place? Used on Start here and in the Library. Nothing is stored and nothing is sent. */
(function () {
  function $(id) { return document.getElementById(id); }
  function put(id, t) { var e = $(id); if (e) e.textContent = t; }
  function num(id) { var v = parseFloat(String($(id).value).replace(/[, $]/g, '')); return isFinite(v) ? v : NaN; }
  var DAY = 864e5;
  function nice(ms) { return new Date(ms).toLocaleDateString('en-AU', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }); }
  function iso(ms) { return new Date(ms).toISOString().slice(0, 10); }
  // Today's date in the visitor's own time zone, held as midnight UTC so whole days add up.
  var n0 = new Date(), TODAY = Date.UTC(n0.getFullYear(), n0.getMonth(), n0.getDate());
  function away(ms) { var d = Math.round((ms - TODAY) / DAY); return d === 0 ? 'today' : d === 1 ? 'tomorrow' : d + ' days away'; }
  if (!$('s-place')) return;

  /* Landsat 8 and 9, WRS-2 paths: 233 orbits in 16 days, 98.2 degrees, path 1 crossing the
     equator at 64.6 W. Timed from the path 113 pass over Port Hedland on 14 August 2026. */
  var R = Math.PI / 180, INC = 98.2 * R, REF = Date.UTC(2026, 7, 14, 2, 15);
  function vec(a, l) { a *= R; l *= R; return [Math.cos(a) * Math.cos(l), Math.cos(a) * Math.sin(l), Math.sin(a)]; }
  function off(p, lat, lon) {
    var node = -64.6 - (p - 1) * 360 / 233, q = vec(lat, lon), best = 1e9;
    for (var u = -1; u <= 1; u += 0.004) {
      var a = Math.asin(Math.sin(INC) * Math.sin(u)) / R; if (Math.abs(a - lat) > 4) continue;
      var w = -u, v = vec(a, node + Math.atan2(Math.cos(INC) * Math.sin(w), Math.cos(w)) / R - w / (2 * Math.PI) * (16 * 360 / 233));
      best = Math.min(best, Math.acos(Math.min(1, v[0] * q[0] + v[1] * q[1] + v[2] * q[2])) * 6371);
    }
    return best;
  }
  function passes(lat, lon) {
    var out = {};
    for (var p = 60; p <= 130; p++) {
      if (off(p, lat, lon) > 88) continue;
      var k = ((102 * (p - 113)) % 233 + 233) % 233, t0 = REF + k * 16 / 233 * DAY;
      // The local calendar day, from the sun's time at that place. Passes are mid-morning, so clock time gives the same day.
      for (var n = Math.ceil((TODAY - 40 * DAY - t0) / (8 * DAY)), i = 0; i < 12; i++) {
        var t = t0 + (n + i) * 8 * DAY; out[Math.floor((t + lon / 15 * 36e5) / DAY) * DAY] = t;
      }
    }
    return Object.keys(out).map(Number).sort(function (a, b) { return a - b; }).map(function (d) { return { day: d, utc: out[d] }; });
  }
  function sat() {
    var lat = num('s-lat'), lon = num('s-lon'), ul = $('s-list'), a = $('s-link');
    ul.textContent = '';
    if (!(lat >= -44 && lat <= -9 && lon >= 112 && lon <= 154)) { put('s-big', 'Outside Australia'); put('s-say', 'Use a latitude from -44 to -9 and a longitude from 112 to 154.'); a.hidden = true; return; }
    var all = passes(lat, lon), next = all.filter(function (x) { return x.day >= TODAY; }).slice(0, 5), past = all.filter(function (x) { return x.day <= TODAY - 5 * DAY; });
    put('s-big', nice(next[0].day)); put('s-say', 'Next pass, mid-morning, ' + away(next[0].day) + '. After that:');
    next.slice(1).forEach(function (x) { var li = document.createElement('li'); li.textContent = nice(x.day); ul.appendChild(li); });
    var last = past[past.length - 1];
    a.hidden = false;
    a.href = 'https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&TIME=' + iso(last.utc) + '&BBOX=' + [lat - 0.12, lon - 0.16, lat + 0.12, lon + 0.16].map(function (x) { return x.toFixed(3); }).join(',') + '&CRS=EPSG:4326&LAYERS=HLS_L30_Nadir_BRDF_Adjusted_Reflectance&WRAP=day&FORMAT=image/jpeg&WIDTH=1200&HEIGHT=900';
    a.textContent = 'Open the NASA picture from ' + nice(last.day).replace(/^\w+,? /, '');
  }
  $('s-place').addEventListener('change', function () { var v = this.value.split(','); if (v.length === 2) { $('s-lat').value = v[0]; $('s-lon').value = v[1]; sat(); } });
  ['s-lat', 's-lon'].forEach(function (i) { $(i).addEventListener('input', function () { $('s-place').value = ''; sat(); }); });
  sat();
})();
